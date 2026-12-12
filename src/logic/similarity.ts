/** AC-02: turn face embeddings into resemblance percentages. Pure, deterministic. */
import { defaultConfig, type Config } from "../config";

export type Embedding = ArrayLike<number>;

/** Euclidean distance between two equal-length embeddings. */
export function euclideanDistance(a: Embedding, b: Embedding): number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error("Embeddings must be non-empty and the same length");
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

/**
 * Calibrated distance -> percent (integer 0..100). Smaller distance = higher
 * score. Only an exact match (distance 0) can yield 100; otherwise capped at 99.
 */
export function distanceToPercent(distance: number, config: Config = defaultConfig): number {
  if (!Number.isFinite(distance) || distance < 0) return 0;
  if (distance === 0) return 100;
  const { midpoint, steepness } = config.similarity;
  const pct = 100 / (1 + Math.exp(steepness * (distance - midpoint)));
  return Math.max(0, Math.min(99, Math.round(pct)));
}

/** Best (closest) reference wins when a person has several reference images. */
export function resemblanceTo(face: Embedding, references: Embedding[], config: Config = defaultConfig): number {
  if (references.length === 0) throw new Error("At least one reference embedding is required");
  const best = Math.min(...references.map((r) => euclideanDistance(face, r)));
  return distanceToPercent(best, config);
}

export interface Resemblance {
  jeo: number;
  gehlee: number;
}

export function compareToReferences(
  face: Embedding,
  refs: { jeo: Embedding[]; gehlee: Embedding[] },
  config: Config = defaultConfig,
): Resemblance {
  return { jeo: resemblanceTo(face, refs.jeo, config), gehlee: resemblanceTo(face, refs.gehlee, config) };
}
