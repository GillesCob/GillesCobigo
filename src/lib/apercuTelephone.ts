/** Telephone tenu en paysage : ecran tactile et peu haut (portrait est deja couvert par la largeur du bloc, sous 420 px). */
const TELEPHONE_PAYSAGE = "(pointer: coarse) and (max-height: 500px)";
/** Largeur du seul apercu mobile en paysage, pour qu'il tienne en entier dans la hauteur de l'ecran. */
const LARGEUR_APERCU_SEUL = "160px";

/** Sur telephone en paysage, limite le bloc d'apercu et renvoie true : l'appelant n'affiche alors que l'apercu mobile. */
export function adapterAuTelephone(bloc: HTMLElement): boolean {
  const telephone = window.matchMedia?.(TELEPHONE_PAYSAGE).matches ?? false;
  bloc.style.maxWidth = telephone ? LARGEUR_APERCU_SEUL : "";
  bloc.style.marginInline = telephone ? "auto" : "";
  return telephone;
}
