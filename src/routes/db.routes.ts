import { Router } from 'express';
import crypto from 'crypto';
import { User } from '../models/User.js';
import { UserProfile } from '../models/UserProfile.js';
import { Organization } from '../models/Organization.js';
import { OrgMember } from '../models/OrgMember.js';
import { Programme } from '../models/Programme.js';
import { ProgrammeTeam } from '../models/ProgrammeTeam.js';
import { Application } from '../models/Application.js';
import { ApplicationDocument } from '../models/ApplicationDocument.js';
import { LmsCourse } from '../models/LmsCourse.js';
import { LmsCourseAssignment } from '../models/LmsCourseAssignment.js';
import { LmsModule } from '../models/LmsModule.js';
import { LmsProgress } from '../models/LmsProgress.js';
import { LmsSubmission } from '../models/LmsSubmission.js';
import { MentorProfile } from '../models/MentorProfile.js';
import { MentorMatch } from '../models/MentorMatch.js';
import { MentorSession } from '../models/MentorSession.js';
import { MentorMessage } from '../models/MentorMessage.js';
import { Notification } from '../models/Notification.js';
import { EmailSendLog } from '../models/EmailSendLog.js';
import { EmailUnsubscribeToken } from '../models/EmailUnsubscribeToken.js';
import { SuppressedEmail } from '../models/SuppressedEmail.js';
import { AccessRequest } from '../models/AccessRequest.js';
import { PlatformRole } from '../models/PlatformRole.js';
import { AdminAccessGrant } from '../models/AdminAccessGrant.js';
import { ConsolidationResult } from '../models/ConsolidationResult.js';
import { EvaluationScore } from '../models/EvaluationScore.js';
import { ScreeningScore } from '../models/ScreeningScore.js';
import { ProgrammeApproval } from '../models/ProgrammeApproval.js';
import { UserTablePreference } from '../models/UserTablePreference.js';
import { PremiumWaitlist } from '../models/PremiumWaitlist.js';
import { LoginEvent } from '../models/LoginEvent.js';
import { NotificationAuditLog } from '../models/NotificationAuditLog.js';
import { LmsNotificationLog } from '../models/LmsNotificationLog.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { authenticateToken, authenticateTokenOptional, AuthenticatedRequest } from '../middleware/auth.js';
import { Invitation } from '../models/Invitation.js';

const router = Router();

const modelsMap: Record<string, any> = {
  'users': User,
  'user': User,
  'user_profiles': UserProfile,
  'user_profile': UserProfile,
  'organizations': Organization,
  'organization': Organization,
  'org_members': OrgMember,
  'org_member': OrgMember,
  'programmes': Programme,
  'programme': Programme,
  'programme_team': ProgrammeTeam,
  'programme_teams': ProgrammeTeam,
  'applications': Application,
  'application': Application,
  'application_documents': ApplicationDocument,
  'application_document': ApplicationDocument,
  'lms_courses': LmsCourse,
  'lms_course': LmsCourse,
  'lms_course_assignments': LmsCourseAssignment,
  'lms_course_assignment': LmsCourseAssignment,
  'lms_modules': LmsModule,
  'lms_module': LmsModule,
  'lms_progress': LmsProgress,
  'lms_progresses': LmsProgress,
  'lms_submissions': LmsSubmission,
  'lms_submission': LmsSubmission,
  'mentor_profiles': MentorProfile,
  'mentor_profile': MentorProfile,
  'mentor_matches': MentorMatch,
  'mentor_match': MentorMatch,
  'mentor_sessions': MentorSession,
  'mentor_session': MentorSession,
  'mentor_messages': MentorMessage,
  'mentor_message': MentorMessage,
  'notifications': Notification,
  'notification': Notification,
  'email_send_log': EmailSendLog,
  'email_send_logs': EmailSendLog,
  'email_unsubscribe_tokens': EmailUnsubscribeToken,
  'email_unsubscribe_token': EmailUnsubscribeToken,
  'suppressed_emails': SuppressedEmail,
  'suppressed_email': SuppressedEmail,
  'access_requests': AccessRequest,
  'access_request': AccessRequest,
  'platform_roles': PlatformRole,
  'platform_role': PlatformRole,
  'admin_access_grants': AdminAccessGrant,
  'admin_access_grant': AdminAccessGrant,
  'consolidation_results': ConsolidationResult,
  'consolidation_result': ConsolidationResult,
  'evaluation_scores': EvaluationScore,
  'evaluation_score': EvaluationScore,
  'screening_scores': ScreeningScore,
  'screening_score': ScreeningScore,
  'programme_approvals': ProgrammeApproval,
  'programme_approval': ProgrammeApproval,
  'user_table_preferences': UserTablePreference,
  'user_table_preference': UserTablePreference,
  'premium_waitlists': PremiumWaitlist,
  'premium_waitlist': PremiumWaitlist,
  'login_events': LoginEvent,
  'login_event': LoginEvent,
  'notification_audit_logs': NotificationAuditLog,
  'notification_audit_log': NotificationAuditLog,
  'lms_notification_log': LmsNotificationLog,
  'lms_notification_logs': LmsNotificationLog,
  'activity_log': ActivityLog,
  'activity_logs': ActivityLog,
  'invitations': Invitation,
  'invitation': Invitation
};

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

