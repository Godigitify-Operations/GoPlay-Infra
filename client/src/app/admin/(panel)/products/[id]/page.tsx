"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import {
  RowsField,
  SelectField,
  SlugField,
  SwitchField,
  TextField,
} from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { IdsField } from "@/components/admin/ids-field";
import { GalleryField, MediaField, MediaFolderScope } from "@/components/admin/media";
import { mediaFolder } from "@/lib/media-folders";
import { SeoFields } from "@/components/admin/seo-fields";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys, useOptions } from "@/lib/admin/hooks";
import { fromRows, productSchema, seoFrom, toRows, type ProductValues } from "@/lib/admin/schemas";

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const item = useQuery({
    queryKey: keys.item("products", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/products/{product_id}", {
          params: { path: { product_id: numericId } },
        }),
      ),
    enabled: !isNew,
  });
  if (!options.data || (!isNew && !item.data)) {
    return <FormLoading error={options.error ?? item.error} />;
  }

  const p = item.data;
  const categories = options.data.categories;
  const defaults: ProductValues = {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    sku: p?.sku ?? null,
    category_id: p?.category_id ?? categories[0]?.id ?? 0,
    description: p?.description ?? null,
    specs: p?.specs ?? [],
    variants: toRows(p?.variants ?? []),
    datasheet_id: p?.datasheet?.id ?? null,
    enquiry_enabled: p?.enquiry_enabled ?? true,
    gallery_ids: p?.gallery.map((m) => m.id) ?? [],
    service_ids: p?.service_ids ?? [],
    status: p?.status ?? "draft",
    sort_order: p?.sort_order ?? 0,
    seo: seoFrom(p?.seo),
  };
  const categorySlug = (cid: number) => categories.find((c) => c.id === cid)?.slug;

  return (
    <EntityForm
      key={id}
      entity="products"
      title={p ? p.name : "New product"}
      basePath="/admin/products"
      permission="products:write"
      schema={productSchema}
      defaultValues={defaults}
      isNew={isNew}
      publicUrl={
        p?.status === "published" ? `/products/${categorySlug(p.category_id)}/${p.slug}` : null
      }
      save={({ variants, ...rest }) => {
        const body = { ...rest, variants: fromRows(variants) };
        return isNew
          ? unwrap(adminApi.POST("/api/admin/products", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/products/{product_id}", {
                params: { path: { product_id: numericId } },
                body,
              }),
            );
      }}
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/products/{product_id}", {
            params: { path: { product_id: numericId } },
          }),
        )
      }
      aside={
        <Section title="Enquiries">
          <SwitchField
            name="enquiry_enabled"
            label="Show “Get a quote”"
            hint="Turn off for items that are only shown, not quoted."
          />
        </Section>
      }
    >
      <MediaFolderScope
        folder={(v: ProductValues) => mediaFolder("products", categorySlug(v.category_id), v.slug)}
      >
        <Section title="Product">
          <TextField name="name" label="Name" />
          <SlugField name="slug" label="Slug" from="name" prefix="/products/category/" />
          <SelectField
            name="category_id"
            label="Category"
            numeric
            choices={categories.map((c) => ({
              value: String(c.id),
              label: c.name,
              group: c.group,
            }))}
          />
          <TextField name="sku" label="SKU" hint="Optional internal code." />
          <TextField name="description" label="Description" multiline rows={6} />
        </Section>
        <Section title="Datasheet">
          <RowsField
            name="specs"
            label="Specifications"
            addLabel="Add row"
            hint="Shown as a table, in this order."
            columns={[
              { key: "label", label: "Label, e.g. Pile height" },
              { key: "value", label: "Value, e.g. 50 mm" },
            ]}
          />
          <RowsField
            name="variants"
            label="Variants or options"
            addLabel="Add option"
            columns={[{ key: "value", label: "e.g. 40 mm, 50 mm" }]}
          />
          <MediaField
            name="datasheet_id"
            section="documents"
            label="Datasheet PDF"
            accept="document"
            initial={p?.datasheet}
          />
        </Section>
        <Section title="Images">
          <GalleryField
            name="gallery_ids"
            label="Gallery"
            initial={p?.gallery}
            hint="The first image is the main one."
          />
        </Section>
        <Section title="Links">
          <IdsField
            name="service_ids"
            label="Used in these services"
            options={options.data.services}
          />
        </Section>
        <SeoFields />
      </MediaFolderScope>
    </EntityForm>
  );
}
