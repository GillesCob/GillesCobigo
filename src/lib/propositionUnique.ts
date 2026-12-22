import { DEFAULT_TARIF_THEME } from "@/lib/previewTarif";
import type { IPreviewTarifTheme } from "@/data/previewProjects";
import { NICHES_PROPOSITION, type INicheProposition } from "@/lib/propositionNiches";
import { envoyerAuRelais, type ICorpsRelais, type IOptionsRelais } from "@/lib/relaisFormulaires";

/** Page /proposition (maquette S-1034 page-entree-une-proposition.html) : lecture des parametres de l'URL et envoi de la demande. */

const CLUB_VALIDE = /^[a-z0-9-]{1,80}$/;
const NOM_MAX = 80;
const CARACTERES_CONTROLE = /[\u0000-\u001f\u007f-\u009f]/g;

export const NOM_REPLI = "votre club";
export const SOURCE_DEMANDE = "Test A - page d'entrée une proposition";
export const CLE_SESSION_ENVOI = "proposition-unique-envoyee";
export const MESSAGE_ECHEC = "L'envoi n'a pas abouti, réessayez ou écrivez à contact@gillescobigo.com";
/** Identifiant de la page dans le relais de formulaires du VPS (sites.json). */
export const SITE_RELAIS = "proposition";
/** Le bouton ne demande aucune coordonnee et le relais exige une adresse : la mienne. */
export const ADRESSE_DEMANDE = "contact@gillescobigo.com";
export const MESSAGE_LIEN_INVALIDE = "Ce lien est incomplet : ouvrez la page depuis le lien reçu dans mon message.";

export interface IParametresProposition {
  /** Identifiant du club (slug), chaine vide si absent ou invalide. */
  club: string;
  /** Vrai si le parametre club est present mais ne respecte pas le format attendu. */
  clubInvalide: boolean;
  /** Nom du club nettoye (sans caracteres de controle, tronque), NOM_REPLI si absent. */
  nom: string;
  /** Vrai si le nom vient de l'URL (sinon c'est le repli). */
  nomFourni: boolean;
}

/** Nettoie un nom lu dans l'URL : caracteres de controle retires, espaces normalises, tronque a NOM_MAX. */
export function nettoyerNom(brut: string): string {
  return brut.replace(CARACTERES_CONTROLE, "").trim().slice(0, NOM_MAX).trim();
}

/** Lit ?club= et ?nom= (URLSearchParams). Le club est valide par ^[a-z0-9-]{1,80}$, sinon vide. */
export function lireParametres(search: string, nomRepli: string = NOM_REPLI): IParametresProposition {
  const q = new URLSearchParams(search);
  const clubBrut = q.get("club") ?? "";
  const clubOk = CLUB_VALIDE.test(clubBrut);
  const nom = nettoyerNom(q.get("nom") ?? "");
  return {
    club: clubOk ? clubBrut : "",
    clubInvalide: clubBrut !== "" && !clubOk,
    nom: nom || nomRepli,
    nomFourni: nom !== "",
  };
}

/**
 * Versions du lien /proposition (?v=N), table unique : « nouveauRendu » = rendu T-200 (bloc « La suite »), « arInclus » = allers-retours
 * affiches sur la page de prix. v=2 : liens envoyes du 10 au 16/12/2026 (2 allers-retours) ; v=3 : liens envoyes depuis le 17/12/2026
 * (5 allers-retours, decision T-250 du 16/12). Sans v : liens deja envoyes avant le 10/12, ancien rendu et 2 allers-retours.
 * Pour revenir a une version unifiee : donner la meme valeur a toutes les lignes (puis retirer les anciennes), rien d'autre a changer.
 */
/** Allers-retours des liens deja envoyes (ancien rendu et v=2) : valeur figee, indépendante de chiffres-source.json. */
const AR_LIENS_ENVOYES = 2;

export const VERSIONS_LIEN: Record<string, { nouveauRendu: boolean; arInclus: number }> = {
  "2": { nouveauRendu: true, arInclus: AR_LIENS_ENVOYES },
  "3": { nouveauRendu: true, arInclus: 5 },
};

