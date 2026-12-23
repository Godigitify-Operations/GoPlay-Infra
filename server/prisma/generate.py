"""Write models.py (the SQLAlchemy classes FastAPI queries with) from schema.prisma.

    uv run python prisma/generate.py      (or `pnpm generate` in server/prisma)

Needs no database. tests/test_schema_sync.py fails if models.py is out of date.
"""

import re
from dataclasses import dataclass, field
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCHEMA = HERE / "schema.prisma"
OUTPUT = HERE / "models.py"

HEADER = '''"""GENERATED from schema.prisma by generate.py. Do not edit: change schema.prisma,
then run `pnpm generate` in server/prisma."""

from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from ipaddress import IPv4Address, IPv6Address
from typing import Any

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql as pg
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, str_enum
'''


@dataclass
class Field:
    name: str
    type: str
    suffix: str  # "", "?" or "[]"
    attrs: str
    tag: str  # the "// @..." comment
    doc: str


@dataclass
class Model:
    name: str
    doc: list[str]
    table: str = ""
    fields: list[Field] = field(default_factory=list)
    many: list[re.Match[str]] = field(default_factory=list)  # "@py x Y[] via t" lines
    blocks: list[str] = field(default_factory=list)  # "@@..." lines

    @property
    def is_link(self) -> bool:
        return self.name[0].islower()


@dataclass
class EnumDef:
    name: str
    doc: str
    values: list[tuple[str, str | None]] = field(default_factory=list)


def parse(source: str) -> tuple[list[EnumDef], list[Model]]:
    enums: list[EnumDef] = []
    models: list[Model] = []
    model: Model | None = None
    enum: EnumDef | None = None
    docs: list[str] = []
    for raw in source.splitlines():
        line = raw.strip()
        if model is None:
            if m := re.fullmatch(r"// @enum (\w+)(?:: (.*))?", line):
                enum = EnumDef(m[1], m[2] or "")
                enums.append(enum)
            elif enum and (m := re.fullmatch(r'//   (\w+)(?: "(.*)")?', line)):
                enum.values.append((m[1], m[2]))
            elif line.startswith("///"):
                docs.append(line[3:].strip())
            elif m := re.fullmatch(r"model (\w+) \{", line):
                model = Model(m[1], docs, table=m[1])
                models.append(model)
                docs = []
            else:
                enum, docs = None, []
        elif line == "}":
            model, docs = None, []
        elif line.startswith("///"):
            docs.append(line[3:].strip())
        elif line.startswith("// @py"):
            many = re.fullmatch(r"// @py (\w+) (\w+)\[\] via (\w+)(?: order_by=(\w+))?", line)
            if not many:
                raise ValueError(f"{model.name}: can't read {line!r}")
            model.many.append(many)
        elif m := re.fullmatch(r'@@map\("(\w+)"\)', line):
            model.table = m[1]
        elif line.startswith("@@"):
            model.blocks.append(line)
        elif m := re.match(r"(\w+)\s+(\w+)(\?|\[\])?\s*(.*)", line):
            attrs, _, tag = m[4].partition("// @")
            model.fields.append(Field(m[1], m[2], m[3] or "", attrs.strip(), tag, " ".join(docs)))
            docs = []
    return enums, models


def column_type(f: Field) -> tuple[str, str]:
    """(SQLAlchemy type, Python type) of a column."""
    native = re.search(r"@db\.(\w+)(?:\(([\d, ]+)\))?", f.attrs)
    db, args = (native[1], native[2]) if native else ("", None)
    if m := re.match(r"enum (\w+)", f.tag):
        return f'str_enum({m[1]}, "{f.name}")', m[1]
    match f.type, db:
        case "String", "VarChar":
            sql, py = f"sa.String({args})", "str"
        case "String", "":
            sql, py = "sa.Text", "str"
        case "String", "Inet":
            sql, py = "pg.INET", "IPv4Address | IPv6Address"
        case "BigInt", "":
            sql, py = "sa.BigInteger", "int"
        case "Int", "":
            sql, py = "sa.Integer", "int"
        case "Int", "SmallInt":
            sql, py = "sa.SmallInteger", "int"
        case "Boolean", "":
            sql, py = "sa.Boolean", "bool"
        case "Decimal", "Decimal":
            sql, py = f"sa.Numeric({args})", "Decimal"
        case "DateTime", "Timestamptz":
            sql, py = "sa.DateTime(timezone=True)", "datetime"
        case "Json", "":
            is_list = '@default("[]")' in f.attrs
            sql, py = "pg.JSONB", "list[Any]" if is_list else "dict[str, Any]"
        case _:
            raise ValueError(f"{f.name}: no Python type for {f.type} @db.{db}; add it here")
    return (f"pg.ARRAY({sql})", f"list[{py}]") if f.suffix == "[]" else (sql, py)


