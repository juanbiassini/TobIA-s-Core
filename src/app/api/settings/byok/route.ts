import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { userApiKey } from "@/db/schema";
import { verifyGeminiApiKeyLive } from "@/lib/ai/provider";
import { encryptSecret, maskApiKey, normalizeApiKey } from "@/lib/security/crypto";
import { requireApiUser } from "@/lib/session";

const saveSchema = z.object({
  provider: z.enum(["gemini", "openai", "anthropic"]),
  apiKey: z.string().min(10).max(400),
});

export async function GET() {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const keys = await db
    .select({
      id: userApiKey.id,
      provider: userApiKey.provider,
      keyHint: userApiKey.keyHint,
      isActive: userApiKey.isActive,
      updatedAt: userApiKey.updatedAt,
    })
    .from(userApiKey)
    .where(eq(userApiKey.userId, session.user.id));

  return Response.json({ keys });
}

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = saveSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "API key inválida" }, { status: 400 });

  const cleanedKey = normalizeApiKey(parsed.data.apiKey);
  if (cleanedKey.length < 10) {
    return Response.json({ error: "API key demasiado corta o inválida." }, { status: 400 });
  }

  let verifiedModel: string | null = null;
  if (parsed.data.provider === "gemini") {
    const check = await verifyGeminiApiKeyLive(cleanedKey);
    if (!check.valid) {
      return Response.json(
        {
          error:
            "Google Gemini rechazó esta API key (verificá que sea una clave activa de Google AI Studio formato AQ.... y que no esté revocada).",
          reason: check.reason,
        },
        { status: 400 },
      );
    }
    verifiedModel = check.activeModel;
  }

  const encryptedKey = encryptSecret(cleanedKey);
  const keyHint = maskApiKey(cleanedKey);

  const [saved] = await db
    .insert(userApiKey)
    .values({
      id: nanoid(),
      userId: session.user.id,
      provider: parsed.data.provider,
      encryptedKey,
      keyHint,
      isActive: true,
    })
    .onConflictDoUpdate({
      target: [userApiKey.userId, userApiKey.provider],
      set: { encryptedKey, keyHint, isActive: true, updatedAt: new Date() },
    })
    .returning({
      id: userApiKey.id,
      provider: userApiKey.provider,
      keyHint: userApiKey.keyHint,
      isActive: userApiKey.isActive,
      updatedAt: userApiKey.updatedAt,
    });

  return Response.json({ key: saved, verifiedModel });
}

export async function DELETE(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider");
  if (!provider) return Response.json({ error: "Falta provider" }, { status: 400 });

  await db
    .delete(userApiKey)
    .where(and(eq(userApiKey.userId, session.user.id), eq(userApiKey.provider, provider)));

  return Response.json({ ok: true });
}
