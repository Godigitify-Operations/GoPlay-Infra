"""Server-side UploadThing calls (file deletion). Uploads happen in Next.js."""

import base64
import json

import httpx2

from app.core.config import get_settings

DELETE_URL = "https://api.uploadthing.com/v6/deleteFiles"
RENAME_URL = "https://api.uploadthing.com/v6/renameFiles"


class UploadThingNotConfiguredError(RuntimeError):
    pass


def api_key() -> str:
    """UPLOADTHING_TOKEN is base64 JSON: {"apiKey": ..., "appId": ..., ...}."""
    token = get_settings().uploadthing_token
    if token is None:
        raise UploadThingNotConfiguredError("UPLOADTHING_TOKEN is not set")
    raw = token.get_secret_value()
    try:
        return str(json.loads(base64.b64decode(raw + "=" * (-len(raw) % 4)))["apiKey"])
    except (ValueError, KeyError) as exc:
        raise UploadThingNotConfiguredError("UPLOADTHING_TOKEN is not a valid token") from exc


async def delete_files(file_keys: list[str]) -> None:
    async with httpx2.AsyncClient(timeout=20) as client:
        response = await client.post(
            DELETE_URL,
            headers={"x-uploadthing-api-key": api_key()},
            json={"fileKeys": file_keys},
        )
    response.raise_for_status()


async def rename_files(updates: list[tuple[str, str]]) -> None:
    """Rename files on UploadThing: (file key, new name) pairs."""
    async with httpx2.AsyncClient(timeout=20) as client:
        response = await client.post(
            RENAME_URL,
            headers={"x-uploadthing-api-key": api_key()},
            json={"updates": [{"fileKey": key, "newName": name} for key, name in updates]},
        )
    response.raise_for_status()
