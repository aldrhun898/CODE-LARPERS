import { describe, expect, it } from "vitest";
import { computeCropBox } from "../src/logic/faceCrop";

function fakeLandmarks(): { x: number; y: number }[] {
  const pts = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  pts[33] = { x: 0.4, y: 0.4 };
  pts[263] = { x: 0.6, y: 0.4 };
  pts[10] = { x: 0.5, y: 0.2 };
  pts[152] = { x: 0.5, y: 0.8 };
  return pts;
}

describe("face crop geometry", () => {
  it("centres on the landmark box with padding and level eyes", () => {
    const box = computeCropBox(fakeLandmarks(), 1000, 1000, 0.1);
    expect(box.cx).toBeCloseTo(500);
    expect(box.cy).toBeCloseTo(500);
    expect(box.size).toBeCloseTo(600 * 1.2);
    expect(box.angle).toBeCloseTo(0);
  });

  it("measures head tilt from the eye line, regardless of eye ordering", () => {
    const pts = fakeLandmarks();
    pts[33] = { x: 0.6, y: 0.5 };
    pts[263] = { x: 0.4, y: 0.4 };
    const box = computeCropBox(pts, 1000, 1000, 0);
    expect(box.angle).toBeCloseTo(Math.atan2(0.1, 0.2), 5); // left (0.4,0.4) -> right (0.6,0.5)
  });

  it("throws on too few landmarks", () => {
    expect(() => computeCropBox([{ x: 0, y: 0 }], 10, 10, 0)).toThrow();
  });
});

