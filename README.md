# FITTLY AI

A responsive Arabic/English virtual fitting room with browser-based pose tracking and an optional AI image try-on provider.

## Features
- Arabic and English UI with RTL/LTR layout.
- Responsive desktop and mobile layout.
- Sample garment collection and custom garment image upload.
- Live camera preview with MediaPipe Pose Landmarker body landmarks.
- Garment overlay positioned and rotated using shoulder and hip landmarks. Camera frames stay in the browser.
- AI photo try-on API adapter: accepts a person photo and garment photo, then forwards them to a configured provider.
- FastAPI health/config endpoints and upload validation.

## Project structure
- `frontend/`: React + TypeScript + Vite.
- `backend/`: FastAPI service.
- `docs/`: product and technical notes.

## Run locally

### Backend (Python 3.10+ recommended)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000 — Swagger docs: http://localhost:8000/docs

### Frontend (Node.js 20+)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Camera access requires localhost or HTTPS. The first Live Mode launch downloads the MediaPipe WASM runtime and pose model.

Set `VITE_API_URL=http://localhost:8000` in `frontend/.env.local` only if the API is hosted elsewhere.

## AI photo try-on provider
The AI endpoint is an adapter, not a bundled generative model. To enable it, deploy an AI virtual try-on provider that accepts multipart fields named `person_image` and `garment_image`, and returns either an image response or JSON containing `image_url`, `output_url`, `url`, or `image_base64`.

Copy `backend/.env.example` to `backend/.env` and configure:
```env
AI_TRYON_API_URL=https://your-provider.example/v1/try-on
AI_TRYON_API_KEY=your-secret-key
CORS_ORIGINS=http://localhost:5173
MAX_IMAGE_MB=12
```
Do not commit API keys. Keep provider credentials on the backend only. The AI photo feature returns a clear 503 until a provider URL is configured; Live Mode works independently.

## Deployment
- Frontend: deploy `frontend/` as a Vite static site (build command `npm run build`, output `dist`).
- Backend: deploy `backend/` as a Python web service with start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
- Set `VITE_API_URL` to the public backend URL at frontend build time.
- Set backend `CORS_ORIGINS` to the deployed frontend origin.
- Configure AI provider variables only after selecting and testing a compatible provider.

## Limitations and safety
Live overlay is an approximate 2D visualization, not cloth simulation, body measurement, or a guarantee of fit. Avoid uploading images of other people without their consent. Camera video is not sent to the backend in Live Mode. Uploaded AI photos are forwarded to the configured provider; review that provider's retention and privacy terms before enabling the feature.
