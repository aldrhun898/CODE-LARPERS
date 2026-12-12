# CLAUDE.md

> **This file mirrors [`AGENTS.md`](AGENTS.md), which is the canonical source of
> project conventions.** If the two ever disagree, **AGENTS.md wins.** Update
> `AGENTS.md` first, then propagate changes here.

## Quick Orientation

JeoLee Face Scanner: a webcam web app that estimates how much you resemble Jeo
or Gehlee (entertainment only). Verified against `SPEC.md`, pitched in ≤5 slides.
The six-stage workflow is in [`docs/WORKFLOW.md`](docs/WORKFLOW.md).

Before making changes, read `PURPOSE.md`, `SPEC.md`, and `AGENTS.md`.

## Tech Stack

React + Vite + TypeScript, MediaPipe (landmarks), face-api recognition net
(embeddings), Framer Motion, Canvas, Vitest. Exact-pinned in `package.json`.

## Setup / Build / Test / Run

```bash
npm install            # also downloads model files into public/ (postinstall)
npm test               # full suite - every AC needs a passing test
npm run typecheck
npm run build
npm run dev            # http://127.0.0.1:5173
```

## Conventions (summary — see AGENTS.md for the full text)

- **Separate I/O from logic:** `src/logic/*` pure functions, `src/services/*`
  browser/model I/O, components wire them. Tunables live in `src/config.ts`.
- **Spec-driven:** one Given/When/Then criterion at a time, test first, keep the
  verification table in `SPEC.md` updated.
- **Privacy:** consent first, no image retention, no random scores, works without audio.
- **Dependencies:** exact pins; never commit `.env`, keys, or model files.
- **Agent rules:** read PURPOSE/SPEC first, challenge scope, review all
  generated code, disclose AI usage in the README before submitting.
