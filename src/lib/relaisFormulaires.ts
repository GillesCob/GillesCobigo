/** Envoi d'un formulaire par le relais du VPS (jeton anti-robot a usage unique, puis POST). */

export const URL_RELAIS = "https://relais-api.gillescobigo.com";
/** Le relais refuse un jeton de moins de 3 s ; marge de 500 ms. */
export const DELAI_MIN_MS = 3500;

export interface IJetonRelais {
  token: string;
  recuLe: number;
}

export interface ICorpsRelais {
  nom: string;
  email: string;
  sujet?: string;
  message: string;
}

export interface IOptionsRelais {
  /** Jeton demande au chargement de la page ; demande a l'envoi s'il manque. */
  jeton?: Promise<IJetonRelais | null>;
  /** Injectable pour les tests. */
  attendre?: (ms: number) => Promise<void>;
}

const attendreReel = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export async function demanderJeton(siteId: string): Promise<IJetonRelais | null> {
  try {
    const res = await fetch(`${URL_RELAIS}/forms/${siteId}/token`);
    if (!res.ok) return null;
    const { token } = (await res.json()) as { token?: unknown };
    return typeof token === "string" && token !== "" ? { token, recuLe: Date.now() } : null;
  } catch {
    return null;
  }
}

/** Vrai si le relais a accepte. Sur un 400 (jeton expire apres 2 h ou deja utilise), un seul nouvel essai avec un jeton neuf. */
export async function envoyerAuRelais(siteId: string, corps: ICorpsRelais, options: IOptionsRelais = {}): Promise<boolean> {
  const attendre = options.attendre ?? attendreReel;
  let jeton = (await options.jeton) ?? (await demanderJeton(siteId));
  for (let essai = 0; essai < 2 && jeton; essai += 1) {
    const reste = jeton.recuLe + DELAI_MIN_MS - Date.now();
    if (reste > 0) await attendre(reste);
    try {
      const res = await fetch(`${URL_RELAIS}/forms/${siteId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...corps, website: "", ts: jeton.token }),
      });
      if (res.ok) return true;
      if (res.status !== 400) return false;
    } catch {
      return false;
    }
    jeton = await demanderJeton(siteId);
  }
  return false;
}
