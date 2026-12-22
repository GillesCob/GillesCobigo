import { useEffect, useRef, useState } from "react";
import { adapterAuTelephone } from "@/lib/apercuTelephone";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import type { IPreviewProject } from "@/data/previewProjects";
import { ETAPES_TROIS } from "@/lib/entreeEtapes";
import { arreterCadresBloques, DELAIS_ARRET_CADRES_MS } from "@/lib/arreterCadresBloques";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import "./PropositionUnique.css";
import "./PreviewEntreeTrois.css";
import "./PropositionNouveau.css";

/** Exemple de site (proposition generale, Design 3 palette Ocean clair) servi par public/exemple-club-echecs, comme /proposition. */
const URL_EXEMPLE = "/exemple-club-echecs/designs-niches/echecs/cours-loisirs.html?palette=ocean";
/** Cle de theme du site type : posee a « light » avant le chargement de l'iframe (meme origine). */
const CLE_THEME_EXEMPLE = "demo-echecs-cours-theme";

interface IApercuProps {
  url: string;
  titre: string;
  /** Aperçu decoratif (le bouton voisin porte le lien accessible) : retire de l'arbre d'accessibilite. */
  decoratif: boolean;
  /** Numero de la proposition (P1 ou P2) : marque le lien d'apercu cliquable au-dessus du lien etire du bouton. */
  numero?: 1 | 2;
  /** Largeur CSS du cadre telephone : 390 par defaut (prospects deja contactes), 375 (iPhone 12 mini) pour les nouveaux prospects. */
  largeurTel: 375 | 390;
  /** Largeur de rendu de l'apercu ordinateur : 1280 par defaut, 1440 pour les nouveaux prospects. */
  largeurPc: 1280 | 1440;
}

/** Cadre « version telephone » (390 px, ou 375 px selon le prospect) : la meme page, ouverte dans un nouvel onglet par le clic sur le telephone de l'apercu. */
const URL_CADRE_TELEPHONE = "/cadre-telephone.html";

/**
 * Apercu (maquette S-1055, meme principe que PropositionUnique et PreviewEntree) : cadre ordinateur (iframe a 1280 px mise a l'echelle) et,
 * des 420 px de large, cadre telephone (390 px) en bas a droite, a cheval sur son bord. Sous 420 px, un seul cadre en forme de telephone.
 * La proposition generale garde les liserés epais de la S-1034 ; les propositions 1 et 2 (numero) ont les liserés fins de la S-121.
 */
