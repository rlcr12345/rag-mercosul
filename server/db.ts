import { eq, and, inArray, sql, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  agreements, 
  InsertAgreement,
  Agreement,
  parentDocuments,
  InsertParentDocument,
  ParentDocument,
  childChunks,
  InsertChildChunk,
  ChildChunk,
  queries,
  InsertQuery,
  Query,
  documents,
  InsertDocument,
  Document
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER FUNCTIONS ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ AGREEMENT FUNCTIONS ============

export async function createAgreement(agreement: InsertAgreement): Promise<Agreement> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(agreements).values(agreement);
  const inserted = await db.select().from(agreements).where(eq(agreements.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getAgreementByAgreementId(agreementId: string): Promise<Agreement | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(agreements).where(eq(agreements.agreementId, agreementId)).limit(1);
  return result[0];
}

export async function getAllAgreements(): Promise<Agreement[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(agreements);
}

export async function updateAgreement(agreementId: string, data: Partial<InsertAgreement>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(agreements).set(data).where(eq(agreements.agreementId, agreementId));
}

// ============ PARENT DOCUMENT FUNCTIONS ============

export async function createParentDocument(doc: InsertParentDocument): Promise<ParentDocument> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(parentDocuments).values(doc);
  const inserted = await db.select().from(parentDocuments).where(eq(parentDocuments.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getParentDocumentsByAgreement(agreementId: string): Promise<ParentDocument[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(parentDocuments).where(eq(parentDocuments.agreementId, agreementId));
}

export async function getParentDocumentByParentId(parentId: string): Promise<ParentDocument | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(parentDocuments).where(eq(parentDocuments.parentId, parentId)).limit(1);
  return result[0];
}

// ============ CHILD CHUNK FUNCTIONS ============

export async function createChildChunk(chunk: InsertChildChunk): Promise<ChildChunk> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(childChunks).values(chunk);
  const inserted = await db.select().from(childChunks).where(eq(childChunks.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function batchCreateChildChunks(chunks: InsertChildChunk[]): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (chunks.length === 0) return;

  // Insert in batches of 100
  const batchSize = 100;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    await db.insert(childChunks).values(batch);
  }
}

export async function getChildChunksByParentId(parentId: string): Promise<ChildChunk[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(childChunks).where(eq(childChunks.parentId, parentId));
}

// ============ QUERY FUNCTIONS ============

export async function createQuery(query: InsertQuery): Promise<Query> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(queries).values(query);
  const inserted = await db.select().from(queries).where(eq(queries.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getQueriesByUser(userId: number, limit: number = 50): Promise<Query[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(queries)
    .where(eq(queries.userId, userId))
    .orderBy(desc(queries.createdAt))
    .limit(limit);
}

export async function updateQueryFeedback(queryId: number, rating: number, comment?: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(queries).set({
    feedbackRating: rating,
    feedbackComment: comment
  }).where(eq(queries.id, queryId));
}

// ============ DOCUMENT FUNCTIONS ============

export async function createDocument(doc: InsertDocument): Promise<Document> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(documents).values(doc);
  const inserted = await db.select().from(documents).where(eq(documents.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function getDocumentsByAgreement(agreementId: string): Promise<Document[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(documents).where(eq(documents.agreementId, agreementId));
}

export async function markDocumentAsProcessed(docId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(documents).set({
    isProcessed: true,
    processedAt: new Date()
  }).where(eq(documents.id, docId));
}

// ============ VECTOR SEARCH FUNCTIONS ============

export function cosineSimilarity(vec1: number[], vec2: number[]): number {
  if (vec1.length !== vec2.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < vec1.length; i++) {
    dotProduct += vec1[i] * vec2[i];
    norm1 += vec1[i] * vec1[i];
    norm2 += vec2[i] * vec2[i];
  }

  return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

export async function searchSimilarChunks(
  queryEmbedding: number[],
  agreementIds?: string[],
  limit: number = 10
): Promise<Array<ChildChunk & { similarity: number }>> {
  const db = await getDb();
  if (!db) return [];

  // Get all chunks (with optional agreement filter)
  let chunksQuery = db.select().from(childChunks);
  
  if (agreementIds && agreementIds.length > 0) {
    chunksQuery = chunksQuery.where(inArray(childChunks.agreementId, agreementIds)) as any;
  }

  const allChunks = await chunksQuery;

  // Calculate similarity for each chunk
  const chunksWithSimilarity = allChunks
    .filter(chunk => chunk.embedding && Array.isArray(chunk.embedding))
    .map(chunk => ({
      ...chunk,
      similarity: cosineSimilarity(queryEmbedding, chunk.embedding as number[])
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);

  return chunksWithSimilarity;
}
