export type MediaFileKind = "photo" | "vector";

export type MediaFolderKey =
  | "root"
  | "catalogue"
  | "home"
  | "products"
  | "services"
  | "shop";

export interface MediaFolderInfo {
  key: MediaFolderKey;
  label: string;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  folder: MediaFolderKey;
  folderLabel: string;
  ext: string;
  kind: MediaFileKind;
  sizeBytes: number;
  updatedAt: string;
  isLocalPreview?: boolean;
  inCarousel?: boolean;
}

export interface MediaSummary {
  total: number;
  photosCount: number;
  vectorsCount: number;
  totalBytes: number;
}
