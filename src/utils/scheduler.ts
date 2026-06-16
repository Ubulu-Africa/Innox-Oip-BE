import cron from 'node-cron';
import crypto from 'crypto';
import { Programme } from '../models/Programme.js';
import { Organization } from '../models/Organization.js';
import { Application } from '../models/Application.js';
import { UserProfile } from '../models/UserProfile.js';
import { SuppressedEmail } from '../models/SuppressedEmail.js';
import { EmailSendLog } from '../models/EmailSendLog.js';
import { EmailUnsubscribeToken } from '../models/EmailUnsubscribeToken.js';
import { LmsModule } from '../models/LmsModule.js';
import { LmsNotificationLog } from '../models/LmsNotificationLog.js';
import { LmsCourse } from '../models/LmsCourse.js';
import { LmsCourseAssignment } from '../models/LmsCourseAssignment.js';
import { LmsSubmission } from '../models/LmsSubmission.js';
import { ProgrammeTeam } from '../models/ProgrammeTeam.js';
import { Notification } from '../models/Notification.js';
import { queueEmail } from './queue.js';

async function checkDeadlineReminders() {
  console.log('Scheduler: Checking approaching programme deadline reminders...');
  try {
    const now = new Date();
    const in48h = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const programmes = await Programme.find({
      applicationCloseDate: { $gte: now, $lte: in48h },
      status: { $in: ['applications_open', 'draft'] }
    });

    if (programmes.length === 0) {
      console.log('Scheduler: No approaching programme deadlines.');
      return;
    }

    for (const prog of programmes) {
      const org = await Organization.findById(prog.orgId);
      if (!org) continue;

      const draftApps = await Application.find({
        programmeId: prog._id,
        status: 'draft'
      });

      if (draftApps.length === 0) continue;

      const applicantIds = draftApps.map(a => a.applicantId);
      const profiles = await UserProfile.find({
        _id: { $in: applicantIds }
      });

      const profileMap = new Map(profiles.map(p => [p._id.toString(), p]));

      const deadline = new Date(prog.applicationCloseDate!).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      });

      for (const app of draftApps) {
        const profile = profileMap.get(app.applicantId.toString());
        if (!profile || !profile.email) continue;

        // Check suppression
        const suppressed = await SuppressedEmail.findById(profile.email.toLowerCase());
        if (suppressed) continue;

        const idempotencyKey = `deadline-reminder-${app._id}-${prog.applicationCloseDate!.toISOString()}`;

        // Check if already sent
        const existingLog = await EmailSendLog.findOne({ messageId: idempotencyKey });
        if (existingLog) continue;

        // Get or create unsubscribe token
        const normalizedEmail = profile.email.toLowerCase();
        let unsubscribeToken = '';
        const existingToken = await EmailUnsubscribeToken.findOne({ email: normalizedEmail });
        if (existingToken) {
          if (existingToken.usedAt) continue; // Unsubscribed
          unsubscribeToken = existingToken.token;
        } else {
          unsubscribeToken = crypto.randomBytes(32).toString('hex');
          await EmailUnsubscribeToken.create({
            _id: crypto.randomUUID(),
            token: unsubscribeToken,
            email: normalizedEmail
          });
        }

        const templateData = {
          applicantName: profile.fullName,
          programmeName: prog.title,
          deadline,
          applicationUrl: `http://localhost:5173/apply/${org.slug}/${prog.slug}/form?unsub=${unsubscribeToken}`,
        };

        // Queue the email send job
        await queueEmail(
          profile.email,
          'deadline-reminder',
          templateData,
          `Deadline approaching for ${prog.title}`
        );

        // Log the send
        await EmailSendLog.create({
          _id: crypto.randomUUID(),
          messageId: idempotencyKey,
          recipientEmail: profile.email,
          templateName: 'deadline-reminder',
          status: 'sent'
        });
        console.log(`Scheduler: Queued deadline reminder for ${profile.email} (${prog.title})`);
      }
    }
  } catch (err) {
    console.error('Error in checkDeadlineReminders cron job:', err);
  }
}

