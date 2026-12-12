/** AC-04: easter egg decisions. Pure. */
import { defaultConfig, type Config } from "../config";

/** True when either score reaches the threshold. */
export function shouldTriggerEasterEgg(jeo: number, gehlee: number, config: Config = defaultConfig): boolean {
  return Math.max(jeo, gehlee) >= config.easterEggThreshold;
}

/** The theme only plays when the egg fired AND the user has audio enabled. */
export function shouldPlayTheme(triggered: boolean, audioEnabled: boolean): boolean {
  return triggered && audioEnabled;
}
