"""Admin commands.

  uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
  uv run python -m app.cli set-password --email you@example.com

The password is asked for interactively (never on the command line, so it
doesn't end up in shell history).
"""

import argparse
import asyncio
import getpass
import sys

from sqlalchemy import select

from app.core.security import MIN_PASSWORD_LENGTH, hash_password
from app.db.session import get_sessionmaker
from prisma.models import Role, User


def ask_password() -> str:
    while True:
        password = getpass.getpass(f"Password (at least {MIN_PASSWORD_LENGTH} characters): ")
        if len(password) < MIN_PASSWORD_LENGTH:
            print("Too short.", file=sys.stderr)
            continue
        if getpass.getpass("Repeat password: ") != password:
            print("Passwords don't match.", file=sys.stderr)
            continue
        return password


async def create_admin(email: str, name: str, role_slug: str, password: str) -> str:
    async with get_sessionmaker()() as db:
        role = (await db.execute(select(Role).where(Role.slug == role_slug))).scalar_one_or_none()
        if role is None:
            return f"No role '{role_slug}'. Run the seed first (python -m app.db.seed)."
        if (await db.execute(select(User).where(User.email == email))).scalar_one_or_none():
            return f"{email} already exists. Use set-password to change the password."
        db.add(User(email=email, name=name, role_id=role.id, password_hash=hash_password(password)))
        await db.commit()
    return f"Created {role.name} {email}."


async def set_password(email: str, password: str) -> str:
    async with get_sessionmaker()() as db:
        user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if user is None:
            return f"No admin user {email}."
        user.password_hash = hash_password(password)
        await db.commit()
    return f"Password updated for {email}."


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    sub = parser.add_subparsers(dest="command", required=True)
    create = sub.add_parser("create-admin", help="create an admin user")
    create.add_argument("--email", required=True)
    create.add_argument("--name", required=True)
    create.add_argument(
        "--role", default="super_admin", choices=["super_admin", "content", "catalogue", "enquiry"]
    )
    reset = sub.add_parser("set-password", help="set an admin user's password")
    reset.add_argument("--email", required=True)
    args = parser.parse_args(argv)

    email = args.email.strip().lower()
    password = ask_password()
    if args.command == "create-admin":
        message = asyncio.run(create_admin(email, args.name.strip(), args.role, password))
    else:
        message = asyncio.run(set_password(email, password))
    print(message)


if __name__ == "__main__":
    main()
