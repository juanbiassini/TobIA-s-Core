import { renderToBuffer } from "@react-pdf/renderer";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user, userProfile, userProject, type CvData } from "@/db/schema";
import { AtsCvDocument } from "@/lib/cv-pdf";
import { resolvePdfAvatarDataUri } from "@/lib/cv-pdf-avatar";
import { env } from "@/lib/env";
import { getOptionalSession } from "@/lib/session";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const usernameParam = searchParams.get("username")?.trim();

  let targetUserId: string | null = null;
  let targetUserRecord: {
    id: string;
    name: string;
    email: string;
    username: string | null;
    image: string | null;
  } | null = null;

  if (usernameParam) {
    const [found] = await db
      .select({ id: user.id, name: user.name, email: user.email, username: user.username, image: user.image })
      .from(user)
      .where(eq(user.username, usernameParam))
      .limit(1);
    if (!found) {
      return Response.json({ error: "Portafolio no encontrado" }, { status: 404 });
    }
    targetUserId = found.id;
    targetUserRecord = found;
  } else {
    const session = await getOptionalSession();
    if (!session?.user) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }
    targetUserId = session.user.id;
    const [found] = await db
      .select({ id: user.id, name: user.name, email: user.email, username: user.username, image: user.image })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);
    targetUserRecord = found ?? {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      username: (session.user as { username?: string | null }).username ?? null,
      image: session.user.image ?? null,
    };
  }

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, targetUserId)).limit(1);

  if (usernameParam && profile && !profile.isPortfolioPublic) {
    const session = await getOptionalSession();
    if (session?.user?.id !== targetUserId) {
      return Response.json({ error: "Este perfil es privado" }, { status: 403 });
    }
  }

  const projects = await db.select().from(userProject).where(eq(userProject.userId, targetUserId));
  const portfolioProjects = projects
    .filter((p) => p.featuredInPortfolio && p.status !== "pending")
    .sort((a, b) => (a.status === "completed" ? -1 : b.status === "completed" ? 1 : 0))
    .slice(0, 4);

  const cv: CvData = profile?.cvData ?? {
    fullName: targetUserRecord.name,
    headline: profile?.headline || `Desarrollador/a ${profile?.targetRole ?? "Full Stack"}`,
    email: targetUserRecord.email,
    location: profile?.country ?? "Uruguay",
    summary:
      profile?.bio ||
      "Desarrollador de software orientado a productos web con TypeScript estricto, React 19, Next.js App Router, PostgreSQL e IA aplicada.",
    skills: ["TypeScript", "React 19", "Next.js", "Node.js", "PostgreSQL", "Drizzle ORM", "Docker", "Tailwind CSS"],
    experience: [],
    education: [],
    languages: ["Español (Nativo)", "Inglés (Técnico)"],
    certifications: ["TobIA's Core: Full-Stack & Applied AI Engineering Program (2027)"],
    showPhotoInPdf: true,
  };

  const publicOrigin =
    env.NEXT_PUBLIC_APP_URL !== "http://localhost:3000" ? env.NEXT_PUBLIC_APP_URL : new URL(req.url).origin;

  const showPhoto = cv.showPhotoInPdf !== false;
  const avatarDataUri = showPhoto
    ? await resolvePdfAvatarDataUri(profile?.avatarUrl ?? targetUserRecord.image, publicOrigin)
    : null;

  const portfolioUrl = targetUserRecord.username
    ? `${publicOrigin.replace(/\/$/, "")}/p/${targetUserRecord.username}`
    : undefined;

  const pdfBuffer = await renderToBuffer(
    <AtsCvDocument
      cv={cv}
      projects={portfolioProjects}
      portfolioUrl={portfolioUrl}
      githubUrl={profile?.socialLinks?.github}
      linkedinUrl={profile?.socialLinks?.linkedin}
      avatarDataUri={avatarDataUri}
      showPhoto={showPhoto}
    />,
  );

  const safeFile = cv.fullName.replace(/[^a-zA-Z0-9-_]+/g, "_").slice(0, 40) || "CV";
  return new Response(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV_${safeFile}_ATS.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
