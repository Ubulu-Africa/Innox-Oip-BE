import { Response, NextFunction } from 'express';
import { AdminService } from '../services/AdminService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const GrantAccessSchema = z.object({
  programmeId: z.string().uuid(),
  reason: z.string().min(5),
  durationHours: z.number().int().min(1).max(168) // max 1 week
});

export class AdminController {
  private adminService = new AdminService();

  public getAnalytics = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const analytics = await this.adminService.getAnalytics();
      res.status(200).json(analytics);
    } catch (error) {
      next(error);
    }
  };

  public getUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await this.adminService.listUsers();
      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  };

  public getOrgs = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const orgs = await this.adminService.listOrganizations();
      res.status(200).json(orgs);
    } catch (error) {
      next(error);
    }
  };

  public grantAccess = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = GrantAccessSchema.parse(req.body);
      const requestedBy = req.user!.id;
      const grant = await this.adminService.grantTemporaryAdminAccess(data.programmeId, requestedBy, data.reason, data.durationHours);
      res.status(201).json(grant);
    } catch (error) {
      next(error);
    }
  };

  public getAccessRequests = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const requests = await this.adminService.getAccessRequests();
      res.status(200).json(requests);
    } catch (error) {
      next(error);
    }
  };
}
