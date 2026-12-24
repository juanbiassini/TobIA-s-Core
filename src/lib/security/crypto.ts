import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function deriveKey(rawSecret?: string): Buffer {
  const source = rawSecret ?? env.ENCRYPTION_KEY;
  try {
    const decoded = Buffer.from(source, "base64");
    if (decoded.length === 32) return decoded;
  } catch {
    // Fall through to SHA-256 normalization
  }
  return createHash("sha256").update(source).digest();
}

/**
 * Encrypts a sensitive BYOK secret using AES-256-GCM.
 * Returns a versioned payload: `v1:<iv_b64>:<tag_b64>:<ciphertext_b64>`.
 */
export function encryptSecret(plaintext: string, rawSecret?: string): string {
  if (!plaintext) throw new Error("Cannot encrypt empty secret");
  const key = deriveKey(rawSecret);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

/**
 * Decrypts a versioned AES-256-GCM payload and verifies authenticity tag.
 */
export function decryptSecret(payload: string, rawSecret?: string): string {
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted payload format");
  }
  const [, ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, "base64");
  const authTag = Buffer.from(tagB64, "base64");
  const ciphertext = Buffer.from(dataB64, "base64");
  if (iv.length !== IV_LENGTH || authTag.length !== AUTH_TAG_LENGTH) {
    throw new Error("Invalid IV or auth tag length");
  }
  const key = deriveKey(rawSecret);
  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

/**
 * Cleans pasted API keys (trims whitespace, line breaks, and accidental surrounding quotes).
 */
export function normalizeApiKey(raw: string): string {
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Produces a safe, non-reversible display mask for an API key (supports new `AQ.Ab8...` Authorization keys and classic keys).
 */
export function maskApiKey(key: string): string {
  const trimmed = normalizeApiKey(key);
  if (trimmed.length <= 8) return "••••••••";
  if (trimmed.startsWith("AQ.") && trimmed.length > 12) {
    return `${trimmed.slice(0, 6)}••••${trimmed.slice(-4)}`;
  }
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}
