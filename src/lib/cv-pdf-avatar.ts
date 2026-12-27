import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

function detectSupportedMime(buffer: Buffer): "image/png" | "image/jpeg" | null {
  if (buffer.length >= 4 && PNG_MAGIC.every((b, i) => buffer[i] === b)) {
    return "image/png";
  }
  if (buffer.length >= 3 && JPEG_MAGIC.every((b, i) => buffer[i] === b)) {
    return "image/jpeg";
  }
  return null;
}

/**
 * Safely resolves an avatar URL into a PNG/JPEG base64 data URI compatible with `@react-pdf/renderer`.
 * Returns `null` for unsupported image formats (e.g. WebP/GIF) or unreachable URLs so PDF generation never throws.
 */
export async function resolvePdfAvatarDataUri(
  avatarUrl?: string | null,
  fallbackOrigin?: string,
): Promise<string | null> {
  if (!avatarUrl || typeof avatarUrl !== "string") return null;
  let trimmed = avatarUrl.trim();
  if (!trimmed) return null;

  // 1. Inline data URI (check PNG/JPEG and verify magic bytes)
  if (trimmed.startsWith("data:")) {
    const match = /^data:(image\/(?:png|jpeg|jpg));base64,(.+)$/i.exec(trimmed);
    if (!match) return null;
    try {
      const buf = Buffer.from(match[2], "base64");
      const mime = detectSupportedMime(buf);
      if (!mime) return null;
      return `data:${mime};base64,${buf.toString("base64")}`;
    } catch {
      return null;
    }
  }

  // 2. Local static asset under public/ (/images/... or /uploads/...)
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/uploads/")) {
    try {
      const publicRoot = path.resolve(process.cwd(), "public");
      const candidate = path.resolve(publicRoot, trimmed.replace(/^\/+/, ""));
      if (!candidate.startsWith(publicRoot + path.sep)) {
        return null;
      }
      const buf = await readFile(candidate);
      const mime = detectSupportedMime(buf);
      if (!mime) return null;
      return `data:${mime};base64,${buf.toString("base64")}`;
    } catch {
      // On serverless runtimes (e.g. Vercel), public/ static assets are served from Edge CDN
      if (fallbackOrigin) {
        try {
          trimmed = new URL(trimmed, fallbackOrigin).toString();
        } catch {
          return null;
        }
      } else {
        return null;
      }
    }
  }

  // 3. Remote HTTPS URL (S3 / R2 / OAuth avatar / CDN fallback)
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
        return null;
      }
      const res = await fetch(parsed.toString(), { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      const arrayBuf = await res.arrayBuffer();
      if (arrayBuf.byteLength > 4 * 1024 * 1024) return null;
      const buf = Buffer.from(arrayBuf);
      const mime = detectSupportedMime(buf);
      if (!mime) return null;
      return `data:${mime};base64,${buf.toString("base64")}`;
    } catch {
      return null;
    }
  }

  return null;
}
