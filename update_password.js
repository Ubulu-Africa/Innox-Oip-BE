import mongoose from 'mongoose';

async function run() {
  await mongoose.connect('mongodb://localhost:27017/innox_oip');
  
  const db = mongoose.connection.db;
  await db.collection('users').updateOne(
    { email: 'buka4chocksy@gmail.com' },
    { $set: { passwordHash: '$2b$10$twJ6wnKjd9Br2KTFhOj22u.rv2EBe/1hArOshCduc3cxoDgwFv9Nm' } }
  );
  console.log('Password hash restored successfully for Peter');
  
  await mongoose.disconnect();
}

run().catch(console.error);
