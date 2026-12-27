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
  template: "welcome-verify" | "otp" | "reset-password" | "owner-signup-notice" | "generic";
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
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background:#070B14; color:#F1F5F9; padding:32px 20px;">
      <div style="max-width:580px; margin:0 auto; background:#0F172A; border:1px solid #1E293B; border-radius:16px; overflow:hidden;">
        <div style="background:linear-gradient(135deg,#0B1120 0%,#172554 100%); border-bottom:1px solid #1E3A8A; padding:24px 28px;">
          <div style="font-size:20px; font-weight:800; letter-spacing:-0.02em; color:#FFFFFF;">Tob<span style="color:#38BDF8;">IA</span>'s Core</div>
          <div style="margin-top:4px; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#93C5FD;">Ingeniería de Software &amp; Venture Studio</div>
        </div>
        <div style="padding:28px;">
  `;
  const wrapperEnd = `
        </div>
        <div style="border-top:1px solid #1E293B; background:#0B1120; padding:18px 28px;">
          <p style="margin:0; font-size:12px; line-height:1.5; color:#64748B;">Este mensaje fue enviado automáticamente desde <strong style="color:#94A3B8;">TobIA's Core</strong>. Si no creaste esta solicitud, podés ignorar este correo de forma segura.</p>
        </div>
      </div>
    </div>
  `;

  if (template === "welcome-verify") {
    const otp = escapeHtml(String(data.otp ?? ""));
    const verifyUrl = escapeHtml(String(data.verifyUrl ?? "#"));
    const name = escapeHtml(String(data.name ?? ""));
    return `${wrapperStart}
      <h1 style="margin:0 0 12px; font-size:22px; font-weight:700; color:#F8FAFC; letter-spacing:-0.01em;">Bienvenido/a a TobIA's Core${name ? `, ${name}` : ""}</h1>
      <p style="margin:0 0 18px; font-size:14px; line-height:1.65; color:#CBD5E1;">Tu cuenta fue registrada correctamente. Para proteger la plataforma y habilitar el inicio de sesión, es obligatorio verificar tu dirección de correo electrónico antes de ingresar.</p>
      <div style="text-align:center; margin:24px 0;">
        <a href="${verifyUrl}" style="display:inline-block; padding:14px 28px; background:#2563EB; color:#FFFFFF; text-decoration:none; border-radius:10px; font-size:14px; font-weight:600;">Verificar correo electrónico</a>
      </div>
      <div style="margin:22px 0; padding:18px; background:#0B1120; border:1px solid #1E293B; border-radius:12px; text-align:center;">
        <div style="font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#94A3B8; margin-bottom:8px;">Código de verificación (válido por 15 minutos)</div>
        <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size:30px; letter-spacing:10px; font-weight:700; color:#38BDF8;">${otp}</div>
      </div>
      <p style="margin:18px 0 10px; font-size:13px; font-weight:600; color:#E2E8F0;">¿Qué encontrarás al iniciar sesión?</p>
      <table style="width:100%; border-collapse:collapse; font-size:12px; color:#94A3B8;">
        <tr><td style="padding:6px 0; border-bottom:1px solid #1E293B;"><strong style="color:#E2E8F0;">• Plan Semanal Adaptativo:</strong> contenidos divididos semana a semana según tu disponibilidad.</td></tr>
        <tr><td style="padding:6px 0; border-bottom:1px solid #1E293B;"><strong style="color:#E2E8F0;">• Skill Tree y Laboratorio:</strong> arquitectura técnica, infografías, quizzes y revisión de código.</td></tr>
        <tr><td style="padding:6px 0; border-bottom:1px solid #1E293B;"><strong style="color:#E2E8F0;">• Portafolio Público y CV ATS:</strong> enlace compartible abierto y PDF estructurado en 1 carilla.</td></tr>
        <tr><td style="padding:6px 0;"><strong style="color:#E2E8F0;">• Venture Builder Adaptativo:</strong> planes y métricas ajustados al tipo exacto de proyecto.</td></tr>
      </table>
      <p style="margin:20px 0 0; font-size:11px; color:#64748B; word-break:break-all;">Si el botón no funciona, copiá y abrí este enlace en tu navegador:<br/><a href="${verifyUrl}" style="color:#60A5FA;">${verifyUrl}</a></p>
      <p style="margin:12px 0 0; font-size:11px; color:#94A3B8;">Por seguridad, verificar tu correo no inicia sesión automáticamente: una vez confirmada la cuenta, podrás ingresar con tus credenciales.</p>
      ${wrapperEnd}`;
  }

  if (template === "otp") {
    const otp = escapeHtml(String(data.otp ?? ""));
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px; color:#F8FAFC;">Código de verificación</h2>
      <p style="color:#CBD5E1; font-size:14px; line-height:1.6;">Ingresá el siguiente código de 6 dígitos (válido por 15 minutos):</p>
      <div style="margin:20px 0; padding:18px; text-align:center; background:#0B1120; border:1px solid #1E293B; border-radius:12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:28px; letter-spacing:8px; font-weight:700; color:#38BDF8;">${otp}</div>
      ${wrapperEnd}`;
  }

  if (template === "reset-password") {
    const name = escapeHtml(String(data.name ?? ""));
    const url = escapeHtml(String(data.url ?? "#"));
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px; color:#F8FAFC;">Restablecé tu contraseña</h2>
      <p style="color:#CBD5E1; font-size:14px; line-height:1.6;">Hola${name ? ` ${name}` : ""}, recibimos una solicitud para actualizar la contraseña de tu cuenta.</p>
      <a href="${url}" style="display:inline-block; margin:20px 0; padding:12px 24px; background:#2563EB; color:#FFFFFF; text-decoration:none; border-radius:10px; font-weight:600; font-size:14px;">Crear nueva contraseña</a>
      <p style="font-size:12px; color:#94A3B8; word-break:break-all;">O copiá este enlace (válido por 30 minutos): ${url}</p>
      ${wrapperEnd}`;
  }

  if (template === "owner-signup-notice") {
    const registeredEmail = escapeHtml(String(data.email ?? ""));
    const registeredName = escapeHtml(String(data.name ?? ""));
    const createdAt = escapeHtml(String(data.createdAt ?? ""));
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px; color:#F8FAFC;">Nuevo registro pendiente de verificación</h2>
      <p style="color:#CBD5E1; font-size:14px; line-height:1.6;">Se registró una nueva cuenta en TobIA's Core. El acceso permanecerá bloqueado hasta que el usuario confirme su correo mediante enlace o código OTP.</p>
      <div style="margin:16px 0; padding:14px 16px; background:#0B1120; border:1px solid #1E293B; border-radius:10px; font-size:13px; color:#CBD5E1;">
        <div><strong style="color:#FFFFFF;">Nombre:</strong> ${registeredName || "Sin especificar"}</div>
        <div style="margin-top:6px;"><strong style="color:#FFFFFF;">Correo:</strong> ${registeredEmail}</div>
        <div style="margin-top:6px;"><strong style="color:#FFFFFF;">Fecha:</strong> ${createdAt}</div>
      </div>
      ${wrapperEnd}`;
  }

  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(String(data.message ?? ""));
  return `${wrapperStart}<h2 style="margin:0 0 12px; color:#F8FAFC;">${safeSubject}</h2><p style="color:#CBD5E1; font-size:14px; line-height:1.6;">${safeMessage}</p>${wrapperEnd}`;
}

