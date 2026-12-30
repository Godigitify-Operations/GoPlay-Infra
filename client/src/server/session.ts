import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { pgSchema, text, timestamp, uuid } from "drizzle-orm/pg-core";
import postgres from "postgres";

import {
  ADMIN_IDLE_TIMEOUT_SECONDS,
  SESSION_COOKIE_NAME,
  SESSION_LIFETIME_SECONDS,
  SESSION_TOUCH_INTERVAL_SECONDS,
  type SessionRole,
} from "@/config/auth";
import { routes } from "@/config/routes";

export const webAuthSchema = pgSchema("web_auth");

export const sessionsTable = webAuthSchema.table("sessions", {
  idHash: text("id_hash").primaryKey(),
  userId: uuid("user_id").notNull(),
  role: text("role").$type<SessionRole>().notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull(),
});

export interface SessionData {
  userId: string;
  role: SessionRole;
  expiresAt: Date;
}

let sqlClient: ReturnType<typeof postgres> | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

function getSessionDb() {
  if (dbInstance) {
    return dbInstance;
  }

  const connectionString = process.env.SESSION_DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("SESSION_DATABASE_URL is not configured.");
  }

  // Transaction pooler mode (Supabase): disable prepared statements.
  sqlClient = postgres(connectionString, { prepare: false, max: 5 });
  dbInstance = drizzle(sqlClient);
  return dbInstance;
}

export function hashSessionId(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}

function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function createSession(
  userId: string,
  role: SessionRole,
): Promise<SessionData> {
  const rawToken = generateSessionToken();
  const idHash = hashSessionId(rawToken);
  const now = new Date();
  const maxAge = SESSION_LIFETIME_SECONDS[role];
  const expiresAt = new Date(now.getTime() + maxAge * 1000);

  const db = getSessionDb();
  await db.insert(sessionsTable).values({
    idHash,
    userId,
    role,
    expiresAt,
    lastSeenAt: now,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
    expires: expiresAt,
  });

  return { userId, role, expiresAt };
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const idHash = hashSessionId(rawToken);
  const db = getSessionDb();
  const [row] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.idHash, idHash))
    .limit(1);

  if (!row) {
    return null;
  }

  const now = Date.now();
  const isExpired = row.expiresAt.getTime() <= now;
  const isAdminIdle =
    row.role === "admin" &&
    now - row.lastSeenAt.getTime() > ADMIN_IDLE_TIMEOUT_SECONDS * 1000;

  if (isExpired || isAdminIdle) {
    await db.delete(sessionsTable).where(eq(sessionsTable.idHash, idHash));
    try {
      await clearSessionCookie();
    } catch {
      // Cookies can only be modified in a Server Action or Route Handler.
      // Deleting the session row above already invalidates this session.
    }
    return null;
  }

  if (
    now - row.lastSeenAt.getTime() >
    SESSION_TOUCH_INTERVAL_SECONDS * 1000
  ) {
    await db
      .update(sessionsTable)
      .set({ lastSeenAt: new Date(now) })
      .where(eq(sessionsTable.idHash, idHash));
  }

  return {
    userId: row.userId,
    role: row.role,
    expiresAt: row.expiresAt,
  };
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const idHash = hashSessionId(rawToken);
    const db = getSessionDb();
    await db.delete(sessionsTable).where(eq(sessionsTable.idHash, idHash));
  }
  await clearSessionCookie();
}

export async function requireSession(): Promise<SessionData> {
  const session = await getSession();
  if (!session) {
    redirect(routes.public.login);
  }
  return session;
}

export async function requireAdmin(): Promise<SessionData> {
  const session = await getSession();
  if (!session) {
    redirect(routes.admin.login);
  }
  if (session.role !== "admin") {
    redirect(routes.home);
  }
  return session;
}
