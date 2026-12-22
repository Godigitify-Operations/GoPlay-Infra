"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@goplay/ui/components/card";

import { SwitchField, TextField } from "@/components/admin/fields";
import { MediaField, type Media } from "@/components/admin/media";

/** Search engine fields. Empty title/description fall back to the page's own text. */
export function SeoFields({ ogImage }: { ogImage?: Media | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Search and sharing</CardTitle>
        <CardDescription>Optional. Leave empty to use the page name and summary.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <TextField name="seo.title" label="SEO title" hint="Up to 70 characters." />
        <TextField
          name="seo.description"
          label="Meta description"
          multiline
          rows={3}
          hint="Up to 300 characters. Shown under the title in Google."
        />
        <MediaField
          name="seo.og_image_id"
          section="share"
          label="Share image"
          accept="image"
          initial={ogImage}
          hint="Shown when the page is shared on WhatsApp, LinkedIn and others."
        />
        <TextField
          name="seo.canonical"
          label="Canonical URL"
          hint="Only if this page copies another one."
        />
        <SwitchField name="seo.noindex" label="Hide from search engines" />
      </CardContent>
    </Card>
  );
}
