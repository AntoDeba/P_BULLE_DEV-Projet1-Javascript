// @ts-check

/**
 * Représente une découverte conservée dans les Archives.
 */
export class Discovery {
  /**
   * Crée une nouvelle découverte.
   */
  // @ts-ignore
  constructor(name, date, importance) {
    this.name = name;
    this.date = date;
    this.importance = importance;
  }

  /**
   * Indique si la découverte est importante.
   */
  isImportant() {
    return this.importance >= 4;
  }

  /**
   * Retourne l'année de la découverte.
   */
  year() {
    return this.date.getFullYear();
  }
}

/**
 * Calcule le nombre de jours entre deux dates.
 */
// @ts-ignore
export function daysBetween(date1, date2) {
  return Math.abs(date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24);
}

/**
 * Recherche une découverte par son nom.
 */
export function findDiscovery(discoveries, name) {
  return discoveries.find((discovery) => discovery.name == name);
}

/**
 * Construit un résumé d'une découverte.
 */
// @ts-ignore
export function discoverySummary(discovery) {
  return `${discovery.name} - ${discovery.date.getFullYear()}`;
}
