import { index, jsonb, pgTable, text, timestamp, vector } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const knowledgeNote = pgTable(
  "knowledge_note",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text().notNull(),
    contentMarkdown: text().notNull(),
    sourceType: text().notNull().default("manual"), // "alis_bootcamp" | "alis_venture" | "manual" | "lesson"
    sourceRef: text(),
    tags: jsonb().$type<string[]>().notNull().default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("knowledge_note_user_idx").on(t.userId)],
);

export const docChunk = pgTable(
  "doc_chunk",
  {
    id: text().primaryKey(),
    slug: text().notNull().unique(),
    technology: text().notNull(),
    versionLabel: text().notNull(),
    title: text().notNull(),
    sourceUrl: text().notNull(),
    content: text().notNull(),
    tags: jsonb().$type<string[]>().notNull().default([]),
    embedding: vector({ dimensions: 768 }).notNull(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("doc_chunk_tech_idx").on(t.technology),
    index("doc_chunk_embedding_hnsw_idx").using("hnsw", t.embedding.op("vector_cosine_ops")),
  ],
);

/**
 * Local development email outbox used ONLY when RESEND_API_KEY is unset
 * so OTP codes and password reset links are verifiable without external email keys.
 */
export const devOutbox = pgTable("dev_outbox", {
  id: text().primaryKey(),
  toEmail: text().notNull(),
  subject: text().notNull(),
  template: text().notNull(),
  payload: jsonb().$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
