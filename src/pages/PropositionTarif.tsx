import { useMemo, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";
import TarifAsideCards from "@/components/preview/tarif/TarifAsideCards";
import TarifContactDialog from "@/components/preview/tarif/TarifContactDialog";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import TarifOfferCard from "@/components/preview/tarif/TarifOfferCard";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import { useCharteTheme } from "@/hooks/useCharteTheme";
import { useTarifOptions } from "@/hooks/useTarifOptions";
import { CHARTE_DARK_VARS, resolveTarifTheme } from "@/lib/previewTarif";
import { NICHES_PROPOSITION, type NicheProposition } from "@/lib/propositionNiches";
import { lireArInclus, lireVersionLien, lireParametres, PROPOSITION_TARIF_THEME } from "@/lib/propositionUnique";
import "./PreviewTarif.css";

/**
 * Page de prix de /proposition/tarif?club=<slug>&nom=<nom> : meme page que PreviewTarif (memes composants, meme CSS, memes textes),
 * sans prospect ni secret. Le nom vient de l'URL (nettoye par lireParametres, affiche comme texte), la palette est celle par defaut
 * de la page de prix avec l'accent de /proposition (PROPOSITION_TARIF_THEME), aucun suivi de funnel (pas de slug de prospect connu). Le JSX de TarifPage (PreviewTarif.tsx) est reproduit a
 * l'identique : toute modification de la page de prix d'origine doit etre repercutee ici (un test compare les deux rendus).
 */
export default function PropositionTarif({ niche = "echecs" }: { niche?: NicheProposition }) {
  const { chemin, nomRepli } = NICHES_PROPOSITION[niche];
  const { search } = useLocation();
  const { club, nom, nomFourni } = lireParametres(search, nomRepli);
  const theme = useMemo(() => resolveTarifTheme(PROPOSITION_TARIF_THEME), []);
  const { theme: mode, toggle: toggleMode } = useCharteTheme();
  const dark = mode === "dark";
  const cssVars = (dark ? { ...theme.cssVars, ...CHARTE_DARK_VARS } : theme.cssVars) as CSSProperties;
  const options = useTarifOptions();
  const [openSignal, setOpenSignal] = useState(0);
  usePreviewTitle(`${nom} | Tarif`);
  usePreviewFavicon("/images/favicon.png");
  usePreviewTarifHead(theme.fontsUrl);

  const retour = new URLSearchParams();
  if (club !== "") retour.set("club", club);
  if (nomFourni) retour.set("nom", nom);
  // La version du lien (?v=) est conservee au retour : sans elle, la page de depart perdrait son bloc « La suite ».
  const versionLien = lireVersionLien(search);
  if (versionLien !== null) retour.set("v", versionLien);

  function openDialog() {
    setOpenSignal((n) => n + 1);
  }

  return (
    <div className="pt" style={cssVars} data-theme={mode}>
      <header className="top">
        <div className="wrap">
          <span>
            <span className="brand-name">{nom}</span>
            {theme.tagline !== null && <span className="brand-sub">{theme.tagline}</span>}
          </span>
          <button
            type="button"
            className="theme-toggle"
            aria-pressed={dark}
            aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
            onClick={toggleMode}
          >
            <svg className="i-lune" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
            <svg className="i-soleil" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </button>
        </div>
      </header>

      <main className="wrap" id="tarif">
        <div className="nav-haut">
          <a className="btn btn-sec" href={retour.size > 0 ? `${chemin}?${retour.toString()}` : chemin}>
            <span aria-hidden="true">←</span> Retour à vos deux propositions
          </a>
        </div>

        <h1>Le tarif</h1>

        <div className="grille">
          <TarifOfferCard options={options} onInterested={openDialog} arIncluded={lireArInclus(search)} />
          <TarifAsideCards />
        </div>
      </main>

      <TarifCredit dark={dark} />

      <TarifContactDialog projectName={nom} club={club} options={options} openSignal={openSignal} cssVars={cssVars} />
    </div>
  );
}
