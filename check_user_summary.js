import mongoose from 'mongoose';

async function run() {
  await mongoose.connect('mongodb://localhost:27017/innox_oip');
  
  const db = mongoose.connection.db;
  const users = await db.collection('users').find({}).toArray();
  console.log('--- ALL USERS ---');
  console.log(users.map(u => ({ id: u._id, email: u.email, role: u.role, metadata: u.userMetadata })));
  
  const profiles = await db.collection('userprofiles').find({}).toArray();
  console.log('--- ALL PROFILES ---');
  console.log(profiles.map(p => ({ id: p._id, email: p.email, fullName: p.fullName })));
  
  await mongoose.disconnect();
}

run().catch(console.error);
