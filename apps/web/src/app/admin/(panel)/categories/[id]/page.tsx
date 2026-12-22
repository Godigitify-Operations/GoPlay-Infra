"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { SelectField, SlugField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { MediaField, MediaFolderScope } from "@/components/admin/media";
import { mediaFolder } from "@/lib/media-folders";
import { SeoFields } from "@/components/admin/seo-fields";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys, useOptions } from "@/lib/admin/hooks";
import { categorySchema, seoFrom, type CategoryValues } from "@/lib/admin/schemas";

export default function CategoryEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const item = useQuery({
    queryKey: keys.item("categories", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/categories/{category_id}", {
          params: { path: { category_id: numericId } },
        }),
      ),
    enabled: !isNew,
  });
  if (!options.data || (!isNew && !item.data)) {
    return <FormLoading error={options.error ?? item.error} />;
  }

  const c = item.data;
  const defaults: CategoryValues = {
    name: c?.name ?? "",
    slug: c?.slug ?? "",
    group: c?.group ?? "sports_products",
    parent_id: c?.parent_id ?? null,
    summary: c?.summary ?? null,
    hero_image_id: c?.hero_image?.id ?? null,
    catalogue_id: c?.catalogue?.id ?? null,
    status: c?.status ?? "draft",
    sort_order: c?.sort_order ?? 0,
    seo: seoFrom(c?.seo),
  };

  return (
    <EntityForm
      key={id}
      entity="categories"
      title={c ? c.name : "New category"}
      basePath="/admin/categories"
      permission="categories:write"
      schema={categorySchema}
      defaultValues={defaults}
      isNew={isNew}
      publicUrl={c?.status === "published" ? `/products/${c.slug}` : null}
      save={(body) =>
        isNew
          ? unwrap(adminApi.POST("/api/admin/categories", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/categories/{category_id}", {
                params: { path: { category_id: numericId } },
                body,
              }),
            )
      }
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/categories/{category_id}", {
            params: { path: { category_id: numericId } },
          }),
        )
      }
    >
      <MediaFolderScope folder={(v: { slug: string }) => mediaFolder("products", v.slug)}>
        <Section title="Category">
          <TextField name="name" label="Name" />
          <SlugField name="slug" label="Slug" from="name" prefix="/products/" />
          <SelectField name="group" label="Menu group" choices={options.data.product_groups} />
          <SelectField
            name="parent_id"
            label="Parent category"
            numeric
            allowNone="None (top level)"
            choices={options.data.categories
              .filter((o) => o.id !== numericId)
              .map((o) => ({ value: String(o.id), label: o.name, group: o.group }))}
            hint="Only for sub-categories."
          />
          <TextField
            name="summary"
            label="Summary"
            multiline
            hint="One or two sentences for cards and the top of the page."
          />
          <MediaField
            name="hero_image_id"
            section="banner"
            label="Hero image"
            accept="image"
            initial={c?.hero_image}
          />
          <MediaField
            name="catalogue_id"
            section="catalogue"
            label="Catalogue PDF"
            accept="document"
            initial={c?.catalogue}
            hint="Download link on the category page."
          />
        </Section>
        <SeoFields />
      </MediaFolderScope>
    </EntityForm>
  );
}