function toSnakeCase(str: string): string {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

function convertKeysToCamel(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(v => convertKeysToCamel(v));
  } else if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key === '_id' ? '_id' : toCamelCase(key);
      result[camelKey] = convertKeysToCamel(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
}

function convertKeysToSnake(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(v => convertKeysToSnake(v));
  } else if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    const cleanObj = typeof obj.toObject === 'function' ? obj.toObject() : obj;
    return Object.keys(cleanObj).reduce((result, key) => {
      const snakeKey = key === '_id' ? 'id' : toSnakeCase(key);
      result[snakeKey] = convertKeysToSnake(cleanObj[key]);
      return result;
    }, {} as any);
  }
  return obj;
}

function parseQueryFilters(filters: any[]) {
  const query: any = {};
  for (const filter of filters) {
    const field = filter.column === 'id' ? '_id' : toCamelCase(filter.column);
    const val = filter.value;

    const ensureObject = (f: string) => {
      if (typeof query[f] !== 'object' || query[f] === null || Array.isArray(query[f]) || query[f] instanceof RegExp) {
        query[f] = {};
      }
    };

    switch (filter.type) {
      case 'eq':
        query[field] = val;
        break;
      case 'neq':
        ensureObject(field);
        query[field].$ne = val;
        break;
      case 'in':
        ensureObject(field);
        query[field].$in = val;
        break;
      case 'gte':
        ensureObject(field);
        query[field].$gte = val;
        break;
      case 'lte':
        ensureObject(field);
        query[field].$lte = val;
        break;
      case 'like':
        query[field] = new RegExp(val, 'i');
        break;
      case 'is':
        if (val === null) {
          query[field] = null;
        } else {
          query[field] = val;
        }
        break;
      default:
        query[field] = val;
    }
  }
  return query;
}

function parseSelect(select: any) {
  if (!select || select === '*') return null;
  const projection: any = {};
  const fields = Array.isArray(select) ? select : select.split(',').map((f: string) => f.trim());
  for (const field of fields) {
    const fName = field === 'id' ? '_id' : toCamelCase(field);
    projection[fName] = 1;
  }
  return projection;
}

