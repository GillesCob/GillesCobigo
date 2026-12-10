import { useEffect, type RefObject } from "react";
import { apercuPeint } from "@/lib/apercuPeint";

/** Filet : le logo d'attente disparait au plus tard 4 s apres le chargement de la page de l'apercu. */
const DELAI_MAXIMAL = 4000;

/**
 * Pose la classe « pret » sur le cadre de chaque iframe du bloc des que sa page est peinte (aucune duree minimale) :
 * le cadre montre le logo GC tant qu'il ne la porte pas (T-158, maquette S-121).
 */
export function useLogoAttente(bloc: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const nettoyages = Array.from(bloc.current?.querySelectorAll("iframe") ?? [])
      .filter((cadre) => cadre.parentElement?.querySelector(".logo-attente"))
      .map((cadre) => {
      let image = 0;
      let filet = 0;
      const lever = () => cadre.parentElement?.classList.add("pret");
      const guetter = () => {
        if (apercuPeint(cadre)) image = requestAnimationFrame(() => (image = requestAnimationFrame(lever)));
        else image = requestAnimationFrame(guetter);
      };
      const charge = () => {
        cancelAnimationFrame(image);
        clearTimeout(filet);
        filet = window.setTimeout(() => {
          cancelAnimationFrame(image);
          lever();
        }, DELAI_MAXIMAL);
        guetter();
      };
      cadre.addEventListener("load", charge);
      return () => {
        cadre.removeEventListener("load", charge);
        cancelAnimationFrame(image);
        clearTimeout(filet);
      };
    });
    return () => nettoyages.forEach((nettoyer) => nettoyer());
  }, [bloc]);
}