async function checkLmsDeadlines() {
  console.log('Scheduler: Checking LMS assignment/quiz deadline reminders...');
  try {
    const in23h = new Date(Date.now() + 23 * 60 * 60 * 1000);
    const in25h = new Date(Date.now() + 25 * 60 * 60 * 1000);

    // Get all published assignment or quiz modules
    const lmsModules = await LmsModule.find({
      contentType: { $in: ['assignment', 'quiz'] },
      isPublished: true
    });

    for (const m of lmsModules) {
      const dueDateStr = (m.content as any)?.due_date;
      if (!dueDateStr) continue;

      const dueDate = new Date(dueDateStr);
      if (dueDate < in23h || dueDate > in25h) continue;

      // Already processed notification for this module 24h?
      const alreadyLogged = await LmsNotificationLog.findOne({
        moduleId: m._id,
        notificationType: 'deadline_reminder_24h'
      });
      if (alreadyLogged) continue;

      const course = await LmsCourse.findById(m.courseId);
      if (!course) continue;

      const prog = await Programme.findById(course.programmeId);
      if (!prog) continue;

      // Enrolled participants
      const apps = await Application.find({
        programmeId: prog._id,
        status: { $in: ['accepted', 'selected', 'submitted'] }
      });

      let enrolledIds = apps.map(a => a.applicantId.toString()).filter(Boolean);

      if (course.assignmentMode === 'assigned') {
        const assigned = await LmsCourseAssignment.find({ courseId: course._id });
        const assignedSet = new Set(assigned.map(a => a.userId.toString()));
        enrolledIds = enrolledIds.filter(u => assignedSet.has(u));
      }

      if (enrolledIds.length === 0) continue;

      // Already submitted?
      const subs = await LmsSubmission.find({
        moduleId: m._id,
        deletedAt: null
      });

      const submittedSet = new Set(subs.map(s => s.userId.toString()));
      const toRemind = enrolledIds.filter(u => !submittedSet.has(u));

      if (toRemind.length === 0) {
        // Log so we don't scan again
        await LmsNotificationLog.create({
          _id: crypto.randomUUID(),
          moduleId: m._id,
          notificationType: 'deadline_reminder_24h',
          recipientEmail: '*'
        });
        continue;
      }

      const profiles = await UserProfile.find({ _id: { $in: toRemind } });
      const dueLabel = dueDate.toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC'
      }) + ' UTC';

      for (const pr of profiles) {
        if (!pr.email) continue;

        const suppressed = await SuppressedEmail.findById(pr.email.toLowerCase());
        if (suppressed) continue;

        const idempotencyKey = `lms-reminder-${m._id}-${pr._id}`;
        const existingLog = await EmailSendLog.findOne({ messageId: idempotencyKey });
        if (existingLog) continue;

        // Get unsubscribe token
        const normalizedEmail = pr.email.toLowerCase();
        let unsubscribeToken = '';
        const existingTok = await EmailUnsubscribeToken.findOne({ email: normalizedEmail });
        if (existingTok) {
          if (existingTok.usedAt) continue;
          unsubscribeToken = existingTok.token;
        } else {
          unsubscribeToken = crypto.randomBytes(32).toString('hex');
          await EmailUnsubscribeToken.create({
            _id: crypto.randomUUID(),
            token: unsubscribeToken,
            email: normalizedEmail
          });
        }

        const templateData = {
          participantName: pr.fullName,
          moduleType: m.contentType,
          moduleTitle: m.title,
          programmeName: prog.title,
          dueDate: dueLabel,
          url: `http://localhost:5173/learn/${prog._id}?unsub=${unsubscribeToken}`
        };

        // Queue
        await queueEmail(
          pr.email,
          'lms-deadline-reminder',
          templateData,
          `Reminder: ${m.title} due tomorrow`
        );

        await EmailSendLog.create({
          _id: crypto.randomUUID(),
          messageId: idempotencyKey,
          recipientEmail: pr.email,
          templateName: 'lms-deadline-reminder',
          status: 'sent'
        });

        // In-app notification
        await Notification.create({
          _id: crypto.randomUUID(),
          userId: pr._id,
          title: `Reminder: ${m.title} due tomorrow`,
          message: `Your ${m.contentType} is due ${dueLabel}.`,
          link: `/learn/${prog._id}`,
          type: 'lms',
          isRead: false
        });

        console.log(`Scheduler: Queued LMS deadline reminder for ${pr.email} (${m.title})`);
      }

      await LmsNotificationLog.create({
        _id: crypto.randomUUID(),
        moduleId: m._id,
        notificationType: 'deadline_reminder_24h',
        recipientEmail: '*'
      });
    }
  } catch (err) {
    console.error('Error in checkLmsDeadlines cron job:', err);
  }
}

