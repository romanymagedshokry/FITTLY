# FITTLY AI Backend

FastAPI API for FITTLY's live pose experience and AI photo try-on.

## Run locally

From this directory:

```bash
python -m venv .venv
# Activate the environment, then:
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## AI photo try-on

The `POST /api/v1/try-on` endpoint calls the public Hugging Face Space
`fashn-ai/fashn-vton-1.5` through `gradio_client`.

Copy `.env.example` to `.env` and configure the `HF_VTON_*` options as needed.
`HF_TOKEN` is optional for this public Space, but if configured it must be stored
only as a backend environment secret. Never commit a real token to Git.

Supported categories: `tops`, `bottoms`, `one-pieces`.
Set `HF_VTON_GARMENT_PHOTO_TYPE=flat-lay` for catalog/product photos or
`model` for garments photographed on a model.

Free ZeroGPU capacity is limited. The Space can be starting up or its queue can
be full, so requests may need to be retried. This integration is a prototype and
must be load-tested before public production use.

## Endpoints

- `GET /api/v1/health`
- `GET /api/v1/config`
- `POST /api/v1/try-on` with multipart fields `person_image` and `garment_image`
- Interactive API docs: `/docs`
