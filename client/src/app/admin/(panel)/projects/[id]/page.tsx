"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import {
  NumberField,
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
import { projectSchema, seoFrom, type ProjectValues } from "@/lib/admin/schemas";

export default function ProjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const item = useQuery({
    queryKey: keys.item("projects", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/projects/{project_id}", {
          params: { path: { project_id: numericId } },
        }),
      ),
    enabled: !isNew,
  });
  if (!options.data || (!isNew && !item.data)) {
    return <FormLoading error={options.error ?? item.error} />;
  }

  const p = item.data;
  const defaults: ProjectValues = {
    title: p?.title ?? "",
    slug: p?.slug ?? "",
    location: p?.location ?? null,
    year: p?.year ?? null,
    client_name: p?.client_name ?? null,
    client_permission: p?.client_permission ?? false,
    scope: p?.scope ?? null,
    area_sqft: p?.area_sqft ?? null,
    duration: p?.duration ?? null,
    before_image_id: p?.before_image?.id ?? null,
    video_id: p?.video?.id ?? null,
    video_url: p?.video_url ?? null,
    industry_id: p?.industry_id ?? null,
    featured: p?.featured ?? false,
    gallery_ids: p?.gallery.map((m) => m.id) ?? [],
    service_ids: p?.service_ids ?? [],
    product_ids: p?.product_ids ?? [],
    category_ids: p?.category_ids ?? [],
    status: p?.status ?? "draft",
    sort_order: p?.sort_order ?? 0,
    seo: seoFrom(p?.seo),
  };

  return (
    <EntityForm
      key={id}
      entity="projects"
      title={p ? p.title : "New project"}
      basePath="/admin/projects"
      permission="projects:write"
      schema={projectSchema}
      defaultValues={defaults}
      isNew={isNew}
      publicUrl={p?.status === "published" ? `/projects/${p.slug}` : null}
      save={(body) =>
        isNew
          ? unwrap(adminApi.POST("/api/admin/projects", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/projects/{project_id}", {
                params: { path: { project_id: numericId } },
                body,
              }),
            )
      }
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/projects/{project_id}", {
            params: { path: { project_id: numericId } },
          }),
        )
      }
      aside={
        <Section title="Home page">
          <SwitchField
            name="featured"
            label="Feature on Home"
            hint="Shown under Recent projects."
          />
        </Section>
      }
    >
      <MediaFolderScope folder={(v: { slug: string }) => mediaFolder("projects", v.slug)}>
        <Section title="Project">
          <TextField name="title" label="Title" />
          <SlugField name="slug" label="Slug" from="title" prefix="/projects/" />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="location" label="Location" placeholder="e.g. Pune, Maharashtra" />
            <NumberField name="year" label="Year" nullable />
          </div>
          <TextField name="client_name" label="Client name" />
          <SwitchField
            name="client_permission"
            label="The client agreed to be named"
            hint="The client name shows on the website only when this is on."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField name="area_sqft" label="Area (sq ft)" nullable />
            <TextField name="duration" label="Duration" placeholder="e.g. 6 weeks" />
          </div>
          <SelectField
            name="industry_id"
            label="Industry"
            numeric
            allowNone="None"
            choices={options.data.industries.map((o) => ({ value: String(o.id), label: o.name }))}
          />
          <TextField name="scope" label="Scope of work" multiline rows={6} />
        </Section>
        <Section title="Photos and video">
          <MediaField
            name="before_image_id"
            section="before"
            label="Before photo"
            accept="image"
            initial={p?.before_image}
          />
          <GalleryField
            name="gallery_ids"
            section="after"
            label="After photos"
            initial={p?.gallery}
            hint="5 to 8 photos. The first one is the cover."
          />
          <MediaField
            name="video_id"
            section="video"
            label="Video"
            accept="video"
            initial={p?.video}
          />
          <TextField name="video_url" label="YouTube link" placeholder="https://youtu.be/..." />
        </Section>
        <Section title="Links">
          <IdsField
            name="category_ids"
            label="Sports"
            hint="Used by the sport filter on /projects."
            options={options.data.categories}
          />
          <IdsField name="service_ids" label="Services" options={options.data.services} />
          <IdsField name="product_ids" label="Products" options={options.data.products} />
        </Section>
        <SeoFields />
      </MediaFolderScope>
    </EntityForm>
  );
}
