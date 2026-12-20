import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { session as sessionTable, user, userApiKey, userProfile } from "@/db/schema";
import { SettingsClient } from "@/components/settings/settings-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Perfil y Seguridad" };

export default async function SettingsPage() {
  const activeSession = await requireUser();
  const userId = activeSession.user.id;

  const [u] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, userId)).limit(1);
  const keys = await db
    .select({
      id: userApiKey.id,
      provider: userApiKey.provider,
      keyHint: userApiKey.keyHint,
      isActive: userApiKey.isActive,
    })
    .from(userApiKey)
    .where(eq(userApiKey.userId, userId));
  const sessions = await db
    .select({
      id: sessionTable.id,
      ipAddress: sessionTable.ipAddress,
      userAgent: sessionTable.userAgent,
      createdAt: sessionTable.createdAt,
    })
    .from(sessionTable)
    .where(eq(sessionTable.userId, userId))
    .orderBy(desc(sessionTable.createdAt))
    .limit(10);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Configuración de Cuenta</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Perfil, Seguridad &amp; BYOK</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Editá tu perfil público, activá 2FA TOTP, administrá tus sesiones y cifrá tus propias API keys con
          AES-256-GCM.
        </p>
      </div>

      <SettingsClient
        initialUser={{
          name: u?.name ?? activeSession.user.name,
          email: u?.email ?? activeSession.user.email,
          emailVerified: u?.emailVerified ?? false,
          username: u?.username ?? null,
          image: u?.image ?? null,
          twoFactorEnabled: u?.twoFactorEnabled ?? false,
        }}
        initialProfile={{
          alias: profile?.alias ?? u?.name ?? "Builder",
          headline: profile?.headline ?? "Full-Stack & Applied AI Engineer",
          targetRole: profile?.targetRole ?? "Full Stack",
          country: profile?.country ?? "Uruguay",
          bio: profile?.bio ?? "",
          weeklyHours: profile?.weeklyHours ?? 12,
          avatarUrl: profile?.avatarUrl ?? null,
          isPortfolioPublic: profile?.isPortfolioPublic ?? true,
          socialLinks: profile?.socialLinks ?? {},
        }}
        initialKeys={keys}
        initialSessions={sessions.map((s) => ({
          ...s,
          createdAt: s.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
