import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';

export class UploadService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor() {
    this.s3Client = new S3Client({
      region: process.env.AWS_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock_key',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock_secret'
      }
    });
    this.bucketName = process.env.AWS_S3_BUCKET_NAME || 'innox-oip-documents';
  }

  public async getPresignedUploadUrl(fileName: string, fileType: string, folder = 'documents'): Promise<{ uploadUrl: string; storagePath: string; publicUrl: string }> {
    const fileExtension = fileName.split('.').pop() || '';
    const uniqueFileName = `${crypto.randomUUID()}.${fileExtension}`;
    const storagePath = `${folder}/${uniqueFileName}`;

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: storagePath,
      ContentType: fileType
    });

    // Generate url valid for 15 minutes (900 seconds)
    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 900 });

    const region = process.env.AWS_REGION || 'us-east-1';
    const publicUrl = `https://${this.bucketName}.s3.${region}.amazonaws.com/${storagePath}`;

    return {
      uploadUrl,
      storagePath,
      publicUrl
    };
  }
}
