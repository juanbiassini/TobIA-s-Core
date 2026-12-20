import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { nanoid } from "nanoid";
import { env, features } from "@/lib/env";

const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".pdf", ".docx"]);

function sanitizeFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : ".bin";
  const base = path
    .basename(filename, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .slice(0, 48);
  return `${nanoid(10)}-${base || "file"}${safeExt}`;
}

export async function uploadFile(input: {
  buffer: Buffer;
  filename: string;
  contentType: string;
  folder: "avatars" | "evidences" | "cvs";
}): Promise<{ url: string; key: string; storage: "s3" | "local" | "inline" }> {
  const safeName = sanitizeFilename(input.filename);
  const key = `${input.folder}/${safeName}`;

  if (features.objectStorage && env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY) {
    const client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });
    await client.send(
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: key,
        Body: input.buffer,
        ContentType: input.contentType,
      }),
    );
    const baseUrl = (env.S3_PUBLIC_URL ?? `${env.S3_ENDPOINT}/${env.S3_BUCKET}`).replace(/\/$/, "");
    return { url: `${baseUrl}/${key}`, key, storage: "s3" };
  }

  // On read-only serverless filesystems (e.g. Vercel without S3 configured), fall back to a data URL
  if (process.env.VERCEL === "1") {
    return {
      url: `data:${input.contentType};base64,${input.buffer.toString("base64")}`,
      key,
      storage: "inline",
    };
  }

  // Local filesystem fallback (served via /uploads/<folder>/<file>)
  try {
    const targetDir = path.join(process.cwd(), "public", "uploads", input.folder);
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, safeName), input.buffer);
    return { url: `/uploads/${key}`, key, storage: "local" };
  } catch {
    return {
      url: `data:${input.contentType};base64,${input.buffer.toString("base64")}`,
      key,
      storage: "inline",
    };
  }
}
