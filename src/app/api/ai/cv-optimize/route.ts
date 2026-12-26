import { generateText, Output } from "ai";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { userProfile, userProject, type CvData } from "@/db/schema";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const cvOutputSchema = z.object({
  headline: z.string(),
  summary: z.string(),
  skills: z.array(z.string()),
  experience: z.array(
    z.object({
      id: z.string(),
      role: z.string(),
      company: z.string(),
      period: z.string(),
      location: z.string().optional(),
      bullets: z.array(z.string()),
    }),
  ),
  suggestions: z.array(z.string()),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { rawText?: string };
  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);
  const projects = await db.select().from(userProject).where(eq(userProject.userId, session.user.id));

  const currentCv: CvData = profile?.cvData ?? {
    fullName: session.user.name || "Developer",
    headline: `${profile?.targetRole ?? "Full Stack"} & Applied AI Engineer`,
    email: session.user.email,
    location: profile?.country ?? "Uruguay",
    summary: profile?.bio ?? "",
    skills: ["TypeScript", "React 19", "Next.js", "PostgreSQL", "Drizzle ORM", "Docker"],
    experience: [],
    education: [],
    languages: ["Español (Nativo)", "Inglés (Técnico)"],
    certifications: ["TobIA's Core — Full-Stack & Applied AI Program (2027)"],
  };

  const completedProjects = projects.filter((p) => p.status === "completed" || p.featuredInPortfolio);
  const stackUnion = new Set<string>([...currentCv.skills]);
  for (const p of completedProjects) {
    for (const s of p.stack) stackUnion.add(s);
  }

  let optimizedSummary =
    currentCv.summary ||
    `${profile?.targetRole ?? "Full Stack"} Developer con enfoque en productos web en producción con TypeScript estricto, Next.js App Router, PostgreSQL y flujos de IA aplicada. Experiencia construyendo arquitecturas seguras, testeadas y listas para escalar.`;
  let optimizedHeadline = currentCv.headline;
  let optimizedSkills = Array.from(stackUnion).slice(0, 24);
  let optimizedExperience = currentCv.experience;
  let suggestions = [
    "Incluí métricas medibles (latencia, cobertura de tests, reducción de tiempo o volumen de datos) en cada bullet.",
    "Destacá tus proyectos del portafolio con enlace directo a demo y repositorio GitHub.",
    "Mantené el CV en exactamente 1 carilla formato ATS (sin columnas gráficas complejas ni barras de progreso).",
  ];

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: cvOutputSchema }),
      instructions:
        "Sos un Tech Recruiter y Career Coach IT senior. Traducí experiencia real y proyectos técnicos a lenguaje de impacto ATS en español, conciso para que quepa en 1 carilla A4. No inventes empleos que el usuario no mencionó.",
      prompt: `Perfil: ${profile?.targetRole} | Nivel: ${profile?.experienceLevel} | País: ${profile?.country}\nCV actual: ${JSON.stringify(currentCv)}\nTexto importado: ${(body.rawText ?? currentCv.rawImportedText ?? "").slice(0, 6000)}\nProyectos del bootcamp: ${completedProjects.map((p) => `${p.title} (${p.stack.join(", ")}): ${p.tagline}`).join(" | ")}`,
    });
    if (!output) throw new Error("Empty CV output");
    return output;
  });
  if (generated?.value) {
    const output = generated.value;
    optimizedHeadline = output.headline;
    optimizedSummary = output.summary;
    optimizedSkills = output.skills.slice(0, 24);
    if (output.experience.length > 0) optimizedExperience = output.experience;
    suggestions = output.suggestions;
  }

  const nextCv: CvData = {
    ...currentCv,
    headline: optimizedHeadline,
    summary: optimizedSummary,
    skills: optimizedSkills,
    experience: optimizedExperience,
    rawImportedText: body.rawText ?? currentCv.rawImportedText,
    lastOptimizedAt: new Date().toISOString(),
  };

  await db
    .insert(userProfile)
    .values({ userId: session.user.id, cvData: nextCv })
    .onConflictDoUpdate({
      target: userProfile.userId,
      set: { cvData: nextCv },
    });

  return Response.json({ cv: nextCv, suggestions });
}
