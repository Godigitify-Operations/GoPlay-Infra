"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { SelectField, TextField } from "@/components/admin/fields";
import { FormLoading } from "@/components/admin/form-loading";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys, useOptions } from "@/lib/admin/hooks";
import { faqSchema, type FaqValues } from "@/lib/admin/schemas";

export default function FaqEditPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const topics = useQuery({
    queryKey: ["admin", "faqs", "topics"],
    queryFn: () => unwrap(adminApi.GET("/api/admin/faqs/topics")),
  });
  const item = useQuery({
    queryKey: keys.item("faqs", numericId),
    queryFn: () =>
      unwrap(adminApi.GET("/api/admin/faqs/{faq_id}", { params: { path: { faq_id: numericId } } })),
    enabled: !isNew,
  });
  if ((!isNew && !item.data) || !options.data)
    return <FormLoading error={item.error ?? options.error} />;

  const f = item.data;
  const defaults: FaqValues = {
    question: f?.question ?? "",
    answer: f?.answer ?? "",
    topic: f?.topic ?? "General",
    service_id: f?.service_id ?? null,
    category_id: f?.category_id ?? null,
    status: f?.status ?? "draft",
    sort_order: f?.sort_order ?? 0,
  };

  return (
    <EntityForm
      key={id}
      entity="FAQs"
      title={f ? f.question : "New FAQ"}
      basePath="/admin/faqs"
      permission="faqs:write"
      schema={faqSchema}
      defaultValues={defaults}
      isNew={isNew}
      save={(body) =>
        isNew
          ? unwrap(adminApi.POST("/api/admin/faqs", { body }))
          : unwrap(
              adminApi.PUT("/api/admin/faqs/{faq_id}", {
                params: { path: { faq_id: numericId } },
                body,
              }),
            )
      }
      remove={() =>
        unwrap(
          adminApi.DELETE("/api/admin/faqs/{faq_id}", { params: { path: { faq_id: numericId } } }),
        )
      }
    >
      <Section title="Question">
        <TextField name="question" label="Question" />
        <TextField
          name="answer"
          label="Answer"
          multiline
          rows={6}
          hint="Plain text. A blank line starts a new paragraph."
        />
        <TextField
          name="topic"
          label="Topic"
          hint={
            topics.data?.length
              ? `Groups questions on the FAQ page. Existing topics: ${topics.data.join(", ")}`
              : "Groups questions on the FAQ page, e.g. Installation, Orders."
          }
        />
      </Section>
      <Section title="Where it appears">
        <p className="text-sm text-muted-foreground">
          Leave both empty to show it on the FAQ page. Pick one to show it on that page instead.
        </p>
        <SelectField
          name="service_id"
          label="Service page"
          numeric
          allowNone="None"
          choices={options.data.services.map((s) => ({
            value: String(s.id),
            label: s.name,
            group: s.group,
          }))}
        />
        <SelectField
          name="category_id"
          label="Product category page"
          numeric
          allowNone="None"
          choices={options.data.categories.map((c) => ({
            value: String(c.id),
            label: c.name,
            group: c.group,
          }))}
        />
      </Section>
    </EntityForm>
  );
}
