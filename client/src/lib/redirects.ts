import "server-only";

import { notFound, permanentRedirect, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { api } from "@/lib/api/server";

// One lookup per request, even when metadata and page both ask (each lookup counts a hit).
const lookup = cache(async (path: string) => {
  const { data } = await api
    .GET("/api/public/redirects", { params: { query: { path } }, cache: "no-store" })
    .catch(() => ({ data: undefined }));
  return data ?? null;
});

/**
 * Nothing at this path: follow a redirect set in Admin > Redirects (or created
 * when a slug changed), else show the 404 page. Not cached across requests.
 */
export async function redirectOrNotFound(path: string): Promise<never> {
  await connection(); // request-time only: never part of a prerender
  const target = await lookup(path);
  if (target) {
    if (target.code === 302) redirect(target.to);
    permanentRedirect(target.to);
  }
  notFound();
}
