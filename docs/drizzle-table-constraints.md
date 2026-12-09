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

The next topic is the partial scheduling index `boards_due_idx`; it is not covered in this note yet.
