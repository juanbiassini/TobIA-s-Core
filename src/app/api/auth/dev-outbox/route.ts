import { desc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { devOutbox } from "@/db/schema";
import { features } from "@/lib/env";

/**
 * Local / CI-only verification outbox reader for deterministic E2E testing.
 * Strictly returns HTTP 404 on Vercel, when Resend email delivery is configured,
 * or for any non-loopback request host.
 */
export async function GET(req: Request) {
  await connection();
  const url = new URL(req.url);
  const host = url.hostname.toLowerCase();
  const isLoopback = host === "localhost" || host === "127.0.0.1" || host === "::1";

  if (process.env.VERCEL === "1" || features.email || !isLoopback) {
    return new Response("Not Found", { status: 404 });
  }

  const email = url.searchParams.get("email")?.trim().toLowerCase();
  if (!email) {
    return Response.json({ error: "Parámetro email requerido" }, { status: 400 });
  }

  const [latest] = await db
    .select({
      id: devOutbox.id,
      toEmail: devOutbox.toEmail,
      subject: devOutbox.subject,
      template: devOutbox.template,
      payload: devOutbox.payload,
      createdAt: devOutbox.createdAt,
    })
    .from(devOutbox)
    .where(eq(devOutbox.toEmail, email))
    .orderBy(desc(devOutbox.createdAt))
    .limit(1);

  if (!latest) {
    return Response.json({ error: "Sin correos registrados para ese destinatario" }, { status: 404 });
  }

  return Response.json(latest, { headers: { "Cache-Control": "no-store" } });
}
