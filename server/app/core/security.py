"""Passwords, session tokens and CSRF tokens.

- Passwords: Argon2id.
- Session cookie: a random 256-bit token. The database keeps only its SHA-256,
  so a leaked database gives nobody a working login.
- CSRF: HMAC(SESSION_SECRET, session token hash), sent by the browser in the
  X-CSRF-Token header on every write. A forged cross-site request can't read it.
"""

import hashlib
import hmac
import secrets

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.core.config import get_settings

_hasher = PasswordHasher()
# Used when the email is unknown, so a login takes the same time either way.
_DUMMY_HASH = _hasher.hash(secrets.token_urlsafe(16))

MIN_PASSWORD_LENGTH = 12


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str | None, password: str) -> bool:
    try:
        return _hasher.verify(password_hash or _DUMMY_HASH, password) and password_hash is not None
    except (VerificationError, InvalidHashError):
        return False


def password_needs_rehash(password_hash: str) -> bool:
    return _hasher.check_needs_rehash(password_hash)


def new_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def csrf_token_for(token_hash: str) -> str:
    key = get_settings().require_session_secret()
    return hmac.new(key, f"csrf:{token_hash}".encode(), hashlib.sha256).hexdigest()


def csrf_matches(token_hash: str, presented: str | None) -> bool:
    return presented is not None and hmac.compare_digest(csrf_token_for(token_hash), presented)
