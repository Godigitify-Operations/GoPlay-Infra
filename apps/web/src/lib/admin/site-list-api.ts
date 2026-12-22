import { adminApi, unwrap } from "@/lib/admin/api";
import type { SiteListPath, SiteRow } from "@/lib/admin/site-lists";

type Raw = { data?: unknown; error?: unknown; response: Response };
type PathClient = {
  GET(path: string, init?: object): Promise<Raw>;
  POST(path: string, init: object): Promise<Raw>;
  PUT(path: string, init: object): Promise<Raw>;
  DELETE(path: string, init?: object): Promise<Raw>;
};

// The site list routes share one shape (see apps/api/app/routers/admin/site.py), so
// they're called by path; each list's config types its own rows.
const api = adminApi as unknown as PathClient;

export function siteListApi(path: SiteListPath) {
  const root = `/api/admin/${path}`;
  return {
    list: () => unwrap(api.GET(root)) as Promise<SiteRow[]>,
    get: (id: number) => unwrap(api.GET(`${root}/${id}`)) as Promise<SiteRow>,
    create: (body: object) => unwrap(api.POST(root, { body })) as Promise<SiteRow>,
    update: (id: number, body: object) =>
      unwrap(api.PUT(`${root}/${id}`, { body })) as Promise<SiteRow>,
    remove: (id: number) => unwrap(api.DELETE(`${root}/${id}`)),
  };
}
