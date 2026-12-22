import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { NICHES_PROPOSITION, type INicheProposition } from "@/lib/propositionNiches";
import {
  dejaEnvoyeCetteSession,
  envoiReelAutorise,
  envoyerDemande,
  lireParametres,
  SITE_RELAIS,
  type IParametresProposition,
} from "@/lib/propositionUnique";
import { demanderJeton, type IJetonRelais } from "@/lib/relaisFormulaires";

export type EtatDemande = "repos" | "envoi" | "envoye" | "echec";

export interface IDemandeProposition {
  parametres: IParametresProposition;
  etat: EtatDemande;
  /** Vrai quand l'identifiant du club est absent ou invalide : le bouton reste desactive. */
  lienInvalide: boolean;
  honeypot: string;
  setHoneypot: (valeur: string) => void;
  soumettre: (e: FormEvent) => void;
}

/** Logique de la page /proposition : parametres de l'URL, etat du bouton « Oui, construisez mes deux propositions », envoi unique par session. */
export function useDemandeProposition(search: string, niche: INicheProposition = NICHES_PROPOSITION.echecs): IDemandeProposition {
  const parametres = useMemo(() => lireParametres(search, niche.nomRepli), [search, niche]);
  const [etat, setEtat] = useState<EtatDemande>(() => (dejaEnvoyeCetteSession() ? "envoye" : "repos"));
  const [honeypot, setHoneypot] = useState("");
  const lienInvalide = parametres.club === "";
  const jeton = useRef<Promise<IJetonRelais | null> | undefined>(undefined);

  // Jeton demande des l'arrivee sur la page : le delai anti-robot est ecoule quand le visiteur clique.
  useEffect(() => {
    if (envoiReelAutorise()) jeton.current = demanderJeton(SITE_RELAIS);
  }, []);

  const soumettre = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (lienInvalide || etat === "envoi" || etat === "envoye") return;
      setEtat("envoi");
      const relais = { jeton: jeton.current };
      jeton.current = undefined; // usage unique : un nouvel essai en demande un neuf
      void envoyerDemande(parametres.club, parametres.nom, { honeypot, niche, relais }).then((resultat) => {
        // « ignore » (champ piege rempli ou deja envoye) : meme retour visible qu'un succes, rien n'est envoye.
        setEtat(resultat === "echec" ? "echec" : "envoye");
      });
    },
    [lienInvalide, etat, parametres, honeypot, niche],
  );

  return { parametres, etat, lienInvalide, honeypot, setHoneypot, soumettre };
}
