import { S3Client, GetBucketCorsCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';

dotenv.config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
});

try {
  console.log('Retrieving CORS configuration for bucket:', process.env.AWS_S3_BUCKET_NAME);
  const data = await s3Client.send(new GetBucketCorsCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME
  }));
  console.log('CORS Configuration:', JSON.stringify(data.CORSRules, null, 2));
} catch (err) {
  console.error('Failed to get CORS configuration:', err.message || err);
}
