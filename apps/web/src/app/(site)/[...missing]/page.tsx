import type { Metadata } from "next";
import { Suspense } from "react";

import { redirectOrNotFound } from "@/lib/redirects";

type Props = PageProps<"/[...missing]">;

function pathOf(segments: string[]) {
  return `/${segments.map((s) => encodeURIComponent(decodeURIComponent(s))).join("/")}`;
}

/**
 * Any URL no page matches: follow a saved redirect (old site URLs, renamed slugs)
 * or show the 404 page. Done in metadata too, so crawlers get a real 301/404 status.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return redirectOrNotFound(pathOf((await params).missing));
}

async function Missing({ params }: Pick<Props, "params">) {
  return redirectOrNotFound(pathOf((await params).missing));
}

export default function MissingPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Missing params={params} />
    </Suspense>
  );
}
