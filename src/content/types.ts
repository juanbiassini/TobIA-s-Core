import type { AssessmentQuestion } from "@/db/schema/bootcamp";

export interface SeedPhase {
  id: string;
  slug: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  weekStart: number;
  weekEnd: number;
  estimatedHours: number;
  posterUrl: string;
  technologies: string[];
  outcomes: string[];
}

export interface SeedSkillNode {
  id: string;
  slug: string;
  phaseId: string;
  title: string;
  summary: string;
  week: number;
  estimatedMinutes: number;
  nodeType: "core" | "lab" | "exam" | "project";
  prerequisites: string[];
  positionX: number;
  positionY: number;
  techIcon: string;
  linkedSlug: string;
}

export interface SeedLesson {
  id: string;
  slug: string;
  phaseId: string;
  skillNodeId: string;
  week: number;
  orderIndex: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: "Fundamental" | "Intermedio" | "Avanzado" | "Producción";
  technologies: string[];
  infographicUrl: string | null;
  contentMarkdown: string;
  realWorldUseCase: string;
  productionPitfalls: string[];
  codeExamples: Array<{ title: string; language: string; code: string; note?: string }>;
}

export interface SeedAssessment {
  id: string;
  slug: string;
  phaseId: string;
  lessonId: string | null;
  skillNodeId: string;
  kind: "mini_quiz" | "phase_exam";
  title: string;
  description: string;
  estimatedMinutes: number;
  passingScore: number;
  questions: AssessmentQuestion[];
}

export interface SeedBootcampProject {
  id: string;
  slug: string;
  phaseId: string;
  phaseNumber: number;
  orderIndex: number;
  title: string;
  tagline: string;
  businessProblem: string;
  estimatedHours: number;
  difficulty: "Fundamental" | "Intermedio" | "Avanzado" | "Capstone";
  stack: string[];
  deliverables: string[];
  samplePrd: string;
  sampleArchitectureNotes: string;
}

export interface SeedDeltaUpdate {
  id: string;
  slug: string;
  lessonSlug: string;
  phaseNumber: number;
  technology: string;
  versionLabel: string;
  title: string;
  summary: string;
  deltaMarkdown: string;
  estimatedMinutes: number;
}

export interface SeedDocChunk {
  id: string;
  slug: string;
  technology: string;
  versionLabel: string;
  title: string;
  sourceUrl: string;
  content: string;
  tags: string[];
}
