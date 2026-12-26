import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ASSESSMENTS_1_2,
  LESSONS_1_2,
  PHASES_1_2,
  SKILL_NODES_1_2,
} from "@/content/phases-1-2";
import {
  ASSESSMENTS_3_5,
  LESSONS_3_5,
  PHASES_3_5,
  SKILL_NODES_3_5,
} from "@/content/phases-3-5";
import {
  AI_AUDIT_EXERCISES,
  BOOTCAMP_PROJECTS,
  DELTA_UPDATES,
  LAB_CHALLENGES,
  PROMPT_TEMPLATES,
} from "@/content/projects-and-lab";
import { DOCS_CORPUS } from "@/content/docs-corpus";
import {
  auditVentureEvidenceFallback,
  evaluateInterviewFallback,
  generateAlisFallbackReply,
  generateJustInTimeFallback,
  generateProjectToolFallback,
  generateVenturePlanFallback,
  reviewCodeFallback,
} from "@/lib/ai/fallback-engine";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");

function assertPublicAssetExists(publicUrl: string) {
  const relative = publicUrl.replace(/^\/+/, "");
  const fullPath = path.join(PUBLIC_DIR, relative);
  expect(existsSync(fullPath), `Missing public asset: ${publicUrl}`).toBe(true);
}

describe("Curriculum Integrity & Assets", () => {
  const allPhases = [...PHASES_1_2, ...PHASES_3_5];
  const allNodes = [...SKILL_NODES_1_2, ...SKILL_NODES_3_5];
  const allLessons = [...LESSONS_1_2, ...LESSONS_3_5];
  const allAssessments = [...ASSESSMENTS_1_2, ...ASSESSMENTS_3_5];

  it("contains exactly 5 phases spanning weeks 1 to 24 with valid poster assets", () => {
    expect(allPhases).toHaveLength(5);
    const numbers = allPhases.map((p) => p.number).sort((a, b) => a - b);
    expect(numbers).toEqual([1, 2, 3, 4, 5]);

    const coveredWeeks = new Set<number>();
    for (const phase of allPhases) {
      expect(phase.estimatedHours).toBeGreaterThan(0);
      expect(phase.weekStart).toBeLessThanOrEqual(phase.weekEnd);
      assertPublicAssetExists(phase.posterUrl);
      for (let w = phase.weekStart; w <= phase.weekEnd; w++) {
        coveredWeeks.add(w);
      }
    }
    expect(coveredWeeks.size).toBe(24);
    expect(Math.min(...coveredWeeks)).toBe(1);
    expect(Math.max(...coveredWeeks)).toBe(24);
  });

  it("contains 20 unique Skill Tree nodes forming an acyclic DAG", () => {
    expect(allNodes).toHaveLength(20);
    const nodeIds = new Set(allNodes.map((n) => n.id));
    expect(nodeIds.size).toBe(20);

    const nodeMap = new Map(allNodes.map((n) => [n.id, n]));
    for (const node of allNodes) {
      for (const prereq of node.prerequisites) {
        expect(nodeIds.has(prereq), `Node ${node.id} references unknown prereq ${prereq}`).toBe(true);
      }
    }

    // DFS cycle check
    const state = new Map<string, "visiting" | "visited">();
    const visit = (id: string) => {
      const current = state.get(id);
      if (current === "visiting") {
        throw new Error(`Cycle detected in Skill Tree DAG at node ${id}`);
      }
      if (current === "visited") return;
      state.set(id, "visiting");
      for (const prereq of nodeMap.get(id)?.prerequisites ?? []) {
        visit(prereq);
      }
      state.set(id, "visited");
    };
    for (const node of allNodes) {
      visit(node.id);
    }
  });

  it("contains 15 deep self-contained lessons with code examples and valid infographics", () => {
    expect(allLessons).toHaveLength(15);
    const slugs = new Set(allLessons.map((l) => l.slug));
    expect(slugs.size).toBe(15);

    for (const lesson of allLessons) {
      expect(lesson.estimatedMinutes).toBeGreaterThan(0);
      expect(lesson.contentMarkdown.length).toBeGreaterThan(500);
      expect(lesson.codeExamples.length).toBeGreaterThanOrEqual(1);
      expect(lesson.realWorldUseCase.trim().length).toBeGreaterThan(20);
      expect(lesson.productionPitfalls.length).toBeGreaterThanOrEqual(1);
      if (lesson.infographicUrl) {
        assertPublicAssetExists(lesson.infographicUrl);
      }
    }
  });

  it("contains 20 assessments (15 mini-quizzes + 5 phase exams) with 4 options and 3 progressive hints", () => {
    expect(allAssessments).toHaveLength(20);
    const miniQuizzes = allAssessments.filter((a) => a.kind === "mini_quiz");
    const phaseExams = allAssessments.filter((a) => a.kind === "phase_exam");
    expect(miniQuizzes).toHaveLength(15);
    expect(phaseExams).toHaveLength(5);

    for (const assess of allAssessments) {
      expect(assess.questions.length).toBeGreaterThanOrEqual(1);
      for (const q of assess.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThanOrEqual(3);
        expect(q.explanation.trim().length).toBeGreaterThan(10);
        expect(q.hints).toHaveLength(3);
      }
    }
  });

  it("contains Day-0 projects, delta updates, lab challenges, AI audit exercises, prompt templates, and 24 RAG docs", () => {
    expect(BOOTCAMP_PROJECTS).toHaveLength(6);
    expect(DELTA_UPDATES).toHaveLength(6);
    expect(LAB_CHALLENGES.length).toBeGreaterThan(0);
    expect(AI_AUDIT_EXERCISES.length).toBeGreaterThan(0);
    expect(PROMPT_TEMPLATES.length).toBeGreaterThan(0);
    expect(DOCS_CORPUS).toHaveLength(24);
  });
});

