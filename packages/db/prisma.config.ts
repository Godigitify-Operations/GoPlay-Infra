/**
 * Prisma owns the database schema and migrations. FastAPI (SQLAlchemy) is the only
 * thing that connects at run time, so there is no Prisma Client.
 *
 * Migrations use DIRECT_URL: the local database, or on Supabase the session pooler
 * (port 5432). The API's URLs use the asyncpg form, so they are converted here.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { defineConfig } from "prisma/config";

// Prisma 7 doesn't read .env itself. Variables already set (Docker, CI, hosting) win.
const repoEnv = resolve(import.meta.dirname, "../../.env");
if (existsSync(repoEnv)) process.loadEnvFile(repoEnv);

function prismaUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const url = new URL(value.replace(/^postgres(ql)?\+asyncpg:/, "postgresql:"));
  const ssl = url.searchParams.get("ssl");
  if (ssl) {
    url.searchParams.delete("ssl");
    url.searchParams.set("sslmode", ssl);
  }
  return url.toString();
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: prismaUrl(process.env.DIRECT_URL ?? process.env.DATABASE_URL),
    // Optional: an empty database Prisma may wipe, for `migrate dev` and diffs.
    // Unset = Prisma creates and drops a temporary one itself.
    shadowDatabaseUrl: prismaUrl(process.env.SHADOW_DATABASE_URL),
  },
});
