import { useCallback, useEffect, useRef, useState } from "react";
import { normaliserCodeParrainage, verifierCodeParrainage } from "@/lib/parrainageService";

export type StatutParrainage = "repos" | "verification" | "valide" | "invalide" | "injoignable";

export interface IParrainage {
  input: string;
  statut: StatutParrainage;
  /** Code valide applique (normalise), null sinon. */
  code: string | null;
  /** Remise en pourcentage du code valide, 0 sinon. */
  remisePct: number;
  setInput: (valeur: string) => void;
  /** Verifie le code aupres de l'API (clic sur « Appliquer » ou validation du champ), jamais a chaque frappe. */
  appliquer: () => void;
}

/** Code de parrainage de la page de prix : saisi puis verifie par l'API, ou pre-rempli par ?parrainage=CODE dans l'adresse (applique tout de suite). */
export function useParrainage(search: string): IParrainage {
  const [input, setInputBrut] = useState("");
  const [statut, setStatut] = useState<StatutParrainage>("repos");
  const [code, setCode] = useState<string | null>(null);
  const [remisePct, setRemisePct] = useState(0);
  // Numero de la derniere verification lancee : une reponse arrivee apres une saisie plus recente est ignoree.
  const derniere = useRef(0);

  const verifier = useCallback(async (valeur: string) => {
    const numero = ++derniere.current;
    setStatut("verification");
    setCode(null);
    setRemisePct(0);
    const resultat = await verifierCodeParrainage(valeur);
    if (numero !== derniere.current) return;
    if (resultat.statut === "valide") {
      setCode(resultat.code);
      setRemisePct(resultat.remisePct);
    }
    setStatut(resultat.statut);
  }, []);

  useEffect(() => {
    const depuis = normaliserCodeParrainage(new URLSearchParams(search).get("parrainage") ?? "");
    if (depuis === "") return;
    setInputBrut(depuis);
    void verifier(depuis);
    // Une seule fois a l'arrivee sur la page : la saisie ulterieure ne relance pas la lecture de l'adresse.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setInput(valeur: string) {
    setInputBrut(valeur);
    // Modifier le champ retire la remise : elle ne vaut que pour le code verifie.
    if (statut !== "repos") {
      derniere.current++;
      setStatut("repos");
      setCode(null);
      setRemisePct(0);
    }
  }

  function appliquer() {
    if (statut === "verification" || input.trim() === "") return;
    void verifier(input);
  }

  return { input, statut, code, remisePct, setInput, appliquer };
}