function Apercu({ url, titre, decoratif, numero, largeurTel, largeurPc }: IApercuProps) {
  const hauteurTel = largeurTel === 375 ? 812 : 800;
  const bloc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bloc.current;
    const pc = el?.querySelector<HTMLElement>(".apercu");
    const tel = el?.querySelector<HTMLElement>(".apercu-tel");
    const fPc = pc?.querySelector("iframe");
    const fTel = tel?.querySelector("iframe");
    if (!el || !pc || !tel || !fPc) return;
    const fin = numero !== undefined;
    const e = fin ? 6 : 16;
    const t = fin ? 6 : 12;
    function ajuster() {
      if (!el || !pc || !tel || !fPc) return;
      const telephone = adapterAuTelephone(el);
      const C = el.clientWidth;
      const large = !telephone && C >= 420;
      el.classList.toggle("avec-tel", large);
      if (!large) {
        const s = (C - 16) / largeurTel;
        fPc.style.width = `${largeurTel}px`;
        fPc.style.height = `${hauteurTel}px`;
        fPc.style.transform = `scale(${s})`;
        pc.style.width = "";
        pc.style.height = `${Math.round(hauteurTel * s) + 16}px`;
        return;
      }
      const sp = (C - e) / largeurPc;
      pc.style.width = `${C}px`;
      pc.style.height = `${Math.round(800 * sp) + e}px`;
      fPc.style.width = `${largeurPc}px`;
      fPc.style.height = "800px";
      fPc.style.transform = `scale(${sp})`;
      const W = Math.round(C * 0.22);
      const H = Math.round((W * hauteurTel) / largeurTel);
      const st = (W - t) / largeurTel;
      const limite = fin ? (el.closest("li") ?? document.documentElement).getBoundingClientRect().right + 10 : document.documentElement.clientWidth - 8;
      const marge = Math.round(limite - el.getBoundingClientRect().right);
      tel.style.right = `${-Math.max(0, Math.min(Math.round(C * 0.1), marge))}px`;
      tel.style.width = `${W}px`;
      tel.style.height = `${H}px`;
      if (fTel) {
        fTel.style.width = `${largeurTel}px`;
        fTel.style.height = `${Math.round((H - t) / st)}px`;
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
  }, [url, numero, largeurTel, hauteurTel, largeurPc]);

  const marque = numero === undefined ? {} : { "data-prop": numero };
  const hrefTelephone = `${URL_CADRE_TELEPHONE}?url=${encodeURIComponent(new URL(url, window.location.href).href)}&l=${largeurTel}`;
  const iframeTel = <iframe src={url} title={`${titre}, version téléphone`} tabIndex={-1} loading="lazy" aria-hidden="true" {...(decoratif ? { inert: "" } : {})} />;
  return (
    <div ref={bloc} className="duo-apercu">
      {decoratif ? (
        <a className="apercu" href={url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" {...marque}>
          <iframe src={url} title={titre} tabIndex={-1} loading="lazy" aria-hidden="true" {...{ inert: "" }} />
        </a>
      ) : (
        <a className="apercu" href={url} target="_blank" rel="noopener" aria-label="Ouvrir l'exemple de site dans un nouvel onglet">
          <iframe src={url} title={titre} tabIndex={-1} loading="lazy" aria-hidden="true" />
        </a>
      )}
      <a className="apercu-tel" href={hrefTelephone} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
        {iframeTel}
      </a>
    </div>
  );
}

/**
 * Page d'entree a trois propositions (/preview/<slug>/<secret> d'un prospect dont l'entree porte entree: "trois", maquette S-1055
 * page-entree-trois-propositions.html) : la proposition generale deja envoyee (exemple commun), puis les deux propositions (V1/P1 et V1/P2)
 * de ce club. Composant separe de PreviewEntree (page a deux propositions partagee avec les prospects deja contactes, jamais modifiee).
 */
export default function PreviewEntreeTrois({ prospect, secret }: { prospect: IPreviewProject; secret: string }) {
  const [themePose, setThemePose] = useState(false);
  usePreviewTitle(`${prospect.projectName} | Trois propositions de site`);
  const largeurTel = prospect.largeurTelephone ?? 390;
  const largeurPc = prospect.largeurApercu ?? 1280;
  usePreviewFavicon("/images/favicon.png");
  usePreviewTarifHead(null);

  // Indicateur de chargement permanent de l'onglet : coupe le chargement des cadres imbriques restes incomplets (voir arreterCadresBloques).
  useEffect(() => {
    const minuteries = DELAIS_ARRET_CADRES_MS.map((delai) => window.setTimeout(() => arreterCadresBloques(document), delai));
    return () => minuteries.forEach((m) => window.clearTimeout(m));
  }, []);

  // L'iframe de l'exemple n'est montee qu'une fois le theme clair pose : le site type lit cette cle au chargement.
  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_THEME_EXEMPLE, "light");
    } catch {
      /* stockage indisponible : le site type retombe sur la preference du navigateur */
    }
    setThemePose(true);
  }, []);

  const base = `/preview/${prospect.slug}/${secret}`;
  const nouveau = prospect.rendu === "nouveau";

  return (
    <div className={nouveau ? "pu pt nv" : "pu pt"}>
      <a className="skip-link" href="#main-content">
        Aller au contenu principal
      </a>
      <header className="top">
        <div className="wrap">
          <span className="brand-name">{prospect.projectName}</span>
        </div>
      </header>

      <main className="wrap" id="main-content">
        <h1>Trois points de départ, à vous de décider de la suite</h1>
        <p className="principe">
          Vous trouverez ci-dessous le premier design déjà envoyé puis deux nouvelles propositions qui reprennent les informations de votre site actuel.
        </p>
        <p className="principe">
          Vous souhaitez un rendu entièrement personnalisé ? Je vous propose de reprendre les éléments qui vous intéressent dans ces designs, de recueillir vos idées et vos besoins afin d'aboutir ensemble à une proposition unique, à l'image de votre club et de vos adhérents.
        </p>

        <ul className="duo">
          <li>
            <div className="prop">
              <h2>Proposition générale, le premier style</h2>
              {themePose && <Apercu url={URL_EXEMPLE} titre="Aperçu de la proposition générale" decoratif={false} largeurTel={largeurTel} largeurPc={largeurPc} />}
            </div>
          </li>
        </ul>

        <ul className="duo deux">
          {([1, 2] as const).map((n) => {
            const url = `${base}/V1/P${n}/`;
            return (
              <li key={n}>
                <div className="prop">
                  <h2>{n === 1 ? "Un deuxième style" : "Un troisième style"}</h2>
                  <Apercu url={url} titre={`Aperçu de la proposition ${n}`} decoratif numero={n} largeurTel={largeurTel} largeurPc={largeurPc} />
                  <a className="btn" href={url} target="_blank" rel="noopener">
                    Ouvrir la proposition {n}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="tarif-ligne actions">
          <a className="btn btn-tarif" href={`${base}/tarif`}>
            Voir le tarif
          </a>
        </div>

        {nouveau && (
          <>
            <h2 className="etapes-titre">La suite</h2>
            <ol className="etapes">
              {ETAPES_TROIS.map((texte) => (
                <li key={texte}>
                  <span>{texte}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </main>

      <TarifCredit sansLinkedin={nouveau} />
    </div>
  );
}
