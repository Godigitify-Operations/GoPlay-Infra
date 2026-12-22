import "server-only";

import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError, UTFiles } from "uploadthing/server";
import { z } from "zod";

import { cleanFileName, isMediaFolder } from "@/lib/media-folders";

/**
 * UploadThing file router. Every upload names a folder (e.g. "products/cricket");
 * the file is stored on UploadThing as "<folder>/<clean file name>" so the
 * UploadThing dashboard can be searched by folder.
 * Files go straight from the browser to UploadThing;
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
    .input(z.object({ folder: z.string().refine(isMediaFolder, "Pick a valid folder") }))
    .middleware(async ({ req, files, input }) => {
      const { userId } = await requireMediaAdmin(req);
      const names = files.map((file) => ({
        ...file,
        name: `${input.folder}/${cleanFileName(file.name)}`,
      }));
      return { userId, folder: input.folder, [UTFiles]: names };
    })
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
          // file.name is "<folder>/<name>"; the record keeps the two apart.
          name: file.name.startsWith(`${metadata.folder}/`)
            ? file.name.slice(metadata.folder.length + 1)
            : file.name,
          folder: metadata.folder,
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