/** Version du lien (« 2 », « 3 ») si elle figure dans VERSIONS_LIEN, sinon null (lien sans v ou valeur inconnue : ancien rendu). */
export function lireVersionLien(search: string): string | null {
  const v = new URLSearchParams(search).get("v");
  return v !== null && Object.prototype.hasOwnProperty.call(VERSIONS_LIEN, v) ? v : null;
}

/** Rendu T-200 de /proposition : actif pour toute version de VERSIONS_LIEN ; les liens deja envoyes (sans v) gardent l'ancien rendu. */
export function lireNouveauRendu(search: string): boolean {
  const v = lireVersionLien(search);
  return v !== null && VERSIONS_LIEN[v].nouveauRendu;
}

/** Allers-retours inclus affiches sur la page de prix de /proposition, selon la version du lien (2 par defaut). */
export function lireArInclus(search: string): number {
  const v = lireVersionLien(search);
  return v === null ? AR_LIENS_ENVOYES : VERSIONS_LIEN[v].arInclus;
}

/** Vrai seulement si la page est servie en ligne : ni localhost, ni file://, ni dans une iframe (meme garde que la maquette). */
export function envoiReelAutorise(): boolean {
  const h = window.location.hostname;
  const local = h === "" || h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1";
  const http = window.location.protocol === "http:" || window.location.protocol === "https:";
  return http && !local && window.top === window.self;
}

export function dejaEnvoyeCetteSession(): boolean {
  try {
    return window.sessionStorage.getItem(CLE_SESSION_ENVOI) === "1";
  } catch {
    return false;
  }
}

function marquerEnvoye(): void {
  try {
    window.sessionStorage.setItem(CLE_SESSION_ENVOI, "1");
  } catch {
    /* stockage indisponible : l'anti-doublon de session est alors perdu, sans autre effet */
  }
}

export function construirePayload(club: string, nom: string, niche: INicheProposition = NICHES_PROPOSITION.echecs): ICorpsRelais {
  const repli = nom === niche.nomRepli;
  const qui = repli ? club : `${club} (${nom})`;
  return {
    nom: repli ? club : nom,
    email: ADRESSE_DEMANDE,
    sujet: niche.source,
    message: `${qui} est intéressé(e) par une P1 et une P2 adaptées à son site.\n\nclub : ${club}`,
  };
}

export interface IOptionsEnvoi {
  /** Champ piege rempli : l'envoi est ignore sans erreur visible. */
  honeypot?: string;
  /** Injectable pour les tests, vrai envoi seulement en ligne par defaut. */
  envoiReel?: () => boolean;
  /** Niche de la page qui envoie ; les echecs par defaut. */
  niche?: INicheProposition;
  /** Jeton du relais deja demande, et attente injectable pour les tests. */
  relais?: IOptionsRelais;
}

/** Resultat : "envoye" (accepte ou simule hors ligne), "ignore" (honeypot ou deja envoye), "echec". */
export type ResultatEnvoi = "envoye" | "ignore" | "echec";

/** Envoie la demande par le relais. Un seul envoi par session ; hors ligne (localhost, file://, iframe) rien n'est envoye. */
export async function envoyerDemande(club: string, nom: string, options: IOptionsEnvoi = {}): Promise<ResultatEnvoi> {
  if ((options.honeypot ?? "") !== "") return "ignore";
  if (dejaEnvoyeCetteSession()) return "ignore";
  if (!CLUB_VALIDE.test(club)) return "echec";
  const reel = (options.envoiReel ?? envoiReelAutorise)();
  if (!reel) {
    marquerEnvoye();
    return "envoye";
  }
  const accepte = await envoyerAuRelais(SITE_RELAIS, construirePayload(club, nom, options.niche), options.relais);
  if (!accepte) return "echec";
  marquerEnvoye();
  return "envoye";
}

/** Accent des boutons de /proposition (--accent de la maquette S-1034, PropositionUnique.css) : couleur dominante de /proposition et /proposition/tarif. */
export const PROPOSITION_ACCENT = "#2B4A4A";

/** Palette de /proposition/tarif : celle par defaut de la page de prix, avec l'accent de /proposition (texte blanc dessus). */
export const PROPOSITION_TARIF_THEME: IPreviewTarifTheme = { ...DEFAULT_TARIF_THEME, accent: PROPOSITION_ACCENT, onAccent: "#ffffff" };
