/** AC-03: map a resemblance score to a funny classification. Pure. */
import { defaultConfig, type Config } from "../config";

export interface Classification {
  label: string;
  /** Which person scored highest. "tie" when equal. */
  topPerson: "jeo" | "gehlee" | "tie";
  topScore: number;
}

/** Tier label for one score (0..100). Scores are clamped and floored. */
export function tierFor(score: number, config: Config = defaultConfig): string {
  const s = Number.isFinite(score) ? Math.max(0, Math.min(100, Math.floor(score))) : 0;
  let label = config.tiers[0].label;
  for (const tier of config.tiers) {
    if (s >= tier.min) label = tier.label;
  }
  return label;
}

/** Classification is based on the highest of the two scores. */
export function classify(jeo: number, gehlee: number, config: Config = defaultConfig): Classification {
  const topScore = Math.max(jeo, gehlee);
  const topPerson = jeo === gehlee ? "tie" : jeo > gehlee ? "jeo" : "gehlee";
  return { label: tierFor(topScore, config), topPerson, topScore };
}
