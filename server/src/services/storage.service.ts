import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile, unlink } from "fs/promises";
import path from "path";
import { env } from "../lib/env";

// Files stay private: they are only read back through the authenticated API.
// With R2 configured they go to R2, otherwise to ./uploads (local development only).
const useR2 = Boolean(env.r2.accountId && env.r2.accessKeyId && env.r2.secretAccessKey && env.r2.bucket);

if (!useR2 && env.isProd) {
  throw new Error("R2 settings are required in production (the server disk is not permanent).");
}

const s3 = useR2
  ? new S3Client({
      region: "auto",
      endpoint: `https://${env.r2.accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: env.r2.accessKeyId, secretAccessKey: env.r2.secretAccessKey },
    })
  : null;

const localDir = path.resolve(process.cwd(), "uploads");
const localPath = (key: string) => path.join(localDir, key);

export async function uploadFile(buffer: Buffer, contentType: string, folder: "resumes" | "images") {
  const key = `${folder}/${randomUUID()}`;
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: env.r2.bucket, Key: key, Body: buffer, ContentType: contentType }));
  } else {
    await mkdir(path.dirname(localPath(key)), { recursive: true });
    await writeFile(localPath(key), buffer);
  }
  return key;
}

export async function downloadFile(key: string): Promise<Buffer> {
  if (!s3) return readFile(localPath(key));
  const result = await s3.send(new GetObjectCommand({ Bucket: env.r2.bucket, Key: key }));
  return Buffer.from(await result.Body!.transformToByteArray());
}

export async function deleteFile(key: string) {
  if (s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: env.r2.bucket, Key: key }));
  } else {
    await unlink(localPath(key)).catch(() => undefined);
  }
}
