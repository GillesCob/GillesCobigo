import { useCallback, useState } from "react";

export type CharteTheme = "light" | "dark";

// Cle partagee avec les maquettes (theme-charte.js du vault) : meme choix d'un onglet a l'autre.
const STORAGE_KEY = "charte-theme";

function readInitialTheme(): CharteTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // stockage indisponible (navigation privee) : repli sur la preference systeme
  }
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Bascule clair/sombre de la page de prix (maquette S-203) : preference systeme par defaut, choix manuel memorise. */
export function useCharteTheme(): { theme: CharteTheme; toggle: () => void } {
  const [theme, setTheme] = useState<CharteTheme>(readInitialTheme);
  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: CharteTheme = current === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // choix non memorise, applique quand meme a la page
      }
      return next;
    });
  }, []);
  return { theme, toggle };
}
