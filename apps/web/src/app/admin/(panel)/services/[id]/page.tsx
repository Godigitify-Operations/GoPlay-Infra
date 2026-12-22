"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { RowsField, SelectField, SlugField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { IdsField } from "@/components/admin/ids-field";
import { GalleryField, MediaField, MediaFolderScope } from "@/components/admin/media";
import { mediaFolder } from "@/lib/media-folders";
import { SeoFields } from "@/components/admin/seo-fields";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys, useOptions } from "@/lib/admin/hooks";
import { fromRows, seoFrom, serviceSchema, toRows, type ServiceValues } from "@/lib/admin/schemas";

export default function ServiceEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const item = useQuery({
    queryKey: keys.item("services", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/services/{service_id}", {
          params: { path: { service_id: numericId } },
        }),
      ),
    enabled: !isNew,
  });
  if (!options.data || (!isNew && !item.data)) {
    return <FormLoading error={options.error ?? item.error} />;
  }

  const s = item.data;
  const defaults: ServiceValues = {
    name: s?.name ?? "",
    slug: s?.slug ?? "",
    group: s?.group ?? "surfaces_and_flooring",
    summary: s?.summary ?? null,
    intro: s?.intro ?? null,
    hero_image_id: s?.hero_image?.id ?? null,
    surface_options: toRows(s?.surface_options ?? []),
    process: s?.process.map((step) => ({ title: step.title, text: step.text ?? "" })) ?? [],
    brochure_id: s?.brochure?.id ?? null,
    video_id: s?.video?.id ?? null,
    video_url: s?.video_url ?? null,
    gallery_ids: s?.gallery.map((m) => m.id) ?? [],
    application_ids: s?.applications.map((m) => m.id) ?? [],
    product_ids: s?.product_ids ?? [],
    status: s?.status ?? "draft",
    sort_order: s?.sort_order ?? 0,
    seo: seoFrom(s?.seo),
  };

  return (
    <EntityForm
      key={id}
      entity="services"
      title={s ? s.name : "New service"}
      basePath="/admin/services"
      permission="services:write"
      schema={serviceSchema}
      defaultValues={defaults}
      isNew={isNew}
      publicUrl={s?.status === "published" ? `/services/${s.slug}` : null}
      save={({ surface_options, ...rest }) => {
        const body = { ...rest, surface_options: fromRows(surface_options) };
        return isNew
          ? unwrap(adminApi.POST("/api/admin/services", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/services/{service_id}", {
                params: { path: { service_id: numericId } },
                body,
              }),
            );
      }}
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/services/{service_id}", {
            params: { path: { service_id: numericId } },
          }),
        )
      }
    >
      <MediaFolderScope folder={(v: { slug: string }) => mediaFolder("services", v.slug)}>
        <Section title="Service">
          <TextField name="name" label="Name" />
          <SlugField name="slug" label="Slug" from="name" prefix="/services/" />
          <SelectField name="group" label="Menu group" choices={options.data.service_groups} />
          <TextField
            name="summary"
            label="Summary"
            multiline
            rows={2}
            hint="One line for the menu and cards."
          />
          <TextField name="intro" label="Introduction" multiline rows={6} />
          <MediaField
            name="hero_image_id"
            section="hero"
            label="Hero image"
            accept="image"
            initial={s?.hero_image}
          />
        </Section>
        <Section title="Details">
          <RowsField
            name="surface_options"
            label="Surface options"
            addLabel="Add option"
            columns={[{ key: "value", label: "e.g. 40 mm monofilament" }]}
          />
          <RowsField
            name="process"
            label="How we work"
            addLabel="Add step"
            columns={[
              { key: "title", label: "Step title" },
              { key: "text", label: "Description", multiline: true },
            ]}
          />
        </Section>
        <Section title="Images">
          <GalleryField name="gallery_ids" label="Gallery" initial={s?.gallery} />
          <GalleryField
            name="application_ids"
            section="applications"
            label="Applications"
            hint="6 to 8 photos of where this is used: schools, clubs, societies ..."
            initial={s?.applications}
          />
        </Section>
        <Section title="Brochure and video">
          <MediaField
            name="brochure_id"
            section="brochure"
            label="Brochure PDF"
            accept="document"
            initial={s?.brochure}
          />
          <MediaField
            name="video_id"
            section="video"
            label="Installation video"
            accept="video"
            initial={s?.video}
            hint="Upload an MP4, or paste a YouTube link below."
          />
          <TextField name="video_url" label="YouTube link" placeholder="https://youtu.be/..." />
        </Section>
        <Section title="Links">
          <IdsField name="product_ids" label="Products used" options={options.data.products} />
        </Section>
        <SeoFields />
      </MediaFolderScope>
    </EntityForm>
  );
}
