# FITTLY AI

FITTLY AI is a responsive Arabic/English virtual fitting-room web app.

## Current features

- Arabic and English interface with RTL/LTR layout.
- Responsive React + Vite frontend.
- Browser-based live camera preview and MediaPipe pose tracking.
- Approximate 2D garment overlay in Live mode. This is a visual preview, not cloth simulation or a size/fit guarantee.
- AI photo try-on endpoint powered by the public Hugging Face Space `fashn-ai/fashn-vton-1.5`.
- FastAPI backend with image type/size validation and health endpoint.

## Project structure

- `frontend/`: React, TypeScript, Vite.
- `backend/`: FastAPI and Gradio client integration.
- `render.yaml`: Render backend deployment blueprint.
- `frontend/vercel.json`: Vercel SPA routing.

## Run locally

### Backend

Python 3.10+ is recommended.

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API health: http://localhost:8000/api/v1/health  
API docs: http://localhost:8000/docs

### Frontend

Node.js 20+ is recommended.

```bash
cd frontend
npm install
# Create .env.local and set VITE_API_URL=http://localhost:8000
npm run dev
```

Open http://localhost:5173. Camera access requires localhost or HTTPS. The first Live Mode launch downloads the MediaPipe runtime and pose model.

## AI photo try-on

The backend sends the uploaded person and garment images to the public Hugging Face Space configured by `HF_SPACE_ID` (default: `fashn-ai/fashn-vton-1.5`).

Backend environment variables are documented in `backend/.env.example`. `HF_TOKEN` is optional for the public Space; if used, store it only as a backend secret. Never commit tokens to GitHub or put them in frontend environment variables.

The Space supports categories `tops`, `bottoms`, and `one-pieces`. The current app configuration defaults to `tops`; change `HF_VTON_CATEGORY` on the backend when testing another garment category.

The public Space uses shared GPU capacity. Cold starts, queue delays, temporary unavailability, and usage limits are possible. This is not an unlimited or guaranteed production inference service.

## Deployment

### Frontend on Vercel

- Import this GitHub repository.
- Set Root Directory to `frontend`.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Add `VITE_API_URL` with the public Render backend URL (no trailing slash). This variable is embedded at build time, so redeploy after changing it.

### Backend on Render

- Create a Blueprint from this repository using `render.yaml`, or create a Python web service manually.
- Root directory: `backend`.
- Build command: `pip install -r requirements.txt`.
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Set `CORS_ORIGINS` to the exact public Vercel origin (for example, `https://your-project.vercel.app`).
- Keep any Hugging Face token in Render environment secrets only.

Render free services may sleep when idle. The first request after sleep can be slow.

## Before a public production launch

This repository is a public demo foundation, not yet a fully hardened commercial platform. Before inviting large-scale public traffic, add and test:

- A production-grade inference provider or dedicated GPU hosting with capacity and monitoring.
- Rate limiting, abuse prevention, request/concurrency limits, and operational alerts.
- Privacy policy, terms, consent, retention/deletion policy, and secure image handling.
- Real garment catalog assets and category selection.
- Automated frontend/backend tests and a successful deployment smoke test.
- Optional accounts, saved looks, favorites, and database only if the product requires them.

## Privacy and safe use

Live camera frames are processed in the browser and are not sent to the API by Live Mode. AI photo try-on uploads are sent from the backend to the configured inference provider to generate the result. Do not upload another person's photo without their permission. Review the provider's current data handling terms before public use.
