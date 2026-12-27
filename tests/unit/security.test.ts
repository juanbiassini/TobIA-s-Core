import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, maskApiKey, normalizeApiKey } from "@/lib/security/crypto";
import { isDisposableEmail, isValidEmailFormat } from "@/lib/security/disposable-emails";
import { evaluatePasswordStrength } from "@/lib/security/password";

describe("AES-256-GCM BYOK encryption", () => {
  const key = Buffer.alloc(32, 7).toString("base64");

  it("encrypts and decrypts both AQ. authorization keys and classic secrets losslessly", () => {
    for (const secret of [
      "AQ.Ab8FakeUnitTestAuthorizationKey1234567890abcdefWXYZ",
      "AIzaSyFakeKeyForUnitTest1234567890",
    ]) {
      const encrypted = encryptSecret(secret, key);
      expect(encrypted.startsWith("v1:")).toBe(true);
      expect(encrypted).not.toContain(secret);
      expect(decryptSecret(encrypted, key)).toBe(secret);
    }
  });

  it("rejects tampered ciphertext", () => {
    const encrypted = encryptSecret("super-secret-value", key);
    const parts = encrypted.split(":");
    parts[3] = Buffer.from("tampered-data").toString("base64");
    expect(() => decryptSecret(parts.join(":"), key)).toThrow();
  });

  it("normalizes surrounding quotes and masks AQ. and classic API keys safely", () => {
    expect(normalizeApiKey('  "AQ.Ab8FakeUnitTestKey1234567890WXYZ" \n')).toBe(
      "AQ.Ab8FakeUnitTestKey1234567890WXYZ",
    );
    expect(maskApiKey("AQ.Ab8FakeUnitTestKey1234567890WXYZ")).toBe("AQ.Ab8••••WXYZ");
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

describe("Gemini Authorization Key (AQ.) & 2026–2027 Free Tier model routing", async () => {
  const {
    detectGeminiKeyFormat,
    normalizeGeminiModelId,
    markModelCandidateThrottled,
    isModelCandidateThrottled,
    resetModelCooldownsForTests,
  } = await import("@/lib/ai/provider");

  it("detects new AQ. authorization keys and classic restricted AIza keys", () => {
    expect(detectGeminiKeyFormat("AQ.Ab8FakeUnitTestKey1234567890abcdefWXYZ")).toBe("authorization_aq");
    expect(detectGeminiKeyFormat('"AQ.Ab8FakeUnitTestKey1234567890abcdefWXYZ"')).toBe("authorization_aq");
    expect(detectGeminiKeyFormat("AIzaSyFakeKeyForUnitTest1234567890")).toBe("standard_aiza");
    expect(detectGeminiKeyFormat("")).toBe("none");
  });

  it("automatically upgrades deprecated gemini-2.5 and gemini-2.0 models to active Free Tier models", () => {
    expect(normalizeGeminiModelId("gemini-2.5-flash", "fast")).toBe("gemini-3.5-flash-lite");
    expect(normalizeGeminiModelId("models/gemini-2.0-flash", "fast")).toBe("gemini-3.5-flash-lite");
    expect(normalizeGeminiModelId("gemini-2.5-pro", "pro")).toBe("gemini-4-hydrogen");
    expect(normalizeGeminiModelId("gemini-4-argon", "pro")).toBe("gemini-4-hydrogen");
    expect(normalizeGeminiModelId("gemini-helium", "fast")).toBe("gemini-helium");
    expect(normalizeGeminiModelId("gemini-4-hydrogen", "pro")).toBe("gemini-4-hydrogen");
  });

  it("tracks throttled model cooldowns and clears them cleanly", async () => {
    resetModelCooldownsForTests();
    const candidate = { source: "platform" as const, provider: "gemini" as const, modelId: "gemini-4-hydrogen" };
    expect(isModelCandidateThrottled(candidate)).toBe(false);
    markModelCandidateThrottled(candidate, 60_000);
    expect(isModelCandidateThrottled(candidate)).toBe(true);
    markModelCandidateThrottled(candidate, -1);
    expect(isModelCandidateThrottled(candidate)).toBe(false);
    markModelCandidateThrottled(candidate, 60_000);
    resetModelCooldownsForTests();
    expect(isModelCandidateThrottled(candidate)).toBe(false);
  });
});

describe("Resend API key detection & sanitization", async () => {
  const { detectResendKeyFormat } = await import("@/lib/email");

  it("detects re_ keys, strips wrapping quotes, and handles empty values", () => {
    expect(detectResendKeyFormat("re_FakeUnitTestKey123456")).toBe("resend_re");
    expect(detectResendKeyFormat(' "re_FakeUnitTestKey123456" \n')).toBe("resend_re");
    expect(detectResendKeyFormat("")).toBe("none");
    expect(detectResendKeyFormat(null)).toBe("none");
  });
});
