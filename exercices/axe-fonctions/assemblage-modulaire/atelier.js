// @ts-check

// TODO : importer calculateEnergy et multiplyEnergy depuis energie.js
// TODO : importer formatResult depuis messages.js
import { calculateEnergy, multiplyEnergy } from "./energie";
import { formatResult } from "./messages";
export { createSynthesis, createBoostedSynthesis };

/**
 * Crée une synthèse à partir d'une énergie de base et d'un bonus.
 */
function createSynthesis(name, base, bonus = 0) {
  let energy = calculateEnergy(base, bonus);
  return formatResult(name, energy);
}

/**
 * Crée une synthèse avec une énergie multipliée.
 */
function createBoostedSynthesis(name, base, factor = 2) {
  let result = multiplyEnergy(base, factor);
  return formatResult(name, result);
}
