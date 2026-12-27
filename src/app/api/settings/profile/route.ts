import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { user, userProfile } from "@/db/schema";
import { requireApiUser, slugifyUsername } from "@/lib/session";

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  username: z.string().min(3).max(32).optional(),
  alias: z.string().min(1).max(40).optional(),
  headline: z.string().max(120).optional(),
  targetRole: z.string().max(60).optional(),
  experienceLevel: z.string().max(60).optional(),
  weeklyHours: z.number().min(2).max(60).optional(),
  country: z.string().max(60).optional(),
  bio: z.string().max(1000).optional(),
  avatarUrl: z.string().max(8_500_000).optional().nullable(),
  isPortfolioPublic: z.boolean().optional(),
  socialLinks: z
    .object({
      github: z.string().max(240).optional(),
      linkedin: z.string().max(240).optional(),
      x: z.string().max(240).optional(),
      whatsapp: z.string().max(120).optional(),
      telegram: z.string().max(120).optional(),
      discord: z.string().max(120).optional(),
      website: z.string().max(240).optional(),
    })
    .optional(),
  cvData: z.any().optional(),
});

export async function GET() {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const [u] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      image: user.image,
      username: user.username,
      twoFactorEnabled: user.twoFactorEnabled,
      onboardingCompleted: user.onboardingCompleted,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);
  return Response.json({ user: u, profile });
}

export async function PATCH(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = profileSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos de perfil inválidos" }, { status: 400 });

  const d = parsed.data;
  if (d.username) {
    const slug = slugifyUsername(d.username);
    const [taken] = await db
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.username, slug), ne(user.id, session.user.id)))
      .limit(1);
    if (taken) {
      return Response.json({ error: "Ese nombre de usuario público ya está en uso." }, { status: 409 });
    }
    await db.update(user).set({ username: slug }).where(eq(user.id, session.user.id));
  }

  if (d.name || d.avatarUrl !== undefined) {
    await db
      .update(user)
      .set({
        ...(d.name && { name: d.name }),
        ...(d.avatarUrl !== undefined && { image: d.avatarUrl }),
      })
      .where(eq(user.id, session.user.id));
  }

  const [profile] = await db
    .insert(userProfile)
    .values({
      userId: session.user.id,
      alias: d.alias ?? session.user.name ?? "Estudiante",
      headline: d.headline ?? "Desarrollador de Software en Formación",
      targetRole: d.targetRole ?? "Full Stack",
      experienceLevel: d.experienceLevel ?? "Formación Técnica o Académica",
      weeklyHours: d.weeklyHours ?? 12,
      country: d.country ?? "Uruguay",
      bio: d.bio ?? "",
      avatarUrl: d.avatarUrl ?? null,
      socialLinks: d.socialLinks ?? {},
      isPortfolioPublic: d.isPortfolioPublic ?? true,
      ...(d.cvData !== undefined && { cvData: d.cvData }),
    })
    .onConflictDoUpdate({
      target: userProfile.userId,
      set: {
        ...(d.alias !== undefined && { alias: d.alias }),
        ...(d.headline !== undefined && { headline: d.headline }),
        ...(d.targetRole !== undefined && { targetRole: d.targetRole }),
        ...(d.experienceLevel !== undefined && { experienceLevel: d.experienceLevel }),
        ...(d.weeklyHours !== undefined && { weeklyHours: d.weeklyHours }),
        ...(d.country !== undefined && { country: d.country }),
        ...(d.bio !== undefined && { bio: d.bio }),
        ...(d.avatarUrl !== undefined && { avatarUrl: d.avatarUrl }),
        ...(d.socialLinks !== undefined && { socialLinks: d.socialLinks }),
        ...(d.isPortfolioPublic !== undefined && { isPortfolioPublic: d.isPortfolioPublic }),
        ...(d.cvData !== undefined && { cvData: d.cvData }),
      },
    })
    .returning();

  return Response.json({ profile });
}
