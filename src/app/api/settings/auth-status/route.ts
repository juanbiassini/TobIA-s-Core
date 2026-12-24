import { connection } from "next/server";
import {
  detectGeminiKeyFormat,
  getActivePlatformModels,
  verifyGeminiApiKeyLive,
} from "@/lib/ai/provider";
import { features, getPlatformGeminiApiKey } from "@/lib/env";

export async function GET(req: Request) {
  await connection();
  const { searchParams } = new URL(req.url);
  const shouldVerify = searchParams.get("verify") === "1";

  const platformKey = getPlatformGeminiApiKey();
  const base = {
    github: features.github,
    google: features.google,
    email: features.email,
    ai: features.ai,
    aiKeyFormat: detectGeminiKeyFormat(platformKey),
    aiModels: getActivePlatformModels(),
    objectStorage: features.objectStorage,
  };

  if (!shouldVerify) {
    return Response.json(base);
  }

  const verification = await verifyGeminiApiKeyLive(platformKey);
  return Response.json({
    ...base,
    aiVerification: verification,
  });
}
