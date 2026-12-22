import "server-only";

import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

/**
 * UploadThing file router. Files go straight from the browser to UploadThing;
 * this route only authorises the upload and, when it's done, asks FastAPI to
 * save the file record (with INTERNAL_API_SECRET, server to server).
 */
const f = createUploadthing();

const apiUrl = () => process.env.API_INTERNAL_URL ?? "http://localhost:8000";

type Me = { id: number; permissions: string[] };

async function requireMediaAdmin(req: Request): Promise<{ userId: number }> {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  const origin = req.headers.get("origin");
  if (site && origin && new URL(site).origin !== origin) {
    throw new UploadThingError("Cross-site upload refused");
  }
  // FastAPI checks the admin session cookie; we only forward it.
  const response = await fetch(`${apiUrl()}/api/auth/me`, {
    headers: { cookie: req.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  if (!response.ok) throw new UploadThingError("Please log in to upload");
  const me = (await response.json()) as Me;
  if (!me.permissions.includes("*") && !me.permissions.includes("media:write")) {
    throw new UploadThingError("You don't have access to upload files");
  }
  return { userId: me.id };
}

export const uploadRouter = {
  media: f({
    image: { maxFileSize: "8MB", maxFileCount: 20 },
    pdf: { maxFileSize: "16MB", maxFileCount: 10 },
    video: { maxFileSize: "128MB", maxFileCount: 2 },
    "model/gltf-binary": { maxFileSize: "32MB", maxFileCount: 2 },
  })
    .middleware(({ req }) => requireMediaAdmin(req))
    .onUploadComplete(async ({ metadata, file }) => {
      const response = await fetch(`${apiUrl()}/api/internal/media`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-internal-secret": process.env.INTERNAL_API_SECRET ?? "",
        },
        body: JSON.stringify({
          file_key: file.key,
          url: file.ufsUrl,
          name: file.name,
          mime_type: file.type || "application/octet-stream",
          size_bytes: file.size,
          uploaded_by_id: metadata.userId,
        }),
      });
      if (!response.ok) {
        throw new UploadThingError(`Saving the file record failed (${response.status})`);
      }
      const media = (await response.json()) as { id: number };
      return { mediaId: media.id };
    }),
} satisfies FileRouter;

export type UploadRouter = typeof uploadRouter;
