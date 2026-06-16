import { Queue } from 'bullmq';
import { connectRedis } from '../config/redis.js';

const connection = connectRedis();

export const emailQueue = new Queue('EmailNotificationQueue', {
  connection: connection as any,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000
    }
  }
});

export async function queueEmail(recipientEmail: string, templateName: string, templateData: Record<string, any>, subject?: string) {
  return emailQueue.add('send_email', {
    recipientEmail,
    templateName,
    templateData,
    subject
  });
}
