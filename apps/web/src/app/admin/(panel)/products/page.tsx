"use client";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { useState } from "react";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { useOptions } from "@/lib/admin/hooks";
import { groupBy } from "@/lib/group-by";

const ALL = "all";

export default function ProductsPage() {
  const { data: options } = useOptions();
  const [category, setCategory] = useState(ALL);
  const categoryId = category === ALL ? undefined : Number(category);
  return (
    <EntityList<Schemas["ProductListItem"]>
      key={category}
      entity={`products-${category}`}
      title="Products"
      description="Catalogue items inside each category. Quote only, never sold online."
      basePath="/admin/products"
      permission="products:write"
      columns={[
        { header: "Name", cell: (p) => p.name },
        { header: "Category", cell: (p) => p.category_name },
        { header: "SKU", cell: (p) => p.sku ?? "–", className: "text-muted-foreground" },
      ]}
      fetchPage={(params) =>
        unwrap(
          adminApi.GET("/api/admin/products", {
            params: { query: { ...params, category_id: categoryId } },
          }),
        )
      }
      extraFilter={
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-56 bg-background" aria-label="Category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All categories</SelectItem>
            {[...groupBy(options?.categories ?? [], (c) => c.group ?? "").entries()].map(
              ([group, items]) => (
                <SelectGroup key={group}>
                  <SelectLabel>{group}</SelectLabel>
                  {items.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ),
            )}
          </SelectContent>
        </Select>
      }
    />
  );
}