def server_default(f: Field) -> str | None:
    m = re.search(r'@default\((now\(\)|autoincrement\(\)|\[\]|"[^"]*"|[\w.]+)\)', f.attrs)
    if not m:
        if "@default" in f.attrs:
            raise ValueError(f"{f.name}: can't read the default in {f.attrs!r}")
        return None
    value = m[1]
    if value == "autoincrement()":
        return None
    if value == "[]":
        value = "'{}'"
    elif value.startswith('"'):
        value = f"'{value[1:-1]}'" + ("::jsonb" if f.type == "Json" else "")
    return f'sa.text("{value}")'


def foreign_keys(model: Model, tables: dict[str, str]) -> dict[str, str]:
    """Column name -> sa.ForeignKey(...) for every relation this table owns."""
    result = {}
    for f in model.fields:
        m = re.search(r"fields: \[(\w+)\], references: \[(\w+)\]", f.attrs)
        if not m:
            continue
        rule = re.search(r"onDelete: (\w+)", f.attrs)
        # Prisma's defaults: optional = SetNull, required = Restrict.
        action = rule[1] if rule else ("SetNull" if f.suffix == "?" else "Restrict")
        sql = {
            "SetNull": "SET NULL",
            "Restrict": "RESTRICT",
            "Cascade": "CASCADE",
            "NoAction": "NO ACTION",
        }[action]
        result[m[1]] = f'sa.ForeignKey("{tables[f.type]}.{m[2]}", ondelete="{sql}")'
    return result


def column_args(f: Field, fks: dict[str, str], pk: list[str]) -> list[str]:
    args = [column_type(f)[0]]
    if f.name in fks:
        args.append(fks[f.name])
    if "autoincrement()" in f.attrs:
        args.append("sa.Identity()")
    if f.name in pk:
        args.append("primary_key=True")
    if default := server_default(f):
        args.append(f"server_default={default}")
    if "@updatedAt" in f.attrs:
        args.append("onupdate=sa.func.now()")
    return args


def constraints(model: Model) -> list[str]:
    result = []
    for f in model.fields:
        if m := re.search(r'@unique\(map: "(\w+)"(?:, where: raw\("([^"]*)"\))?\)', f.attrs):
            if m[2]:
                result.append(
                    f'sa.Index("{m[1]}", "{f.name}", unique=True, '
                    f'postgresql_where=sa.text("{m[2]}"))'
                )
            else:
                result.append(f'sa.UniqueConstraint("{f.name}", name="{m[1]}")')
        elif "@unique" in f.attrs:
            raise ValueError(f'{model.name}.{f.name}: write @unique(map: "uq_...")')
    for line in model.blocks:
        m = re.fullmatch(r'@@(id|unique|index)\(\[([\w, ]+)\], map: "(\w+)"\)', line)
        if not m:
            raise ValueError(f"{model.name}: can't read {line!r}")
        columns = ", ".join(f'"{c.strip()}"' for c in m[2].split(","))
        if m[1] == "unique":
            result.append(f'sa.UniqueConstraint({columns}, name="{m[3]}")')
        elif m[1] == "index":
            result.append(f'sa.Index("{m[3]}", {columns})')
    return result


def primary_key(model: Model) -> list[str]:
    for line in model.blocks:
        if m := re.match(r"@@id\(\[([\w, ]+)\]", line):
            return [c.strip() for c in m[1].split(",")]
    return [f.name for f in model.fields if re.search(r"@id\b", f.attrs)]


def order_by(tag: str) -> str | None:
    m = re.search(r"order_by=(\w+)", tag)
    return m[1] if m else None


