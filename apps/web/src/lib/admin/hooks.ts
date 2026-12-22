"use client";

import { useQuery } from "@tanstack/react-query";

import { adminApi, unwrap } from "@/lib/admin/api";

export const keys = {
  me: ["admin", "me"] as const,
  options: ["admin", "options"] as const,
  dashboard: ["admin", "dashboard"] as const,
  list: (entity: string, params: object) => ["admin", entity, "list", params] as const,
  item: (entity: string, id: number) => ["admin", entity, id] as const,
  media: (params: object) => ["admin", "media", params] as const,
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => unwrap(adminApi.GET("/api/auth/me")),
    staleTime: 5 * 60_000,
  });
}

export function useCan(permission: string): boolean {
  const { data } = useMe();
  return !!data && (data.permissions.includes("*") || data.permissions.includes(permission));
}

/** Names for every dropdown and picker in the edit forms. */
export function useOptions() {
  return useQuery({
    queryKey: keys.options,
    queryFn: () => unwrap(adminApi.GET("/api/admin/options")),
  });
}
