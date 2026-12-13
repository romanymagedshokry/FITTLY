import base64
import os
import tempfile
from pathlib import Path
from typing import Any

import httpx
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from gradio_client import Client, handle_file

APP_VERSION = "1.1.0"
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_MB", "12")) * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
DEFAULT_HF_SPACE = "fashn-ai/fashn-vton-1.5"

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


def run_fashn_try_on(person_bytes: bytes, garment_bytes: bytes, person_name: str, garment_name: str) -> bytes:
    space_id = os.getenv("HF_SPACE_ID", DEFAULT_HF_SPACE)
    token = os.getenv("HF_TOKEN") or None
    with tempfile.TemporaryDirectory() as temp_dir:
        person_path = Path(temp_dir) / (Path(person_name).name or "person.jpg")
        garment_path = Path(temp_dir) / (Path(garment_name).name or "garment.jpg")
        person_path.write_bytes(person_bytes)
        garment_path.write_bytes(garment_bytes)

        client = Client(space_id, token=token, verbose=False)
        result = client.predict(
            handle_file(str(person_path)),
            handle_file(str(garment_path)),
            os.getenv("HF_VTON_CATEGORY", "tops"),
            os.getenv("HF_VTON_GARMENT_PHOTO_TYPE", "flat-lay"),
            int(os.getenv("HF_VTON_STEPS", "30")),
            float(os.getenv("HF_VTON_GUIDANCE", "1.5")),
            int(os.getenv("HF_VTON_SEED", "42")),
            os.getenv("HF_VTON_SEGMENTATION_FREE", "true").lower() == "true",
            api_name="/try_on",
        )

        # Gradio image outputs are normally returned as a local filepath.
        output_path = None
        if isinstance(result, str):
            output_path = result
        elif isinstance(result, dict):
            output_path = result.get("path")
            if not output_path and isinstance(result.get("image"), dict):
                output_path = result["image"].get("path")
        if not output_path or not Path(output_path).is_file():
            raise RuntimeError("FASHN Space returned an unexpected image result.")
        return Path(output_path).read_bytes()


@app.get("/", tags=["System"])
async def root() -> dict[str, str]:
    return {"service": "FITTLY AI API", "docs": "/docs", "status": "ok"}


@app.get("/api/v1/health", tags=["System"])
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "fittly-ai-api", "version": APP_VERSION}


@app.get("/api/v1/config", tags=["System"])
async def public_config() -> dict[str, Any]:
    return {
        "ai_try_on_configured": True,
        "ai_provider": "FASHN VTON 1.5 via Hugging Face Spaces",
        "max_image_mb": MAX_IMAGE_BYTES // (1024 * 1024),
    }


@app.post("/api/v1/try-on", tags=["AI Try-on"])
async def ai_try_on(
    person_image: UploadFile = File(...),
    garment_image: UploadFile = File(...),
) -> dict[str, str]:
    person = await read_image(person_image, "person_image")
    garment = await read_image(garment_image, "garment_image")
    try:
        output = await run_in_threadpool(
            run_fashn_try_on,
            person,
            garment,
            person_image.filename or "person.jpg",
            garment_image.filename or "garment.jpg",
        )
        return {"image_base64": base64.b64encode(output).decode("ascii")}
    except Exception as exc:
        # Keep internal credentials and provider diagnostics out of client responses.
        raise HTTPException(
            status_code=502,
            detail="FASHN try-on failed. The free Hugging Face Space may be starting or its GPU queue may be full. Please retry.",
        ) from exc
