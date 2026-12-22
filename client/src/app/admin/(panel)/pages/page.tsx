"use client";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";

export default function PagesPage() {
  return (
    <EntityList<Schemas["PageListItem"]>
      entity="pages"
      title="Pages"
      description="Text pages such as About, Privacy policy and Terms."
      basePath="/admin/pages"
      permission="pages:write"
      columns={[
        { header: "Title", cell: (p) => p.title },
        { header: "Address", cell: (p) => `/${p.slug}`, className: "text-muted-foreground" },
      ]}
      fetchPage={(params) =>
        unwrap(adminApi.GET("/api/admin/pages", { params: { query: params } }))
      }
    />
  );
}
