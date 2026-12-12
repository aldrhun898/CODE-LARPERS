import { describe, expect, it } from "vitest";
import { classify, tierFor } from "../src/logic/classify";

describe("AC-03 result classification", () => {
  it.each([
    [0, "Random NPC"],
    [29, "Random NPC"],
    [30, "JeoLee Cousin"],
    [49, "JeoLee Cousin"],
    [50, "JeoLee Relative"],
    [69, "JeoLee Relative"],
    [70, "JeoLee Doppelganger"],
    [89, "JeoLee Doppelganger"],
    [90, "Secret Triplet"],
    [99, "Secret Triplet"],
    [100, "THE CHOSEN ONE"],
  ])("score %i is %s", (score, label) => {
    expect(tierFor(score)).toBe(label);
  });

  it("clamps out-of-range and invalid scores", () => {
    expect(tierFor(-5)).toBe("Random NPC");
    expect(tierFor(250)).toBe("THE CHOSEN ONE");
    expect(tierFor(Number.NaN)).toBe("Random NPC");
  });

  it("does not round 99.9 up to a 100% tier", () => {
    expect(tierFor(99.9)).toBe("Secret Triplet");
  });

  it("classifies on the highest of the two scores", () => {
    expect(classify(20, 75)).toEqual({ label: "JeoLee Doppelganger", topPerson: "gehlee", topScore: 75 });
    expect(classify(55, 10)).toEqual({ label: "JeoLee Relative", topPerson: "jeo", topScore: 55 });
    expect(classify(40, 40).topPerson).toBe("tie");
  });
});
