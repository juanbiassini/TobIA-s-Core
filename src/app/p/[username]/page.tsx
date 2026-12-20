import { Suspense } from "react";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/db";
import { assessment, assessmentAttempt, user, userProfile, userProject, type CvData } from "@/db/schema";
import { PublicPortfolioClient } from "@/components/portfolio/public-portfolio-client";

export const metadata = {
  title: "Portafolio Profesional",
  description: "Portafolio interactivo y CV ATS verificable en TobIA's Core.",
};

async function PortfolioLoader({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const [u] = await db.select().from(user).where(eq(user.username, username)).limit(1);
  if (!u) notFound();

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, u.id)).limit(1);
  if (profile && !profile.isPortfolioPublic) notFound();

  const projects = await db.select().from(userProject).where(eq(userProject.userId, u.id));
  const featured = projects.filter((p) => p.featuredInPortfolio);

  const passedExams = await db
    .select({ title: assessment.title, passed: assessmentAttempt.passed })
    .from(assessmentAttempt)
    .innerJoin(assessment, eq(assessmentAttempt.assessmentId, assessment.id))
    .where(eq(assessmentAttempt.userId, u.id));

  const earnedCerts = Array.from(
    new Set([
      ...(profile?.cvData?.certifications ?? []),
      ...passedExams.filter((e) => e.passed).map((e) => e.title),
    ]),
  );

  const cv: CvData = profile?.cvData ?? {
    fullName: u.name,
    headline: profile?.headline ?? "Full-Stack & Applied AI Engineer",
    email: u.email,
    location: profile?.country ?? "Uruguay",
    summary: profile?.bio ?? "",
    skills: ["TypeScript", "React 19", "Next.js", "PostgreSQL"],
    experience: [],
    education: [],
    languages: ["Español"],
    certifications: earnedCerts,
  };

  return (
    <PublicPortfolioClient
      username={u.username ?? username}
      name={u.name}
      headline={profile?.headline ?? "Full-Stack & Applied AI Engineer"}
      country={profile?.country ?? "Uruguay"}
      bio={profile?.bio ?? ""}
      avatarUrl={profile?.avatarUrl ?? u.image ?? null}
      socialLinks={profile?.socialLinks ?? {}}
      cv={cv}
      projects={featured}
      certifications={earnedCerts}
    />
  );
}

export default function PublicPortfolioPage({ params }: { params: Promise<{ username: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          Cargando portafolio...
        </div>
      }
    >
      <PortfolioLoader params={params} />
    </Suspense>
  );
}
