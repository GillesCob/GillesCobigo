import chiffres from "@/data/chiffres-source.json";
import { ADRESSE_DEMANDE, SITE_RELAIS } from "@/lib/propositionUnique";
import { envoyerAuRelais, type IOptionsRelais } from "@/lib/relaisFormulaires";

export { CONTACT_ERROR_MESSAGE } from "@/lib/boutiquesPricing";

// Modele economique du 29/11 (maquette S-203, Projets/Sites/mockups/page-tarif.html) : source unique des montants de la page de
// prix partagee. Les montants sont lus dans data/chiffres-source.json (copie du fichier du vault, synchronisee par le hook de
// synchro), jamais ressaisis ici. PricingCard.tsx (page historique des prospects deja contactes, gelee) garde ses propres
// montants dans lib/boutiquesPricing.ts.

const base = chiffres.base;

export const AR_INCLUDED: number = base.ar_inclus.valeur;
export const AR_PRICE: number = base.prix_ar.valeur;
export const SETUP_PRICE: number = base.mise_en_ligne.valeur;
export const DOMAIN_PRICE_YEAR: number = base.domaine_an.valeur;
export const SUBSCRIPTION_PRICE_YEAR: number = base.abonnement_annuel.valeur;
/** Prix de depart derive : allers-retours inclus au prix d'un aller-retour, plus la mise en ligne (meme formule que chiffres-source.js du vault). */
export const START_PRICE: number = AR_INCLUDED * AR_PRICE + SETUP_PRICE;

export function eur(n: number): string {
  return `${n}€`;
}

export interface ITarifSelection {
  withDomain: boolean;
  withSubscription: boolean;
  /** Remise de parrainage du filleul en pourcentage, sur le forfait de création seulement (jamais sur les options). Absente ou 0 : aucune remise. Le pourcentage vient de l'API /api/parrainage, jamais ressaisi ici. */
  remisePct?: number;
}

export interface ITarifTotals {
  /** Nom de domaine facture : jamais quand l'abonnement est coche (il l'inclut, les deux options s'excluent). */
  domainActive: boolean;
  subscriptionActive: boolean;
  /** Montant annuel recurrent (0 sans option). */
  yearly: number;
  /** Remise de parrainage en euros sur la creation (0 sans code valide). */
  creationDiscount: number;
  /** Prix de la creation apres remise (egal au prix de depart sans code valide). */
  creationPrice: number;
  /** Premiere facture : prix de creation (remise deduite) plus la premiere annee de l'option. */
  today: number;
}

export function computeTarifTotals({ withDomain, withSubscription, remisePct = 0 }: ITarifSelection): ITarifTotals {
  const subscriptionActive = withSubscription;
  const domainActive = withDomain && !subscriptionActive;
  const yearly = subscriptionActive ? SUBSCRIPTION_PRICE_YEAR : domainActive ? DOMAIN_PRICE_YEAR : 0;
  const creationDiscount = remisePct > 0 ? Math.round((START_PRICE * remisePct) / 100) : 0;
  const creationPrice = START_PRICE - creationDiscount;
  return { domainActive, subscriptionActive, yearly, creationDiscount, creationPrice, today: creationPrice + yearly };
}

export interface ITarifContactRequest extends ITarifSelection {
  projectName: string;
  /** Canal de rappel saisi, ou texte de repli ("Préfère être contacté par mail"). */
  contact: string;
  /** Identifiant du club (slug du lien), pour reconnaitre le mail meme quand le nom manque. */
  club?: string;
  /** Code de parrainage valide (verifie par l'API) : ajoute au message envoye, la remise est deja dans le total. */
  parrainage?: { code: string; remisePct: number };
}

function describeOffer(t: ITarifTotals): string {
  if (t.subscriptionActive) return `avec abonnement annuel (${eur(SUBSCRIPTION_PRICE_YEAR)} par an)`;
  if (t.domainActive) return `avec hébergement et gestion du nom de domaine (${eur(DOMAIN_PRICE_YEAR)} par an)`;
  return "sans option";
}

/** Envoie la demande de rappel par le relais du VPS (meme site que le « Oui » de /proposition). Renvoie true s'il a accepte. */
export async function sendTarifContactRequest(req: ITarifContactRequest, relais?: IOptionsRelais): Promise<boolean> {
  const totals = computeTarifTotals({ ...req, remisePct: req.parrainage?.remisePct });
  const offer = describeOffer(totals);
  const contact = req.contact || "canal non précisé";
  const codeTexte = req.parrainage ? ` Code de parrainage ${req.parrainage.code} : -${req.parrainage.remisePct} % sur la création.` : "";
  return envoyerAuRelais(
    SITE_RELAIS,
    {
      // Le relais refuse un nom de plus de 100 caracteres ou sur plusieurs lignes.
      nom: req.projectName.replace(/\s+/g, " ").slice(0, 100),
      email: ADRESSE_DEMANDE,
      sujet: "Page de prix : demande de rappel",
      message: `${req.projectName} est intéressé(e) par son site, première facture à ${eur(totals.today)} (${offer}).${codeTexte} Rappel : ${contact}.${req.club ? `\n\nclub : ${req.club}` : ""}`,
    },
    relais,
  );
}
