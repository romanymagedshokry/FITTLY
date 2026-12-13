# Technical Plan

## Architecture
- Frontend: React, TypeScript, Vite, CSS.
- Backend: Python, FastAPI, Pydantic.
- Future pose tracking: MediaPipe Tasks Vision (browser-side where supported).
- Future rendering: Canvas/WebGL; evaluate Three.js if 3D garments are introduced.
- Future AI inference: separately deployed GPU inference service behind an authenticated API.

## API conventions
- `/api/v1/health`: service health.
- Future `/api/v1/try-on/jobs`: create AI try-on job.
- Future `/api/v1/try-on/jobs/{job_id}`: retrieve job status/result.

## Important engineering decisions
1. Keep real-time camera processing in the browser where practical to reduce latency and avoid unnecessary video uploads.
2. Keep photorealistic image generation separate from live rendering; generative inference is too slow and expensive to run on every camera frame.
3. Treat garment images as untrusted uploads: validate MIME type, size, and dimensions on the server before processing.
4. Never promise garment fit or size accuracy from an image overlay.
5. Select AI models only after reviewing commercial-use licenses and deployment requirements.
