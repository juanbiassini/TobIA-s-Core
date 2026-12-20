import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { Loader2 } from "lucide-react";
import { PlatformShell } from "@/components/layout/platform-shell";
import { db } from "@/lib/db";
import { user as userTable, userProfile } from "@/db/schema";
import { requireUser } from "@/lib/session";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  const [u] = await db
    .select({ username: userTable.username, name: userTable.name, image: userTable.image })
    .from(userTable)
    .where(eq(userTable.id, session.user.id))
    .limit(1);
  const [profile] = await db
    .select({
      alias: userProfile.alias,
      targetRole: userProfile.targetRole,
      avatarUrl: userProfile.avatarUrl,
    })
    .from(userProfile)
    .where(eq(userProfile.userId, session.user.id))
    .limit(1);

  return (
    <PlatformShell
      user={{
        name: u?.name ?? session.user.name,
        email: session.user.email,
        username: u?.username ?? null,
        image: profile?.avatarUrl ?? u?.image ?? session.user.image ?? null,
        alias: profile?.alias ?? u?.name ?? session.user.name ?? "Builder",
        targetRole: profile?.targetRole ?? "Full Stack",
      }}
    >
      {children}
    </PlatformShell>
  );
}

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Cargando TobIA&apos;s Core...
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