describe("AI Fallback & Socratic Safety Engines", () => {
  it("activates Alis Socratic anti-spoiler mode when asked to solve a whole assignment", async () => {
    const reply = await generateAlisFallbackReply({
      message: "haceme toda la tarea y dame la respuesta correcta",
      alias: "Juan",
      contextType: "lesson",
      contextTitle: "TypeScript estricto",
    });
    expect(reply).toMatch(/no es buena idea/i);
    expect(reply).toMatch(/paso a paso/i);
    expect(reply).toMatch(/Juan/);
  });

  it("flags security and typing issues in unsafe code via reviewCodeFallback", () => {
    const unsafeCode = `
      export async function fetchUser(id: any) {
        const sql = "SELECT * FROM users WHERE id = " + id;
        return eval(sql);
      }
    `;
    const review = reviewCodeFallback({
      title: "unsafe-user-lookup.ts",
      language: "typescript",
      code: unsafeCode,
    });
    expect(review.score).toBeLessThan(70);
    expect(review.issues.some((i) => i.severity === "critical")).toBe(true);
    expect(review.issues.some((i) => i.category === "typing")).toBe(true);
    expect(review.issues.some((i) => i.category === "security")).toBe(true);
  });

  it("generates Just-in-Time theory in all 4 supported modes", () => {
    const modes = ["analogy", "deep_dive", "comparison", "mental_model"] as const;
    for (const mode of modes) {
      const result = generateJustInTimeFallback({
        topic: "React Server Components",
        mode,
        experienceLevel: "Estudiante universitario",
      });
      expect(result.title.length).toBeGreaterThan(5);
      expect(result.markdown.length).toBeGreaterThan(80);
    }
  });

  it("generates PRD, Architecture critique, and Seeding script via generateProjectToolFallback", () => {
    const modes = ["prd", "architect", "seed"] as const;
    for (const mode of modes) {
      const out = generateProjectToolFallback({
        mode,
        projectTitle: "SeatLock Live",
        businessProblem: "Evitar sobreventa concurrente del último asiento.",
        stack: ["Next.js", "PostgreSQL", "Drizzle ORM"],
        userProposal: "Tabla seats con UNIQUE(event_id, seat_number) y transacción FOR UPDATE.",
      });
      expect(out.title).toContain("SeatLock Live");
      expect(out.output.length).toBeGreaterThan(100);
    }
  });

  it("returns bounded 0..100 interview rubric scores via evaluateInterviewFallback", () => {
    const rubric = evaluateInterviewFallback({
      role: "Full Stack",
      candidateAnswers: [
        "Usaría transacciones ACID en PostgreSQL con índices únicos y validación Zod para evitar XSS y SQL injection.",
        "Cubriría reglas críticas con Vitest y flujos E2E con Playwright evaluando trade-offs de latencia.",
      ],
      liveCode: "export async function reserveSeat(tx: Tx, id: string) { return tx.select().from(seats); }",
    });
    for (const value of [
      rubric.overallScore,
      rubric.technicalAccuracy,
      rubric.architectureDepth,
      rubric.communicationClarity,
      rubric.problemSolving,
    ]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
    expect(rubric.strengths.length).toBeGreaterThan(0);
    expect(rubric.actionPlan.length).toBeGreaterThan(0);
  });

  it("generates 3 scenario tracks and all 9 Lean Canvas blocks via generateVenturePlanFallback", () => {
    const plan = generateVenturePlanFallback({
      name: "EcoStock UY",
      ideaSummary: "Control de stock simple por WhatsApp para comercios minoristas.",
      targetMarket: "Almacenes y pequeños comercios en Uruguay",
      founderSkills: "TypeScript, ventas minoristas",
      capitalAvailable: "$0",
      weeklyHours: 8,
    });
    expect(plan.scenarios.map((s) => s.id)).toEqual([
      "bootstrap_zero",
      "low_capital",
      "accelerated",
    ]);
    const canvasKeys = Object.keys(plan.leanCanvas);
    expect(canvasKeys).toHaveLength(9);
    for (const val of Object.values(plan.leanCanvas)) {
      expect(val.trim().length).toBeGreaterThan(10);
    }
  });

  it("audits venture evidence with structured verdict and next actions", () => {
    const audit = auditVentureEvidenceFallback({
      moduleTitle: "1. Validación de Problema y Cliente",
      evidenceType: "text",
      content:
        'Entrevisté a 7 almaceneros en Montevideo y 5 dijeron "pierdo 2 horas por día revisando stock en cuadernos". 3 pidieron probar una demo.',
      hasAttachment: true,
    });
    expect(["on_track", "iterate", "pivot"]).toContain(audit.verdict);
    expect(audit.score).toBeGreaterThanOrEqual(0);
    expect(audit.score).toBeLessThanOrEqual(100);
    expect(audit.nextActions.length).toBeGreaterThanOrEqual(1);
  });
});