def relation_lines(model: Model, by_name: dict[str, Model]) -> list[str]:
    lines = []
    for f in model.fields:
        if f.type not in by_name or not f.tag.startswith("py"):
            continue
        named = re.search(r'@relation\("(\w+)"', f.attrs)
        other = next(  # the same relation seen from the other model
            o
            for o in by_name[f.type].fields
            if o.type == model.name
            and o is not f
            and (m[1] if (m := re.search(r'@relation\("(\w+)"', o.attrs)) else None)
            == (named[1] if named else None)
        )
        args = []
        if other.tag.startswith("py"):
            args.append(f'back_populates="{other.name}"')
        if own := re.search(r"fields: \[(\w+)\]", f.attrs):
            args.append(f"foreign_keys=[{own[1]}]")
            hint = f'"{f.type} | None"' if f.suffix == "?" else f'"{f.type}"'
        else:
            key = re.search(r"fields: \[(\w+)\]", other.attrs)
            if not key:
                raise ValueError(f"{model.name}.{f.name}: no foreign key on the other side")
            args.append(f'foreign_keys="{f.type}.{key[1]}"')
            hint = f'list["{f.type}"]'
        if column := order_by(f.tag):
            args.append(f'order_by="{f.type}.{column}"')
        lines.append(
            f"    {f.name}: Mapped[{hint}] = relationship({', '.join([*args, 'lazy="raise"'])})"
        )
    for m in model.many:
        name, target, link, order = m.groups()
        args = [f"secondary={link}"]
        for back in by_name[target].many:
            if back[2] == model.name and back[3] == link:
                args.append(f'back_populates="{back[1]}"')
        if order:
            args.append(f"order_by={link}.c.{order}")
        lines.append(
            f'    {name}: Mapped[list["{target}"]] = '
            f"relationship({', '.join([*args, 'lazy="raise"'])})"
        )
    return lines


def render(source: str) -> str:
    enums, models = parse(source)
    by_name = {m.name: m for m in models}
    tables = {m.name: m.table for m in models}
    out = [HEADER]

    labels = {v: label for e in enums for v, label in e.values if label}
    out.append("\n_LABELS = {")
    out += [f'    "{v}": "{label}",' for v, label in labels.items()]
    out.append("}\n\nclass _Labelled(StrEnum):")
    out.append('    """`label` is the text shown on screen."""\n')
    out.append("    @property\n    def label(self) -> str:")
    out.append('        return _LABELS.get(self.value, self.value.replace("_", " ").capitalize())')
    for e in enums:
        out.append(f"\n\nclass {e.name}(_Labelled):")
        if e.doc:
            out.append(f'    """{e.doc}"""\n')
        out += [f'    {v.upper()} = "{v}"' for v, _ in e.values]

    out.append("\n\n# Link tables (many-to-many).")
    for model in models:
        if not model.is_link:
            continue
        fks, pk = foreign_keys(model, tables), primary_key(model)
        out.append(f'{model.name} = sa.Table(\n    "{model.table}",\n    Base.metadata,')
        for f in model.fields:
            if f.type in by_name:
                continue
            args = [f'"{f.name}"', *column_args(f, fks, pk)]
            if f.name not in pk:
                args.append(f"nullable={f.suffix == '?'}")
            out.append(f"    sa.Column({', '.join(args)}),")
        out += [f"    {c}," for c in constraints(model)]
        out.append(")")

    for model in models:
        if model.is_link:
            continue
        fks, pk = foreign_keys(model, tables), primary_key(model)
        out.append(f"\n\nclass {model.name}(Base):")
        if model.doc:
            out.append('    """' + "\n    ".join(model.doc) + '"""\n')
        out.append(f'    __tablename__ = "{model.table}"')
        if rules := constraints(model):
            out.append("    __table_args__ = (")
            out += [f"        {c}," for c in rules]
            out.append("    )")
        out.append("")
        for f in model.fields:
            if f.type in by_name:
                continue
            if f.doc:
                out.append(f"    # {f.doc}")
            hint = column_type(f)[1] + (" | None" if f.suffix == "?" else "")
            column = ", ".join(column_args(f, fks, pk))
            out.append(f"    {f.name}: Mapped[{hint}] = mapped_column({column})")
        if relations := relation_lines(model, by_name):
            out += ["", *relations]
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    OUTPUT.write_text(render(SCHEMA.read_text()))
    print(f"Wrote {OUTPUT}")
