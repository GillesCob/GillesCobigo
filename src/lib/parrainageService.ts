// Verification d'un code de parrainage aupres de la fonction serveur /api/parrainage (api/parrainage.ts, meme projet Vercel que la landing).
// Le service ne connait ni React ni l'etat : il renvoie un resultat, le hook useParrainage le range dans l'etat.

export const LONGUEUR_MAX_CODE = 40;
const DELAI_MS = 6000;

export type ResultatParrainage =
  | { statut: "valide"; code: string; remisePct: number }
  | { statut: "invalide" }
  | { statut: "injoignable" };

/** Meme normalisation que la fonction serveur : majuscules, uniquement A-Z 0-9 et tiret, 40 caracteres au plus. */
export function normaliserCodeParrainage(brut: string): string {
  return brut.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, LONGUEUR_MAX_CODE);
}

export async function verifierCodeParrainage(brut: string): Promise<ResultatParrainage> {
  const code = normaliserCodeParrainage(brut);
  if (code === "") return { statut: "invalide" };
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), DELAI_MS);
  try {
    const res = await fetch(`/api/parrainage?code=${encodeURIComponent(code)}`, { signal: controle.signal, headers: { Accept: "application/json" } });
    if (!res.ok) return { statut: "injoignable" };
    const donnees = (await res.json()) as { valide?: unknown; remise?: unknown };
    if (donnees.valide === false) return { statut: "invalide" };
    if (donnees.valide === true && typeof donnees.remise === "number" && donnees.remise > 0 && donnees.remise < 100) {
      return { statut: "valide", code, remisePct: donnees.remise };
    }
    return { statut: "injoignable" };
  } catch {
    return { statut: "injoignable" };
  } finally {
    clearTimeout(minuteur);
  }
}
