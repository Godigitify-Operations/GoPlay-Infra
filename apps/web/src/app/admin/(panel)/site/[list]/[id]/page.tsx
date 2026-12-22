"use client";

import { useQuery } from "@tanstack/react-query";
import { notFound, useParams } from "next/navigation";

import { EntityForm, Section } from "@/components/admin/entity-form";
import { FormLoading } from "@/components/admin/form-loading";
import { MediaFolderScope } from "@/components/admin/media";
import { keys, useOptions } from "@/lib/admin/hooks";
import { siteListApi } from "@/lib/admin/site-list-api";
import { siteList } from "@/lib/admin/site-lists";

export default function SiteListItemPage() {
  const { list, id } = useParams<{ list: string; id: string }>();
  const config = siteList(list);
  const isNew = id === "new";
  const numericId = Number(id);
  const options = useOptions();
  const item = useQuery({
    queryKey: keys.item(list, numericId),
    queryFn: () => siteListApi(config!.path).get(numericId),
    enabled: !!config && !isNew,
  });
  if (!config) notFound();
  if (!options.data || (!isNew && !item.data)) {
    return <FormLoading error={options.error ?? item.error} />;
  }

  const api = siteListApi(config.path);
  const opts = options.data;
  const current = item.data;
  const basePath = `/admin/site/${config.path}`;
  return (
    <EntityForm
      key={id}
      entity={config.title.toLowerCase()}
      title={current ? config.label(current) : `New ${config.singular}`}
      basePath={basePath}
      permission="site:write"
      schema={config.schema}
      defaultValues={config.defaults(current, opts)}
      isNew={isNew}
      save={(values) => {
        const body = config.toBody ? config.toBody(values) : values;
        return isNew ? api.create(body) : api.update(numericId, body);
      }}
      remove={() => api.remove(numericId)}
    >
      <MediaFolderScope folder={(values) => config.folder(values, opts)}>
        <Section title={config.title}>{config.fields({ item: current, options: opts })}</Section>
      </MediaFolderScope>
    </EntityForm>
  );
}
