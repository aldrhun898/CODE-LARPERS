/** Every tunable value in one place (see AGENTS.md: no magic numbers inline). */

export interface Tier {
  /** Inclusive lower bound of the top score for this tier. */
  min: number;
  label: string;
}

export interface Config {
  /** Reference image URLs. Several images per person are allowed. */
  references: { jeo: string[]; gehlee: string[] };
  /** Theme song played on the easter egg. Optional: the app works without it. */
  themeSongUrl: string;
  /** Top score (either person) at which the easter egg triggers. */
  easterEggThreshold: number;
  easterEggText: string;
  /** Classification tiers, ascending by `min`. */
  tiers: Tier[];
  /**
   * Distance -> percent calibration. Embedding distance d is mapped with
   * 100 / (1 + exp(steepness * (d - midpoint))). A distance of exactly 0
   * is the only way to reach 100%.
   */
  similarity: { midpoint: number; steepness: number };
  /** Face crop margin around the landmark bounding box. */
  cropPadding: number;
  /** Size (px) of the square face crop fed to the embedding network. */
  embeddingInputSize: number;
  disclaimer: string;
  brandName: string;
}

export const defaultConfig: Config = {
  references: {
    jeo: [`${import.meta.env?.BASE_URL ?? "/"}references/jeo.jpg`],
    gehlee: [`${import.meta.env?.BASE_URL ?? "/"}references/gehlee.jpg`],
  },
  themeSongUrl: `${import.meta.env?.BASE_URL ?? "/"}audio/jeolee-theme.mp3`,
  easterEggThreshold: 70,
  easterEggText: "JEOLEE GENES DETECTED!",
  tiers: [
    { min: 0, label: "Random NPC" },
    { min: 30, label: "JeoLee Cousin" },
    { min: 50, label: "JeoLee Relative" },
    { min: 70, label: "JeoLee Doppelganger" },
    { min: 90, label: "Secret Triplet" },
    { min: 100, label: "THE CHOSEN ONE" },
  ],
  similarity: { midpoint: 0.75, steepness: 8 },
  cropPadding: 0.1,
  embeddingInputSize: 150,
  disclaimer:
    "For entertainment only. Resemblance scores are estimates, not scientifically validated measurements.",
  brandName: "JeoLee Face Scanner",
};
