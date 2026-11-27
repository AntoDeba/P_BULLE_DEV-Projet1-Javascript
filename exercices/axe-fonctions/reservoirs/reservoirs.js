// @ts-check

import { calculateOutput } from "../catalyseur/catalyseur";

/**
 * Crée un réservoir vide.
 */
export function createReservoir(name, capacity) {
  return {
    name: name,
    capacity: capacity,
    level: 0,
    history: [],
  };
}

/**
 * Remplit un réservoir sans dépasser sa capacité.
 * Le réservoir reçu est modifié.
 */
export function fillReservoir(reservoir, amount) {
  let quantityAdded = 0;
  if (amount <= 0) throw new Error("Quantité invalide");
  if (reservoir.level + amount <= reservoir.capacity) quantityAdded = amount;
  else quantityAdded = reservoir.capacity - reservoir.level;

  reservoir.level += quantityAdded;
  if (quantityAdded > 0) reservoir.history.push(quantityAdded);
  return quantityAdded;
}

/**
 * Vide un réservoir sans descendre sous zéro.
 * Le réservoir reçu est modifié.
 */
export function drainReservoir(reservoir, amount) {
  let quantityRemoved = 0;
  if (amount <= 0) throw new Error("Quantité invalide");
  if (reservoir.level - amount >= 0) quantityRemoved = amount;
  else quantityRemoved = reservoir.level;

  reservoir.level -= quantityRemoved;
  if (quantityRemoved > 0) reservoir.history.push(-quantityRemoved);
  return quantityRemoved;
}

/**
 * Applique une fuite à plusieurs réservoirs.
 * Les réservoirs reçus sont modifiés.
 */
export function applyLeak(reservoirs, loss) {
  for (let reservoir of reservoirs) {
    let newLevel = calculateOutput(reservoir.level, loss);
    if (newLevel < 0) newLevel = 0;

    if (newLevel - reservoir.level == 0)
      reservoir.history.push(newLevel - reservoir.level);
    reservoir.level = newLevel;
  }
}

/**
 * Transfère de l'énergie d'un réservoir à un autre.
 * Les deux réservoirs sont modifiés.
 */
export function transferEnergy(source, target, amount) {
  // TODO
}

/**
 * Remet un réservoir à zéro et retourne ce même réservoir.
 */
export function resetReservoir(reservoir) {
  // TODO
}
