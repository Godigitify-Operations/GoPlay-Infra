"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { RowsField, SlugField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { SeoFields } from "@/components/admin/seo-fields";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys } from "@/lib/admin/hooks";
import { pageSchema, seoFrom, type PageValues } from "@/lib/admin/schemas";

export default function PageEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const item = useQuery({
    queryKey: keys.item("pages", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/pages/{page_id}", { params: { path: { page_id: numericId } } }),
      ),
    enabled: !isNew,
  });
  if (!isNew && !item.data) return <FormLoading error={item.error} />;

  const p = item.data;
  const defaults: PageValues = {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    blocks: p?.blocks.map((b) => ({ heading: b.heading ?? "", body: b.body })) ?? [
      { heading: "", body: "" },
    ],
    status: p?.status ?? "draft",
    seo: seoFrom(p?.seo),
  };

  return (
    <EntityForm
      key={id}
      entity="pages"
      title={p ? p.title : "New page"}
      basePath="/admin/pages"
      permission="pages:write"
      schema={pageSchema}
      defaultValues={defaults}
      isNew={isNew}
      ordered={false}
      publicUrl={p?.status === "published" ? `/${p.slug}` : null}
      save={(body) =>
        isNew
          ? unwrap(adminApi.POST("/api/admin/pages", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/pages/{page_id}", {
                params: { path: { page_id: numericId } },
                body,
              }),
            )
      }
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/pages/{page_id}", {
            params: { path: { page_id: numericId } },
          }),
        )
      }
    >
      <Section title="Page">
        <TextField name="title" label="Title" />
        <SlugField name="slug" label="Address" from="title" prefix="/" />
      </Section>
      <Section title="Content">
        <RowsField
          name="blocks"
          label="Sections"
          hint="Each section has an optional heading and plain text. A blank line starts a new paragraph."
          addLabel="Add section"
          stacked
          columns={[
            { key: "heading", label: "Heading (optional)" },
            { key: "body", label: "Text", multiline: true, rows: 8 },
          ]}
        />
      </Section>
      <SeoFields />
    </EntityForm>
  );
}
