import { createHash } from "node:crypto";
import codes from "./codes-parrainage.json" with { type: "json" };

/* Fonction serveur partagée par la landing (sites.gillescobigo.com) et la page de tarif des prospects : GET /api/parrainage?code=NOM-12345
   répond { valide: true, remise: <pourcentage> } ou { valide: false }, rien d'autre.
   api/codes-parrainage.json est généré depuis le vault (Projets/Sites/outil/clubs/publier-codes-parrainage.ts) : il ne contient que des empreintes SHA-256, jamais un code en clair,
   et n'est jamais renvoyé tel quel (la liste ne sort pas de cette fonction).
   Limite connue : aucune limitation de débit. Un code est de la forme NOM-5 chiffres (100 000 possibilités par nom) : un robot patient pourrait en deviner un. Le gain est de 10 % sur 230 €, le risque est jugé acceptable pour l'instant ;
   si cela change, ajouter une limitation par adresse IP (Vercel Firewall ou Upstash). */

const LONGUEUR_MAX = 40;
const SEL = "sites-parrainage:";
const TABLE: Record<string, { remise: number }> = codes;

/** Majuscules, uniquement A-Z 0-9 et tiret (même normalisation que page-tarif.html et que la landing). */
export function normaliserCode(brut: string): string {
  return brut.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

export function empreinte(code: string): string {
  return createHash("sha256").update(SEL + code).digest("hex");
}

export type ReponseParrainage = { valide: true; remise: number } | { valide: false };

export function verifierCode(brut: string | null, table: Record<string, { remise: number }> = TABLE): ReponseParrainage {
  if (brut === null || brut.length === 0 || brut.length > LONGUEUR_MAX) return { valide: false };
  const code = normaliserCode(brut);
  if (code === "") return { valide: false };
  const trouve = Object.hasOwn(table, empreinte(code)) ? table[empreinte(code)] : undefined;
  return trouve ? { valide: true, remise: trouve.remise } : { valide: false };
}

const ENTETES = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
/* La landing ouverte en local (http://localhost:8420, Dashboard de Gilles) appelle cette fonction depuis une autre origine : seules les origines locales sont autorisées, jamais un site tiers. */
const ORIGINE_LOCALE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function entetes(request: Request): Record<string, string> {
  const origine = request.headers.get("origin");
  return origine !== null && ORIGINE_LOCALE.test(origine) ? { ...ENTETES, "Access-Control-Allow-Origin": origine, Vary: "Origin" } : ENTETES;
}

export function repondre(request: Request, table: Record<string, { remise: number }> = TABLE): Response {
  if (request.method !== "GET") return new Response(JSON.stringify({ erreur: "Méthode non autorisée" }), { status: 405, headers: { ...entetes(request), Allow: "GET" } });
  const code = new URL(request.url).searchParams.get("code");
  return new Response(JSON.stringify(verifierCode(code, table)), { status: 200, headers: entetes(request) });
}

export default {
  fetch(request: Request): Response {
    return repondre(request);
  },
};
