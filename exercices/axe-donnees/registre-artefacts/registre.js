// @ts-check

import { artifactLabel, createArtifact } from "../fiches-artefacts/artefacts";
import {
  isArchiveCode,
  normalizeArtifactName,
} from "../inventaire-archives/inventaire";

// TODO : importer createArtifact et artifactLabel depuis ../fiches-artefacts/artefacts.js
// TODO : importer isArchiveCode et normalizeArtifactName depuis ../inventaire-archives/inventaire.js

/**
 * Transforme une ligne du registre en fiche d'artefact.
 */
export function parseEntry(line) {
  let arr = line.split(";");
  for (let i = 0; i < arr.length; i++) arr[i] = arr[i].trim();

  if (isArchiveCode(arr[0]) === false)
    throw new Error(`Code invalide : ${arr[0]}`);

  if (arr[2] != Number(arr[2]))
    throw new Error(`Puissance invalide : ${arr[1]}`);

  return createArtifact(Number(arr[0].split("-")[1]), arr[1], Number(arr[2]));
}

/**
 * Construit le registre à partir d'un texte de plusieurs lignes.
 */
export function buildRegistry(text) {
  let arr = text.split("\n");
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i] != "") arr[i] = parseEntry(arr[i]);
    else arr.splice(i, 1);
  }

  return arr;
}

/**
 * Sélectionne et trie les artefacts les plus puissants, sans modifier le registre.
 */
export function strongestArtifacts(registry, minPower = 0) {
  let arr = [];
  for (let item of registry) {
    if (item.power >= minPower) arr.push(item);
  }

  arr.sort((a, b) => {
    if (a.name > b.name) return 1;
    if (a.name < b.name) return -1;
    else return 0;
  });

  return arr.sort((a, b) => b.power - a.power);
}

/**
 * Construit les libellés de tous les artefacts.
 */
export function registryLabels(registry) {
  return registry.map((a) => `${a.name} (${a.power})`);
}

/**
 * Calcule la puissance totale du registre.
 */
export function totalPower(registry) {
  let value = 0;
  registry.reduce((accumulator, item, index, array) => (value += item.power));
  return value;
}

/**
 * Regroupe les noms des artefacts par niveau de puissance.
 */
export function groupByPowerLevel(registry) {
  // TODO
}

/**
 * Recherche un artefact par son nom, sans tenir compte des majuscules ni des espaces externes.
 */
export function findByName(registry, name) {
  // TODO
}
