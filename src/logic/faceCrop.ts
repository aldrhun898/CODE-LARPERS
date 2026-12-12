/** Geometry for cropping an aligned face from a frame. Pure. */
import type { Landmark } from "./faceStatus";

export interface CropBox {
  /** Centre of the face in pixels. */
  cx: number;
  cy: number;
  /** Side of the square crop in pixels (before rotation). */
  size: number;
  /** Eye-line angle in radians; rotate by -angle to level the eyes. */
  angle: number;
}

// MediaPipe face mesh outer eye corners (subject's right / left).
export const EYE_OUTER_A = 33;
export const EYE_OUTER_B = 263;

export function computeCropBox(landmarks: Landmark[], width: number, height: number, padding: number): CropBox {
  if (landmarks.length <= EYE_OUTER_B) throw new Error("Not enough landmarks for a face crop");
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of landmarks) {
    const x = p.x * width;
    const y = p.y * height;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const a = landmarks[EYE_OUTER_A];
  const b = landmarks[EYE_OUTER_B];
  // Make sure the eye line goes left -> right in image space.
  const [left, right] = a.x <= b.x ? [a, b] : [b, a];
  const angle = Math.atan2((right.y - left.y) * height, (right.x - left.x) * width);
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    size: Math.max(maxX - minX, maxY - minY) * (1 + 2 * padding),
    angle,
  };
}
