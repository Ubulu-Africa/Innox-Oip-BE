import { S3Client, ListBucketsCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

console.log('AWS_REGION:', process.env.AWS_REGION);
console.log('AWS_S3_BUCKET_NAME:', process.env.AWS_S3_BUCKET_NAME);
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID);

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
});

try {
  console.log('Testing S3 credentials via listBuckets...');
  const data = await s3Client.send(new ListBucketsCommand({}));
  console.log('Buckets list success:', data.Buckets?.map(b => b.Name));
} catch (err) {
  console.error('ListBuckets failed:', err);
}

try {
  console.log('Testing PUT object to bucket:', process.env.AWS_S3_BUCKET_NAME);
  const res = await s3Client.send(new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: 'test-write-file.txt',
    Body: 'This is a test write from agent',
    ContentType: 'text/plain'
  }));
  console.log('PUT object success:', res);
} catch (err) {
  console.error('PUT object failed:', err);
}
