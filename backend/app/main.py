from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="FITTLY AI API",
    description="Backend foundation for the FITTLY AI virtual fitting room.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/v1/health", tags=["System"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "fittly-ai-api", "version": "0.1.0"}


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {"message": "FITTLY AI API is running. Visit /docs for API documentation."}
