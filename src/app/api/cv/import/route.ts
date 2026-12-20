import { eq } from "drizzle-orm";
import mammoth from "mammoth";
import { extractText } from "unpdf";
import { db } from "@/lib/db";
import { userProfile, type CvData } from "@/db/schema";
import { requireApiUser } from "@/lib/session";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return Response.json({ error: "Formulario inválido" }, { status: 400 });

  const file = formData.get("file");
  const rawTextInput = String(formData.get("rawText") ?? "").trim();
  let extractedText = rawTextInput;

  if (file instanceof File) {
    if (file.size > MAX_BYTES) {
      return Response.json({ error: "El archivo supera el límite de 5 MB." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const name = file.name.toLowerCase();

    try {
      if (name.endsWith(".pdf")) {
        const res = await extractText(new Uint8Array(buffer), { mergePages: true });
        extractedText = Array.isArray(res.text) ? res.text.join("\n") : String(res.text ?? "");
      } else if (name.endsWith(".docx")) {
        const res = await mammoth.extractRawText({ buffer });
        extractedText = res.value;
      } else {
        extractedText = buffer.toString("utf8");
      }
    } catch {
      return Response.json({ error: "No pudimos leer el contenido del archivo. Probá con PDF, DOCX o texto plano." }, { status: 400 });
    }
  }

  extractedText = extractedText.trim().slice(0, 12000);
  if (!extractedText) {
    return Response.json({ error: "Subí un archivo PDF/DOCX o pegá el texto de tu CV." }, { status: 400 });
  }

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, session.user.id)).limit(1);
  const existingCv: CvData = profile?.cvData ?? {
    fullName: session.user.name || "Developer",
    headline: profile?.headline || `${profile?.targetRole ?? "Full Stack"} & Applied AI Engineer`,
    email: session.user.email,
    location: profile?.country ?? "Uruguay",
    summary: "",
    skills: ["TypeScript", "React 19", "Next.js", "PostgreSQL"],
    experience: [],
    education: [],
    languages: ["Español (Nativo)"],
    certifications: [],
  };

  const detectedSkills = [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Node.js",
    "NestJS",
    "PostgreSQL",
    "SQL",
    "Python",
    "Docker",
    "Git",
    "Tailwind",
    "AWS",
    "Cloudflare",
    "Vitest",
    "Playwright",
    "Prisma",
    "Drizzle",
  ].filter((tech) => extractedText.toLowerCase().includes(tech.toLowerCase()));

  const nextCv: CvData = {
    ...existingCv,
    summary: existingCv.summary || extractedText.split(/\n+/).slice(0, 3).join(" ").slice(0, 360),
    skills: Array.from(new Set([...existingCv.skills, ...detectedSkills])).slice(0, 24),
    rawImportedText: extractedText,
  };

  await db
    .insert(userProfile)
    .values({ userId: session.user.id, cvData: nextCv })
    .onConflictDoUpdate({
      target: userProfile.userId,
      set: { cvData: nextCv },
    });

  return Response.json({ extractedLength: extractedText.length, detectedSkills, cv: nextCv });
}
