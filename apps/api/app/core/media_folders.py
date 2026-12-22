"""Folders for uploaded files. Only content managed in the admin is uploaded;
static design files (logo, icons, hero art, 3D hero model) live in apps/web/public.

UploadThing has no real folders, so each file's
UploadThing name starts with its folder path (e.g. "products/cricket/turf.jpg"),
and the same path is stored on the media record for the admin library.

The Next.js upload route uses the same rule: keep MEDIA_FOLDER_PATTERN in step
with apps/web/src/lib/media-folders.ts.
"""

from typing import Annotated

from pydantic import Field

MEDIA_FOLDER_ROOTS = (
    "products",
    "services",
    "projects",
    "industries",
    "about",
    "clients",
    "testimonials",
    "certifications",
    "documents",
    "shop",
    "misc",
)
DEFAULT_MEDIA_FOLDER = "misc"

_SEGMENT = r"[a-z0-9]+(?:-[a-z0-9]+)*"
MEDIA_FOLDER_PATTERN = rf"^(?:{'|'.join(MEDIA_FOLDER_ROOTS)})(?:/{_SEGMENT}){{0,3}}$"

FolderPath = Annotated[str, Field(max_length=200, pattern=MEDIA_FOLDER_PATTERN)]


def uploadthing_name(folder: str, file_name: str | None, file_key: str) -> str:
    """The name the file carries on UploadThing: "<folder>/<file name>"."""
    return f"{folder}/{file_name or file_key}"