// Routes
router.post('/query', authenticateTokenOptional, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { table, select, filters = [], limit, offset, order, single, maybeSingle } = req.body;

    // Public tables that can be queried anonymously
    const publicTables = ['programmes', 'programme', 'organizations', 'organization', 'public_programmes', 'public_organizations'];
    if (!publicTables.includes(table) && !req.user) {
      return res.status(401).json({ error: 'Access token is required' });
    }

    // View: user_role_summary
    if (table === 'user_role_summary') {
      const parsedFilters = parseQueryFilters(filters);
      const targetUserId = parsedFilters.userId || parsedFilters._id;

      let profiles: any[] = [];
      if (targetUserId) {
        const prof = await UserProfile.findById(targetUserId);
        if (prof) profiles = [prof];
      } else {
        let queryBuilder = UserProfile.find();
        if (order) {
          const orderField = order.column === 'id' ? '_id' : toCamelCase(order.column);
          queryBuilder = queryBuilder.sort({ [orderField]: order.ascending ? 1 : -1 });
        }
        if (offset) {
          queryBuilder = queryBuilder.skip(offset);
        }
        if (limit) {
          queryBuilder = queryBuilder.limit(limit);
        }
        profiles = await queryBuilder.exec();
      }

      const summaries = [];
      for (const up of profiles) {
        const u = await User.findById(up._id);
        const platformRole = await PlatformRole.findOne({ userId: up._id });
        const isPlatformAdmin = (u && (u.role === 'super_admin' || u.role === 'admin')) || !!platformRole;

        const orgMemberships = await OrgMember.find({ userId: up._id });
        const isOperator = orgMemberships.some(om => om.role === 'org_admin' || om.role === 'org_manager');
        const isClient = orgMemberships.some(om => om.role === 'client_admin');

        const hasTeamRole = await ProgrammeTeam.findOne({ userId: up._id });
        const isTeamMember = !!hasTeamRole;

        const hasApp = await Application.findOne({ applicantId: up._id, source: { $ne: 'imported' } });
        const isApplicant = !!hasApp;

        summaries.push({
          id: up._id,
          user_id: up._id,
          full_name: up.fullName,
          email: up.email,
          is_platform_admin: isPlatformAdmin,
          is_operator: isOperator,
          is_team_member: isTeamMember,
          is_applicant: isApplicant,
          is_client: isClient,
          org_ids: orgMemberships.map(om => om.orgId)
        });
      }

      if (single || maybeSingle) {
        if (summaries.length === 0) {
          if (single) return res.status(404).json({ error: 'Record not found' });
          return res.json(null);
        }
        return res.json(summaries[0]);
      }
      return res.json(summaries);
    }

    // View: access_requests_safe
    if (table === 'access_requests_safe') {
      const query = parseQueryFilters(filters);
      let queryBuilder = AccessRequest.find(query).select('-adminNotes');
      if (order) {
        const orderField = order.column === 'id' ? '_id' : toCamelCase(order.column);
        queryBuilder = queryBuilder.sort({ [orderField]: order.ascending ? 1 : -1 });
      }
      if (offset) queryBuilder = queryBuilder.skip(offset);
      if (limit) queryBuilder = queryBuilder.limit(limit);
      const docs = await queryBuilder.exec();
      if (single || maybeSingle) {
        if (docs.length === 0) {
          if (single) return res.status(404).json({ error: 'Record not found' });
          return res.json(null);
        }
        return res.json(convertKeysToSnake(docs[0]));
      }
      return res.json(convertKeysToSnake(docs));
    }

    // View: public_programmes
    if (table === 'public_programmes') {
      const query = { ...parseQueryFilters(filters), visibility: 'public' };
      const projection = parseSelect(select);
      let queryBuilder = Programme.find(query, projection);
      if (order) {
        const orderField = order.column === 'id' ? '_id' : toCamelCase(order.column);
        queryBuilder = queryBuilder.sort({ [orderField]: order.ascending ? 1 : -1 });
      }
      if (offset) queryBuilder = queryBuilder.skip(offset);
      if (limit) queryBuilder = queryBuilder.limit(limit);
      const docs = await queryBuilder.exec();
      if (single || maybeSingle) {
        if (docs.length === 0) {
          if (single) return res.status(404).json({ error: 'Record not found' });
          return res.json(null);
        }
        return res.json(convertKeysToSnake(docs[0]));
      }
      return res.json(convertKeysToSnake(docs));
    }

    // View: public_organizations
    if (table === 'public_organizations') {
      const publicProgrammes = await Programme.find({ visibility: 'public' }).select('orgId');
      const publicOrgIds = Array.from(new Set(publicProgrammes.map(p => p.orgId)));
      const query = { ...parseQueryFilters(filters), _id: { $in: publicOrgIds } };
      let queryBuilder = Organization.find(query);
      if (order) {
        const orderField = order.column === 'id' ? '_id' : toCamelCase(order.column);
        queryBuilder = queryBuilder.sort({ [orderField]: order.ascending ? 1 : -1 });
      }
      if (offset) queryBuilder = queryBuilder.skip(offset);
      if (limit) queryBuilder = queryBuilder.limit(limit);
      const docs = await queryBuilder.exec();
      if (single || maybeSingle) {
        if (docs.length === 0) {
          if (single) return res.status(404).json({ error: 'Record not found' });
          return res.json(null);
        }
        return res.json(convertKeysToSnake(docs[0]));
      }
      return res.json(convertKeysToSnake(docs));
    }

    const model = modelsMap[table];
    if (!model) {
      return res.status(400).json({ error: `Table '${table}' not found in mapping` });
    }

    const query = parseQueryFilters(filters);
    const projection = parseSelect(select);

    let queryBuilder = model.find(query, projection);

    if (order) {
      const orderField = order.column === 'id' ? '_id' : toCamelCase(order.column);
      queryBuilder = queryBuilder.sort({ [orderField]: order.ascending ? 1 : -1 });
    }

    if (offset) {
      queryBuilder = queryBuilder.skip(offset);
    }

    if (limit) {
      queryBuilder = queryBuilder.limit(limit);
    }

    const docs = await queryBuilder.exec();

    if (single) {
      if (docs.length === 0) {
        return res.status(404).json({ error: 'Record not found' });
      }
      return res.json(convertKeysToSnake(docs[0]));
    }

    if (maybeSingle) {
      if (docs.length === 0) {
        return res.json(null);
      }
      return res.json(convertKeysToSnake(docs[0]));
    }

    return res.json(convertKeysToSnake(docs));
  } catch (err) {
    next(err);
  }
});

