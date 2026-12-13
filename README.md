# FITTLY AI

A bilingual (Arabic/English) personal virtual fitting room starter project.

## Product scope
- Personal try-on: users can select a sample garment or upload their own clothing image.
- Live mode: browser camera preview with a basic garment overlay prototype.
- AI mode: reserved for a photorealistic virtual try-on model integration.
- Audience: men, women, and kids.
- Responsive web experience for desktop and mobile.

## Repository structure
- `frontend/` React + TypeScript + Vite application
- `backend/` FastAPI starter API
- `docs/` product and technical specifications

## Run locally

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend defaults to `http://localhost:5173`; API defaults to `http://127.0.0.1:8000`.

## Current implementation status
Phase 1 foundation is scaffolded. The frontend includes bilingual navigation, responsive layout, garment selection/upload, camera permission and preview, and a clearly labeled overlay prototype. The current overlay is **not** AI cloth simulation or realistic body tracking. MediaPipe tracking and the AI try-on inference pipeline are later milestones.
