import { boolean, index, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

export interface VentureScenarioTrack {
  id: "bootstrap_zero" | "low_capital" | "accelerated";
  name: string;
  initialBudget: string;
  timeToValidate: string;
  timeToMonetize: string;
  weeklyHoursNeeded: string;
  riskLevel: "Bajo" | "Moderado" | "Medio-Alto";
  summary: string;
  keyMoves: string[];
  firstRevenueChannel: string;
}

export interface LeanCanvasData {
  problem: string;
  solution: string;
  uniqueValueProp: string;
  customerSegments: string;
  channels: string;
  revenueStreams: string;
  costStructure: string;
  keyMetrics: string;
  unfairAdvantage: string;
}

export interface VentureMetrics {
  interviewsDone: number;
  leadsCollected: number;
  payingCustomers: number;
  monthlyRevenueUsd: number;
  monthlyCostsUsd: number;
}

export type VentureArchetypeId =
  | "creator_media"
  | "saas_software"
  | "ecommerce_d2c"
  | "agency_services"
  | "education_community"
  | "local_physical"
  | "mobile_gaming"
  | "marketplace_platform"
  | "hardware_industrial"
  | "health_wellness"
  | "arts_events"
  | "nonprofit_impact"
  | "custom";

export interface VentureCustomMetric {
  key: string;
  label: string;
  unit?: string;
  value: number;
}

export interface VentureChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export const venture = pgTable(
  "venture",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text().notNull(),
    tagline: text().notNull(),
    ideaSummary: text().notNull(),
    targetMarket: text().notNull(),
    founderSkills: text().notNull().default(""),
    capitalAvailable: text().notNull().default("$0"),
    weeklyHours: integer().notNull().default(6),
    archetype: text().notNull().default("saas_software"),
    intakeAnswers: jsonb().$type<Record<string, string>>().notNull().default({}),
    canvasLabels: jsonb().$type<Partial<Record<keyof LeanCanvasData, string>>>().notNull().default({}),
    customMetrics: jsonb().$type<VentureCustomMetric[]>().notNull().default([]),
    selectedTrack: text().notNull().default("bootstrap_zero"),
    estimatedMonthsToLaunch: integer().notNull().default(3),
    status: text().notNull().default("active"), // "active" | "launched" | "paused"
    scenarios: jsonb().$type<VentureScenarioTrack[]>().notNull().default([]),
    leanCanvas: jsonb().$type<LeanCanvasData>().notNull(),
    metrics: jsonb()
      .$type<VentureMetrics>()
      .notNull()
      .default({
        interviewsDone: 0,
        leadsCollected: 0,
        payingCustomers: 0,
        monthlyRevenueUsd: 0,
        monthlyCostsUsd: 0,
      }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("venture_user_idx").on(t.userId)],
);

export const ventureModule = pgTable(
  "venture_module",
  {
    id: text().primaryKey(),
    ventureId: text()
      .notNull()
      .references(() => venture.id, { onDelete: "cascade" }),
    orderIndex: integer().notNull(),
    cycleNumber: integer().notNull().default(1), // 1 = initial build, 2+ = perpetual evolution
    isEvolutionCycle: boolean().notNull().default(false),
    title: text().notNull(),
    objective: text().notNull(),
    estimatedHours: integer().notNull().default(4),
    status: text().notNull().default("pending"), // "pending" | "in_progress" | "completed"
    actionSteps: jsonb().$type<VentureChecklistItem[]>().notNull().default([]),
    deliverablePrompt: text().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("venture_module_venture_idx").on(t.ventureId, t.orderIndex)],
);

export const ventureEvidence = pgTable(
  "venture_evidence",
  {
    id: text().primaryKey(),
    ventureId: text()
      .notNull()
      .references(() => venture.id, { onDelete: "cascade" }),
    moduleId: text()
      .notNull()
      .references(() => ventureModule.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text().notNull(),
    evidenceType: text().notNull().default("text"), // "text" | "screenshot" | "link" | "metrics"
    content: text().notNull(),
    attachmentUrl: text(),
    aiVerdict: text().notNull().default("iterate"), // "on_track" | "iterate" | "pivot"
    aiScore: integer().notNull().default(70),
    aiCritique: text().notNull(),
    aiNextActions: jsonb().$type<string[]>().notNull().default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("venture_evidence_module_idx").on(t.moduleId)],
);
