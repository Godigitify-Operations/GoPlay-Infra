export type ProjectStatus = "published" | "draft" | "hidden";

export type ProjectSegmentSlug =
  | "schools"
  | "academies"
  | "societies"
  | "public"
  | "homes";

export interface ProjectSegmentInfo {
  slug: ProjectSegmentSlug;
  name: string;
  description: string;
}

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  segmentSlug: ProjectSegmentSlug;
  segmentName: string;
  city: string;
  sport: string;
  surface: string;
  size: string;
  summary: string;
  image: string;
  status: ProjectStatus;
  sortOrder: number;
  featured: boolean;
  updatedAt: string;
}

export interface ProjectsSummary {
  total: number;
  publishedCount: number;
  hiddenOrDraftCount: number;
  featuredCount: number;
}
