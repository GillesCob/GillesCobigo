/**
 * Page d'entree a trois propositions : les apercus embarquent des sites complets, eux-memes faits de cadres imbriques (une section par cadre).
 * Certains de ces cadres, de meme origine, restent « interactive » sans fin (image differee jamais terminee) et le navigateur affiche alors un
 * indicateur de chargement permanent dans l'onglet. Un cadre encore incomplet apres le delai est arrete (window.stop) : ce qui est deja
 * affiche reste, seul le chargement en attente est coupe. Retourne le nombre de cadres arretes.
 */
export function arreterCadresBloques(doc: Document): number {
  let arretes = 0;
  doc.querySelectorAll("iframe").forEach((cadre) => {
    let interne: Document | null = null;
    try {
      interne = cadre.contentDocument;
    } catch {
      return;
    }
    if (!interne || !cadre.contentWindow) return;
    arretes += arreterCadresBloques(interne);
    if (interne.readyState !== "complete") {
      cadre.contentWindow.stop();
      arretes += 1;
    }
  });
  return arretes;
}

/** Delais (ms) des passes d'arret apres l'affichage de la page : laisse le temps aux chargements normaux, rattrape les cadres lents. */
export const DELAIS_ARRET_CADRES_MS = [6000, 10000, 14000] as const;
