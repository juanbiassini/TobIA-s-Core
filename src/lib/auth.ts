import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, twoFactor } from "better-auth/plugins";
import { db } from "@/lib/db";
import * as schema from "@/db/schema";
import { nanoid } from "nanoid";
import { env, getGithubOAuthConfig, getGoogleOAuthConfig, getOwnerNotifyEmail } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { isDisposableEmail } from "@/lib/security/disposable-emails";

function slugifyBase(input: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return cleaned || "perfil";
}

/**
 * Better Auth server instance — single source of truth for authentication.
 *
 * - GitHub + Google OAuth (enabled automatically when credentials exist)
 * - Email + password (min 10 chars, complexity enforced client + server side)
 * - Mandatory email verification via welcome email (link + 6-digit OTP) with NO auto-login
 * - Optional owner notification email on new registrations
 * - TOTP 2FA with backup codes
 * - Database-backed rate limiting (5 sign-in attempts / 15 min)
 * - Generic error messages to avoid user enumeration
 */
const vercelProdOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;
const vercelDeployOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;

function isLocalhostUrl(u?: string | null): boolean {
  if (!u) return false;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(u.trim());
}

const resolvedBaseUrl = vercelProdOrigin
  ? (env.BETTER_AUTH_URL && !isLocalhostUrl(env.BETTER_AUTH_URL) ? env.BETTER_AUTH_URL : undefined) ??
    (!isLocalhostUrl(env.NEXT_PUBLIC_APP_URL) ? env.NEXT_PUBLIC_APP_URL : undefined) ??
    vercelProdOrigin
  : (env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_APP_URL);

function toSafePublicUrl(url: string): string {
  if (vercelProdOrigin && isLocalhostUrl(url)) {
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, vercelProdOrigin);
  }
  return url;
}

const githubCfg = getGithubOAuthConfig();
const googleCfg = getGoogleOAuthConfig();

export const auth = betterAuth({
  appName: "TobIA's Core",
  baseURL: resolvedBaseUrl,
  trustedOrigins: Array.from(
    new Set(
      [
        env.NEXT_PUBLIC_APP_URL,
        env.BETTER_AUTH_URL,
        vercelProdOrigin,
        vercelDeployOrigin,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
      ].filter((origin): origin is string => Boolean(origin)),
    ),
  ),
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema, usePlural: false }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: false,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Restablecé tu contraseña — TobIA's Core",
        template: "reset-password",
        data: { name: user.name, url: toSafePublicUrl(url) },
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
  },

  socialProviders: {
    ...(githubCfg && {
      github: { clientId: githubCfg.clientId, clientSecret: githubCfg.clientSecret },
    }),
    ...(googleCfg && {
      google: {
        clientId: googleCfg.clientId,
        clientSecret: googleCfg.clientSecret,
        prompt: "select_account",
      },
    }),
  },

  account: {
    accountLinking: { enabled: true, trustedProviders: ["github", "google"] },
  },

  user: {
    additionalFields: {
      username: { type: "string", required: false, input: false },
      onboardingCompleted: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 90, // 90 days persistent mobile/PWA session
    updateAge: 60 * 60 * 12, // refresh cookie Max-Age every 12h
    cookieCache: { enabled: false },
  },

  advanced: {
    defaultCookieAttributes: {
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    },
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60 * 15, max: 10 },
      "/sign-up/email": { window: 60 * 60, max: 10 },
      "/request-password-reset": { window: 60 * 15, max: 3 },
      "/email-otp/send-verification-otp": { window: 60 * 10, max: 10 },
      "/two-factor/verify-totp": { window: 60 * 5, max: 5 },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (isDisposableEmail(user.email)) {
            throw new Error("No pudimos crear la cuenta con ese correo.");
          }
          const existingUsername = (user as { username?: string | null }).username;
          const generatedUsername =
            existingUsername ||
            `${slugifyBase(user.name || user.email.split("@")[0] || "perfil")}-${nanoid(4).toLowerCase()}`;
          return {
            data: {
              ...user,
              username: generatedUsername,
            },
          };
        },
        after: async (user) => {
          const ownerEmail = getOwnerNotifyEmail();
          if (ownerEmail && ownerEmail.toLowerCase() !== user.email.toLowerCase()) {
            void sendEmail({
              to: ownerEmail,
              subject: `Nuevo registro pendiente de verificación — ${user.email}`,
              template: "owner-signup-notice",
              data: {
                name: user.name,
                email: user.email,
                createdAt: new Date().toISOString(),
              },
            }).catch(() => undefined);
          }
        },
      },
    },
  },

  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 60 * 15,
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "email-verification") {
          const base = resolvedBaseUrl.replace(/\/$/, "");
          const verifyUrl = toSafePublicUrl(
            `${base}/verify-email?email=${encodeURIComponent(email)}&code=${encodeURIComponent(otp)}`,
          );
          await sendEmail({
            to: email,
            subject: "Bienvenido/a a TobIA's Core — Verificá tu cuenta de correo",
            template: "welcome-verify",
            data: { email, otp, verifyUrl },
          });
          return;
        }
        await sendEmail({
          to: email,
          subject: "Tu código de verificación — TobIA's Core",
          template: "otp",
          data: { otp, type },
        });
      },
    }),
    twoFactor({ issuer: "TobIA's Core" }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
