"""Audit log: who changed what in /admin. Written in the same transaction as the change."""

from enum import Enum
from ipaddress import IPv4Address, IPv6Address
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from prisma.models import AuditLog

SKIP_FIELDS = {"updated_at", "created_at", "password_hash"}


def _plain(value: Any) -> Any:
    if isinstance(value, Enum):
        return value.value
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    return str(value)


def diff(before: dict[str, Any], after: dict[str, Any]) -> dict[str, Any]:
    """{field: [old, new]} for every field that changed."""
    changes: dict[str, Any] = {}
    for key in sorted(set(before) | set(after)):
        if key in SKIP_FIELDS:
            continue
        old, new = _plain(before.get(key)), _plain(after.get(key))
        if old != new:
            changes[key] = [old, new]
    return changes


def record(
    session: AsyncSession,
    *,
    user_id: int | None,
    action: str,
    entity: str,
    entity_id: int | str | None = None,
    changes: dict[str, Any] | None = None,
    ip: IPv4Address | IPv6Address | None = None,
) -> None:
    session.add(
        AuditLog(
            user_id=user_id,
            action=action,
            entity=entity,
            entity_id=None if entity_id is None else str(entity_id),
            changes=changes or {},
            ip=ip,
        )
    )
