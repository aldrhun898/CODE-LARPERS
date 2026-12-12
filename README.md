# JeoLee Face Scanner

**Do you have the JeoLee genes? Find out with AI!**

JeoLee Face Scanner is an interactive web app that uses your webcam and computer vision to estimate how closely you resemble Jeo or Gehlee. Everything runs in your browser.

## Features

- **Face detection (AC-01):** live webcam feed with a MediaPipe landmark and scanning overlay. Handles denied permission, missing camera and busy camera.
- **Resemblance analysis (AC-02):** your face is compared with the configured Jeo and Gehlee reference photos using face embeddings. Separate percentages for each. Scores are computed, never random.
- **Classification (AC-03):** 0-29 Random NPC, 30-49 JeoLee Cousin, 50-69 JeoLee Relative, 70-89 JeoLee Doppelganger, 90-99 Secret Triplet, 100 THE CHOSEN ONE.
- **70% Easter egg (AC-04):** celebration animation, "JEOLEE GENES DETECTED!" and the theme song (if audio is enabled).
- **Result card (AC-05):** download a PNG with your photo, both scores, classification and branding.

## Technology Stack

React, Vite, TypeScript, MediaPipe Tasks Vision (landmarks), `@vladmandic/face-api` recognition network (128-d embeddings), Framer Motion, MediaDevices API, Canvas API, Vitest.

## Setup

Prerequisites: Node.js 20+ and a webcam.

```bash
npm install          # also downloads the model files into public/ (needs internet once)
npm run dev          # open http://127.0.0.1:5173
```

If the model download failed (offline install), run `npm run setup:assets` later.

### Add the reference photos (required)

Put one clear, front-facing photo each in `public/references/`:

- `public/references/jeo.jpg`
- `public/references/gehlee.jpg`

You can list several photos per person in `src/config.ts` (`references`); the closest one is used. Optionally add a theme song at `public/audio/jeolee-theme.mp3`. Until the references exist the app shows a message and the Scan button stays disabled. Only use images and audio you have the right to use.

### Tuning

Everything tunable is in `src/config.ts`: classification tiers, the 70% threshold, the audio file, and the distance-to-percent calibration (`similarity.midpoint` / `similarity.steepness`). After adding the real reference photos, scan a few friends and adjust the calibration so the scores feel right.

## How to use

1. Click "I agree, turn on camera" and allow camera access.
2. Put exactly one face in the frame. The overlay turns gold when it is locked.
3. Press **Scan Face**.
4. See your Jeo and Gehlee scores and classification. Click **Download Result** to save the card, or **Scan again**.

## Testing

```bash
npm test             # Vitest suite (one file per acceptance criterion + app flow)
npm run typecheck
npm run build
```

Tests mock the webcam, MediaPipe, the embedding model, canvas and audio, so they need no browser or camera. The `SPEC.md` verification table maps each criterion to its test.

## Privacy

- Camera access needs your permission, and the app asks for consent before processing any face.
- Images are processed locally in your browser, kept only in memory, and never uploaded or stored. They are discarded when you scan again or close the page.
- This is an entertainment project. Resemblance scores are estimates and are not scientifically validated. It is not biometric identification.

## Team Members and Contributions

| Team Member | Role | Contribution |
|---|---|---|
| [Name] | [Role] | [Description] |

## AI Usage Disclosure

AI coding assistants were used to scaffold and implement this project (opencode with Claude). Computer vision models are used for the app itself: MediaPipe Face Landmarker for detection and landmarks, and the face-api (dlib-style ResNet) recognition network for embeddings. The team reviews generated code, and the test suite and the `SPEC.md` verification table record what was checked.

## Credits

Built for the Mini Hackathon by our team.