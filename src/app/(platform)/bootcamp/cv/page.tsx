import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userProfile, type CvData } from "@/db/schema";
import { CvBuilderClient } from "@/components/bootcamp/cv-builder-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "CV Inteligente ATS (1 Carilla PDF)" };

export default async function CvPage() {
  const session = await requireUser();
  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);

  const initialCv: CvData = profile?.cvData ?? {
    fullName: session.user.name || "Developer",
    headline: profile?.headline || `${profile?.targetRole ?? "Full Stack"} & Applied AI Engineer`,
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
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Filtro Final · Empleabilidad</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Optimizador de CV &amp; Exportación ATS (1 Carilla)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Subí tu CV actual (PDF o DOCX) para arrancar desde tu experiencia real, mejorá cada logro con tus proyectos
          del bootcamp y exportalo en PDF exacto de una sola página.
        </p>
      </div>

      <CvBuilderClient
        initialCv={initialCv}
        username={(session.user as { username?: string | null }).username ?? null}
      />
    </div>
  );
}
