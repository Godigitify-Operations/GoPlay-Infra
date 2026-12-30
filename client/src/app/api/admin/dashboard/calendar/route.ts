import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { calendarEventSchema } from "@/features/dashboard/schemas";
import { ApiError, apiFetch } from "@/server/api";
import { getSession } from "@/server/session";

const querySchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Invalid month"),
});

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { code: "1100", message: "Authentication required.", fields: {} },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }
  if (session.role !== "admin") {
    return NextResponse.json(
      { code: "1102", message: "Admin access required.", fields: {} },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const parsedQuery = querySchema.safeParse({
    month: request.nextUrl.searchParams.get("month") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { code: "1001", message: "Invalid query parameters.", fields: {} },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const raw = await apiFetch<unknown>("/api/v1/admin/dashboard/calendar", {
      session,
      cache: "no-store",
      searchParams: { month: parsedQuery.data.month },
    });
    const events = z.array(calendarEventSchema).parse(raw);

    return NextResponse.json(events, { headers: NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof ApiError) {
      return NextResponse.json(
        { code: err.code, message: err.message, fields: err.fields },
        { status: err.status, headers: NO_STORE_HEADERS },
      );
    }
    return NextResponse.json(
      { code: "5000", message: "Failed to load calendar events.", fields: {} },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }
}
