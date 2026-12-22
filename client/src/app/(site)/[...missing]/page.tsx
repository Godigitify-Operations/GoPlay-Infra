import type { Metadata } from "next";
import { Suspense } from "react";

import { ContentPage, contentMetadata } from "@/components/sections/content-page";
import { getPage } from "@/lib/api/public";
import { redirectOrNotFound } from "@/lib/redirects";

type Props = PageProps<"/[...missing]">;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function pathOf(segments: string[]) {
  return `/${segments.map((s) => encodeURIComponent(decodeURIComponent(s))).join("/")}`;
}

/** A one-segment address may be a page made in Admin > Pages (e.g. /careers). */
async function customPage(segments: string[]) {
  const [slug] = segments;
  if (segments.length !== 1 || !slug || !SLUG.test(slug)) return null;
  return getPage(slug);
}

/**
 * Any URL no other route matches: an admin-made page, else a saved redirect (old
 * site URLs, renamed slugs), else the 404 page. Metadata does the same check, so
 * crawlers that wait for metadata see the result first.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { missing } = await params;
  const page = await customPage(missing);
  if (page) return contentMetadata(page.slug);
  return redirectOrNotFound(pathOf(missing));
}

async function Missing({ params }: Pick<Props, "params">) {
  const { missing } = await params;
  const page = await customPage(missing);
  if (page) return <ContentPage slug={page.slug} crumb={page.title} />;
  return redirectOrNotFound(pathOf(missing));
}

export default function MissingPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Missing params={params} />
    </Suspense>
  );
}
