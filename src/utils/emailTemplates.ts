const SITE_URL = process.env.SITE_URL || 'https://innoxoip.lovable.app';

function wrapper(title: string, contentHtml: string, unsubscribeUrl?: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="background-color: #f6f9fc; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; -webkit-font-smoothing: antialiased;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f6f9fc; padding: 40px 0;">
    <tr>
      <td align="center">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); overflow: hidden;">
          <!-- Header Accent -->
          <tr>
            <td style="background-color: #2b3d4f; height: 6px;"></td>
          </tr>
          <!-- Body Content -->
          <tr>
            <td style="padding: 40px 32px 32px 32px;">
              ${contentHtml}
              
              <!-- Footer Section -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 32px; border-top: 1px solid #e5e7eb; padding-top: 24px;">
                <tr>
                  <td style="color: #999999; font-size: 13px; line-height: 1.6;">
                    Best regards,<br>
                    <strong>The InnoX Team</strong>
                  </td>
                </tr>
                <tr>
                  <td style="color: #999999; font-size: 12px; line-height: 1.5; padding-top: 12px;">
                    <a href="${SITE_URL}/terms" style="color: #999999; text-decoration: underline;">Terms of Service</a> &middot; 
                    <a href="${SITE_URL}/privacy" style="color: #999999; text-decoration: underline;">Privacy Policy</a>
                    ${unsubscribeUrl ? ` &middot; <a href="${unsubscribeUrl}" style="color: #999999; text-decoration: underline;">Unsubscribe</a>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export interface RenderedEmail {
  subject: string;
  html: string;
}

export function compileEmail(templateName: string, templateData: Record<string, any>, unsubscribeToken?: string): RenderedEmail {
  const d = templateData || {};
  const unsubscribeUrl = unsubscribeToken ? `${SITE_URL}/unsubscribe?token=${unsubscribeToken}` : undefined;

  let subject = 'New Update from InnoX';
  let bodyHtml = '';

  switch (templateName) {
    case 'password-reset':
      subject = 'Reset your InnoX Password';
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Password Reset Request</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Hello ${d.contactName || 'there'}, we received a request to reset your password for your InnoX account.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Click the button below to set a new password. This link will expire in 1 hour.
        </p>
        ${d.resetUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.resetUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Reset Password</a>
            </td>
          </tr>
        </table>
        ` : ''}
        <p style="font-size: 13px; color: #888888; line-height: 1.5; margin: 0 0 16px 0;">
          If you did not request a password reset, please ignore this email or contact support if you have concerns.
        </p>
      `;
      break;

    case 'welcome-verification':
      subject = 'Verify your InnoX Account';
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Welcome to InnoX!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Thank you for signing up, ${d.contactName || 'there'}. Please confirm your email address to activate your account.
        </p>
        ${d.verificationUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.verificationUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Verify Email Address</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'access-request-confirmation':
      subject = 'Your InnoX access request has been received';
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Thank you, ${d.contactName || 'there'}!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          We have received your access request${d.orgName ? ` for "${d.orgName}"` : ''}${d.selectedTier ? ` on the ${d.selectedTier} plan` : ''}.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Our team will review your request and get back to you shortly. You'll receive a notification once your access has been approved.
        </p>
      `;
      break;

    case 'admin-access-request-notification':
      subject = `New access request: ${d.orgName || 'Unknown org'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">New Access Request</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          A new operator access request has been submitted for review:
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Requester:</strong> ${d.contactName || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Email:</strong> ${d.contactEmail || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Organization:</strong> ${d.orgName || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Tier:</strong> ${d.selectedTier || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Location:</strong> ${[d.city, d.country].filter(Boolean).join(', ') || 'N/A'}</td></tr>
        </table>
      `;
      break;

    case 'team-invitation':
      subject = `You've been invited to join ${d.orgName || 'an organization'} on InnoX`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">You're Invited!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 16px 0;">
          ${d.inviterName ? `${d.inviterName} has invited you` : 'You have been invited'} to join
          ${d.orgName ? ` "${d.orgName}"` : ' their organization'} on InnoX
          ${d.role ? ` as a ${d.role}` : ''}.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 16px 0;">
          Click the button below to accept the invitation and get started.
        </p>
        ${d.acceptUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.acceptUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Accept Invitation</a>
            </td>
          </tr>
        </table>
        ` : ''}
        <p style="font-size: 13px; color: #888888; line-height: 1.5; margin: 0 0 16px 0;">
          If you don't have an account yet, you'll be asked to create one first.
        </p>
      `;
      break;

    case 'programme-team-invitation':
      subject = `You've been invited to join the ${d.programmeName || 'programme'} team on InnoX`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">You're Invited!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 16px 0;">
          ${d.inviterName ? `${d.inviterName} has invited you` : 'You have been invited'} to join the team for
          <strong>${d.programmeName || 'a programme'}</strong>${d.orgName ? ` at "${d.orgName}"` : ''} on InnoX
          ${d.role ? ` as a ${d.role}` : ''}.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 16px 0;">
          Click the button below to accept the invitation and access the programme dashboard.
        </p>
        ${d.acceptUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.acceptUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Accept Invitation</a>
            </td>
          </tr>
        </table>
        ` : ''}
        <p style="font-size: 13px; color: #888888; line-height: 1.5; margin: 0 0 16px 0;">
          If you don't have an account yet, you'll be asked to create one first.
        </p>
      `;
      break;

    case 'access-request-approved':
      subject = 'Your InnoX access request has been approved!';
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Congratulations, ${d.contactName || 'there'}!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Your access request${d.orgName ? ` for "${d.orgName}"` : ''} has been <strong>approved</strong>. Your organization is now set up on InnoX and you've been assigned as the administrator.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You can now sign in to start creating and managing your programmes.
        </p>
        ${d.loginUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.loginUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Go to Dashboard</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'access-request-rejected':
      subject = 'Update on your InnoX access request';
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Hello, ${d.contactName || 'there'}</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Thank you for your interest in InnoX. We have reviewed your access request${d.orgName ? ` for "${d.orgName}"` : ''}.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Unfortunately, we are unable to approve your request at this time.
        </p>
        ${d.feedback ? `
        <div style="background-color: #f8fafc; border-left: 4px solid #cbd5e1; padding: 16px; margin: 20px 0; font-style: italic; color: #475569; font-size: 14px;">
          "${d.feedback}"
        </div>
        ` : ''}
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          If you have any questions or believe this was a mistake, feel free to reply directly to this email.
        </p>
      `;
      break;

    case 'application-submitted':
      subject = `Application submitted successfully for ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Application Received!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Your application for <strong>${d.programmeName || 'the programme'}</strong> has been submitted successfully.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          We appreciate the time you took to apply. The programme operators will review your application, and we will update you on any status updates or steps forward.
        </p>
        ${d.portalUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.portalUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">View Portal</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'application-selected':
      subject = `Congratulations! Your application has been selected for ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Congratulations, ${d.contactName || 'there'}!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          We are thrilled to inform you that your application for <strong>${d.programmeName || 'the programme'}</strong> has been <strong>selected</strong>!
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          The programme managers will reach out to you with details on the next steps, scheduling, and onboarding.
        </p>
        ${d.feedback ? `
        <div style="background-color: #f8fafc; border-left: 4px solid #10b981; padding: 16px; margin: 20px 0; color: #1e293b; font-size: 14px;">
          <strong style="display: block; margin-bottom: 4px; color: #0f766e;">Message from the Programme Team:</strong>
          "${d.feedback}"
        </div>
        ` : ''}
        ${d.portalUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.portalUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">View Application Portal</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'application-waitlisted':
      subject = `Update regarding your application for ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Hello, ${d.contactName || 'there'}</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          We would like to update you on your application status for <strong>${d.programmeName || 'the programme'}</strong>.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Your application has been placed on the <strong>waitlist</strong>. While we have received a large volume of exceptional applications, we will notify you immediately if a spot becomes available.
        </p>
        ${d.feedback ? `
        <div style="background-color: #f8fafc; border-left: 4px solid #f59e0b; padding: 16px; margin: 20px 0; color: #1e293b; font-size: 14px;">
          <strong style="display: block; margin-bottom: 4px; color: #b45309;">Message from the Programme Team:</strong>
          "${d.feedback}"
        </div>
        ` : ''}
        ${d.portalUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.portalUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">View Application Portal</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'application-rejected':
      subject = `Update regarding your application for ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Hello, ${d.contactName || 'there'}</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Thank you for applying for <strong>${d.programmeName || 'the programme'}</strong>. We appreciate the time and effort you invested in your submission.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          After a thorough evaluation, we regret to inform you that your application was not selected for this cohort.
        </p>
        ${d.feedback ? `
        <div style="background-color: #f8fafc; border-left: 4px solid #ef4444; padding: 16px; margin: 20px 0; color: #1e293b; font-size: 14px;">
          <strong style="display: block; margin-bottom: 4px; color: #b91c1c;">Feedback from the Programme Team:</strong>
          "${d.feedback}"
        </div>
        ` : ''}
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          We encourage you to apply for future cohorts or programmes, and wish you the absolute best.
        </p>
      `;
      break;

    case 'deadline-reminder':
      subject = `Reminder: ${d.programmeName || 'InnoX'} application deadline is approaching`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Deadline Approaching!</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          This is a friendly reminder that the application deadline for <strong>${d.programmeName || 'the programme'}</strong> is approaching soon.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Please make sure you submit your draft application before:
        </p>
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; color: #92400e; padding: 12px 16px; border-radius: 6px; font-size: 15px; font-weight: bold; margin: 0 0 24px 0; text-align: center;">
          ${d.deadline || 'Closing Date'}
        </div>
        ${d.portalUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.portalUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Complete Your Application</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'screening-assignment':
      subject = `New screening assignment: ${d.applicationTitle || 'Application'} — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Screening Assignment</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You have been assigned to screen a new application for <strong>${d.programmeName || 'the programme'}</strong>.
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Application:</strong> ${d.applicationTitle || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Programme:</strong> ${d.programmeName || 'N/A'}</td></tr>
        </table>
        ${d.screeningUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.screeningUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Review & Score</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'evaluation-assignment':
      subject = `New evaluation assignment: ${d.applicationTitle || 'Application'} — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Evaluation Assignment</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You have been assigned to evaluate a selected application for <strong>${d.programmeName || 'the programme'}</strong>.
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Application:</strong> ${d.applicationTitle || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Programme:</strong> ${d.programmeName || 'N/A'}</td></tr>
        </table>
        ${d.evaluationUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.evaluationUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Review & Score</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'mentor-match-assignment':
      subject = `New mentorship match for ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">New Mentorship Match</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You have a new mentorship match for the cohort: <strong>${d.programmeName || 'the programme'}</strong>.
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Mentor:</strong> ${d.mentorName || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Mentee/Participant:</strong> ${d.menteeName || 'N/A'}</td></tr>
        </table>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You can now message each other and schedule check-in sessions.
        </p>
        ${d.chatUrl ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.chatUrl}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Go to Chat</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-new-content':
      subject = `New Content Available — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">New Content Released</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          A new module / content item has been published for <strong>${d.programmeName || 'the programme'}</strong>.
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Title:</strong> ${d.moduleTitle || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Type:</strong> ${d.moduleType || 'N/A'}</td></tr>
          ${d.dueDate ? `<tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Due Date:</strong> ${d.dueDate}</td></tr>` : ''}
        </table>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Open LMS Module</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-submission-instant':
      subject = `New Submission — ${d.moduleTitle || 'Module'} — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">New Assignment Submission</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          A participant has submitted their work for review:
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Participant:</strong> ${d.participantName || 'N/A'}</td></tr>
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Module:</strong> ${d.moduleTitle || 'N/A'}</td></tr>
        </table>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Grade Submission</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-grade-published':
      subject = `Your Submission Has Been Graded — ${d.moduleTitle || 'Module'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Grade Published</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Your submission for <strong>${d.moduleTitle || 'the module'}</strong> has been reviewed and graded:
        </p>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 0 0 20px 0;">
          <tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Grade / Score:</strong> ${d.grade || 'N/A'}</td></tr>
          ${d.feedback ? `<tr><td style="font-size: 14px; color: #475569; padding: 4px 0;"><strong>Feedback:</strong> "${d.feedback}"</td></tr>` : ''}
        </table>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">View Feedback</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-deadline-extended':
      subject = `Deadline Updated — ${d.moduleTitle || 'Module'} — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Deadline Updated</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          The deadline to submit your work for <strong>${d.moduleTitle || 'the module'}</strong> has been updated.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Your new submission deadline is:
        </p>
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; color: #92400e; padding: 12px 16px; border-radius: 6px; font-size: 15px; font-weight: bold; margin: 0 0 24px 0; text-align: center;">
          ${d.newDeadline || 'Updated Date'}
        </div>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">View LMS Module</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-deadline-reminder':
      subject = `Reminder: ${d.moduleTitle || 'Module'} Due Tomorrow — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Reminder: Task Due Tomorrow</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          This is a reminder that your task for <strong>${d.moduleTitle || 'the module'}</strong> is due tomorrow.
        </p>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          Please ensure you submit your work on time:
        </p>
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; color: #92400e; padding: 12px 16px; border-radius: 6px; font-size: 15px; font-weight: bold; margin: 0 0 24px 0; text-align: center;">
          ${d.dueDate || 'Due Date'}
        </div>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Open Assignment</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    case 'lms-submission-digest':
      subject = `${d.count || 0} New Submissions — ${d.programmeName || 'InnoX'}`;
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">Daily LMS Submissions</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          There have been <strong>${d.count || 0} new LMS submissions</strong> over the last 24 hours:
        </p>
        <table border="0" cellpadding="8" cellspacing="0" width="100%" style="border-collapse: collapse; margin: 0 0 24px 0;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 2px solid #e2e8f0;">
              <th align="left" style="font-size: 13px; color: #475569; font-weight: bold; padding: 8px;">Participant</th>
              <th align="left" style="font-size: 13px; color: #475569; font-weight: bold; padding: 8px;">Module</th>
              <th align="left" style="font-size: 13px; color: #475569; font-weight: bold; padding: 8px;">Time</th>
            </tr>
          </thead>
          <tbody>
            ${(d.rows || []).map((row: any) => `
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="font-size: 13px; color: #334155; padding: 8px;">${row.participantName || 'N/A'}</td>
                <td style="font-size: 13px; color: #334155; padding: 8px;">${row.moduleTitle || 'N/A'}</td>
                <td style="font-size: 13px; color: #64748b; padding: 8px;">${row.submittedAt || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        ${d.url ? `
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 28px 0; text-align: center;">
          <tr>
            <td>
              <a href="${d.url}" style="background-color: #2b3d4f; color: #ffffff; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: bold; text-decoration: none; display: inline-block;">Go to LMS Grading</a>
            </td>
          </tr>
        </table>
        ` : ''}
      `;
      break;

    default:
      bodyHtml = `
        <h1 style="font-size: 22px; font-weight: bold; color: #2b3d4f; margin: 0 0 20px 0;">InnoX Notification</h1>
        <p style="font-size: 15px; color: #55575d; line-height: 1.6; margin: 0 0 20px 0;">
          You have a new update in your InnoX workspace:
        </p>
        <div style="background-color: #f8fafc; padding: 16px; border-radius: 6px; margin: 0 0 20px 0;">
          <code>${JSON.stringify(d)}</code>
        </div>
      `;
  }

  const finalHtml = wrapper(subject, bodyHtml, unsubscribeUrl);

  return { subject, html: finalHtml };
}
