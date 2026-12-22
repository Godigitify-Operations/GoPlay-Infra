"use client";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { useOptions } from "@/lib/admin/hooks";

export default function FaqsPage() {
  const { data: options } = useOptions();
  const where = (f: Schemas["FaqOut"]) => {
    if (f.service_id)
      return options?.services.find((s) => s.id === f.service_id)?.name ?? "Service";
    if (f.category_id)
      return options?.categories.find((c) => c.id === f.category_id)?.name ?? "Category";
    return "FAQ page";
  };
  return (
    <EntityList<Schemas["FaqOut"]>
      entity="faqs"
      title="FAQs"
      description="General questions appear on /faq; others on their service or product category page."
      basePath="/admin/faqs"
      permission="faqs:write"
      columns={[
        { header: "Question", cell: (f) => f.question },
        { header: "Topic", cell: (f) => f.topic, className: "text-muted-foreground" },
        { header: "Shown on", cell: where, className: "text-muted-foreground" },
      ]}
      fetchPage={(params) => unwrap(adminApi.GET("/api/admin/faqs", { params: { query: params } }))}
    />
  );
}
