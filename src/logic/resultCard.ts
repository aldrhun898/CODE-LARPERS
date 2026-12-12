/** AC-05: what goes on the result card, as plain data. Pure. */
import { defaultConfig, type Config } from "../config";
import { classify } from "./classify";
import { shouldTriggerEasterEgg } from "./easterEgg";

export interface ResultCardModel {
  brand: string;
  headline: string;
  jeoScore: number;
  gehleeScore: number;
  jeoText: string;
  gehleeText: string;
  classification: string;
  easterEgg: boolean;
  easterEggText: string;
  disclaimer: string;
  fileName: string;
}

export function buildCardModel(jeo: number, gehlee: number, config: Config = defaultConfig): ResultCardModel {
  const c = classify(jeo, gehlee, config);
  return {
    brand: config.brandName,
    headline: "Do you have the JeoLee genes?",
    jeoScore: jeo,
    gehleeScore: gehlee,
    jeoText: `Jeo: ${jeo}%`,
    gehleeText: `Gehlee: ${gehlee}%`,
    classification: c.label,
    easterEgg: shouldTriggerEasterEgg(jeo, gehlee, config),
    easterEggText: config.easterEggText,
    disclaimer: config.disclaimer,
    fileName: `jeolee-result-${c.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`,
  };
}

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
