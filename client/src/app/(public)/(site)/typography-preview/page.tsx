import type { Metadata } from "next";

import { TypographyShowcase } from "@/components/typography-preview/typography-showcase";

export const metadata: Metadata = {
  title: "Typography Preview",
  description:
    "Isolated side-by-side comparison of all five configured Google Fonts in GoPlay Infra.",
  robots: { index: false, follow: false },
};

export default function TypographyPreviewPage() {
  return <TypographyShowcase />;
}
