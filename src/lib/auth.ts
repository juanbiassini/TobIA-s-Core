import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, twoFactor } from "better-auth/plugins";
import { db } from "@/lib/db";
import * as schema from "@/db/schema";
import { env, features } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { isDisposableEmail } from "@/lib/security/disposable-emails";

/**
 * Better Auth server instance — single source of truth for authentication.
 *
 * - GitHub + Google OAuth (enabled only when credentials exist)
 * - Email + password (min 10 chars, complexity enforced client + server side)
 * - Email OTP verification (6 digits) via Resend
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
    autoSignIn: true,
    requireEmailVerification: false,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 30,
    sendResetPassword: async ({ user, url }) => {
      const safeUrl =
        vercelProdOrigin && isLocalhostUrl(url)
          ? url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, vercelProdOrigin)
          : url;
      await sendEmail({
        to: user.email,
        subject: "Restablecé tu contraseña — TobIA's Core",
        template: "reset-password",
        data: { name: user.name, url: safeUrl },
      });
    },
  },

  socialProviders: {
    ...(features.github && {
      github: { clientId: env.GITHUB_CLIENT_ID!, clientSecret: env.GITHUB_CLIENT_SECRET! },
    }),
    ...(features.google && {
      google: {
        clientId: env.GOOGLE_CLIENT_ID!,
        clientSecret: env.GOOGLE_CLIENT_SECRET!,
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
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh daily
    cookieCache: { enabled: false },
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60 * 15, max: 5 },
      "/sign-up/email": { window: 60 * 60, max: 10 },
      "/request-password-reset": { window: 60 * 15, max: 3 },
      "/email-otp/send-verification-otp": { window: 60 * 10, max: 3 },
      "/two-factor/verify-totp": { window: 60 * 5, max: 5 },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (isDisposableEmail(user.email)) {
            // Generic message — never reveal validation internals.
            throw new Error("No pudimos crear la cuenta con ese correo.");
          }
          return { data: user };
        },
      },
    },
  },

  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 60 * 10,
      sendVerificationOnSignUp: false,
      async sendVerificationOTP({ email, otp, type }) {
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
