# Project Specification

## Acceptance Criteria

### AC-01: Webcam Access and Face Detection

- **Given** a user opens the JeoLee Face Scanner and grants camera permission,
- **When** the user activates the camera,
- **Then** the application displays a live webcam feed and detects the user's face, displaying a visual scanning overlay or facial landmarks.

### AC-02: Facial Resemblance Analysis

- **Given** the webcam is active and exactly one face is detected,
- **When** the user clicks the Scan Face button,
- **Then** the application captures the face, compares its facial representation against the configured Jeo and Gehlee reference images, and displays separate resemblance percentages for both.

### AC-03: Result Classification

- **Given** a facial scan has been completed successfully,
- **When** the application calculates the resemblance scores,
- **Then** it displays the captured image, Jeo resemblance score, Gehlee resemblance score, and an appropriate classification based on the highest score.

Classification:
- 0–29%: Random NPC
- 30–49%: JeoLee Cousin
- 50–69%: JeoLee Relative
- 70–89%: JeoLee Doppelganger
- 90–99%: Secret Triplet
- 100%: THE CHOSEN ONE

### AC-04: JeoLee Easter Egg

- **Given** a user has completed a facial scan,
- **When** either the Jeo or Gehlee resemblance score reaches 70% or higher,
- **Then** the application triggers a celebration animation, displays "JEOLEE GENES DETECTED!", and plays the configured JeoLee theme song if audio is enabled.

### AC-05: Downloadable Result Card

- **Given** a user has successfully completed a facial scan,
- **When** the user clicks the Download Result button,
- **Then** the application generates and downloads an image containing the user's captured photo, resemblance scores, classification, and JeoLee Scanner branding.

## Out of Scope

- Voice recognition and voice resemblance analysis.
- Two-person or multiplayer scanning.
- User accounts and authentication.
- Global leaderboards and online rankings.
- Persistent storage of captured facial images.
- Mobile application development.
- Scientific identity verification or biometric identification.

## Acceptance Criteria Verification

| ID | Implemented | Automated Test | Test Passed |
|---|---|---|---|
| AC-01 | Yes | Webcam detection test (`tests/ac01-camera.test.ts`, `tests/app-flow.test.tsx`) | Yes |
| AC-02 | Yes | Facial similarity calculation test (`tests/ac02-similarity.test.ts`) | Yes |
| AC-03 | Yes | Result classification test (`tests/ac03-classification.test.ts`) | Yes |
| AC-04 | Yes | Easter egg threshold test (`tests/ac04-easter-egg.test.ts`, `tests/app-flow.test.tsx`) | Yes |
| AC-05 | Yes | Result card generation test (`tests/ac05-result-card.test.ts`) | Yes |

*Update this table as your team implements and tests each criterion.*

## Technical Constraints

- Use React and Vite for the frontend.
- Use TypeScript for application logic.
- Use MediaPipe for facial landmark detection.
- Use an appropriate facial embedding model for resemblance comparison.
- Use the browser MediaDevices API for webcam access.
- Use Canvas API for capturing frames and generating result cards.
- Use Framer Motion for animations.
- Use configurable reference images for Jeo and Gehlee.
- Handle camera permission errors and missing cameras.
- Do not use randomly generated resemblance scores.
- Obtain user consent before facial processing.
- Do not retain captured facial images unnecessarily.
- Ensure the application works even when audio is disabled.

All resemblance scores are entertainment estimates and must not be presented as scientifically validated measurements.

## Open Questions

- Reference photos of Jeo and Gehlee are supplied by the team in `public/references/` (`jeo.jpg`, `gehlee.jpg`); several images per person can be listed in `src/config.ts`.
- The theme song (`public/audio/jeolee-theme.mp3`) is supplied by the team. The app works without it.
- The distance-to-percent calibration (`similarity.midpoint` / `similarity.steepness` in `src/config.ts`) is a hand-tuned entertainment curve and should be adjusted after testing with the real reference photos.
- 100% is only reachable with an exact embedding match, so "THE CHOSEN ONE" is intentionally near-impossible.