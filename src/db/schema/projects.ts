import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { bootcampPhase } from "./bootcamp";

export const bootcampProject = pgTable("bootcamp_project", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  phaseId: text()
    .notNull()
    .references(() => bootcampPhase.id, { onDelete: "cascade" }),
  phaseNumber: integer().notNull(),
  orderIndex: integer().notNull(),
  title: text().notNull(),
  tagline: text().notNull(),
  businessProblem: text().notNull(),
  estimatedHours: integer().notNull(),
  difficulty: text().notNull().default("Intermedio"),
  stack: jsonb().$type<string[]>().notNull().default([]),
  deliverables: jsonb().$type<string[]>().notNull().default([]),
  samplePrd: text().notNull(),
  sampleArchitectureNotes: text().notNull(),
});

export const userProject = pgTable(
  "user_project",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    bootcampProjectId: text().references(() => bootcampProject.id, { onDelete: "set null" }),
    slug: text().notNull(),
    title: text().notNull(),
    tagline: text().notNull().default(""),
    description: text().notNull().default(""),
    status: text().notNull().default("pending"), // "pending" | "in_progress" | "completed"
    isExternal: boolean().notNull().default(false),
    featuredInPortfolio: boolean().notNull().default(true),
    stack: jsonb().$type<string[]>().notNull().default([]),
    repoUrl: text(),
    demoUrl: text(),
    architectureSummary: text(),
    prdMarkdown: text(),
    architectureDefenseMarkdown: text(),
    architectureFeedback: text(),
    seedScript: text(),
    completedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("user_project_user_slug_idx").on(t.userId, t.slug),
    index("user_project_user_idx").on(t.userId),
  ],
);
