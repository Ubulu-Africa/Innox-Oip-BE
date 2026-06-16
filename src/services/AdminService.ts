import { User } from '../models/User.js';
import { UserProfile } from '../models/UserProfile.js';
import { Organization } from '../models/Organization.js';
import { Programme } from '../models/Programme.js';
import { Application } from '../models/Application.js';
import { AdminAccessGrant } from '../models/AdminAccessGrant.js';
import crypto from 'crypto';

export class AdminService {
  public async getAnalytics() {
    const totalUsers = await User.countDocuments();
    const totalOrgs = await Organization.countDocuments();
    const totalProgrammes = await Programme.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Group applications by status for ratio aggregation
    const appsByStatus = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    return {
      stats: {
        totalUsers,
        totalOrgs,
        totalProgrammes,
        totalApplications
      },
      applicationsStatusDistribution: appsByStatus.reduce((acc: Record<string, number>, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {})
    };
  }

  public async listUsers() {
    return UserProfile.find().sort({ createdAt: -1 });
  }

  public async listOrganizations() {
    return Organization.find().sort({ createdAt: -1 });
  }

  public async grantTemporaryAdminAccess(programmeId: string, requestedBy: string, reason: string, durationHours: number) {
    const id = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + durationHours * 3600 * 1000);

    const grant = new AdminAccessGrant({
      _id: id,
      programmeId,
      requestedBy,
      reason,
      requestedDurationHours: durationHours,
      status: 'approved', // Auto-approved for platform administrators
      expiresAt
    });

    await grant.save();
    return grant;
  }

  public async getAccessRequests() {
    return AdminAccessGrant.find().populate('programmeId').populate('requestedBy').sort({ createdAt: -1 });
  }
}
