"""Write the OpenAPI spec to a file, for packages/api-client codegen.

Usage: uv run python -m app.export_openapi <output-path>
"""

import json
import sys
from pathlib import Path

from app.main import create_app


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: python -m app.export_openapi <output-path>")
    spec = create_app().openapi()
    Path(sys.argv[1]).write_text(json.dumps(spec, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
