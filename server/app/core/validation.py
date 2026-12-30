from dataclasses import dataclass
from typing import Any

from fastapi import Request, status
from pydantic import BaseModel, ValidationError

from app.core.errors import AppError, ErrorCode


@dataclass(frozen=True)
class ModuleValidationContext:
    module: str
    method: str
    path: str


def module_request_validator(module: str):
    async def validate(request: Request) -> ModuleValidationContext:
        if request.method in {"POST", "PUT", "PATCH"}:
            content_type = request.headers.get("content-type", "").lower()
            if not content_type.startswith("application/json"):
                raise AppError(
                    code=ErrorCode.VALIDATION_ERROR,
                    status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                    message="Request body must use application/json.",
                )

        return ModuleValidationContext(
            module=module,
            method=request.method,
            path=request.url.path,
        )

    return validate


def validate_model[TModel: BaseModel](model: type[TModel], value: Any, **kwargs: Any) -> TModel:
    try:
        return model.model_validate(value, **kwargs)
    except ValidationError as exc:
        raise AppError(
            code=ErrorCode.VALIDATION_ERROR,
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            fields={
                ".".join(str(part) for part in error["loc"]): str(error["msg"])
                for error in exc.errors()
            },
        ) from exc
