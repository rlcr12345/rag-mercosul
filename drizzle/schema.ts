import { boolean, int, json, longtext, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Acordos comerciais (Agreement Metadata)
 */
export const agreements = mysqlTable("agreements", {
  id: int("id").autoincrement().primaryKey(),
  agreementId: varchar("agreementId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 500 }).notNull(),
  url: text("url"),
  language: varchar("language", { length: 10 }).default("pt"),
  status: varchar("status", { length: 100 }),
  agreementType: varchar("agreementType", { length: 200 }),
  signatureDate: varchar("signatureDate", { length: 50 }),
  entryIntoForceDate: varchar("entryIntoForceDate", { length: 50 }),
  themes: json("themes").$type<string[]>(),
  metadata: json("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Agreement = typeof agreements.$inferSelect;
export type InsertAgreement = typeof agreements.$inferInsert;

/**
 * Parent Documents (unidades jurídicas completas: capítulos, artigos, anexos)
 */
export const parentDocuments = mysqlTable("parent_documents", {
  id: int("id").autoincrement().primaryKey(),
  parentId: varchar("parentId", { length: 255 }).notNull().unique(),
  agreementId: varchar("agreementId", { length: 255 }).notNull(),
  documentType: mysqlEnum("documentType", ["chapter", "section", "article", "annex", "appendix", "general"]).notNull(),
  reference: varchar("reference", { length: 500 }),
  title: text("title"),
  fullText: longtext("fullText").notNull(),
  tags: json("tags").$type<string[]>(),
  metadata: json("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ParentDocument = typeof parentDocuments.$inferSelect;
export type InsertParentDocument = typeof parentDocuments.$inferInsert;

/**
 * Child Chunks (fragmentos para busca vetorial)
 */
export const childChunks = mysqlTable("child_chunks", {
  id: int("id").autoincrement().primaryKey(),
  chunkId: varchar("chunkId", { length: 255 }).notNull().unique(),
  parentId: varchar("parentId", { length: 255 }).notNull(),
  agreementId: varchar("agreementId", { length: 255 }).notNull(),
  chunkText: text("chunkText").notNull(),
  chunkIndex: int("chunkIndex").notNull(),
  embedding: json("embedding").$type<number[]>(),
  metadata: json("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChildChunk = typeof childChunks.$inferSelect;
export type InsertChildChunk = typeof childChunks.$inferInsert;

/**
 * Consultas realizadas pelos usuários
 */
export const queries = mysqlTable("queries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  queryText: text("queryText").notNull(),
  queryType: mysqlEnum("queryType", ["single", "comparison", "specific_clause", "operational"]),
  agreementsFilter: json("agreementsFilter").$type<string[]>(),
  themesFilter: json("themesFilter").$type<string[]>(),
  responseText: text("responseText"),
  sourcesUsed: json("sourcesUsed").$type<any[]>(),
  feedbackRating: int("feedbackRating"),
  feedbackComment: text("feedbackComment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Query = typeof queries.$inferSelect;
export type InsertQuery = typeof queries.$inferInsert;

/**
 * Documentos PDF originais
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  agreementId: varchar("agreementId", { length: 255 }).notNull(),
  fileName: varchar("fileName", { length: 500 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  fileSize: int("fileSize"),
  isProcessed: boolean("isProcessed").default(false),
  processedAt: timestamp("processedAt"),
  uploadedBy: int("uploadedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;
