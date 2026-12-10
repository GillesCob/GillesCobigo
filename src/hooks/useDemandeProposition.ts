import { useCallback, useMemo, useState, type FormEvent } from "react";
import { NICHES_PROPOSITION, type INicheProposition } from "@/lib/propositionNiches";
import { dejaEnvoyeCetteSession, envoyerDemande, lireParametres, type IParametresProposition } from "@/lib/propositionUnique";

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

  const soumettre = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (lienInvalide || etat === "envoi" || etat === "envoye") return;
      setEtat("envoi");
      void envoyerDemande(parametres.club, parametres.nom, { honeypot, niche }).then((resultat) => {
        // « ignore » (champ piege rempli ou deja envoye) : meme retour visible qu'un succes, rien n'est envoye.
        setEtat(resultat === "echec" ? "echec" : "envoye");
      });
    },
    [lienInvalide, etat, parametres, honeypot, niche],
  );

  return { parametres, etat, lienInvalide, honeypot, setHoneypot, soumettre };
}
