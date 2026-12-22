import type { Metadata } from "next";

import type { PublicSeo } from "@/lib/api/public";

/** Page metadata from the admin's SEO fields, falling back to the page's own text. */
export function seoMetadata({
  seo,
  title,
  description,
  path,
}: {
  seo: PublicSeo | null | undefined;
  title: string;
  description?: string | null;
  path: string;
}): Metadata {
  const metaTitle = seo?.title || title;
  const metaDescription = seo?.description || description?.slice(0, 160) || undefined;
  const image = seo?.og_image;
  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: seo?.canonical || path },
    robots: seo?.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: path,
      type: "website",
      images: image
        ? [
            {
              url: image.url,
              width: image.width ?? undefined,
              height: image.height ?? undefined,
              alt: image.alt ?? metaTitle,
            },
          ]
        : undefined,
    },
  };
}
