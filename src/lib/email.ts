import "server-only";
import { nanoid } from "nanoid";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { devOutbox } from "@/db/schema";
import { env, features } from "@/lib/env";

interface SendEmailInput {
  to: string;
  subject: string;
  template: "otp" | "reset-password" | "generic";
  data: Record<string, unknown>;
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
    const otp = String(data.otp ?? "");
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px;">Tu código de verificación</h2>
      <p style="color:#CBD5E1; line-height:1.6;">Usá el siguiente código de 6 dígitos (válido por 10 minutos):</p>
      <div style="margin:20px 0; padding:16px; text-align:center; background:#111A2E; border:1px solid #1E293B; border-radius:12px; font-size:28px; letter-spacing:8px; font-weight:700; color:#38BDF8;">${otp}</div>
      ${wrapperEnd}`;
  }

  if (template === "reset-password") {
    const name = String(data.name ?? "");
    const url = String(data.url ?? "#");
    return `${wrapperStart}
      <h2 style="margin:0 0 12px; font-size:18px;">Restablecé tu contraseña</h2>
      <p style="color:#CBD5E1; line-height:1.6;">Hola ${name || "developer"}, recibimos una solicitud para cambiar tu contraseña.</p>
      <a href="${url}" style="display:inline-block; margin:20px 0; padding:12px 24px; background:#2563EB; color:#FFFFFF; text-decoration:none; border-radius:10px; font-weight:600;">Crear nueva contraseña</a>
      <p style="font-size:12px; color:#94A3B8; word-break:break-all;">O copiá este enlace: ${url}</p>
      ${wrapperEnd}`;
  }

  return `${wrapperStart}<h2 style="margin:0 0 12px;">${subject}</h2><p style="color:#CBD5E1;">${String(data.message ?? "")}</p>${wrapperEnd}`;
}

export async function sendEmail({ to, subject, template, data }: SendEmailInput): Promise<void> {
  if (features.email && env.RESEND_API_KEY) {
    const resend = new Resend(env.RESEND_API_KEY);
    await resend.emails.send({
      from: env.EMAIL_FROM,
      to,
      subject,
      html: renderHtml(template, subject, data),
    });
    return;
  }

  // Fallback for local / keyless environments so OTP & password reset always work end-to-end.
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
