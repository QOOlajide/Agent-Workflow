import { pgTable, uuid, text, timestamp, integer, unique, index, check, jsonb } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
const time = (name: string) => timestamp(name, { withTimezone: true });
export const boards = pgTable("boards", {
 id: uuid("id").defaultRandom().primaryKey(), ats: text("ats").notNull(), slug: text("slug").notNull(),
 tier: text("tier").notNull().default("standard"), status: text("status").notNull().default("active"),
 initializedAt: time("initialized_at"), lastSuccessAt: time("last_success_at"), lastPolledAt: time("last_polled_at"),
 nextPollAt: time("next_poll_at").defaultNow().notNull(), etag: text("etag"), leaseUntil: time("lease_until"), claimToken: uuid("claim_token"),
}, t => [unique().on(t.ats,t.slug), index("boards_due_idx").on(t.nextPollAt).where(sql`${t.status} = 'active'`), check("boards_tier_check",sql`${t.tier} in ('fast','standard')`), check("boards_status_check",sql`${t.status} in ('active','paused','unhealthy')`)]);
export const jobs = pgTable("jobs", {
 id: uuid("id").defaultRandom().primaryKey(), boardId: uuid("board_id").notNull().references(()=>boards.id),
 externalId: text("external_id").notNull(), title: text("title").notNull(), url: text("url").notNull(), location: text("location"),
 postedAt: time("posted_at"), updatedAtSource: time("updated_at_source"), firstSeenAt: time("first_seen_at").defaultNow().notNull(),
 lastSeenAt: time("last_seen_at").defaultNow().notNull(), status: text("status").default("open").notNull(), closedAt: time("closed_at"),
 missingCount: integer("missing_count").default(0).notNull(), earlyCareerClass: text("early_career_class"), sourceMetadata: jsonb("source_metadata"),
}, t=>[unique().on(t.boardId,t.externalId), index("jobs_first_seen_idx").on(t.firstSeenAt),index("jobs_board_status_idx").on(t.boardId,t.status),check("jobs_status_check",sql`${t.status} in ('open','closed')`)]);
export const pollRuns = pgTable("poll_runs", {
 id: uuid("id").defaultRandom().primaryKey(), boardId: uuid("board_id").notNull().references(()=>boards.id),
 startedAt: time("started_at").defaultNow().notNull(), finishedAt: time("finished_at"), outcome: text("outcome").default("running").notNull(),
 httpStatus: integer("http_status"), jobCount: integer("job_count"), newJobCount: integer("new_job_count").default(0).notNull(), errorCode: text("error_code"), errorMessage: text("error_message"),
},t=>[index("poll_runs_board_time_idx").on(t.boardId,t.startedAt),check("poll_runs_outcome_check",sql`${t.outcome} in ('running','success','not_modified','failure')`)]);
export const alertsSent = pgTable("alerts_sent", {
 id: uuid("id").defaultRandom().primaryKey(), userId: uuid("user_id").notNull(), jobId: uuid("job_id").notNull().references(()=>jobs.id),
 status: text("status").default("pending").notNull(), createdAt: time("created_at").defaultNow().notNull(), sentAt: time("sent_at"), attemptCount: integer("attempt_count").default(0).notNull(), providerMessageId: text("provider_message_id"),
},t=>[unique().on(t.userId,t.jobId),index("alerts_pending_idx").on(t.createdAt).where(sql`${t.status} = 'pending'`),check("alerts_status_check",sql`${t.status} in ('pending','sending','sent','failed')`)]);
