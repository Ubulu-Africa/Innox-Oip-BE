import mongoose from 'mongoose';
import { User } from './src/models/User.js';
import { UserProfile } from './src/models/UserProfile.js';
import { OrgMember } from './src/models/OrgMember.js';
import { ProgrammeTeam } from './src/models/ProgrammeTeam.js';
import { PlatformRole } from './src/models/PlatformRole.js';
import { Application } from './src/models/Application.js';

async function run() {
  await mongoose.connect('mongodb://localhost:27017/innox_oip');
  
  const targetUserId = "ea319c6d-766f-4350-811f-516cf31336f3";
  
  const up = await UserProfile.findById(targetUserId);
  console.log('UserProfile:', up ? up.toObject() : 'Not found');
  
  if (up) {
    const u = await User.findById(up._id);
    console.log('User:', u ? { _id: u._id, email: u.email, role: u.role } : 'Not found');
    
    const platformRole = await PlatformRole.findOne({ userId: up._id });
    console.log('PlatformRole:', platformRole ? platformRole.toObject() : 'None');
    
    const isPlatformAdmin = (u && (u.role === 'super_admin' || u.role === 'admin')) || !!platformRole;
    console.log('isPlatformAdmin:', isPlatformAdmin);

    const orgMemberships = await OrgMember.find({ userId: up._id });
    console.log('orgMemberships:', orgMemberships);
    const isOperator = orgMemberships.some(om => om.role === 'org_admin' || om.role === 'org_manager');
    const isClient = orgMemberships.some(om => om.role === 'client_admin');
    console.log('isOperator:', isOperator, 'isClient:', isClient);

    const hasTeamRole = await ProgrammeTeam.findOne({ userId: up._id });
    console.log('hasTeamRole:', hasTeamRole);
    const isTeamMember = !!hasTeamRole;
    console.log('isTeamMember:', isTeamMember);

    const hasApp = await Application.findOne({ applicantId: up._id, source: { $ne: 'imported' } });
    console.log('hasApp:', hasApp);
    const isApplicant = !!hasApp;
    console.log('isApplicant:', isApplicant);

    const summary = {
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
    };
    console.log('Summary output:', summary);
  }
  
  await mongoose.disconnect();
}

run().catch(console.error);
