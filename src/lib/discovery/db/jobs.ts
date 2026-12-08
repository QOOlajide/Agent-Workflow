import { jobs } from "./schema";
import type { createDiscoveryDb } from "./client";
type DB = ReturnType<typeof createDiscoveryDb>["db"];
export async function insertNewJob(db: DB, job: typeof jobs.$inferInsert) {
 const [inserted] = await db.insert(jobs).values(job).onConflictDoNothing({ target: [jobs.boardId, jobs.externalId] }).returning();
 return inserted ?? null;
}
