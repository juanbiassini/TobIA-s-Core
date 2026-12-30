import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToBuffer } from "@react-pdf/renderer";

vi.mock("server-only", () => ({}));

import { LESSONS_1_2, PHASES_1_2, ASSESSMENTS_1_2 } from "@/content/phases-1-2";
import { LESSONS_3_5, PHASES_3_5, ASSESSMENTS_3_5 } from "@/content/phases-3-5";
import { BOOTCAMP_PROJECTS } from "@/content/projects-and-lab";
import { buildWeeklyStudyPlan } from "@/lib/curriculum-logic";
import { buildLastSevenDays, computeUpdatedStreak } from "@/lib/streak";
import {
  VENTURE_ARCHETYPE_LIST,
  detectVentureArchetype,
} from "@/lib/venture-archetypes";
import {
  auditVentureEvidenceFallback,
  generateVenturePlanFallback,
} from "@/lib/ai/fallback-engine";
import { AtsCvDocument } from "@/lib/cv-pdf";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

function countPdfPages(buf: Buffer): number {
  const latin = buf.toString("latin1");
  const matches = latin.match(/\/Type\s*\/Page\b(?!s)/g);
  return matches ? matches.length : 0;
}

describe("Dynamic Weekly Study Plan", () => {
  const phases = [...PHASES_1_2, ...PHASES_3_5];
  const lessons = [...LESSONS_1_2, ...LESSONS_3_5];
  const assessments = [...ASSESSMENTS_1_2, ...ASSESSMENTS_3_5];
  const projects = BOOTCAMP_PROJECTS.map((p) => ({
    slug: p.slug,
    phaseId: p.phaseId,
    phaseNumber: p.phaseNumber,
    orderIndex: p.orderIndex,
    title: p.title,
    tagline: p.tagline,
    estimatedHours: p.estimatedHours,
    stack: p.stack,
  }));

  it("recalculates weeks live when weeklyHours changes and splits large projects into sprints", () => {
    const slowPlan = buildWeeklyStudyPlan({
      weeklyHours: 6,
      phases,
      lessons,
      assessments,
      projects,
      completedLessonIds: new Set(),
      passedAssessmentIds: new Set(),
      projectStatusBySlug: new Map(),
    });
    const fastPlan = buildWeeklyStudyPlan({
      weeklyHours: 24,
      phases,
      lessons,
      assessments,
      projects,
      completedLessonIds: new Set(),
      passedAssessmentIds: new Set(),
      projectStatusBySlug: new Map(),
    });

    expect(slowPlan.totalWeeks).toBeGreaterThan(fastPlan.totalWeeks);
    expect(slowPlan.currentWeekNumber).toBe(1);
    expect(slowPlan.weeks.some((w) => w.items.some((i) => i.title.includes("Sprint")))).toBe(true);
    expect(slowPlan.weeks.slice(1).every((w) => w.status === "upcoming")).toBe(true);
  });
});

describe("Daily Study Streak Engine", () => {
  it("starts at 1, is idempotent same day, increments consecutive day, and resets while preserving longestStreak", () => {
    const s1 = computeUpdatedStreak(
      { currentStreak: 0, longestStreak: 0, lastStreakDate: null, activeDaysHistory: [] },
      "2026-12-20",
    );
    expect(s1.currentStreak).toBe(1);
    expect(s1.longestStreak).toBe(1);
    expect(s1.updated).toBe(true);

    const sameDay = computeUpdatedStreak(s1, "2026-12-20");
    expect(sameDay.currentStreak).toBe(1);
    expect(sameDay.updated).toBe(false);

    const nextDay = computeUpdatedStreak(sameDay, "2026-12-21");
    expect(nextDay.currentStreak).toBe(2);
    expect(nextDay.longestStreak).toBe(2);
    expect(nextDay.updated).toBe(true);

    const missedGap = computeUpdatedStreak(nextDay, "2026-12-24");
    expect(missedGap.currentStreak).toBe(1);
    expect(missedGap.longestStreak).toBe(2);
    expect(missedGap.updated).toBe(true);

    const seven = buildLastSevenDays(missedGap.activeDaysHistory, "2026-12-24");
    expect(seven).toHaveLength(7);
    expect(seven.filter((d) => d.active).length).toBe(3);
    expect(seven[6]?.isToday).toBe(true);
    expect(seven[6]?.active).toBe(true);
  });
});

