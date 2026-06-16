import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.js';
import { OrgMember } from '../models/OrgMember.js';
import { ProgrammeTeam } from '../models/ProgrammeTeam.js';
import { connectRedis } from '../config/redis.js';

const redis = connectRedis();

// Platform-level role check (super_admin, admin)
export function requirePlatformRole(roles: Array<'super_admin' | 'admin' | 'user'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient platform privileges' });
      return;
    }

    next();
  };
}

// Organization member checks
export function requireOrgMember(allowedRoles: string[]) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { orgId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Platform admins bypass membership checks
    if (req.user?.role === 'super_admin' || req.user?.role === 'admin') {
      next();
      return;
    }

    try {
      const cacheKey = `user:${userId}:org:${orgId}`;
      let role = await redis.get(cacheKey);

      if (!role) {
        const member = await OrgMember.findOne({ orgId, userId });
        if (member) {
          role = member.role;
          await redis.setex(cacheKey, 300, role); // cache role for 5 minutes
        }
      }

      if (!role || !allowedRoles.includes(role)) {
        res.status(403).json({ error: 'Forbidden: You do not belong to this organization or have incorrect permissions' });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Internal server error resolving permissions' });
    }
  };
}

// Programme team member checks
export function requireProgrammeAccess(allowedRoles: string[]) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const { id: programmeId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (req.user?.role === 'super_admin' || req.user?.role === 'admin') {
      next();
      return;
    }

    try {
      const cacheKey = `user:${userId}:programme:${programmeId}`;
      let role = await redis.get(cacheKey);

      if (!role) {
        const member = await ProgrammeTeam.findOne({ programmeId, userId });
        if (member) {
          role = member.role;
          await redis.setex(cacheKey, 300, role);
        }
      }

      if (!role || !allowedRoles.includes(role)) {
        res.status(403).json({ error: 'Forbidden: Insufficient privileges for this programme' });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({ error: 'Internal server error resolving permissions' });
    }
  };
}
