import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import { useDemandeProposition } from "@/hooks/useDemandeProposition";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import { MESSAGE_ECHEC, MESSAGE_LIEN_INVALIDE } from "@/lib/propositionUnique";
import "./PropositionUnique.css";

/** Exemple de site (copie statique de S-465, Design 3) servi par public/exemple-club-echecs, palette Ocean clair. */
const URL_EXEMPLE = "/exemple-club-echecs/designs-niches/echecs/cours-loisirs.html?palette=ocean";
/** Cle de theme du site type : posee a « light » avant le chargement de l'iframe (meme origine). */
const CLE_THEME_EXEMPLE = "demo-echecs-cours-theme";
const LIBELLE_BOUTON = "Oui, construisez mes deux propositions";
const LIBELLE_ENVOYEE = "Demande envoyée";

/**
 * Apercu de l'exemple : l'iframe est rendue a 1280 px (390 px sous 420 px de large) puis mise a l'echelle de son cadre
 * (copie de Apercu() de PreviewEntree.tsx, hauteurs 800 et 560 px de la maquette S-1034).
 */
function Apercu({ pret }: { pret: boolean }) {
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
  }, [pret]);

  return (
    <a ref={cadre} className="apercu" href={URL_EXEMPLE} target="_blank" rel="noopener" aria-label="Ouvrir l'exemple de site dans un nouvel onglet">
      {pret && <iframe src={URL_EXEMPLE} title="Aperçu de l'exemple de site" tabIndex={-1} loading="lazy" aria-hidden="true" />}
    </a>
  );
}

/**
 * Page d'entree d'une seule proposition (/proposition?club=<slug>&nom=<nom>, maquette S-1034) : le nom du club vient de l'URL et
 * n'est jamais injecte en HTML, seulement affiche comme texte. Le bouton envoie la demande a Gilles (un seul envoi par session).
 */
export default function PropositionUnique() {
  const { search } = useLocation();
  const { parametres, etat, lienInvalide, honeypot, setHoneypot, soumettre } = useDemandeProposition(search);
  const [themePose, setThemePose] = useState(false);
  usePreviewTitle(`${parametres.nom} | Un exemple de site`);
  usePreviewFavicon("/images/favicon.png");
  usePreviewTarifHead(null);

  // L'iframe n'est montee qu'une fois le theme clair pose : le site type lit cette cle au chargement.
  useEffect(() => {
    try {
      window.localStorage.setItem(CLE_THEME_EXEMPLE, "light");
    } catch {
      /* stockage indisponible : le site type retombe sur la preference du navigateur */
    }
    setThemePose(true);
  }, []);

  const envoye = etat === "envoye";
  const libelle = envoye ? LIBELLE_ENVOYEE : LIBELLE_BOUTON;
  const lienTarif = new URLSearchParams();
  if (parametres.club !== "") lienTarif.set("club", parametres.club);
  if (parametres.nomFourni) lienTarif.set("nom", parametres.nom);
  const hrefTarif = lienTarif.size > 0 ? `/proposition/tarif?${lienTarif.toString()}` : "/proposition/tarif";
  const alerte = lienInvalide ? MESSAGE_LIEN_INVALIDE : etat === "echec" ? MESSAGE_ECHEC : "";

  return (
    <div className="pu">
      <a className="skip-link" href="#main-content">
        Aller au contenu principal
      </a>
      <header className="top">
        <div className="wrap">
          <span className="brand-name">{parametres.nom}</span>
        </div>
      </header>

      <main className="wrap" id="main-content">
        <h1>Voici à quoi peut ressembler le site d'un club d'échecs</h1>
        <p className="principe">
          Cet exemple vous montre ce que je peux construire pour un club. Si vous le souhaitez, je réalise gratuitement deux propositions à partir des informations de votre site actuel, pour que vous voyiez concrètement ce que le vôtre pourrait devenir.
        </p>

        <ul className="duo solo">
          <li>
            <div className="prop">
              <Apercu pret={themePose} />
            </div>
          </li>
        </ul>

        <form className="tarif-ligne actions" onSubmit={soumettre} noValidate>
          <div className="piege" aria-hidden="true">
            <label>
              Ne pas remplir ce champ
              <input type="text" name="site_web" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
            </label>
          </div>
          <button type="submit" className="btn" disabled={lienInvalide || etat === "envoi" || envoye}>
            {libelle}
          </button>
          <a className="btn btn-tarif" href={hrefTarif}>
            Voir le tarif
          </a>
        </form>
        <div className="statut-zone">
          <p className="sr-only" role="status">
            {envoye ? LIBELLE_ENVOYEE : ""}
          </p>
          {alerte !== "" && (
            <p className="statut" role="alert">
              {alerte}
            </p>
          )}
        </div>
      </main>

      <TarifCredit sansLinkedin />
    </div>
  );
}
