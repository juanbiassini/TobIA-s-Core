import { relations } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth";

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  x?: string;
  whatsapp?: string;
  telegram?: string;
  discord?: string;
  website?: string;
}

export interface CvExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  bullets: string[];
}

export interface CvEducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  notes?: string;
}

export interface CvData {
  fullName: string;
  headline: string;
  email: string;
  phone?: string;
  location: string;
  summary: string;
  skills: string[];
  experience: CvExperienceItem[];
  education: CvEducationItem[];
  languages: string[];
  certifications: string[];
  rawImportedText?: string;
  lastOptimizedAt?: string;
  showPhotoInPdf?: boolean;
}

export const userProfile = pgTable("user_profile", {
  userId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  alias: text().notNull().default("Estudiante"),
  headline: text().notNull().default("Desarrollador de Software en Formación"),
  targetRole: text().notNull().default("Full Stack"),
  experienceLevel: text().notNull().default("Formación Técnica o Académica"),
  weeklyHours: integer().notNull().default(12),
  country: text().notNull().default("Uruguay"),
  bio: text().notNull().default(""),
  avatarUrl: text(),
  socialLinks: jsonb().$type<SocialLinks>().notNull().default({}),
  isPortfolioPublic: boolean().notNull().default(true),
  cvData: jsonb().$type<CvData>(),
  currentStreak: integer().notNull().default(0),
  longestStreak: integer().notNull().default(0),
  lastStreakDate: text(),
  activeDaysHistory: jsonb().$type<string[]>().notNull().default([]),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const userApiKey = pgTable(
  "user_api_key",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    provider: text().notNull(), // "gemini" | "openai" | "anthropic"
    encryptedKey: text().notNull(),
    keyHint: text().notNull(),
    isActive: boolean().notNull().default(true),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    uniqueIndex("user_api_key_user_provider_idx").on(t.userId, t.provider),
    index("user_api_key_user_id_idx").on(t.userId),
  ],
);

export const userProfileRelations = relations(userProfile, ({ one }) => ({
  user: one(user, { fields: [userProfile.userId], references: [user.id] }),
}));

export const userApiKeyRelations = relations(userApiKey, ({ one }) => ({
  user: one(user, { fields: [userApiKey.userId], references: [user.id] }),
}));
