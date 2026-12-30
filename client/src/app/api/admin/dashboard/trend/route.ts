import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";

import {
  revenueTrendPointSchema,
  trendRangeSchema,
} from "@/features/dashboard/schemas";
import { ApiError, apiFetch } from "@/server/api";
import { getSession } from "@/server/session";

const querySchema = z.object({
  range: trendRangeSchema.default("month"),
  anchorDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid anchorDate")
    .optional(),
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
    range: request.nextUrl.searchParams.get("range") ?? undefined,
    anchorDate: request.nextUrl.searchParams.get("anchorDate") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { code: "1001", message: "Invalid query parameters.", fields: {} },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const raw = await apiFetch<unknown>("/api/v1/admin/dashboard/trend", {
      session,
      cache: "no-store",
      searchParams: {
        range: parsedQuery.data.range,
        anchorDate: parsedQuery.data.anchorDate,
      },
    });
    const points = z
      .array(revenueTrendPointSchema)
      .parse(raw)
      .map((point) => ({
        date: point.date,
        ...(point.label != null ? { label: point.label } : {}),
        salesPaise: point.salesPaise,
        enquiries: point.enquiries,
      }));

    return NextResponse.json(points, { headers: NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof ApiError) {
      return NextResponse.json(
        { code: err.code, message: err.message, fields: err.fields },
        { status: err.status, headers: NO_STORE_HEADERS },
      );
    }
    return NextResponse.json(
      { code: "5000", message: "Failed to load trend data.", fields: {} },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }
}
