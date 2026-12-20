import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, maskApiKey } from "@/lib/security/crypto";
import { isDisposableEmail, isValidEmailFormat } from "@/lib/security/disposable-emails";
import { evaluatePasswordStrength } from "@/lib/security/password";

describe("AES-256-GCM BYOK encryption", () => {
  const key = Buffer.alloc(32, 7).toString("base64");

  it("encrypts and decrypts secrets losslessly", () => {
    const secret = "AIzaSyFakeKeyForUnitTest1234567890";
    const encrypted = encryptSecret(secret, key);
    expect(encrypted.startsWith("v1:")).toBe(true);
    expect(encrypted).not.toContain(secret);
    expect(decryptSecret(encrypted, key)).toBe(secret);
  });

  it("rejects tampered ciphertext", () => {
    const encrypted = encryptSecret("super-secret-value", key);
    const parts = encrypted.split(":");
    parts[3] = Buffer.from("tampered-data").toString("base64");
    expect(() => decryptSecret(parts.join(":"), key)).toThrow();
  });

  it("masks API keys safely", () => {
    expect(maskApiKey("AIzaSy1234567890WXYZ")).toBe("AIza••••WXYZ");
    expect(maskApiKey("short")).toBe("••••••••");
  });
});

describe("Email & Password security validation", () => {
  it("blocks disposable email domains and subdomains", () => {
    expect(isDisposableEmail("test@mailinator.com")).toBe(true);
    expect(isDisposableEmail("user@sub.yopmail.com")).toBe(true);
    expect(isDisposableEmail("dev@gmail.com")).toBe(false);
    expect(isDisposableEmail("hello@tobiascore.dev")).toBe(false);
  });

  it("validates strict email format", () => {
    expect(isValidEmailFormat("valid.user@example.com")).toBe(true);
    expect(isValidEmailFormat("not-an-email")).toBe(false);
    expect(isValidEmailFormat("a@b")).toBe(false);
  });

  it("enforces 10-char password complexity policy", () => {
    expect(evaluatePasswordStrength("short").isValid).toBe(false);
    expect(evaluatePasswordStrength("lowercaseonly123!").isValid).toBe(false);
    expect(evaluatePasswordStrength("ValidPass#2027").isValid).toBe(true);
    expect(evaluatePasswordStrength("ValidPass#2027").score).toBe(5);
  });
});