function renderText(template: SendEmailInput["template"], subject: string, data: Record<string, unknown>): string {
  const footer = "\n\nEste correo fue enviado automáticamente desde TobIA's Core. Si no lo solicitaste, podés ignorarlo.";

  if (template === "welcome-verify") {
    const otp = String(data.otp ?? "");
    const verifyUrl = String(data.verifyUrl ?? "#");
    return `TobIA's Core — Bienvenido/a\n\nTu cuenta fue registrada correctamente. Verificá tu correo antes de iniciar sesión.\n\nCódigo de 6 dígitos (válido por 15 minutos): ${otp}\n\nEnlace directo de verificación:\n${verifyUrl}\n\nPor seguridad, verificar el correo no inicia sesión automáticamente: luego podrás ingresar desde /login.${footer}`;
  }

  if (template === "otp") {
    const otp = String(data.otp ?? "");
    return `TobIA's Core — Código de verificación\n\nUsá el siguiente código de 6 dígitos (válido por 15 minutos):\n\n${otp}${footer}`;
  }

  if (template === "reset-password") {
    const name = String(data.name ?? "");
    const url = String(data.url ?? "#");
    return `TobIA's Core — Restablecé tu contraseña\n\nHola${name ? ` ${name}` : ""}, recibimos una solicitud para cambiar tu contraseña.\n\nCreá una nueva contraseña abriendo este enlace (válido por 30 minutos):\n${url}${footer}`;
  }

  if (template === "owner-signup-notice") {
    return `TobIA's Core — Nuevo registro pendiente de verificación\n\nNombre: ${String(data.name ?? "")}\nCorreo: ${String(data.email ?? "")}\nFecha: ${String(data.createdAt ?? "")}${footer}`;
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
