"use client";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";

const GROUP_LABELS: Record<string, string> = {
  sports_products: "Sports products",
  play_and_spaces: "Play and spaces",
  training_equipment: "Training equipment",
  flooring: "Flooring",
  merchandise: "Merchandise",
};

export default function CategoriesPage() {
  return (
    <EntityList<Schemas["CategoryListItem"]>
      entity="categories"
      title="Product categories"
      description="The sports and play categories in the Products menu."
      basePath="/admin/categories"
      permission="categories:write"
      columns={[
        { header: "Name", cell: (c) => c.name },
        { header: "Group", cell: (c) => GROUP_LABELS[c.group] ?? c.group },
        { header: "Products", cell: (c) => c.product_count, className: "tabular-nums" },
      ]}
      fetchPage={(params) =>
        unwrap(adminApi.GET("/api/admin/categories", { params: { query: params } }))
      }
    />
  );
}
