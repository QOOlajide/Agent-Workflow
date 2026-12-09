# Drizzle table configuration and composite uniqueness

```ts
export const boards = pgTable("boards", {
  ats: text("ats").notNull(),
  slug: text("slug").notNull(),
  // Other columns omitted for clarity.
}, t => [unique().on(t.ats, t.slug)]);
```

## What is `t`?

`pgTable` takes the table name, column definitions, and an optional callback for extra table configuration. Drizzle passes the callback an object containing references to the columns defined above. `t.ats` and `t.slug` are column references, not values from a database row. The name `t` is arbitrary; `table` works equally well.

`t => [...]` is an arrow function that implicitly returns an array. It is equivalent to `function (t) { return [...]; }`.

## What does `unique().on(t.ats, t.slug)` do?

`unique()` creates a unique constraint builder. `.on(t.ats, t.slug)` specifies the columns participating in the constraint. The combination must be unique, not each individual column.

Equivalent SQL:

```sql
UNIQUE (ats, slug)
```

| ats | slug | Result |
|---|---|---|
| greenhouse | stripe | Allowed |
| greenhouse | airbnb | Allowed |
| lever | stripe | Allowed |
| greenhouse | stripe | Rejected: duplicate pair |

## Connection to the discovery pipeline

Company discovery identifies ATS board slugs and registers them in PostgreSQL. Composite uniqueness prevents registering the same board twice, even if concurrent discovery workers attempt to insert it. This avoids redundant polling and wasted network requests. The insertion code must still handle a uniqueness conflict appropriately; the constraint alone does not silently ignore errors.

## Engineering fundamentals and trade-offs

- Data integrity: enforce board identity at the database level.
- Concurrency: avoid relying solely on a check-then-insert application pattern, which can race.
- Idempotency: pair the constraint with conflict handling for repeatable registration.
- Performance: PostgreSQL creates a unique index to enforce the constraint, at the cost of index storage and write maintenance.
- Using only `slug` would incorrectly reject matching slugs on different ATS platforms. This composite key does not deduplicate the same employer across multiple ATS platforms.



## Partial scheduling index

```ts
index("boards_due_idx").on(t.nextPollAt).where(sql`${t.status} = 'active'`)
```

The index name identifies a PostgreSQL index, .on selects the indexed column, and .where limits membership to active rows. PostgreSQL uses a B-tree by default. The original table is not reordered or filtered. Indexes trade storage and write maintenance for faster eligible queries; the planner may still choose a scan. The scheduler must separately recover unhealthy boards. The Drizzle sql tagged template interprets interpolated column references as SQL identifiers.

Equivalent SQL: CREATE INDEX boards_due_idx ON boards (next_poll_at) WHERE status = 'active';

## Contract-first design correction (2026-12-08)

The database branch was pushed before a systematic ATS payload audit. Internal scheduling fields remain useful; source-dependent fields are provisional. Inspect source contracts and real payloads before finalizing migrations. No schema changes made in this review.

- Greenhouse official docs: https://docs.greenhouse.io/job-board.html — numeric post id distinct from internal_job_id (null for prospect posts), location.name, absolute_url, updated_at, meta.total; detail endpoint documents first_published. List example does not guarantee first_published. Live Stripe and Anthropic endpoints could not be retrieved by the inspection tool.
- Ashby official docs: https://developers.ashbyhq.com/docs/public-job-posting-api — publishedAt means last published, isRemote includes hybrid, workplaceType distinguishes it, secondaryLocations, separate applyUrl/jobUrl, isListed. Actual response inspected at https://api.ashbyhq.com/posting-api/job-board/ashby contains UUID id and these fields; id is not listed in the official field table, so validate and consider URL-derived identity only after testing.
- Lever official docs: https://github.com/lever/postings-api — array response, global/EU hosts and pagination. Live lever board returned []; Palantir sample could not be retrieved. createdAt is reported by third-party observations but not established as publication time. Verify nonempty fixtures.
- Workday: third-party observations describe internal CXS POST endpoint, offset/limit and relative postedOn; no live payload verified. Defer until supported adapters ship.

Proposed changes: preserve external IDs as text, add timestamp provenance and precision, never substitute updated_at for publication, support multiple locations and separate apply URL, workplace type and employment type, exclude unlisted postings, retain source-specific metadata selectively, and validate full snapshots before closing jobs. Strict freshness metrics require verified first-publication timestamps; unknown dates are not fresh by assumption. Next: capture nonempty Greenhouse/Lever and Workday fixtures locally, validate with Zod, then revise schema and implement Greenhouse adapter.
