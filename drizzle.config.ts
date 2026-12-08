import { defineConfig } from "drizzle-kit";
export default defineConfig({ dialect: "postgresql", schema: "./src/lib/discovery/db/schema.ts", out: "./drizzle/discovery", dbCredentials: { url: process.env.DATABASE_DIRECT_URL || process.env.DATABASE_URL || "" } });
