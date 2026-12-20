import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { bootcampProject, user, userProfile, userProject } from "@/db/schema";
import { requireApiUser, slugifyUsername } from "@/lib/session";

const schema = z.object({
  alias: z.string().min(1).max(40),
  experienceLevel: z.string().min(2).max(60),
  targetRole: z.string().min(2).max(60),
  weeklyHours: z.number().min(2).max(60).default(12),
  country: z.string().max(60).default("Uruguay"),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Revisá los datos ingresados." }, { status: 400 });

  const d = parsed.data;
  const currentUsername = (session.user as { username?: string | null }).username;
  const candidate = currentUsername || slugifyUsername(`${d.alias}-${session.user.id.slice(0, 4)}`);

  const [existingUsername] = await db.select({ id: user.id }).from(user).where(eq(user.username, candidate)).limit(1);
  const finalUsername = existingUsername && existingUsername.id !== session.user.id ? `${candidate}-${nanoid(4).toLowerCase()}` : candidate;

  await db
    .update(user)
    .set({
      username: finalUsername,
      onboardingCompleted: true,
    })
    .where(eq(user.id, session.user.id));

  await db
    .insert(userProfile)
    .values({
      userId: session.user.id,
      alias: d.alias,
      headline: `${d.targetRole} & Applied AI Engineer`,
      targetRole: d.targetRole,
      experienceLevel: d.experienceLevel,
      weeklyHours: d.weeklyHours,
      country: d.country,
      bio: `En formación activa hacia ${d.targetRole} en TobIA's Core (${d.weeklyHours} h/semana).`,
      isPortfolioPublic: true,
      cvData: {
        fullName: session.user.name || d.alias,
        headline: `${d.targetRole} & Applied AI Engineer`,
        email: session.user.email,
        location: d.country,
        summary: `Desarrollador/a orientado/a a ${d.targetRole}, aplicando TypeScript estricto, arquitectura modular, PostgreSQL e ingeniería de IA aplicada.`,
        skills: ["TypeScript", "React 19", "Next.js", "Tailwind CSS", "PostgreSQL", "Git"],
        experience: [],
        education: [
          {
            id: "tobias-core-2027",
            degree: "Full-Stack & Applied AI Engineering Program (2027)",
            institution: "TobIA's Core",
            period: "2026 – 2027",
          },
        ],
        languages: ["Español (Nativo)"],
        certifications: [],
      },
    })
    .onConflictDoUpdate({
      target: userProfile.userId,
      set: {
        alias: d.alias,
        targetRole: d.targetRole,
        experienceLevel: d.experienceLevel,
        weeklyHours: d.weeklyHours,
        country: d.country,
      },
    });

  // Seed Day-0 Bootcamp projects into user's project board idempotently
  const catalog = await db.select().from(bootcampProject);
  for (const item of catalog) {
    await db
      .insert(userProject)
      .values({
        id: nanoid(),
        userId: session.user.id,
        bootcampProjectId: item.id,
        slug: item.slug,
        title: item.title,
        tagline: item.tagline,
        description: item.businessProblem,
        status: "pending",
        isExternal: false,
        featuredInPortfolio: true,
        stack: item.stack,
        prdMarkdown: item.samplePrd,
        architectureSummary: item.sampleArchitectureNotes,
      })
      .onConflictDoNothing({
        target: [userProject.userId, userProject.slug],
      });
  }

  return Response.json({ ok: true, username: finalUsername });
}
