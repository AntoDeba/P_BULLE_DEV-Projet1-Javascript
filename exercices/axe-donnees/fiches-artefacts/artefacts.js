// @ts-check

/**
 * Crée une fiche d'artefact.
 */
export function createArtifact(id, name, power) {
  return {
    id: id,
    name: name,
    power: power,
  };
}

/**
 * Construit le libellé d'un artefact.
 */
export function artifactLabel(artifact) {
  let { name, power } = artifact;
  return `${name} (${power})`;
}

/**
 * Crée une copie d'un artefact avec une puissance augmentée.
 */
export function upgradeArtifact(artifact, bonus) {
  let { id, name, power } = artifact;
  return {
    id: id,
    name: name,
    power: power + bonus,
  };
}

/**
 * Crée une copie archivée d'un artefact.
 */
export function archiveArtifact(artifact) {
  return { ...artifact, archived: true };
}

/**
 * Convertit un artefact en chaîne JSON.
 */
export function toJson(artifact) {
  return JSON.stringify(artifact);
}

/**
 * Recrée un artefact à partir d'une chaîne JSON.
 */
export function fromJson(text) {
  return JSON.parse(text);
}
