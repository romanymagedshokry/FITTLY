import base64
import os
from typing import Any

import httpx
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

APP_VERSION = "1.0.0"
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_MB", "12")) * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}

app = FastAPI(
    title="FITTLY AI API",
    description="API for FITTLY virtual fitting room and AI try-on provider adapter.",
    version=APP_VERSION,
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


async def read_image(upload: UploadFile, field: str) -> bytes:
    if upload.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=415, detail=f"{field} must be a JPG, PNG, or WEBP image.")
    content = await upload.read(MAX_IMAGE_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail=f"{field} is empty.")
    if len(content) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail=f"{field} exceeds the upload size limit.")
    return content


@app.get("/", tags=["System"])
async def root() -> dict[str, str]:
    return {"service": "FITTLY AI API", "docs": "/docs", "status": "ok"}


@app.get("/api/v1/health", tags=["System"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "fittly-ai-api", "version": APP_VERSION}


@app.get("/api/v1/config", tags=["System"])
async def public_config() -> dict[str, Any]:
    return {"ai_try_on_configured": bool(os.getenv("AI_TRYON_API_URL")), "max_image_mb": MAX_IMAGE_BYTES // (1024 * 1024)}


@app.post("/api/v1/try-on", tags=["AI Try-on"])
async def ai_try_on(
    person_image: UploadFile = File(...),
    garment_image: UploadFile = File(...),
) -> dict[str, str]:
    provider_url = os.getenv("AI_TRYON_API_URL")
    provider_key = os.getenv("AI_TRYON_API_KEY")
    if not provider_url:
        raise HTTPException(
            status_code=503,
            detail="AI try-on provider is not configured. Set AI_TRYON_API_URL and AI_TRYON_API_KEY on the backend.",
        )

    person = await read_image(person_image, "person_image")
    garment = await read_image(garment_image, "garment_image")
    headers = {"Authorization": f"Bearer {provider_key}"} if provider_key else {}
    files = {
        "person_image": (person_image.filename or "person.jpg", person, person_image.content_type),
        "garment_image": (garment_image.filename or "garment.jpg", garment, garment_image.content_type),
    }
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(180.0, connect=20.0)) as client:
            response = await client.post(provider_url, headers=headers, files=files)
            response.raise_for_status()
            content_type = response.headers.get("content-type", "")
            if content_type.startswith("image/"):
                return {"image_base64": base64.b64encode(response.content).decode("ascii")}
            payload = response.json()
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="The AI provider timed out. Please try again.") from exc
    except httpx.HTTPStatusError as exc:
        detail = exc.response.text[:500] if exc.response is not None else "AI provider error"
        raise HTTPException(status_code=502, detail=f"AI provider returned an error: {detail}") from exc
    except (httpx.HTTPError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="Could not communicate with the AI provider.") from exc

    if isinstance(payload, dict):
        image_url = payload.get("image_url") or payload.get("output_url") or payload.get("url")
        image_base64 = payload.get("image_base64")
        if image_url:
            return {"image_url": str(image_url)}
        if image_base64:
            return {"image_base64": str(image_base64)}
    raise HTTPException(status_code=502, detail="Provider response must contain image_url, output_url, url, or image_base64.")


