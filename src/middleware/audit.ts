import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.js';
import { ActivityLog } from '../models/ActivityLog.js';
import crypto from 'crypto';

export function auditLogger(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  // Only audit mutations (POST, PUT, DELETE)
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const originalSend = res.send;

    res.send = function (body): Response {
      // Restore standard send
      res.send = originalSend;
      const response = res.send(body);

      // Perform asynchronous log write to avoid blocking HTTP response delivery
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const userId = req.user?.id;
        const orgId = req.params.orgId || req.body.orgId;
        const programmeId = req.params.programmeId || req.params.id || req.body.programmeId;

        const action = `${req.method} ${req.originalUrl}`;
        const id = crypto.randomUUID();

        ActivityLog.create({
          _id: id,
          orgId,
          programmeId,
          userId,
          action,
          entityType: req.originalUrl.split('/')[2] || 'unknown',
          metadata: {
            queryParams: req.query,
            responseStatus: res.statusCode,
            ip: req.ip
          }
        }).catch((err) => {
          console.error('Failed to write activity audit log:', err);
        });
      }

      return response;
    };
  }

  next();
}
