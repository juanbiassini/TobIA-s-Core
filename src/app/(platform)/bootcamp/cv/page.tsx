import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, userProfile, type CvData } from "@/db/schema";
import { CvBuilderClient } from "@/components/bootcamp/cv-builder-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "CV Inteligente ATS (1 Página PDF)" };

export default async function CvPage() {
  const session = await requireUser();
  const [u] = await db
    .select({ username: user.username, image: user.image, name: user.name })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);
  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);

  const initialCv: CvData = profile?.cvData ?? {
    fullName: u?.name || session.user.name || "Developer",
    headline: profile?.headline || `Desarrollador/a ${profile?.targetRole ?? "Full Stack"}`,
    email: session.user.email,
    location: profile?.country ?? "Uruguay",
    summary: profile?.bio ?? "",
    skills: ["TypeScript", "React 19", "Next.js", "PostgreSQL", "Drizzle ORM", "Docker", "Vitest", "Playwright"],
    experience: [],
    education: [
      {
        id: "edu-tobias",
        degree: "Full-Stack & Applied AI Engineering Program (2027)",
        institution: "TobIA's Core",
        period: "2026 – 2027",
      },
    ],
    languages: ["Español (Nativo)", "Inglés (Técnico)"],
    certifications: [],
    showPhotoInPdf: true,
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Empleabilidad · Exportación</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          Constructor de CV ATS (1 Página A4)
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cargá tu foto de perfil en alta calidad, importá tu CV actual (PDF/DOCX) o editá tus logros con distribución
          limpia y exportalo en PDF exacto de una sola carilla.
        </p>
      </div>

      <CvBuilderClient
        initialCv={initialCv}
        initialAvatarUrl={profile?.avatarUrl ?? u?.image ?? null}
        username={u?.username ?? (session.user as { username?: string | null }).username ?? null}
      />
    </div>
  );
}
