"use client";

import { notFound, useParams } from "next/navigation";

import { EntityList } from "@/components/admin/entity-list";
import { MediaThumb } from "@/components/admin/media";
import { useOptions } from "@/lib/admin/hooks";
import { siteListApi } from "@/lib/admin/site-list-api";
import { siteList, type SiteRow } from "@/lib/admin/site-lists";

export default function SiteListPage() {
  const { list } = useParams<{ list: string }>();
  const config = siteList(list);
  const { data: options } = useOptions();
  if (!config) notFound();
  const api = siteListApi(config.path);

  return (
    <EntityList<SiteRow>
      entity={config.path}
      title={config.title}
      description={config.description}
      basePath={`/admin/site/${config.path}`}
      permission="site:write"
      columns={[
        {
          header: "",
          className: "w-14",
          cell: (row) => {
            const thumb = config.thumb?.(row);
            return thumb ? (
              <MediaThumb media={thumb} className="size-10" />
            ) : (
              <div className="size-10 rounded-md bg-muted" />
            );
          },
        },
        { header: "Name", cell: (row) => config.label(row) },
        {
          header: "Details",
          className: "text-muted-foreground",
          cell: (row) => (options ? (config.detail?.(row, options) ?? "") : ""),
        },
      ]}
      fetchPage={async ({ q, status }) => {
        // Short lists: fetched whole, searched here.
        const all = await api.list();
        const query = q?.toLowerCase();
        const items = all.filter(
          (row) =>
            (!status || row.status === status) &&
            (!query || config.label(row).toLowerCase().includes(query)),
        );
        return { items, total: items.length, page: 1, page_size: Math.max(items.length, 1) };
      }}
    />
  );
}