router.post('/insert', authenticateToken, async (req, res, next) => {
  try {
    const { table, data } = req.body;
    const model = modelsMap[table];
    if (!model) {
      return res.status(400).json({ error: `Table '${table}' not found in mapping` });
    }

    const isArray = Array.isArray(data);
    const items = isArray ? data : [data];
    const savedItems = [];

    for (const item of items) {
      const camelData = convertKeysToCamel(item);
      if (!camelData._id) {
        camelData._id = crypto.randomUUID();
      }
      const doc = new model(camelData);
      await doc.save();
      savedItems.push(doc);
    }

    const result = isArray ? savedItems : savedItems[0];
    return res.status(201).json(convertKeysToSnake(result));
  } catch (err) {
    next(err);
  }
});

router.post('/update', authenticateToken, async (req, res, next) => {
  try {
    const { table, data, filters = [] } = req.body;
    const model = modelsMap[table];
    if (!model) {
      return res.status(400).json({ error: `Table '${table}' not found in mapping` });
    }

    const query = parseQueryFilters(filters);
    const camelData = convertKeysToCamel(data);

    await model.updateMany(query, { $set: camelData });
    const updatedDocs = await model.find(query);
    return res.json(convertKeysToSnake(updatedDocs));
  } catch (err) {
    next(err);
  }
});

router.post('/delete', authenticateToken, async (req, res, next) => {
  try {
    const { table, filters = [] } = req.body;
    const model = modelsMap[table];
    if (!model) {
      return res.status(400).json({ error: `Table '${table}' not found in mapping` });
    }

    const query = parseQueryFilters(filters);
    const docsToDelete = await model.find(query);
    await model.deleteMany(query);
    return res.json(convertKeysToSnake(docsToDelete));
  } catch (err) {
    next(err);
  }
});

