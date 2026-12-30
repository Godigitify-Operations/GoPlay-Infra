import logging
from enum import StrEnum
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger("goplay.errors")


class ErrorCode(StrEnum):
    UNKNOWN = "1000"
    VALIDATION_ERROR = "1001"
    NOT_FOUND = "1002"
    CONFLICT = "1003"
    UNAUTHORIZED = "1100"
    TOKEN_INVALID = "1101"
    FORBIDDEN = "1102"
    SERVER_MISCONFIGURED = "1200"
    INTERNAL_ERROR = "1500"


DEFAULT_MESSAGES: dict[ErrorCode, str] = {
    ErrorCode.UNKNOWN: "Something went wrong.",
    ErrorCode.VALIDATION_ERROR: "Invalid request parameters.",
    ErrorCode.NOT_FOUND: "Resource not found.",
    ErrorCode.CONFLICT: "A resource with this identifier already exists.",
    ErrorCode.UNAUTHORIZED: "Authentication required.",
    ErrorCode.TOKEN_INVALID: "Invalid or expired internal token.",
    ErrorCode.FORBIDDEN: "You do not have permission to perform this action.",
    ErrorCode.SERVER_MISCONFIGURED: "Server configuration is incomplete.",
    ErrorCode.INTERNAL_ERROR: "An unexpected server error occurred.",
}


class AppError(Exception):
    def __init__(
        self,
        code: ErrorCode,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        message: str | None = None,
        fields: dict[str, str] | None = None,
    ) -> None:
        self.code = code
        self.status_code = status_code
        self.message = message or DEFAULT_MESSAGES.get(code, DEFAULT_MESSAGES[ErrorCode.UNKNOWN])
        self.fields = fields or {}
        super().__init__(self.message)


def error_payload(
    code: ErrorCode,
    message: str | None = None,
    fields: dict[str, str] | None = None,
) -> dict[str, Any]:
    return {
        "code": str(code),
        "message": message or DEFAULT_MESSAGES.get(code, DEFAULT_MESSAGES[ErrorCode.UNKNOWN]),
        "fields": fields or {},
    }


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content=error_payload(exc.code, exc.message, exc.fields),
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        fields: dict[str, str] = {}
        for err in exc.errors():
            loc = ".".join(str(part) for part in err.get("loc", ()) if part != "query")
            fields[loc or "request"] = err.get("msg", "Invalid value")
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content=error_payload(ErrorCode.VALIDATION_ERROR, fields=fields),
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, _exc: Exception) -> JSONResponse:
        request_id = getattr(request.state, "request_id", None)
        logger.exception("Unhandled exception [request_id=%s path=%s]", request_id, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=error_payload(ErrorCode.INTERNAL_ERROR),
        )
