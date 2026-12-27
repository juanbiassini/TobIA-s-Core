import { connection } from "next/server";
import {
  detectGeminiKeyFormat,
  getActivePlatformModels,
  verifyGeminiApiKeyLive,
} from "@/lib/ai/provider";
import { detectResendKeyFormat, verifyResendApiKeyLive } from "@/lib/email";
import { features, getPlatformGeminiApiKey, getResendApiKey } from "@/lib/env";

export async function GET(req: Request) {
  await connection();
  const { searchParams } = new URL(req.url);
  const shouldVerify = searchParams.get("verify") === "1";

  const platformKey = getPlatformGeminiApiKey();
  const resendKey = getResendApiKey();
  const base = {
    github: features.github,
    google: features.google,
    email: features.email,
    emailKeyFormat: detectResendKeyFormat(resendKey),
    ai: features.ai,
    aiKeyFormat: detectGeminiKeyFormat(platformKey),
    aiModels: getActivePlatformModels(),
    objectStorage: features.objectStorage,
  };

  if (!shouldVerify) {
    return Response.json(base);
  }

  const [aiVerification, emailVerification] = await Promise.all([
    verifyGeminiApiKeyLive(platformKey),
    verifyResendApiKeyLive(resendKey),
  ]);
  return Response.json({
    ...base,
    aiVerification,
    emailVerification,
  });
}
