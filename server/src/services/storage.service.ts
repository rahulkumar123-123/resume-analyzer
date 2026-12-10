import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { env } from "../lib/env";
import { prisma } from "../lib/prisma";

// Files stay private: they are only read back through the authenticated API.
// With R2 configured they go to R2. Otherwise they are stored in the database,
// which needs no extra account (fine for a small app; resumes are capped at 5 MB).
const useR2 = Boolean(env.r2.accountId && env.r2.accessKeyId && env.r2.secretAccessKey && env.r2.bucket);

const s3 = useR2
  ? new S3Client({
      region: "auto",
      endpoint: `https://${env.r2.accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: env.r2.accessKeyId, secretAccessKey: env.r2.secretAccessKey },
    })
  : null;

export async function uploadFile(buffer: Buffer, contentType: string, folder: "resumes" | "images") {
  const key = `${folder}/${randomUUID()}`;
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: env.r2.bucket, Key: key, Body: buffer, ContentType: contentType }));
  } else {
    await prisma.storedFile.create({ data: { key, contentType, data: buffer } });
  }
  return key;
}

export async function downloadFile(key: string): Promise<Buffer> {
  if (s3) {
    const result = await s3.send(new GetObjectCommand({ Bucket: env.r2.bucket, Key: key }));
    return Buffer.from(await result.Body!.transformToByteArray());
  }
  const file = await prisma.storedFile.findUnique({ where: { key } });
  if (!file) throw new Error(`Stored file ${key} not found`);
  return Buffer.from(file.data);
}

export async function deleteFile(key: string) {
  if (s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.r2.bucket, Key: key }));
  } else {
    await prisma.storedFile.deleteMany({ where: { key } });
  }
}
