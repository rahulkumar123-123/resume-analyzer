import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

// Cloudflare R2 is S3-compatible, so we just point the AWS SDK at R2's endpoint
const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
  },
});

const BUCKET = process.env.R2_BUCKET as string;
const PUBLIC_URL = process.env.R2_PUBLIC_URL as string;

/**
 * Uploads a file buffer to R2 under a namespaced key and returns
 * both the storage key (for deletion later) and its public URL.
 */
export async function uploadFile(
  buffer: Buffer,
  contentType: string,
  folder: "pdfs" | "images"
): Promise<{ key: string; url: string }> {
  const key = `${folder}/${randomUUID()}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );

  return { key, url: `${PUBLIC_URL}/${key}` };
}

export async function deleteFile(key: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}
