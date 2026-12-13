# FITTLY AI — Product Specification

## Vision
A personal virtual fitting room where a user can choose a sample garment or upload a clothing image, preview it through a live camera experience, and request a more realistic AI-generated try-on result.

## Target users
- Men
- Women
- Parents shopping for children

## Languages and accessibility
- Arabic and English interface.
- Arabic uses RTL; English uses LTR.
- Responsive layouts for mobile and desktop.
- Camera access is permission-based and must be initiated by the user.

## Core user journeys
1. Browse sample garments by category.
2. Upload a garment image from the user's device.
3. Open Live Mode and grant camera permission.
4. Preview a basic garment overlay while the camera is active.
5. Later: use body tracking to anchor garments to shoulders/torso.
6. Later: submit a person image and garment image to an AI try-on service.

## MVP boundaries
Phase 1 is the application foundation and UI shell. The current camera overlay is a visual prototype only; it does not claim accurate body tracking, cloth physics, sizing, or photorealistic generation.

## Privacy requirements
- Explain why camera access is requested.
- Do not record or upload camera frames by default.
- Do not persist uploaded images without explicit consent.
- Provide a clear stop-camera action.
- AI image processing must disclose whether images leave the device and how long they are retained.

## Future commerce capabilities
The initial product is personal try-on, not a multi-vendor marketplace. Product catalogs, saved outfits, accounts, checkout, and payments can be added later if validated.
