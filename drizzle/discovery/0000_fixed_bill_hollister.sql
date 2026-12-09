CREATE TABLE "alerts_sent" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"provider_message_id" text,
	CONSTRAINT "alerts_sent_user_id_job_id_unique" UNIQUE("user_id","job_id"),
	CONSTRAINT "alerts_status_check" CHECK ("alerts_sent"."status" in ('pending','sending','sent','failed'))
);
--> statement-breakpoint
CREATE TABLE "boards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ats" text NOT NULL,
	"slug" text NOT NULL,
	"tier" text DEFAULT 'standard' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"initialized_at" timestamp with time zone,
	"last_success_at" timestamp with time zone,
	"last_polled_at" timestamp with time zone,
	"next_poll_at" timestamp with time zone DEFAULT now() NOT NULL,
	"etag" text,
	"lease_until" timestamp with time zone,
	"claim_token" uuid,
	CONSTRAINT "boards_ats_slug_unique" UNIQUE("ats","slug"),
	CONSTRAINT "boards_tier_check" CHECK ("boards"."tier" in ('fast','standard')),
	CONSTRAINT "boards_status_check" CHECK ("boards"."status" in ('active','paused','unhealthy'))
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"board_id" uuid NOT NULL,
	"external_id" text NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"location" text,
	"posted_at" timestamp with time zone,
	"updated_at_source" timestamp with time zone,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"closed_at" timestamp with time zone,
	"missing_count" integer DEFAULT 0 NOT NULL,
	"early_career_class" text,
	"source_metadata" jsonb,
	CONSTRAINT "jobs_board_id_external_id_unique" UNIQUE("board_id","external_id"),
	CONSTRAINT "jobs_status_check" CHECK ("jobs"."status" in ('open','closed'))
);
--> statement-breakpoint
CREATE TABLE "poll_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"board_id" uuid NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"outcome" text DEFAULT 'running' NOT NULL,
	"http_status" integer,
	"job_count" integer,
	"new_job_count" integer DEFAULT 0 NOT NULL,
	"error_code" text,
	"error_message" text,
	CONSTRAINT "poll_runs_outcome_check" CHECK ("poll_runs"."outcome" in ('running','success','not_modified','failure'))
);
--> statement-breakpoint
ALTER TABLE "alerts_sent" ADD CONSTRAINT "alerts_sent_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_board_id_boards_id_fk" FOREIGN KEY ("board_id") REFERENCES "public"."boards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "poll_runs" ADD CONSTRAINT "poll_runs_board_id_boards_id_fk" FOREIGN KEY ("board_id") REFERENCES "public"."boards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "alerts_pending_idx" ON "alerts_sent" USING btree ("created_at") WHERE "alerts_sent"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "boards_due_idx" ON "boards" USING btree ("next_poll_at") WHERE "boards"."status" = 'active';--> statement-breakpoint
CREATE INDEX "jobs_first_seen_idx" ON "jobs" USING btree ("first_seen_at");--> statement-breakpoint
CREATE INDEX "jobs_board_status_idx" ON "jobs" USING btree ("board_id","status");--> statement-breakpoint
CREATE INDEX "poll_runs_board_time_idx" ON "poll_runs" USING btree ("board_id","started_at");