router.post('/rpc', authenticateTokenOptional, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { name, params = {} } = req.body;
    
    // Public RPC functions that can be executed anonymously
    const publicRPCs = ['get_invitation_status_by_token', 'get_invitation_by_token'];
    if (!publicRPCs.includes(name) && !req.user) {
      return res.status(401).json({ error: 'Unauthorized: Access token is required for this action' });
    }
    
    const currentUserId = req.user?.id;

    if (name === 'bootstrap_admin_role') {
      const email = req.user?.email?.toLowerCase().trim();
      if (email && (email.endsWith('@ubulu.africa') || [
        'odiong@ubulu.africa',
        'josh@ubulu.africa',
        'ola@ubulu.africa',
        'liz@ubulu.africa',
        'tobi@ubulu.africa',
        'mia@ubulu.africa'
      ].includes(email))) {
        const user = await User.findById(currentUserId);
        if (user) {
          const hasPlatformRole = await PlatformRole.findOne({ userId: currentUserId });
          if (!hasPlatformRole) {
            const adminCount = await User.countDocuments({ role: { $in: ['super_admin', 'admin'] } });
            const roleToAssign = adminCount === 0 || user.role === 'super_admin' ? 'super_admin' : 'admin';
            
            await User.findByIdAndUpdate(currentUserId, { role: roleToAssign });
            await PlatformRole.findOneAndUpdate(
              { userId: currentUserId },
              { _id: crypto.randomUUID(), userId: currentUserId, role: roleToAssign },
              { upsert: true }
            );
          }
        }
      }
      return res.json({ success: true });
    }

    if (name === 'get_platform_admin_emails') {
      const admins = await User.find({ role: { $in: ['super_admin', 'admin'] } }).select('email');
      return res.json(admins.map(a => a.email));
    }

    if (name === 'get_invitation_status_by_token' || name === 'get_invitation_by_token') {
      const token = params._token || params.token;
      const invite = await Invitation.findOne({ token });
      if (!invite) return res.status(404).json({ error: 'Invitation not found' });
      
      let orgName = '';
      if (invite.orgId) {
        const org = await Organization.findById(invite.orgId);
        if (org) orgName = org.name;
      }

      return res.json({
        id: invite._id,
        email: invite.email,
        role: invite.role,
        status: invite.status,
        org_id: invite.orgId,
        programme_id: invite.programmeId,
        org_name: orgName,
        expires_at: invite.expiresAt ? invite.expiresAt.toISOString() : null
      });
    }

    if (name === 'accept_invitation') {
      const token = params._token || params.token;
      const invite = await Invitation.findOne({ token, status: 'pending' });
      if (!invite) return res.status(400).json({ error: 'Invalid or expired invitation' });

      if (invite.orgId && currentUserId) {
        const existing = await OrgMember.findOne({ orgId: invite.orgId, userId: currentUserId });
        if (!existing) {
          const memberId = crypto.randomUUID();
          await OrgMember.create({
            _id: memberId,
            orgId: invite.orgId,
            userId: currentUserId,
            role: invite.role
          });
        }
      } else if (invite.programmeId && currentUserId) {
        const existing = await ProgrammeTeam.findOne({ programmeId: invite.programmeId, userId: currentUserId });
        if (existing) {
          existing.status = 'accepted';
          if (invite.role) existing.role = invite.role as any;
          await existing.save();
        } else {
          const teamId = crypto.randomUUID();
          await ProgrammeTeam.create({
            _id: teamId,
            programmeId: invite.programmeId,
            userId: currentUserId,
            role: invite.role,
            status: 'accepted'
          });
        }
      }

      invite.status = 'accepted';
      await invite.save();
      return res.json({ success: true });
    }

    if (name === 'get_lms_notification_recipients') {
      const programmeId = params.p_programme_id || params.programme_id;
      const team = await ProgrammeTeam.find({
        programmeId,
        status: 'accepted',
        role: { $in: ['programme_manager', 'mentor', 'client_admin', 'evaluator', 'screener'] }
      });
      const userIds = team.map(t => t.userId);
      const profiles = await UserProfile.find({ _id: { $in: userIds } });
      const emails = profiles.map(p => p.email).filter(Boolean);
      return res.json(emails);
    }

    return res.status(400).json({ error: `RPC procedure '${name}' not implemented` });
  } catch (err) {
    next(err);
  }
});

export default router;
