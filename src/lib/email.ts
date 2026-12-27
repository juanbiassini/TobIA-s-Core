import "server-only";
import { nanoid } from "nanoid";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { devOutbox } from "@/db/schema";
import { env, features, getEmailFrom, getResendApiKey } from "@/lib/env";
import { normalizeApiKey } from "@/lib/security/crypto";

export type ResendKeyFormat = "resend_re" | "custom" | "none";

interface SendEmailInput {
  to: string;
  subject: string;
  template: "otp" | "reset-password" | "generic";
  data: Record<string, unknown>;
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function detectResendKeyFormat(rawKey?: string | null): ResendKeyFormat {
  if (!rawKey) return "none";
  const cleaned = normalizeApiKey(rawKey);
  if (!cleaned) return "none";
  if (cleaned.startsWith("re_")) return "resend_re";
  return "custom";
}

function renderHtml(template: SendEmailInput["template"], subject: string, data: Record<string, unknown>): string {
  const wrapperStart = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#0B1120; color:#F1F5F9; padding:32px; border-radius:16px; max-width:560px; margin:0 auto;">
      <div style="margin-bottom:20px; font-size:20px; font-weight:700; color:#3B82F6;">TobIA's Core</div>
  `;
  const wrapperEnd = `
      <p style="margin-top:28px; font-size:12px; color:#94A3B8;">Este correo fue enviado automáticamente desde TobIA's Core. Si no lo solicitaste, podés ignorarlo.</p>
    </div>
  `;

  if (template === "otp") {
    const otp = escapeHtml(String(data.otp ?? ""));
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px;">Tu código de verificación</h2>
      <p style="color:#CBD5E1; line-height:1.6;">Usá el siguiente código de 6 dígitos (válido por 10 minutos):</p>
      <div style="margin:20px 0; padding:16px; text-align:center; background:#111A2E; border:1px solid #1E293B; border-radius:12px; font-size:28px; letter-spacing:8px; font-weight:700; color:#38BDF8;">${otp}</div>
      ${wrapperEnd}`;
  }

  if (template === "reset-password") {
    const name = escapeHtml(String(data.name ?? ""));
    const url = escapeHtml(String(data.url ?? "#"));
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px;">Restablecé tu contraseña</h2>
      <p style="color:#CBD5E1; line-height:1.6;">Hola ${name || "developer"}, recibimos una solicitud para cambiar tu contraseña.</p>
      <a href="${url}" style="display:inline-block; margin:20px 0; padding:12px 24px; background:#2563EB; color:#FFFFFF; text-decoration:none; border-radius:10px; font-weight:600;">Crear nueva contraseña</a>
      <p style="font-size:12px; color:#94A3B8; word-break:break-all;">O copiá este enlace: ${url}</p>
      ${wrapperEnd}`;
  }

  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(String(data.message ?? ""));
  return `${wrapperStart}<h2 style="margin:0 0 12px;">${safeSubject}</h2><p style="color:#CBD5E1;">${safeMessage}</p>${wrapperEnd}`;
}

function renderText(template: SendEmailInput["template"], subject: string, data: Record<string, unknown>): string {
  const footer = "\n\nEste correo fue enviado automáticamente desde TobIA's Core. Si no lo solicitaste, podés ignorarlo.";

  if (template === "otp") {
    const otp = String(data.otp ?? "");
    return `TobIA's Core — Tu código de verificación\n\nUsá el siguiente código de 6 dígitos (válido por 10 minutos):\n\n${otp}${footer}`;
  }

  if (template === "reset-password") {
    const name = String(data.name ?? "");
    const url = String(data.url ?? "#");
    return `TobIA's Core — Restablecé tu contraseña\n\nHola ${name || "developer"}, recibimos una solicitud para cambiar tu contraseña.\n\nCreá una nueva contraseña abriendo este enlace (válido por 30 minutos):\n${url}${footer}`;
  }

  return `TobIA's Core — ${subject}\n\n${String(data.message ?? "")}${footer}`;
}

export async function verifyResendApiKeyLive(rawKey?: string | null): Promise<{
  configured: boolean;
  valid: boolean;
  keyFormat: ResendKeyFormat;
  access: "full" | "sending_only" | null;
  from: string;
  verifiedDomains: string[];
  sandboxOnly: boolean;
  latencyMs: number;
  reason?: string;
}> {
  const start = Date.now();
  const key = rawKey ? normalizeApiKey(rawKey) : getResendApiKey();
  const from = getEmailFrom();
  const keyFormat = detectResendKeyFormat(key);
  const isSandboxSender = from.includes("onboarding@resend.dev");

  if (!key) {
    return {
      configured: false,
      valid: false,
      keyFormat: "none",
      access: null,
      from,
      verifiedDomains: [],
      sandboxOnly: isSandboxSender,
      latencyMs: Date.now() - start,
      reason: "MISSING_RESEND_API_KEY",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const json = (await res.json().catch(() => ({}))) as {
        data?: Array<{ name?: string; status?: string }>;
      };
      const verifiedDomains = (json.data ?? [])
        .filter((d) => d.status === "verified" && typeof d.name === "string")
        .map((d) => d.name as string);

      return {
        configured: true,
        valid: true,
        keyFormat,
        access: "full",
        from,
        verifiedDomains,
        sandboxOnly: verifiedDomains.length === 0 && isSandboxSender,
        latencyMs: Date.now() - start,
      };
    }

    const bodyText = await res.text().catch(() => "");
    if (
      (res.status === 401 || res.status === 403) &&
      (bodyText.includes("restricted_api_key") || bodyText.toLowerCase().includes("restricted to only send emails"))
    ) {
      return {
        configured: true,
        valid: true,
        keyFormat,
        access: "sending_only",
        from,
        verifiedDomains: [],
        sandboxOnly: isSandboxSender,
        latencyMs: Date.now() - start,
      };
    }

    return {
      configured: true,
      valid: false,
      keyFormat,
      access: null,
      from,
      verifiedDomains: [],
      sandboxOnly: isSandboxSender,
      latencyMs: Date.now() - start,
      reason: `RESEND_HTTP_${res.status}`,
    };
  } catch {
    return {
      configured: true,
      valid: false,
      keyFormat,
      access: null,
      from,
      verifiedDomains: [],
      sandboxOnly: isSandboxSender,
      latencyMs: Date.now() - start,
      reason: "NETWORK_TIMEOUT",
    };
  }
}

export async function sendEmail({ to, subject, template, data }: SendEmailInput): Promise<void> {
  const resendKey = getResendApiKey();
  const from = getEmailFrom();

  if (features.email && resendKey) {
    try {
      const resend = new Resend(resendKey);
      const { data: sent, error } = await resend.emails.send({
        from,
        to,
        subject,
        html: renderHtml(template, subject, data),
        text: renderText(template, subject, data),
      });

      if (!error && sent?.id) {
        return;
      }

      console.warn("[Resend] delivery fallback:", error?.name ?? "unknown", error?.message ?? "no message id returned");
    } catch (err) {
      console.warn("[Resend] send exception, falling back to dev_outbox:", err);
    }
  }

  // Fallback for local / keyless / rejected sandbox deliveries so OTP & password reset never return HTTP 500.
  try {
    await db.insert(devOutbox).values({
      id: nanoid(),
      toEmail: to,
      subject,
      template,
      payload: data,
    });
  } catch (err) {
    console.warn("[dev-outbox] could not persist email record", err);
  }
  if (env.NODE_ENV !== "production") {
    console.info(`[TobIA's Core Email Fallback] to=${to} subject="${subject}" template=${template}`, data);
  }
}
