import { S3Client, PutBucketCorsCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';

dotenv.config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
});

const corsRules = [
  {
    AllowedHeaders: ['*'],
    AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
    AllowedOrigins: [
      'http://localhost:8080',
      'http://localhost:5173',
      'http://localhost:3000',
      'https://admin-pitch2win.innox.africa',
      'https://bootcamp-pitch2win.innox.africa',
      'https://bootcamp-pitch2win-subdomain-staging.dex9fhr2noq2j.amplifyapp.com',
      'https://staging.d379a71fqchsmv.amplifyapp.com',
      'https://bgis.innox.africa',
      'https://evaluator-bgis.innox.africa',
      'https://evaluator.d379a71fqchsmv.amplifyapp.com'
    ],
    ExposeHeaders: ['ETag', 'x-amz-request-id', 'x-amz-id-2'],
    MaxAgeSeconds: 3000
  }
];

try {
  console.log('Updating CORS configuration for bucket:', process.env.AWS_S3_BUCKET_NAME);
  await s3Client.send(new PutBucketCorsCommand({
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    CORSConfiguration: {
      CORSRules: corsRules
    }
  }));
  console.log('CORS Configuration updated successfully!');
} catch (err) {
  console.error('Failed to update CORS configuration:', err.message || err);
}
