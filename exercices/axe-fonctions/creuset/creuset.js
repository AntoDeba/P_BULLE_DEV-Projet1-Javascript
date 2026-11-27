// @ts-check

import { averageFragments, sumFragments } from "../fragments-energie/fragments";

// TODO : importer sumFragments et averageFragments depuis ../fragments-energie/fragments.js

/**
 * Crée une formule à partir d'un nom et d'un nombre variable d'ingrédients.
 */
export function createFormula(name, ...ingredients) {
  let formula = {
    name: name,
    ingredients: ingredients,
    energy: sumFragments(...ingredients),
  };
  return formula;
}

/**
 * Répartit une énergie en parts égales.
 */
export function splitEnergy(energy, parts) {
  return {
    share: (energy - (energy % parts)) / parts,
    remainder: energy % parts,
  };
}

/**
 * Analyse les ingrédients d'une formule.
 */
export function analyzeFormula(formula) {
  let min = null;
  let max = null;
  let average = null;
  for (let ingredient of formula.ingredients) {
    if (min > ingredient || min === null) min = ingredient;
    if (max < ingredient) max = ingredient;
  }

  if (!isNaN(averageFragments(...formula.ingredients)))
    average = averageFragments(...formula.ingredients);

  return {
    name: formula.name,
    count: formula.ingredients.length,
    min: min,
    max: max,
    average: average,
  };
}

/**
 * Compare l'énergie de deux formules.
 */
export function compareFormulas(first, second) {
  let firstScore = sumFragments(...first.ingredients);
  let SecondScore = sumFragments(...second.ingredients);
  let gap = Math.abs(firstScore - SecondScore);
  let strongest;
  if (firstScore > SecondScore) strongest = first.name;
  else if (firstScore < SecondScore) strongest = second.name;
  else strongest = null;

  return {
    strongest: strongest,
    gap: gap,
  };
}

/**
 * Fusionne deux formules en une nouvelle formule, sans modifier les originales.
 */
export function fuseFormulas(name, first, second) {
  let bestOne = compareFormulas(first, second).strongest;
  let mergedArray;
  if (bestOne === first.name)
    mergedArray = [...first.ingredients, ...second.ingredients];
  if (bestOne === second.name)
    mergedArray = [...second.ingredients, ...first.ingredients];

  let energy = second.energy + first.energy;

  return {
    name: name,
    ingredients: mergedArray,
    energy: energy,
  };
}
