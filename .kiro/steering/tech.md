# Technology stack

## Language

TypeScript (strict), React + Vite

## Core libraries

| Library | Purpose |
|---------|---------|
| react / react-dom | UI |
| vite | Dev server and build |
| @mediapipe/tasks-vision | Face detection and landmarks (AC-01) |
| @vladmandic/face-api | Face embedding network (AC-02) |
| framer-motion | Animations (AC-04) |
| vitest, @testing-library/* | Testing |

All pins are exact, in `package.json`.

## Setup

```bash
npm install            # runs scripts/fetch-assets.mjs (model files -> public/)
npm test
npm run dev            # http://127.0.0.1:5173
```

## Architecture rule

`src/logic/*` is pure (values in, values out). `src/services/*` owns browser and
model I/O. Components wire them together. Every tunable lives in `src/config.ts`.
Tests cover each acceptance criterion by calling logic directly and mocking the
services.

## Secrets and large files

- `.env` is git-ignored; the app needs none.
- `public/models` and `public/wasm` are downloaded, not committed.
- Keep the dev server bound to 127.0.0.1.