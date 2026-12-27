import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { Loader2 } from "lucide-react";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  lesson,
  user,
  userLessonProgress,
  userProfile,
  userProject,
  type CvData,
} from "@/db/schema";
import { PublicPortfolioClient } from "@/components/portfolio/public-portfolio-client";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const [u] = await db
    .select({ id: user.id, name: user.name, username: user.username })
    .from(user)
    .where(eq(user.username, username))
    .limit(1);

  if (!u) {
    return {
      title: "Portafolio no encontrado",
      description: "El perfil solicitado no existe o no está disponible públicamente.",
    };
  }

  const [profile] = await db
    .select({
      headline: userProfile.headline,
      bio: userProfile.bio,
      isPortfolioPublic: userProfile.isPortfolioPublic,
    })
    .from(userProfile)
    .where(eq(userProfile.userId, u.id))
    .limit(1);

  if (profile && !profile.isPortfolioPublic) {
    return {
      title: "Portafolio privado",
      description: "Este perfil no está habilitado para visualización pública.",
    };
  }

  const title = `${u.name} — ${profile?.headline || "Portafolio Técnico"}`;
  const description =
    profile?.bio?.slice(0, 160) ||
    `Portafolio público verificable y CV ATS de ${u.name} en TobIA's Core.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
  };
}

async function PortfolioLoader({ params }: { params: Promise<{ username: string }> }) {
  await connection();
  const { username } = await params;
  const [u] = await db.select().from(user).where(eq(user.username, username)).limit(1);
  if (!u) notFound();

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, u.id)).limit(1);
  if (profile && !profile.isPortfolioPublic) notFound();

  const projects = await db.select().from(userProject).where(eq(userProject.userId, u.id));
  const completedProjects = projects.filter((p) => p.featuredInPortfolio && p.status === "completed");
  const inProgressProjects = projects.filter((p) => p.featuredInPortfolio && p.status === "in_progress");

  const allLessons = await db.select({ id: lesson.id }).from(lesson);
  const progressRows = await db
    .select({ status: userLessonProgress.status })
    .from(userLessonProgress)
    .where(eq(userLessonProgress.userId, u.id));
  const completedLessons = progressRows.filter((p) => p.status === "completed").length;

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
    headline: profile?.headline ?? "Desarrollador de Software en Formación",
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
      headline={profile?.headline ?? "Desarrollador de Software en Formación"}
      experienceLevel={profile?.experienceLevel ?? ""}
      country={profile?.country ?? "Uruguay"}
      bio={profile?.bio ?? ""}
      avatarUrl={profile?.avatarUrl ?? u.image ?? null}
      socialLinks={profile?.socialLinks ?? {}}
      cv={cv}
      completedProjects={completedProjects}
      inProgressProjects={inProgressProjects}
      certifications={earnedCerts}
      stats={{
        completedLessons,
        totalLessons: allLessons.length,
        passedAssessmentsCount: passedExams.filter((e) => e.passed).length,
        currentStreak: profile?.currentStreak ?? 0,
      }}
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
