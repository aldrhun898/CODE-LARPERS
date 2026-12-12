import { describe, expect, it } from "vitest";
import { compareToReferences, distanceToPercent, euclideanDistance, resemblanceTo } from "../src/logic/similarity";

describe("AC-02 facial similarity calculation", () => {
  it("computes euclidean distance", () => {
    expect(euclideanDistance([0, 0], [3, 4])).toBe(5);
    expect(euclideanDistance([1, 2, 3], [1, 2, 3])).toBe(0);
  });

  it("rejects mismatched or empty embeddings", () => {
    expect(() => euclideanDistance([1], [1, 2])).toThrow();
    expect(() => euclideanDistance([], [])).toThrow();
  });

  it("maps smaller distance to a higher percentage (monotonic)", () => {
    let prev = 101;
    for (const d of [0.01, 0.2, 0.4, 0.6, 0.75, 0.9, 1.1, 1.5]) {
      const p = distanceToPercent(d);
      expect(p).toBeLessThanOrEqual(prev);
      prev = p;
    }
  });

  it("is deterministic (no randomness)", () => {
    expect(distanceToPercent(0.6)).toBe(distanceToPercent(0.6));
  });

  it("only reaches 100 on an exact match and stays within 0..100", () => {
    expect(distanceToPercent(0)).toBe(100);
    expect(distanceToPercent(0.0001)).toBe(99);
    expect(distanceToPercent(5)).toBe(0);
    expect(distanceToPercent(Number.NaN)).toBe(0);
    expect(distanceToPercent(-1)).toBe(0);
  });

  it("produces separate scores for Jeo and Gehlee from the closest reference", () => {
    const face = [0, 0, 0, 0];
    const jeoNear = [0.1, 0, 0, 0];
    const gehleeFar = [1, 1, 1, 1];
    const r = compareToReferences(face, { jeo: [gehleeFar, jeoNear], gehlee: [gehleeFar] });
    expect(r.jeo).toBeGreaterThan(r.gehlee);
    expect(resemblanceTo(face, [jeoNear])).toBe(r.jeo);
  });

  it("requires at least one reference", () => {
    expect(() => resemblanceTo([1], [])).toThrow();
  });
});