async function sendLmsSubmissionDigest() {
  console.log('Scheduler: Checking daily LMS submission digests...');
  try {
    const currentHourUtc = new Date().getUTCHours();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const programmes = await Programme.find();

    for (const p of programmes) {
      const s = p.settings || {};
      const mode = s.lms_notification_mode || 'digest';
      const digestHour = typeof s.lms_digest_hour_utc === 'number' ? s.lms_digest_hour_utc : 18;

      if (mode !== 'digest') continue;
      if (digestHour !== currentHourUtc) continue;

      // Get courses
      const courses = await LmsCourse.find({ programmeId: p._id });
      const courseIds = courses.map(c => c._id);
      if (courseIds.length === 0) continue;

      const mods = await LmsModule.find({ courseId: { $in: courseIds } });
      if (mods.length === 0) continue;

      const moduleMap = new Map(mods.map(m => [m._id.toString(), m]));

      // Submissions in last 24h
      const subs = await LmsSubmission.find({
        moduleId: { $in: mods.map(m => m._id) },
        submittedAt: { $gte: since },
        deletedAt: null
      }).sort({ submittedAt: -1 });

      if (subs.length === 0) continue;

      const userIds = Array.from(new Set(subs.map(sb => sb.userId)));
      const profiles = await UserProfile.find({ _id: { $in: userIds } });
      const profMap = new Map(profiles.map(pr => [pr._id.toString(), pr]));

      const rows = subs.map(sb => {
        const pr = profMap.get(sb.userId.toString());
        const mod = moduleMap.get(sb.moduleId.toString());
        return {
          participantName: pr?.fullName || pr?.email || 'Unknown',
          moduleTitle: mod?.title || 'Module',
          submittedAt: sb.submittedAt ? sb.submittedAt.toISOString() : ''
        };
      });

      // Recipients
      const team = await ProgrammeTeam.find({
        programmeId: p._id,
        status: 'accepted',
        role: { $in: ['programme_manager', 'mentor', 'client_admin', 'evaluator', 'screener'] }
      });

      const teamIds = new Set(team.map(t => t.userId.toString()));
      if (p.createdBy) teamIds.add(p.createdBy.toString());

      if (teamIds.size === 0) continue;

      const teamProfs = await UserProfile.find({ _id: { $in: Array.from(teamIds) } });

      const today = new Date().toISOString().slice(0, 10);

      for (const tp of teamProfs) {
        if (!tp.email) continue;

        const suppressed = await SuppressedEmail.findById(tp.email.toLowerCase());
        if (suppressed) continue;

        const idempotencyKey = `lms-digest-${p._id}-${tp._id}-${today}`;
        const existingLog = await EmailSendLog.findOne({ messageId: idempotencyKey });
        if (existingLog) continue;

        // Get unsubscribe token
        const normalizedEmail = tp.email.toLowerCase();
        let unsubscribeToken = '';
        const existingTok = await EmailUnsubscribeToken.findOne({ email: normalizedEmail });
        if (existingTok) {
          if (existingTok.usedAt) continue;
          unsubscribeToken = existingTok.token;
        } else {
          unsubscribeToken = crypto.randomBytes(32).toString('hex');
          await EmailUnsubscribeToken.create({
            _id: crypto.randomUUID(),
            token: unsubscribeToken,
            email: normalizedEmail
          });
        }

        const templateData = {
          programmeName: p.title,
          count: rows.length,
          rows,
          url: `http://localhost:5173/programmes/${p._id}/lms?unsub=${unsubscribeToken}`
        };

        await queueEmail(
          tp.email,
          'lms-submission-digest',
          templateData,
          `${rows.length} new LMS submissions — ${p.title}`
        );

        await EmailSendLog.create({
          _id: crypto.randomUUID(),
          messageId: idempotencyKey,
          recipientEmail: tp.email,
          templateName: 'lms-submission-digest',
          status: 'sent'
        });

        // In-app notification
        await Notification.create({
          _id: crypto.randomUUID(),
          userId: tp._id,
          title: `${rows.length} new submissions — ${p.title}`,
          message: `Review submissions from the last 24 hours.`,
          link: `/programmes/${p._id}/lms`,
          type: 'lms',
          isRead: false
        });

        console.log(`Scheduler: Queued LMS digest for ${tp.email} (${p.title})`);
      }
    }
  } catch (err) {
    console.error('Error in sendLmsSubmissionDigest cron job:', err);
  }
}

export function initScheduler() {
  console.log('Scheduler: Initializing node-cron cron jobs...');
  // Every hour on the hour
  cron.schedule('0 * * * *', () => {
    checkDeadlineReminders();
    checkLmsDeadlines();
    sendLmsSubmissionDigest();
  });
}
