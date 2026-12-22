"use client";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";

export default function IndustriesPage() {
  return (
    <EntityList<Schemas["IndustryListItem"]>
      entity="industries"
      title="Industries"
      description="Who we build for: schools, societies, academies and more."
      basePath="/admin/industries"
      permission="industries:write"
      columns={[
        { header: "Name", cell: (i) => i.name },
        { header: "Slug", cell: (i) => i.slug, className: "text-muted-foreground" },
      ]}
      fetchPage={(params) =>
        unwrap(adminApi.GET("/api/admin/industries", { params: { query: params } }))
      }
    />
  );
}
