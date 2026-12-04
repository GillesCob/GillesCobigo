import { useEffect, useRef, useState } from "react";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import type { IPreviewProject } from "@/data/previewProjects";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import "./PropositionUnique.css";
import "./PreviewEntreeTrois.css";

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
}

/**
 * Apercu : l'iframe est rendue a 1280 px (390 px sous 420 px de large) puis mise a l'echelle de son cadre
 * (hauteurs 800 et 560 px de la maquette S-1055, meme calcul que PreviewEntree et PropositionUnique).
 */
function Apercu({ url, titre, decoratif, numero }: IApercuProps) {
  const cadre = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const bloc = cadre.current;
    const frame = bloc?.querySelector("iframe");
    if (!bloc || !frame) return;
    function ajuster() {
      if (!bloc || !frame) return;
      const large = bloc.clientWidth >= 420;
      const w = large ? 1280 : 390;
      const h = large ? 800 : 560;
      const s = bloc.clientWidth / w;
      frame.style.width = `${w}px`;
      frame.style.height = `${h}px`;
      frame.style.transform = `scale(${s})`;
      bloc.style.height = `${Math.round(h * s)}px`;
    }
    ajuster();
    window.addEventListener("resize", ajuster);
    const obs = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(ajuster);
    obs?.observe(bloc);
    return () => {
      window.removeEventListener("resize", ajuster);
      obs?.disconnect();
    };
  }, [url]);

  const marque = numero === undefined ? {} : { "data-prop": numero };
  return decoratif ? (
    <a ref={cadre} className="apercu" href={url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" {...marque}>
      <iframe src={url} title={titre} tabIndex={-1} loading="lazy" aria-hidden="true" {...{ inert: "" }} />
    </a>
  ) : (
    <a ref={cadre} className="apercu" href={url} target="_blank" rel="noopener" aria-label="Ouvrir l'exemple de site dans un nouvel onglet">
      <iframe src={url} title={titre} tabIndex={-1} loading="lazy" aria-hidden="true" />
    </a>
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
  usePreviewFavicon("/images/favicon.png");
  usePreviewTarifHead(null);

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

  return (
    <div className="pu pt">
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
              {themePose && <Apercu url={URL_EXEMPLE} titre="Aperçu de la proposition générale" decoratif={false} />}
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
                  <Apercu url={url} titre={`Aperçu de la proposition ${n}`} decoratif numero={n} />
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
      </main>

      <TarifCredit />
    </div>
  );
}
