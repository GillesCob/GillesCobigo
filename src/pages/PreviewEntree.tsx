import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { adapterAuTelephone } from "@/lib/apercuTelephone";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import { useLogoAttente } from "@/hooks/useLogoAttente";
import type { IPreviewProject } from "@/data/previewProjects";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import { ETAPES_DEUX_ANCIEN, ETAPES_DEUX_NOUVEAU } from "@/lib/entreeEtapes";
import { resolveTarifTheme } from "@/lib/previewTarif";
import "./PreviewEntree.css";
import "./PreviewEntreeNouveau.css";

/** Cadre « version telephone » (390 px) : la meme proposition, ouverte dans un nouvel onglet par le clic sur le telephone de l'apercu. */
const URL_CADRE_TELEPHONE = "/cadre-telephone.html";

/**
 * Apercu d'une proposition (maquette S-121, reprise de l'ecran « Un site à votre image » de la S-1071) : cadre ordinateur (iframe a
 * 1280 px mise a l'echelle) et, des 420 px de large, cadre telephone (390 px) en bas a droite, a cheval sur son bord. Sous 420 px, un
 * seul cadre, dessine comme un telephone (390 x 800).
 */
function Apercu({ url, numero, largeurPc, avecLogo, images, site }: { url: string; numero: 1 | 2; largeurPc: 1280 | 1440; avecLogo: boolean; images: boolean; site?: string }) {
  const bloc = useRef<HTMLDivElement>(null);
  useLogoAttente(bloc);
  useEffect(() => {
    const el = bloc.current;
    const pc = el?.querySelector<HTMLElement>(".apercu");
    const tel = el?.querySelector<HTMLElement>(".apercu-tel");
    const fPc = pc?.querySelector<HTMLElement>("iframe, img");
    const fTel = tel?.querySelector<HTMLElement>("iframe, img");
    if (!el || !pc || !tel || !fPc) return;
    function ajuster() {
      if (!el || !pc || !tel || !fPc) return;
      const telephone = adapterAuTelephone(el);
      const C = el.clientWidth;
      const large = !telephone && C >= 420;
      el.classList.toggle("avec-tel", large);
      // Images (14/12) : l'image téléphone sert de cadre unique sous 420 px
      if (images && fPc instanceof HTMLImageElement) {
        const voulu = `${url}${large ? "apercu-pc" : "apercu-tel"}.webp`;
        if (fPc.getAttribute("src") !== voulu) fPc.setAttribute("src", voulu);
      }
      if (!large) {
        const s = (C - 16) / 390;
        fPc.style.width = "390px";
        fPc.style.height = "800px";
        fPc.style.transform = `scale(${s})`;
        pc.style.width = "";
        pc.style.height = `${Math.round(800 * s) + 16}px`;
        return;
      }
      const sp = (C - 6) / largeurPc;
      pc.style.width = `${C}px`;
      pc.style.height = `${Math.round(800 * sp) + 6}px`;
      fPc.style.width = `${largeurPc}px`;
      fPc.style.height = "800px";
      fPc.style.transform = `scale(${sp})`;
      const W = Math.round(C * 0.22);
      const H = Math.round((W * 800) / 390);
      const st = (W - 6) / 390;
      const carte = el.closest("li") ?? document.documentElement;
      const marge = Math.round(carte.getBoundingClientRect().right - el.getBoundingClientRect().right + 10);
      tel.style.right = `${-Math.max(0, Math.min(Math.round(C * 0.1), marge))}px`;
      tel.style.width = `${W}px`;
      tel.style.height = `${H}px`;
      if (fTel) {
        fTel.style.width = "390px";
        fTel.style.height = `${Math.round((H - 6) / st)}px`;
        fTel.style.transform = `scale(${st})`;
      }
    }
    ajuster();
    window.addEventListener("resize", ajuster);
    const obs = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(ajuster);
    obs?.observe(el);
    return () => {
      window.removeEventListener("resize", ajuster);
      obs?.disconnect();
    };
  }, [largeurPc, images, url]);

  const hrefTelephone = `${URL_CADRE_TELEPHONE}?url=${encodeURIComponent(new URL(url, window.location.href).href)}&l=390${site ? `&site=${encodeURIComponent(site)}` : ""}`;
  return (
    <div ref={bloc} className="duo-apercu">
      <a className="apercu" href={url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        {images ? (
          <img src={`${url}apercu-pc.webp`} alt="" width={largeurPc} height={800} decoding="async" />
        ) : (
          <iframe src={url} title={`Aperçu de la proposition ${numero}`} tabIndex={-1} loading="lazy" aria-hidden="true" {...{ inert: "" }} />
        )}
        {avecLogo && !images && <span className="logo-attente" />}
      </a>
      <a className="apercu-tel" href={hrefTelephone} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        {images ? (
          <img src={`${url}apercu-tel.webp`} alt="" width={390} height={844} decoding="async" />
        ) : (
          <iframe src={url} title={`Aperçu de la proposition ${numero}, version téléphone`} tabIndex={-1} loading="lazy" aria-hidden="true" {...{ inert: "" }} />
        )}
        {avecLogo && !images && <span className="logo-attente" />}
      </a>
    </div>
  );
}

/**
 * Page d'entree unique, partagee par tous les prospects (/preview/<slug>/<secret>, maquette S-121) : texte commun, seuls le nom,
 * la ligne de metier, la palette et les deux propositions (V1/P1 et V1/P2 du prospect) lui sont propres. Modifier cette page la
 * change pour tous les prospects, y compris ceux deja contactes.
 */
export default function PreviewEntree({ prospect, secret }: { prospect: IPreviewProject; secret: string }) {
  const theme = useMemo(() => resolveTarifTheme(prospect.tarifTheme), [prospect]);
  const cssVars = theme.cssVars as CSSProperties;
  usePreviewTitle(`${prospect.projectName} | Vos deux propositions`);
  usePreviewFavicon(prospect.logo);
  usePreviewTarifHead(theme.fontsUrl);

  const base = `/preview/${prospect.slug}/${secret}`;
  // Logo propre au prospect (publie sous /preview/) : repris en en-tete ; sinon le logo de repli de l'entree n'est pas affiche.
  const nouveau = prospect.rendu === "nouveau";
  const etapes = nouveau ? ETAPES_DEUX_NOUVEAU : ETAPES_DEUX_ANCIEN;
  const marque = prospect.logo.startsWith("/preview/") ? prospect.logo : null;

  return (
    <div className={nouveau ? "pe nv" : "pe"} style={cssVars}>
      <header className="top">
        <div className="wrap">
          {marque !== null && <img className="brand-mark" src={marque} alt="" width={44} height={44} />}
          <span>
            <span className="brand-name">{prospect.projectName}</span>
            {theme.tagline !== null && <span className="brand-sub">{theme.tagline}</span>}
          </span>
        </div>
      </header>

      <main className="wrap">
        <h1>Deux points de départ pour votre site</h1>
        <p className="principe">
          Voici deux propositions. La première s'inspire de votre site actuel dans un nouveau design. La seconde part de la même base et y ajoute des idées de contenu.{" "}
          <span className="ajuste">
            Vous n'avez pas à en valider une telle quelle : on ajustera ensemble jusqu'à la version qui vous ressemble.
          </span>
        </p>

        <ul className="duo">
          {([1, 2] as const).map((n) => {
            const url = `${base}/V1/P${n}/`;
            return (
              <li className="prop" key={n}>
                <h2>Proposition {n}</h2>
                <Apercu url={url} numero={n} largeurPc={prospect.largeurApercu ?? 1280} avecLogo={nouveau} images={prospect.imagesApercu === true} site={prospect.siteActuel} />
                <a className="btn" href={url} target="_blank" rel="noopener">
                  Ouvrir la proposition {n}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="tarif-ligne">
          <a className="btn btn-tarif" href={`${base}/tarif`}>
            Voir le tarif
          </a>
        </div>

        <h2 className="etapes-titre">La suite</h2>
        <ol className="etapes">
          {etapes.map((texte) => (
            <li key={texte}>
              <span>{texte}</span>
            </li>
          ))}
        </ol>
      </main>

      <TarifCredit sansLinkedin={nouveau} />
    </div>
  );
}
