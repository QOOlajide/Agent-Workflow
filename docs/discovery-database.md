# Discovery database

PostgreSQL + Drizzle + pg. Local Docker PostgreSQL 16; production Neon. Use a pooled DATABASE_URL and a direct DATABASE_DIRECT_URL for migrations. No secrets in Git. Keep database access server-side.

## Local verification

```bash
npm install
docker compose -f compose.discovery.yml up -d --wait
export TEST_DATABASE_URL='postgresql://discovery:discovery_local_only@localhost:5433/discovery_test'
export DATABASE_URL="$TEST_DATABASE_URL"
unset DATABASE_DIRECT_URL
npm run db:generate
npm run db:migrate
npm run test:discovery-db
npm run typecheck
npm run build
```

Commit generated drizzle/discovery migrations and package-lock.json before merging. Never run db:test:setup against production. Production migrations use reviewed generated SQL and the direct connection string.

## Decisions

Unique board (ats,slug), job (board_id,external_id), and alert (user_id,job_id) identities. Insert-on-conflict-do-nothing preserves original first_seen_at on the discovery insertion path; no database trigger currently enforces immutability for arbitrary updates. Future reconciliation must preserve it. Lease columns and missing-count fields are groundwork only; scheduler and closure logic are not implemented. User IDs are placeholders pending authentication integration. Alert status is outbox groundwork, not exactly-once delivery. Tests exercise SQL constraints directly using Node's built-in runner; they do not yet test the Drizzle wrapper. No production database has been provisioned or migrated. Tests and build not yet executed.