describe("Domain-Adaptive Venture Builder", () => {
  it("detects YouTube/creator projects as creator_media and produces creator-specific modules, canvas, KPIs, and audits", () => {
    const detected = detectVentureArchetype({
      explicit: "auto",
      name: "DevLab YouTube",
      ideaSummary: "Quiero ser youtuber de tecnología y programación con videos semanales",
      targetMarket: "Estudiantes y devs",
    });
    expect(detected).toBe("creator_media");

    const plan = generateVenturePlanFallback({
      name: "DevLab YouTube",
      ideaSummary: "Quiero ser youtuber de tecnología y programación con tutoriales prácticos",
      targetMarket: "Estudiantes hispanohablantes",
      founderSkills: "TypeScript y edición de video",
      capitalAvailable: "$0 USD",
      weeklyHours: 8,
      archetype: "auto",
      intakeAnswers: {
        platform: "YouTube (largo + Shorts)",
        format: "1 video largo/semana",
        monetization: "Programa de socios / AdSense",
      },
    });

    expect(plan.archetype).toBe("creator_media");
    expect(plan.modules).toHaveLength(7);
    const joinedModules = plan.modules.map((m) => `${m.title} ${m.objective}`).join(" ").toLowerCase();
    expect(joinedModules).toMatch(/audiencia|nicho|video|guion|miniatura|retenci|ctr|monetiz/);
    expect(joinedModules).not.toMatch(/ventas b2b|llamadas en fr[ií]o|prospectar clientes/);
    expect(plan.customMetrics.some((m) => m.key === "videos_published")).toBe(true);
    expect(plan.canvasLabels.keyMetrics.toLowerCase()).toContain("ctr");

    const audit = auditVentureEvidenceFallback({
      moduleTitle: plan.modules[0]!.title,
      evidenceType: "metrics",
      content: "Primer video publicado con CTR de 6.8%, retención media AVD de 52% y 14 comentarios pidiendo parte 2.",
      hasAttachment: false,
      archetype: "creator_media",
    });
    expect(audit.critique.toLowerCase()).toMatch(/ctr|retenci|audiencia/);
    expect(audit.nextActions.join(" ").toLowerCase()).toMatch(/miniatura|ctr|retenci|guion/);
  });

  it("supports all 13 global archetypes with 3 scenarios, 9 canvas fields, custom metrics, and 7 non-empty modules", () => {
    expect(VENTURE_ARCHETYPE_LIST).toHaveLength(13);
    for (const bp of VENTURE_ARCHETYPE_LIST) {
      const plan = generateVenturePlanFallback({
        name: bp.examples.name,
        ideaSummary: bp.examples.idea,
        targetMarket: bp.examples.market,
        founderSkills: "Ejecución y análisis",
        capitalAvailable: "$100 USD",
        weeklyHours: 10,
        archetype: bp.id,
      });
      expect(plan.archetype).toBe(bp.id);
      expect(plan.scenarios.map((s) => s.id)).toEqual(["bootstrap_zero", "low_capital", "accelerated"]);
      expect(Object.keys(plan.leanCanvas)).toHaveLength(9);
      expect(Object.keys(plan.canvasLabels)).toHaveLength(9);
      expect(plan.customMetrics.length).toBeGreaterThanOrEqual(4);
      expect(plan.modules).toHaveLength(7);
      for (const mod of plan.modules) {
        expect(mod.title.trim().length).toBeGreaterThan(3);
        expect(mod.steps.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("auto-detects the 6 newly added global venture categories accurately", () => {
    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "PixelQuest",
        ideaSummary: "Videojuego indie en Godot para Steam y app móvil",
      }),
    ).toBe("mobile_gaming");

    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "TurnoLocal",
        ideaSummary: "Marketplace de reservas y alquileres que conecta proveedores y compradores",
      }),
    ).toBe("marketplace_platform");

    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "AgroSense Node",
        ideaSummary: "Sensor IoT hardware con ESP32 y carcasa en impresión 3D",
      }),
    ).toBe("hardware_industrial");

    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "FuerzaConsciente",
        ideaSummary: "Coaching de nutrición, fitness y entrenamiento personal",
      }),
    ).toBe("health_wellness");

    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "Noche Analógica",
        ideaSummary: "Festival y ciclo de música electrónica con conciertos y eventos en vivo",
      }),
    ).toBe("arts_events");

    expect(
      detectVentureArchetype({
        explicit: "auto",
        name: "CicloVerde",
        ideaSummary: "ONG de reciclaje, economía circular y compostaje comunitario",
      }),
    ).toBe("nonprofit_impact");
  });
});

