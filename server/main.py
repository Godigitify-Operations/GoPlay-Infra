from fastapi import FastAPI

app = FastAPI(title="GoPlay Infra API", version="0.1.0")


@app.get("/")
async def home() -> dict[str, str]:
    return {"service": "goplay-api", "status": "running"}


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
