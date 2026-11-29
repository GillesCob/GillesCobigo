import chiffres from "@/data/chiffres-source.json";
import { FORMSPREE_ENDPOINT } from "@/lib/boutiquesPricing";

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
}

export interface ITarifTotals {
  /** Nom de domaine facture : jamais quand l'abonnement est coche (il l'inclut, les deux options s'excluent). */
  domainActive: boolean;
  subscriptionActive: boolean;
  /** Montant annuel recurrent (0 sans option). */
  yearly: number;
  /** Premiere facture : prix de depart plus la premiere annee de l'option. */
  today: number;
}

export function computeTarifTotals({ withDomain, withSubscription }: ITarifSelection): ITarifTotals {
  const subscriptionActive = withSubscription;
  const domainActive = withDomain && !subscriptionActive;
  const yearly = subscriptionActive ? SUBSCRIPTION_PRICE_YEAR : domainActive ? DOMAIN_PRICE_YEAR : 0;
  return { domainActive, subscriptionActive, yearly, today: START_PRICE + yearly };
}

export interface ITarifContactRequest extends ITarifSelection {
  projectName: string;
  /** Canal de rappel saisi, ou texte de repli ("Préfère être contacté par mail"). */
  contact: string;
}

function describeOffer(t: ITarifTotals): string {
  if (t.subscriptionActive) return `avec abonnement annuel (${eur(SUBSCRIPTION_PRICE_YEAR)} par an)`;
  if (t.domainActive) return `avec hébergement et gestion du nom de domaine (${eur(DOMAIN_PRICE_YEAR)} par an)`;
  return "sans option";
}

/** Envoie la demande de rappel (meme endpoint Formspree que le reste du funnel). Renvoie true si Formspree a accepte. */
export async function sendTarifContactRequest(req: ITarifContactRequest): Promise<boolean> {
  const totals = computeTarifTotals(req);
  const offer = describeOffer(totals);
  const contact = req.contact || "canal non précisé";
  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        source: "Boutiques - PricingCard",
        projet: req.projectName,
        formule: `${eur(totals.today)} (${offer})`,
        contact: req.contact || "Non précisé",
        message: `${req.projectName} est intéressé(e) par son site, première facture à ${eur(totals.today)} (${offer}). Rappel : ${contact}.`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