describe("1-Page ATS CV PDF with Embedded High-Quality Photo", () => {
  it("stays strictly on 1 single A4 page even when full with photo, experience, projects, education, and certs", async () => {
    const avatarBytes = readFileSync(path.join(PUBLIC_DIR, "images/brand/demo-architect-avatar.jpg"));
    const avatarDataUri = `data:image/jpeg;base64,${avatarBytes.toString("base64")}`;

    const element = React.createElement(AtsCvDocument, {
      cv: {
        fullName: "Alex Rivera",
        headline: "Full-Stack & Applied AI Engineer",
        email: "alex@tobiascore.dev",
        location: "Montevideo, Uruguay",
        summary:
          "Desarrollador Full-Stack con foco en TypeScript estricto, React 19, Next.js App Router, PostgreSQL/pgvector e integración productiva de LLMs con pruebas automatizadas.",
        skills: [
          "TypeScript", "JavaScript", "React 19", "Next.js", "Tailwind CSS",
          "Node.js", "NestJS", "Fastify", "PostgreSQL", "pgvector",
          "Drizzle ORM", "Python", "FastAPI", "Docker", "GitHub Actions",
          "Vitest", "Playwright", "Redis", "Zod", "OpenTelemetry",
        ],
        experience: [
          {
            id: "1",
            role: "Full-Stack Software Engineer",
            company: "Norte Cloud Systems",
            period: "2024 – Presente",
            location: "Remoto",
            bullets: [
              "Migré el portal core a Next.js App Router + Server Components reduciendo LCP en 42%.",
              "Diseñé un pipeline RAG híbrido con pgvector HNSW para más de 25.000 documentos internos.",
              "Implementé CI/CD en GitHub Actions con Vitest + Playwright sin regresiones críticas.",
            ],
          },
          {
            id: "2",
            role: "Backend Engineer",
            company: "RioPlatense Tech",
            period: "2022 – 2024",
            location: "Montevideo",
            bullets: [
              "Construí APIs modulares en Node.js + PostgreSQL con transacciones ACID e idempotencia.",
              "Reduje latencia p95 de reportes financieros de 1.8s a 190ms con índices compuestos.",
            ],
          },
          {
            id: "3",
            role: "Frontend Developer",
            company: "Veridia Labs",
            period: "2021 – 2022",
            location: "Remoto",
            bullets: [
              "Estandaricé biblioteca de componentes accesibles con React y pruebas automatizadas.",
            ],
          },
        ],
        education: [
          { id: "e1", degree: "Full-Stack & Applied AI Engineering", institution: "TobIA's Core", period: "2026 – 2027" },
          { id: "e2", degree: "Licenciatura en Computación", institution: "UdelaR", period: "En curso" },
        ],
        languages: ["Español (Nativo)", "Inglés (B2/C1 Técnico)"],
        certifications: [
          "Fase 1 — Fundamentos Sólidos",
          "Fase 2 — Frontend Moderno",
          "Fase 3 — Backend & PostgreSQL",
          "Fase 4 — Applied AI Engineering",
        ],
        showPhotoInPdf: true,
      },
      projects: [
        { title: "CoreStack Architecture", tagline: "Plataforma modular SaaS y RAG híbrido.", stack: ["Next.js", "PostgreSQL", "pgvector"] },
        { title: "SeatLock Live", tagline: "Ticketing concurrente sin sobreventa.", stack: ["React 19", "PostgreSQL", "Playwright"] },
        { title: "JurisRAG Copilot", tagline: "Auditoría documental con citas.", stack: ["Python", "pgvector", "Gemini"] },
        { title: "CorePay Ledger", tagline: "Libro mayor contable idempotente.", stack: ["TypeScript", "NestJS", "PostgreSQL"] },
      ],
      avatarDataUri,
      showPhoto: true,
      portfolioUrl: "https://tobiascore.dev/p/demo-architect",
    });

    const buffer = await renderToBuffer(element as unknown as Parameters<typeof renderToBuffer>[0]);
    expect(buffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(countPdfPages(buffer)).toBe(1);
    expect(buffer.byteLength).toBeGreaterThan(20_000);
  });
});

describe("Copy, Privacy & 15/15 Infographics Audit", () => {
  it("ensures every single lesson has an infographic image present on disk", () => {
    const allLessons = [...LESSONS_1_2, ...LESSONS_3_5];
    expect(allLessons).toHaveLength(15);
    for (const lesson of allLessons) {
      expect(lesson.infographicUrl, `Lesson ${lesson.slug} missing infographicUrl`).toBeTruthy();
      const fullPath = path.join(PUBLIC_DIR, lesson.infographicUrl!.replace(/^\/+/, ""));
      expect(existsSync(fullPath), `Missing infographic asset: ${lesson.infographicUrl}`).toBe(true);
    }
  });

  it("removes childish/exaggerated copy and personal repo URLs from public files", () => {
    const filesToCheck = [
      "src/app/page.tsx",
      "src/app/program/page.tsx",
      "src/db/seed.ts",
      "src/components/alis/alis-chat-core.tsx",
      "src/components/alis/alis-floating-widget.tsx",
      "src/components/onboarding/onboarding-client.tsx",
    ];
    const forbidden = [
      /ingeniero de [ée]lite/i,
      /portafolio de [ée]lite/i,
      /juanbiassini/i,
      /💙/,
      /mentora dulce/i,
      /romperla/i,
    ];
    for (const relPath of filesToCheck) {
      const text = readFileSync(path.resolve(process.cwd(), relPath), "utf8");
      for (const rx of forbidden) {
        expect(text, `Forbidden pattern ${rx} found in ${relPath}`).not.toMatch(rx);
      }
    }
  });
});
