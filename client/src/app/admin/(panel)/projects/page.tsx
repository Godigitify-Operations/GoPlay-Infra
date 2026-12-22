"use client";

import { Star } from "lucide-react";

import { EntityList } from "@/components/admin/entity-list";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";

export default function ProjectsPage() {
  return (
    <EntityList<Schemas["ProjectListItem"]>
      entity="projects"
      title="Projects"
      description="Completed work for the portfolio."
      basePath="/admin/projects"
      permission="projects:write"
      columns={[
        { header: "Title", cell: (p) => p.title },
        { header: "Location", cell: (p) => p.location ?? "–" },
        { header: "Year", cell: (p) => p.year ?? "–", className: "tabular-nums" },
        {
          header: "Featured",
          cell: (p) =>
            p.featured ? (
              <Star className="size-4 fill-current text-brand-yellow" aria-label="Featured" />
            ) : null,
        },
      ]}
      fetchPage={(params) =>
        unwrap(adminApi.GET("/api/admin/projects", { params: { query: params } }))
      }
    />
  );
}
