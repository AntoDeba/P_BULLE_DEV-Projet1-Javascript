// @ts-check

/**
 * Charge un fragment fourni par une fonction asynchrone.
 */
export async function loadFragment(loader) {
  return await loader();
}

/**
 * Charge un fragment et construit son message de statut.
 */
export async function fragmentStatus(loader) {
  return `Fragment reçu : ${await loader()}`;
}

/**
 * Charge un fragment et gère une éventuelle erreur.
 */
export async function safeLoad(loader) {
  try {
    return await loader();
  } catch {
    return "Fragment indisponible";
  }
}

/**
 * Charge deux fragments successivement.
 */
export async function loadSequence(firstLoader, secondLoader) {
  let first = await firstLoader();
  let second = await secondLoader();

  return [first, second];
}

/**
 * Vérifie l'état d'un portail distant et gère les erreurs.
 */
export async function openPortal(loader) {
  try {
    if (await loader()) return "Portail ouvert";
    return "Portail fermé";
  } catch {
    return "Erreur temporelle";
  }
}
