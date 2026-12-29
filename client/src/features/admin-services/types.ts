export type ServiceStatus = "published" | "draft" | "hidden";

export interface ServiceGroupInfo {
  slug: string;
  name: string;
  description: string;
}

export interface AdminService {
  id: string;
  slug: string;
  name: string;
  groupSlug: string;
  groupName: string;
  summary: string;
  image: string;
  status: ServiceStatus;
  sortOrder: number;
  featured: boolean;
  updatedAt: string;
}

export interface ServicesSummary {
  total: number;
  publishedCount: number;
  hiddenOrDraftCount: number;
  featuredCount: number;
}
