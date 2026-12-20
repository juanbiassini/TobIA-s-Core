import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  hints: [string, string, string];
  topic: string;
}

export interface AssessmentAnswerResult {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  hintsUsed: number;
}

export interface CodeReviewIssue {
  severity: "critical" | "warning" | "suggestion";
  category: "security" | "performance" | "typing" | "architecture" | "readability";
  line?: string;
  title: string;
  detail: string;
  recommendation: string;
}

export interface InterviewMessage {
  role: "interviewer" | "candidate";
  content: string;
  timestamp: string;
}

export interface InterviewRubric {
  overallScore: number;
  technicalAccuracy: number;
  architectureDepth: number;
  communicationClarity: number;
  problemSolving: number;
  strengths: string[];
  missingConcepts: string[];
  actionPlan: string[];
  summary: string;
}

export const bootcampPhase = pgTable("bootcamp_phase", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  number: integer().notNull().unique(),
  title: text().notNull(),
  subtitle: text().notNull(),
  description: text().notNull(),
  weekStart: integer().notNull(),
  weekEnd: integer().notNull(),
  estimatedHours: integer().notNull(),
  posterUrl: text().notNull(),
  technologies: jsonb().$type<string[]>().notNull().default([]),
  outcomes: jsonb().$type<string[]>().notNull().default([]),
});

export const skillNode = pgTable("skill_node", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  phaseId: text()
    .notNull()
    .references(() => bootcampPhase.id, { onDelete: "cascade" }),
  title: text().notNull(),
  summary: text().notNull(),
  week: integer().notNull(),
  estimatedMinutes: integer().notNull(),
  nodeType: text().notNull().default("core"), // "core" | "lab" | "exam" | "project"
  prerequisites: jsonb().$type<string[]>().notNull().default([]),
  positionX: integer().notNull().default(0),
  positionY: integer().notNull().default(0),
  techIcon: text().notNull().default("typescript"),
  linkedSlug: text(), // lesson slug, exam slug, or project slug
});

export const lesson = pgTable(
  "lesson",
  {
    id: text().primaryKey(),
    slug: text().notNull().unique(),
    phaseId: text()
      .notNull()
      .references(() => bootcampPhase.id, { onDelete: "cascade" }),
    skillNodeId: text().references(() => skillNode.id, { onDelete: "set null" }),
    week: integer().notNull(),
    orderIndex: integer().notNull(),
    title: text().notNull(),
    subtitle: text().notNull(),
    estimatedMinutes: integer().notNull(),
    difficulty: text().notNull().default("Fundamental"),
    technologies: jsonb().$type<string[]>().notNull().default([]),
    infographicUrl: text(),
    contentMarkdown: text().notNull(),
    realWorldUseCase: text().notNull(),
    productionPitfalls: jsonb().$type<string[]>().notNull().default([]),
    codeExamples: jsonb()
      .$type<Array<{ title: string; language: string; code: string; note?: string }>>()
      .notNull()
      .default([]),
  },
  (t) => [index("lesson_phase_week_idx").on(t.phaseId, t.week)],
);

export const curriculumUpdate = pgTable("curriculum_update", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  lessonSlug: text().notNull(),
  phaseNumber: integer().notNull(),
  technology: text().notNull(),
  versionLabel: text().notNull(),
  title: text().notNull(),
  summary: text().notNull(),
  deltaMarkdown: text().notNull(),
  estimatedMinutes: integer().notNull().default(10),
  publishedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const userUpdateRead = pgTable(
  "user_update_read",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    updateId: text()
      .notNull()
      .references(() => curriculumUpdate.id, { onDelete: "cascade" }),
    readAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("user_update_read_unique_idx").on(t.userId, t.updateId)],
);

export const userLessonProgress = pgTable(
  "user_lesson_progress",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    lessonId: text()
      .notNull()
      .references(() => lesson.id, { onDelete: "cascade" }),
    status: text().notNull().default("in_progress"), // "in_progress" | "completed"
    completedAt: timestamp({ withTimezone: true }),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("user_lesson_progress_unique_idx").on(t.userId, t.lessonId),
    index("user_lesson_progress_user_idx").on(t.userId),
  ],
);

export const assessment = pgTable("assessment", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  phaseId: text()
    .notNull()
    .references(() => bootcampPhase.id, { onDelete: "cascade" }),
  lessonId: text().references(() => lesson.id, { onDelete: "set null" }),
  skillNodeId: text().references(() => skillNode.id, { onDelete: "set null" }),
  kind: text().notNull().default("mini_quiz"), // "mini_quiz" | "phase_exam"
  title: text().notNull(),
  description: text().notNull(),
  estimatedMinutes: integer().notNull().default(15),
  passingScore: integer().notNull().default(70),
  questions: jsonb().$type<AssessmentQuestion[]>().notNull().default([]),
});

export const assessmentAttempt = pgTable(
  "assessment_attempt",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    assessmentId: text()
      .notNull()
      .references(() => assessment.id, { onDelete: "cascade" }),
    score: integer().notNull(),
    correctCount: integer().notNull(),
    totalQuestions: integer().notNull(),
    passed: boolean().notNull().default(false),
    answers: jsonb().$type<AssessmentAnswerResult[]>().notNull().default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("assessment_attempt_user_idx").on(t.userId, t.assessmentId)],
);

export const codeReviewSubmission = pgTable(
  "code_review_submission",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text().notNull(),
    language: text().notNull().default("typescript"),
    sourceUrl: text(),
    code: text().notNull(),
    score: integer().notNull(),
    summary: text().notNull(),
    issues: jsonb().$type<CodeReviewIssue[]>().notNull().default([]),
    positives: jsonb().$type<string[]>().notNull().default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("code_review_user_idx").on(t.userId)],
);

export const interviewSession = pgTable(
  "interview_session",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text().notNull(), // "Frontend" | "Backend" | "Full Stack" | "AI Engineer"
    difficulty: text().notNull().default("Junior"),
    status: text().notNull().default("active"), // "active" | "completed"
    messages: jsonb().$type<InterviewMessage[]>().notNull().default([]),
    liveCode: text().notNull().default(""),
    rubric: jsonb().$type<InterviewRubric>(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("interview_session_user_idx").on(t.userId)],
);
