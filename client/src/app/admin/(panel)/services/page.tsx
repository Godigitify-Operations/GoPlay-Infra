"use client";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { useOptions } from "@/lib/admin/hooks";

export default function ServicesPage() {
  const { data: options } = useOptions();
  const groupLabel = (g: string) => options?.service_groups.find((o) => o.value === g)?.label ?? g;
  return (
    <EntityList<Schemas["ServiceListItem"]>
      entity="services"
      title="Services"
      description="What we design, supply and install. Shown in the Services menu."
      basePath="/admin/services"
      permission="services:write"
      columns={[
        { header: "Name", cell: (s) => s.name },
        { header: "Group", cell: (s) => groupLabel(s.group) },
      ]}
      fetchPage={(params) =>
        unwrap(adminApi.GET("/api/admin/services", { params: { query: params } }))
      }
    />
  );
}
