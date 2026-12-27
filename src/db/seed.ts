import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

dotenv.config({ path: [".env.local", ".env"] });
import * as schema from "./schema";
import { PHASES_1_2, SKILL_NODES_1_2, LESSONS_1_2, ASSESSMENTS_1_2 } from "../content/phases-1-2";
import { PHASES_3_5, SKILL_NODES_3_5, LESSONS_3_5, ASSESSMENTS_3_5 } from "../content/phases-3-5";
import { BOOTCAMP_PROJECTS, DELTA_UPDATES } from "../content/projects-and-lab";
import { DOCS_CORPUS } from "../content/docs-corpus";
import { computeLocalEmbedding } from "../lib/ai/local-embeddings";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://tobias:tobias@localhost:5432/tobias_core";

async function main() {
  const client = postgres(DATABASE_URL, { max: 2, prepare: false });
  const db = drizzle(client, { schema, casing: "snake_case" });

  console.log("🌱 Seeding TobIA's Core database...");

  // 1. Phases
  const allPhases = [...PHASES_1_2, ...PHASES_3_5];
  for (const phase of allPhases) {
    await db
      .insert(schema.bootcampPhase)
      .values(phase)
      .onConflictDoUpdate({
        target: schema.bootcampPhase.id,
        set: {
          title: phase.title,
          subtitle: phase.subtitle,
          description: phase.description,
          weekStart: phase.weekStart,
          weekEnd: phase.weekEnd,
          estimatedHours: phase.estimatedHours,
          posterUrl: phase.posterUrl,
          technologies: phase.technologies,
          outcomes: phase.outcomes,
        },
      });
  }

  // 2. Skill Tree Nodes
  const allNodes = [...SKILL_NODES_1_2, ...SKILL_NODES_3_5];
  for (const node of allNodes) {
    await db
      .insert(schema.skillNode)
      .values(node)
      .onConflictDoUpdate({
        target: schema.skillNode.id,
        set: {
          title: node.title,
          summary: node.summary,
          week: node.week,
          estimatedMinutes: node.estimatedMinutes,
          nodeType: node.nodeType,
          prerequisites: node.prerequisites,
          positionX: node.positionX,
          positionY: node.positionY,
          techIcon: node.techIcon,
          linkedSlug: node.linkedSlug,
        },
      });
  }

  // 3. Lessons
  const allLessons = [...LESSONS_1_2, ...LESSONS_3_5];
  for (const lessonItem of allLessons) {
    await db
      .insert(schema.lesson)
      .values(lessonItem)
      .onConflictDoUpdate({
        target: schema.lesson.id,
        set: {
          title: lessonItem.title,
          subtitle: lessonItem.subtitle,
          estimatedMinutes: lessonItem.estimatedMinutes,
          difficulty: lessonItem.difficulty,
          technologies: lessonItem.technologies,
          infographicUrl: lessonItem.infographicUrl,
          contentMarkdown: lessonItem.contentMarkdown,
          realWorldUseCase: lessonItem.realWorldUseCase,
          productionPitfalls: lessonItem.productionPitfalls,
          codeExamples: lessonItem.codeExamples,
        },
      });
  }

  // 4. Assessments
  const allAssessments = [...ASSESSMENTS_1_2, ...ASSESSMENTS_3_5];
  for (const item of allAssessments) {
    await db
      .insert(schema.assessment)
      .values(item)
      .onConflictDoUpdate({
        target: schema.assessment.id,
        set: {
          title: item.title,
          description: item.description,
          estimatedMinutes: item.estimatedMinutes,
          passingScore: item.passingScore,
          questions: item.questions,
        },
      });
  }

  // 5. Day-0 Bootcamp Projects
  for (const proj of BOOTCAMP_PROJECTS) {
    await db
      .insert(schema.bootcampProject)
      .values(proj)
      .onConflictDoUpdate({
        target: schema.bootcampProject.id,
        set: {
          title: proj.title,
          tagline: proj.tagline,
          businessProblem: proj.businessProblem,
          estimatedHours: proj.estimatedHours,
          difficulty: proj.difficulty,
          stack: proj.stack,
          deliverables: proj.deliverables,
          samplePrd: proj.samplePrd,
          sampleArchitectureNotes: proj.sampleArchitectureNotes,
        },
      });
  }

  // 6. Delta Learning Updates
  for (const upd of DELTA_UPDATES) {
    await db
      .insert(schema.curriculumUpdate)
      .values(upd)
      .onConflictDoUpdate({
        target: schema.curriculumUpdate.id,
        set: {
          title: upd.title,
          summary: upd.summary,
          deltaMarkdown: upd.deltaMarkdown,
          versionLabel: upd.versionLabel,
          estimatedMinutes: upd.estimatedMinutes,
        },
      });
  }

  // 7. Curated Official Docs with 768-dim embeddings for pgvector cosine similarity
  for (const doc of DOCS_CORPUS) {
    const embedding = computeLocalEmbedding(`${doc.technology} ${doc.title} ${doc.tags.join(" ")} ${doc.content}`);
    await db
      .insert(schema.docChunk)
      .values({
        id: doc.id,
        slug: doc.slug,
        technology: doc.technology,
        versionLabel: doc.versionLabel,
        title: doc.title,
        sourceUrl: doc.sourceUrl,
        content: doc.content,
        tags: doc.tags,
        embedding,
      })
      .onConflictDoUpdate({
        target: schema.docChunk.id,
        set: {
          technology: doc.technology,
          versionLabel: doc.versionLabel,
          title: doc.title,
          sourceUrl: doc.sourceUrl,
          content: doc.content,
          tags: doc.tags,
          embedding,
        },
      });
  }

  // 8. Public Showcase Portfolio ("demo-architect") — generic demo profile, zero personal data
  const demoUserId = "demo-architect-user";
  const demoStreakHistory = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
  await db
    .insert(schema.user)
    .values({
      id: demoUserId,
      name: "Alex Rivera",
      email: "showcase@tobiascore.dev",
      emailVerified: true,
      username: "demo-architect",
      onboardingCompleted: true,
      image: "/images/brand/demo-architect-avatar.jpg",
    })
    .onConflictDoUpdate({
      target: schema.user.id,
      set: {
        name: "Alex Rivera",
        emailVerified: true,
        username: "demo-architect",
        onboardingCompleted: true,
        image: "/images/brand/demo-architect-avatar.jpg",
      },
    });

  await db
    .insert(schema.userProfile)
    .values({
      userId: demoUserId,
      alias: "Alex",
      headline: "Full-Stack & Applied AI Engineer",
      targetRole: "AI Engineer",
      experienceLevel: "Semi-Senior / Transición de Stack",
      weeklyHours: 16,
      country: "Uruguay",
      bio: "Ingeniero Full-Stack enfocado en arquitecturas Next.js App Router, PostgreSQL/pgvector, sistemas RAG evaluados y productos SaaS listos para producción.",
      avatarUrl: "/images/brand/demo-architect-avatar.jpg",
      isPortfolioPublic: true,
      currentStreak: 14,
      longestStreak: 21,
      lastStreakDate: new Date().toISOString().slice(0, 10),
      activeDaysHistory: demoStreakHistory,
      socialLinks: {
        github: "https://github.com/tobiascore-demo",
        linkedin: "https://linkedin.com/in/tobiascore-demo",
        x: "https://x.com/tobiascore",
        website: "https://tobiascore.dev",
      },
      cvData: {
        fullName: "Alex Rivera",
        headline: "Full-Stack & Applied AI Engineer",
        email: "alex@tobiascore.dev",
        location: "Montevideo, Uruguay (Remoto Global)",
        summary:
          "Desarrollador Full-Stack especializado en TypeScript estricto, React 19, Next.js App Router, PostgreSQL con pgvector e integración productiva de LLMs. Enfoque extremo en seguridad OWASP, pruebas automatizadas (Vitest/Playwright) y entrega end-to-end.",
        skills: [
          "TypeScript",
          "React 19",
          "Next.js",
          "Tailwind CSS",
          "Node.js",
          "NestJS",
          "PostgreSQL",
          "pgvector",
          "Drizzle ORM",
          "Python",
          "Vercel AI SDK",
          "Docker",
          "GitHub Actions",
          "Vitest",
          "Playwright",
        ],
        experience: [
          {
            id: "exp-1",
            role: "Full-Stack Software Engineer",
            company: "Norte Cloud Systems",
            period: "2024 – Presente",
            location: "Remoto",
            bullets: [
              "Migré el portal core a Next.js App Router + Server Components reduciendo el LCP en un 42% y JS enviado al cliente en 38%.",
              "Diseñé un pipeline RAG híbrido con PostgreSQL pgvector (HNSW) y citaciones verificadas para más de 25.000 documentos internos.",
              "Establecí CI/CD en GitHub Actions con Vitest + Playwright, eliminando regresiones críticas en despliegues semanales.",
            ],
          },
          {
            id: "exp-2",
            role: "Backend & Data Engineer",
            company: "RioPlatense Tech",
            period: "2022 – 2024",
            location: "Montevideo",
            bullets: [
              "Construí APIs modulares en Node.js + PostgreSQL con transacciones ACID e idempotencia procesando >12.000 órdenes/día.",
              "Reduje la latencia p95 de reportes financieros de 1.8s a 190ms mediante índices compuestos B-Tree y optimización de consultas.",
            ],
          },
        ],
        education: [
          {
            id: "edu-1",
            degree: "Full-Stack & Applied AI Engineering Program (2027)",
            institution: "TobIA's Core",
            period: "2026 – 2027",
          },
          {
            id: "edu-2",
            degree: "Licenciatura en Computación",
            institution: "Universidad de la República",
            period: "En curso",
          },
        ],
        languages: ["Español (Nativo)", "Inglés (B2/C1 Técnico)"],
        certifications: [
          "Fase 1 — Fundamentos Sólidos (TypeScript & Git Pro)",
          "Fase 2 — Frontend Moderno (React 19 & Next.js)",
          "Fase 3 — Backend & PostgreSQL Modular",
          "Fase 4 — Applied AI Engineering (RAG & Agentes)",
        ],
      },
    })
    .onConflictDoUpdate({
      target: schema.userProfile.userId,
      set: {
        alias: "Alex",
        headline: "Full-Stack & Applied AI Engineer",
        targetRole: "AI Engineer",
        experienceLevel: "Semi-Senior / Transición de Stack",
        weeklyHours: 16,
        country: "Uruguay",
        bio: "Ingeniero Full-Stack enfocado en arquitecturas Next.js App Router, PostgreSQL/pgvector, sistemas RAG evaluados y productos SaaS listos para producción.",
        avatarUrl: "/images/brand/demo-architect-avatar.jpg",
        isPortfolioPublic: true,
        currentStreak: 14,
        longestStreak: 21,
        lastStreakDate: new Date().toISOString().slice(0, 10),
        activeDaysHistory: demoStreakHistory,
      },
    });

  const demoProjects = [
    {
      id: "demo-proj-tobias-core",
      userId: demoUserId,
      bootcampProjectId: null,
      slug: "corestack-architecture",
      title: "CoreStack Architecture — Plataforma Modular SaaS & RAG",
      tagline:
        "Referencia técnica full-stack con búsqueda híbrida en pgvector, asistente socrático, exportación CV ATS en 1 página y panel de métricas.",
      description:
        "Arquitectura monolito modular con Next.js 16 App Router, Better Auth (OAuth, OTP, 2FA TOTP), cifrado BYOK AES-256-GCM y Vercel AI SDK v7.",
      status: "completed",
      isExternal: true,
      featuredInPortfolio: true,
      stack: ["Next.js", "TypeScript", "PostgreSQL", "pgvector", "Drizzle ORM", "Docker", "Tailwind CSS"],
      repoUrl: "https://github.com/tobiascore-demo/corestack-architecture",
      demoUrl: "https://corestack-demo.tobiascore.dev",
      architectureSummary:
        "Monolito modular tipado de extremo a extremo, índice HNSW sobre embeddings de 768 dimensiones, autenticación con rate limiting persistido en PostgreSQL y fallback determinístico resiliente.",
      completedAt: new Date(),
    },
    {
      id: "demo-proj-seatlock",
      userId: demoUserId,
      bootcampProjectId: "proj-seatlock",
      slug: "seatlock-live",
      title: "SeatLock Live — Ticketing de Alta Concurrencia",
      tagline: "Sistema de reservas en tiempo real con bloqueo transaccional anti-sobreventa y tests E2E Playwright.",
      description: "Garantiza cero ventas duplicadas bajo 200 requests simultáneos usando constraints UNIQUE y transacciones serializables.",
      status: "completed",
      isExternal: false,
      featuredInPortfolio: true,
      stack: ["Next.js", "React 19", "PostgreSQL", "Playwright", "Tailwind CSS"],
      repoUrl: "https://github.com/tobiascore-demo/seatlock-live",
      demoUrl: "https://seatlock-demo.tobiascore.dev",
      architectureSummary: "App Router con Cache Components para el catálogo y transacciones atómicas en la reserva de asientos.",
      completedAt: new Date(),
    },
    {
      id: "demo-proj-jurisrag",
      userId: demoUserId,
      bootcampProjectId: "proj-jurisrag",
      slug: "jurisrag-copilot",
      title: "JurisRAG Copilot — Auditoría Legal con RAG Híbrido",
      tagline: "Asistente de contratos con citas verificables por cláusula, embeddings en pgvector y agentes con tool calling.",
      description: "Combina búsqueda léxica y similitud coseno en PostgreSQL con salidas JSON estrictas validadas por Zod.",
      status: "completed",
      isExternal: false,
      featuredInPortfolio: true,
      stack: ["Python", "PostgreSQL", "pgvector", "Gemini", "Vercel AI SDK"],
      repoUrl: "https://github.com/tobiascore-demo/jurisrag-copilot",
      demoUrl: null,
      architectureSummary: "Ingesta con chunking semántico, índice HNSW, trazabilidad de citas y evaluación continua de alucinaciones.",
      completedAt: new Date(),
    },
  ];

  for (const dp of demoProjects) {
    await db
      .insert(schema.userProject)
      .values(dp)
      .onConflictDoUpdate({
        target: schema.userProject.id,
        set: {
          slug: dp.slug,
          title: dp.title,
          tagline: dp.tagline,
          description: dp.description,
          status: dp.status,
          isExternal: dp.isExternal,
          featuredInPortfolio: dp.featuredInPortfolio,
          stack: dp.stack,
          repoUrl: dp.repoUrl,
          demoUrl: dp.demoUrl,
          architectureSummary: dp.architectureSummary,
        },
      });
  }

  console.log(
    `✅ Seed complete: ${allPhases.length} phases, ${allNodes.length} skill nodes, ${allLessons.length} lessons, ${allAssessments.length} assessments, ${BOOTCAMP_PROJECTS.length} Day-0 projects, ${DELTA_UPDATES.length} delta updates, ${DOCS_CORPUS.length} pgvector doc chunks.`,
  );

  await client.end();
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
