import React from "react";
import { describe, expect, it } from "vitest";
import { renderToBuffer } from "@react-pdf/renderer";
import {
  computeAdaptiveSchedule,
  computeSkillNodeStatuses,
  formatDuration,
  getBestScore,
} from "@/lib/curriculum-logic";
import { computeLocalEmbedding, cosineSimilarity, EMBEDDING_DIMENSIONS } from "@/lib/ai/local-embeddings";
import { AtsCvDocument } from "@/lib/cv-pdf";

describe("Skill Tree DAG & Curriculum Logic", () => {
  it("unlocks nodes progressively as prerequisites complete", () => {
    const nodes = [
      { id: "git", prerequisites: [] },
      { id: "ts", prerequisites: ["git"] },
      { id: "next", prerequisites: ["ts"] },
    ];
    const s0 = computeSkillNodeStatuses(nodes, new Set());
    expect(s0.get("git")).toBe("unlocked");
    expect(s0.get("ts")).toBe("locked");
    expect(s0.get("next")).toBe("locked");

    const s1 = computeSkillNodeStatuses(nodes, new Set(["git"]));
    expect(s1.get("git")).toBe("completed");
    expect(s1.get("ts")).toBe("unlocked");
    expect(s1.get("next")).toBe("locked");

    const s2 = computeSkillNodeStatuses(nodes, new Set(["git", "ts"]));
    expect(s2.get("next")).toBe("unlocked");
  });

  it("retains the highest score across unlimited attempts", () => {
    expect(getBestScore([])).toBe(0);
    expect(getBestScore([45, 92, 70, 88])).toBe(92);
  });

  it("computes adaptive pacing calendar and formats durations", () => {
    const sched = computeAdaptiveSchedule(300, 12);
    expect(sched.totalWeeks).toBe(25);
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(120)).toBe("2 h");
    expect(formatDuration(95)).toBe("1 h 35 min");
  });
});

describe("Local pgvector embeddings", () => {
  it("produces normalized 768-dim vectors with sensible cosine similarity", () => {
    const a = computeLocalEmbedding("PostgreSQL pgvector HNSW vector search index");
    const b = computeLocalEmbedding("pgvector cosine similarity index in PostgreSQL");
    const c = computeLocalEmbedding("receta tradicional de pastas con salsa");

    expect(a).toHaveLength(EMBEDDING_DIMENSIONS);
    expect(cosineSimilarity(a, b)).toBeGreaterThan(cosineSimilarity(a, c));
  });
});

describe("1-page ATS CV PDF export", () => {
  it("renders a valid PDF buffer", async () => {
    const element = React.createElement(AtsCvDocument, {
      cv: {
        fullName: "Alex Rivera",
        headline: "Full-Stack & Applied AI Engineer",
        email: "alex@tobiascore.dev",
        location: "Montevideo, Uruguay",
        summary: "Ingeniero de software orientado a productos SaaS con TypeScript, Next.js y PostgreSQL.",
        skills: ["TypeScript", "React 19", "Next.js", "PostgreSQL", "Docker"],
        experience: [
          {
            id: "1",
            role: "Software Engineer",
            company: "Norte Cloud",
            period: "2024 – 2026",
            bullets: ["Reduje el LCP en 42% migrando a RSC."],
          },
        ],
        education: [{ id: "e1", degree: "Licenciatura en Computación", institution: "UdelaR", period: "2024 – 2027" }],
        languages: ["Español", "Inglés"],
        certifications: ["TobIA's Core — Full-Stack & Applied AI (2027)"],
      },
      projects: [
        {
          title: "TobIA's Core",
          tagline: "Plataforma EdTech con RAG y Venture Builder.",
          stack: ["Next.js", "PostgreSQL", "pgvector"],
        },
      ],
    });
    const buffer = await renderToBuffer(element as unknown as Parameters<typeof renderToBuffer>[0]);
    expect(buffer.byteLength).toBeGreaterThan(1000);
    expect(buffer.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });
});
