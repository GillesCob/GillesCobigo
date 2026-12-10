/**
 * Vrai quand la page affichee dans l'iframe d'un apercu (P1 ou P2, meme origine) a insere ses sections et que toutes celles
 * visibles dans sa fenetre sont chargees. Une page sans sections appelees est peinte des son chargement.
 */
export function apercuPeint(cadre: HTMLIFrameElement): boolean {
  const doc = cadre.contentDocument;
  if (!doc || !cadre.contentWindow) return true;
  if (!doc.querySelector('script[src*="appel-sections"]')) return true;
  const sections = Array.from(doc.querySelectorAll<HTMLIFrameElement>(".section-appelee iframe"));
  if (sections.length === 0) return false;
  const hauteur = cadre.contentWindow.innerHeight;
  return sections.every((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top >= hauteur || rect.bottom <= 0) return true;
    return !!section.getAttribute("src") && section.contentDocument?.readyState === "complete" && section.contentDocument.URL !== "about:blank";
  });
}
