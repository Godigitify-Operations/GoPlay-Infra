import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

import { TAGS } from "@/lib/api/public";

const KNOWN = new Set<string>(Object.values(TAGS));

function secretMatches(given: string | null): boolean {
  const expected = process.env.INTERNAL_API_SECRET;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Called by the API worker after admin edits: {"tags": ["catalogue", ...]}.
 * Server-to-server only, guarded by INTERNAL_API_SECRET.
 */
export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get("x-internal-secret"))) {
    return NextResponse.json({ detail: "Forbidden" }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const tags =
    body && typeof body === "object" && "tags" in body && Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string" && KNOWN.has(t))
      : [];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: tags });
}
