import { describe, expect, it } from "vitest";
import { shouldPlayTheme, shouldTriggerEasterEgg } from "../src/logic/easterEgg";

describe("AC-04 easter egg threshold", () => {
  it("does not trigger below 70 for both scores", () => {
    expect(shouldTriggerEasterEgg(69, 69)).toBe(false);
    expect(shouldTriggerEasterEgg(0, 0)).toBe(false);
  });

  it("triggers when either score is 70 or higher", () => {
    expect(shouldTriggerEasterEgg(70, 10)).toBe(true);
    expect(shouldTriggerEasterEgg(10, 70)).toBe(true);
    expect(shouldTriggerEasterEgg(100, 100)).toBe(true);
  });

  it("plays the theme only when triggered and audio is enabled", () => {
    expect(shouldPlayTheme(true, true)).toBe(true);
    expect(shouldPlayTheme(true, false)).toBe(false);
    expect(shouldPlayTheme(false, true)).toBe(false);
  });
});
