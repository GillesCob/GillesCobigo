import { next, rewrite } from "@vercel/functions";

/* sites.gillescobigo.com sert la landing rangée dans public/sites-landing (exportée depuis le vault) ; les autres domaines ne changent pas. */
const HOTE = "sites.gillescobigo.com";

export default function middleware(request: Request): Response {
  const url = new URL(request.url);
  if (url.hostname !== HOTE) return next();
  /* les fonctions serveur (api/parrainage...) restent à la racine du domaine : jamais réécrites vers la landing */
  if (url.pathname.startsWith("/api/")) return next();
  const chemin = url.pathname === "/" ? "/index.html" : url.pathname;
  return rewrite(new URL(`/sites-landing${chemin}${url.search}`, url));
}
