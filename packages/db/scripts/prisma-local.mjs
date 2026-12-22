// Prisma commands that need a scratch ("shadow") database use the throwaway
// test-db container, never Supabase:
//   node scripts/prisma-local.mjs new <name>   write a new migration from schema.prisma
//   node scripts/prisma-local.mjs check        fail if schema.prisma and migrations differ
// Start test-db first: docker compose --profile test up -d test-db
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const env = {
  ...process.env,
  // Prisma wipes this database while diffing. Default: test-db's own `postgres`
  // database (the tests use goplay_test there).
  SHADOW_DATABASE_URL:
    process.env.SHADOW_DATABASE_URL ?? "postgresql://goplay:goplay@localhost:5433/postgres",
};
if (env.SHADOW_DATABASE_URL.includes("supabase")) {
  console.error("SHADOW_DATABASE_URL must not be Supabase: Prisma wipes it.");
  process.exit(1);
}

const diff = (...extra) =>
  execFileSync(
    "prisma",
    [
      "migrate",
      "diff",
      "--from-migrations",
      "prisma/migrations",
      "--to-schema",
      "prisma/schema.prisma",
      ...extra,
    ],
    { env, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  );

const [command, ...args] = process.argv.slice(2);
const nameArg = args.indexOf("--name");
const name = (nameArg >= 0 ? args[nameArg + 1] : args[0]) ?? "";

if (command === "check") {
  execFileSync("prisma", ["validate"], { env, stdio: "inherit" });
  try {
    diff("--exit-code");
    console.log("schema.prisma matches the migrations.");
  } catch {
    console.error("schema.prisma differs from the migrations: run `pnpm db:migrate --name ...`.");
    process.exit(1);
  }
} else if (command === "new") {
  if (!/^[a-z0-9_]+$/.test(name)) {
    console.error("Give a name in snake_case: pnpm db:migrate --name add_reviews_table");
    process.exit(1);
  }
  const sql = diff("--script");
  if (!/^\s*(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE|COMMENT)/im.test(sql)) {
    console.log("No changes in schema.prisma, so no migration was written.");
    process.exit(0);
  }
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const dir = join("prisma", "migrations", `${stamp}_${name}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "migration.sql"),
    `-- ${name}\n-- Before deploying: add ENABLE ROW LEVEL SECURITY for new tables and any CHECK\n-- constraints (statuses, amounts), then update apps/api/app/models.\n\n${sql}`,
  );
  console.log(`Wrote ${dir}/migration.sql. Review it, then: pnpm db:deploy`);
} else {
  console.error("Usage: prisma-local.mjs new <name> | check");
  process.exit(1);
}
