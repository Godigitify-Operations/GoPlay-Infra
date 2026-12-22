"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { SlugField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { MediaField, MediaFolderScope } from "@/components/admin/media";
import { mediaFolder } from "@/lib/media-folders";
import { SeoFields } from "@/components/admin/seo-fields";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys } from "@/lib/admin/hooks";
import { industrySchema, seoFrom, type IndustryValues } from "@/lib/admin/schemas";

export default function IndustryEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const item = useQuery({
    queryKey: keys.item("industries", numericId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/industries/{industry_id}", {
          params: { path: { industry_id: numericId } },
        }),
      ),
    enabled: !isNew,
  });
  if (!isNew && !item.data) return <FormLoading error={item.error} />;

  const i = item.data;
  const defaults: IndustryValues = {
    name: i?.name ?? "",
    slug: i?.slug ?? "",
    summary: i?.summary ?? null,
    needs: i?.needs ?? null,
    hero_image_id: i?.hero_image?.id ?? null,
    status: i?.status ?? "draft",
    sort_order: i?.sort_order ?? 0,
    seo: seoFrom(i?.seo),
  };

  return (
    <EntityForm
      key={id}
      entity="industries"
      title={i ? i.name : "New industry"}
      basePath="/admin/industries"
      permission="industries:write"
      schema={industrySchema}
      defaultValues={defaults}
      isNew={isNew}
      publicUrl={i?.status === "published" ? `/industries/${i.slug}` : null}
      save={(body) =>
        isNew
          ? unwrap(adminApi.POST("/api/admin/industries", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/industries/{industry_id}", {
                params: { path: { industry_id: numericId } },
                body,
              }),
            )
      }
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/industries/{industry_id}", {
            params: { path: { industry_id: numericId } },
          }),
        )
      }
    >
      <MediaFolderScope folder={(v: { slug: string }) => mediaFolder("industries", v.slug)}>
        <Section title="Industry">
          <TextField name="name" label="Name" />
          <SlugField name="slug" label="Slug" from="name" prefix="/industries/" />
          <TextField name="summary" label="Summary" multiline rows={2} />
          <TextField name="needs" label="What they need" multiline rows={6} />
          <MediaField
            name="hero_image_id"
            section="hero"
            label="Hero image"
            accept="image"
            initial={i?.hero_image}
          />
        </Section>
        <SeoFields />
      </MediaFolderScope>
    </EntityForm>
  );
}
