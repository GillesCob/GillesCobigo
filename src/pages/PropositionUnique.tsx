import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { adapterAuTelephone } from "@/lib/apercuTelephone";
import TarifCredit from "@/components/preview/tarif/TarifCredit";
import { useDemandeProposition } from "@/hooks/useDemandeProposition";
import { usePreviewFavicon } from "@/hooks/usePreviewFavicon";
import { usePreviewTarifHead } from "@/hooks/usePreviewTarifHead";
import { usePreviewTitle } from "@/hooks/usePreviewTitle";
import { ETAPES_UNE } from "@/lib/entreeEtapes";
import { NICHES_PROPOSITION, type INicheProposition, type NicheProposition } from "@/lib/propositionNiches";
import { lireNouveauRendu, lireVersionLien, MESSAGE_ECHEC, MESSAGE_LIEN_INVALIDE } from "@/lib/propositionUnique";
import "./PropositionUnique.css";
import "./PropositionNouveau.css";

const LIBELLE_BOUTON = "Oui, construisez mes deux propositions";
const LIBELLE_ENVOYEE = "Demande envoyée";

/** Cadre « version telephone » (390 px, 375 px pour les centres equestres) : meme exemple, ouvert dans un nouvel onglet par le clic sur le telephone de l'apercu. */
const URL_CADRE_TELEPHONE = "/cadre-telephone.html";

/**
 * Apercu de l'exemple (maquette S-1034, reprise de l'ecran « Un site à votre image » de la S-1071) : cadre ordinateur (iframe a
 * 1440 px mise a l'echelle ; a 1280 px les designs 2, 3 et 4 affichent le hamburger au lieu de la barre de menu) et, des 420 px de large, cadre telephone (390 px) en bas a droite, a cheval sur son bord. Sous 420 px,
 * un seul cadre, deja au format telephone.
 */
function Apercu({ pret, niche }: { pret: boolean; niche: INicheProposition }) {
  const { urlExemple, imagePc, imageTel, largeurTelephone: lt } = niche;
  const bloc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bloc.current;
    const pc = el?.querySelector<HTMLElement>(".apercu");
    const tel = el?.querySelector<HTMLElement>(".apercu-tel");
    const fPc = pc?.querySelector<HTMLElement>("img");
    const fTel = tel?.querySelector<HTMLElement>("img");
    if (!el || !pc || !tel || !fPc) return;
    function ajuster() {
      if (!el || !pc || !tel || !fPc) return;
      const telephone = adapterAuTelephone(el);
      const C = el.clientWidth;
      const large = !telephone && C >= 420;
      el.classList.toggle("avec-tel", large);
      // Images (14/12) : sous 420 px, l'image telephone sert de cadre unique.
      if (fPc instanceof HTMLImageElement) {
        const voulu = large ? imagePc : imageTel;
        if (fPc.getAttribute("src") !== voulu) fPc.setAttribute("src", voulu);
      }
      if (!large) {
        const s = (C - 16) / lt;
        fPc.style.width = `${lt}px`;
        fPc.style.height = "800px";
        fPc.style.transform = `scale(${s})`;
        pc.style.width = "";
        pc.style.height = `${Math.round(800 * s) + 16}px`;
        return;
      }
      const sp = (C - 16) / 1440;
      pc.style.width = `${C}px`;
      pc.style.height = `${Math.round(800 * sp) + 16}px`;
      fPc.style.width = "1440px";
      fPc.style.height = "800px";
      fPc.style.transform = `scale(${sp})`;
      const W = Math.round(C * 0.22);
      const H = Math.round((W * 800) / lt);
      const st = (W - 12) / lt;
      const marge = document.documentElement.clientWidth - el.getBoundingClientRect().right - 8;
      tel.style.right = `${-Math.max(0, Math.min(Math.round(C * 0.1), marge))}px`;
      tel.style.width = `${W}px`;
      tel.style.height = `${H}px`;
      if (fTel) {
        fTel.style.width = `${lt}px`;
        fTel.style.height = `${Math.round((H - 12) / st)}px`;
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
  }, [pret, lt, imagePc, imageTel]);

  const hrefTelephone = `${URL_CADRE_TELEPHONE}?url=${encodeURIComponent(`${window.location.origin}${urlExemple}`)}&l=${lt}`;
  return (
    <div ref={bloc} className="duo-apercu">
      <a className="apercu" href={urlExemple} target="_blank" rel="noopener" aria-label="Ouvrir l'exemple de site dans un nouvel onglet">
        <img src={imagePc} alt="" width={1440} height={800} decoding="async" />
      </a>
      <a className="apercu-tel" href={hrefTelephone} target="_blank" rel="noopener" aria-label="Ouvrir l'exemple de site en version téléphone dans un nouvel onglet">
        <img src={imageTel} alt="" width={lt} height={800} decoding="async" />
      </a>
    </div>
  );
}

/**
 * Page d'entree d'une seule proposition (/proposition?club=<slug>&nom=<nom>, maquette S-1034) : le nom du club vient de l'URL et
 * n'est jamais injecte en HTML, seulement affiche comme texte. Le bouton envoie la demande a Gilles (un seul envoi par session).
 */
export default function PropositionUnique({ niche = "echecs" }: { niche?: NicheProposition }) {
  const config = NICHES_PROPOSITION[niche];
  const { search } = useLocation();
  const { parametres, etat, lienInvalide, honeypot, setHoneypot, soumettre } = useDemandeProposition(search, config);
  const [themePose, setThemePose] = useState(false);
  usePreviewTitle(`${parametres.nom} | Un exemple de site`);
  usePreviewFavicon("/images/favicon.png");
  usePreviewTarifHead(null);

  // L'iframe n'est montee qu'une fois le theme clair pose : le site type lit cette cle au chargement.
  useEffect(() => {
    try {
      window.localStorage.setItem(config.cleTheme, "light");
    } catch {
      /* stockage indisponible : le site type retombe sur la preference du navigateur */
    }
    setThemePose(true);
  }, [config]);

  const nouveau = lireNouveauRendu(search);
  const envoye = etat === "envoye";
  const libelle = envoye ? LIBELLE_ENVOYEE : LIBELLE_BOUTON;
  const lienTarif = new URLSearchParams();
  if (parametres.club !== "") lienTarif.set("club", parametres.club);
  if (parametres.nomFourni) lienTarif.set("nom", parametres.nom);
  const versionLien = lireVersionLien(search);
  if (versionLien !== null) lienTarif.set("v", versionLien);
  const hrefTarif = lienTarif.size > 0 ? `${config.chemin}/tarif?${lienTarif.toString()}` : `${config.chemin}/tarif`;
  const alerte = lienInvalide ? MESSAGE_LIEN_INVALIDE : etat === "echec" ? MESSAGE_ECHEC : "";

  return (
    <div className={nouveau ? "pu nv" : "pu"}>
      <a className="skip-link" href="#main-content">
        Aller au contenu principal
      </a>
      <header className="top">
        <div className="wrap">
          <span className="brand-name">{parametres.nom}</span>
        </div>
      </header>

      <main className="wrap" id="main-content">
        <h1>{config.titre}</h1>
        <p className="principe">{config.principe}</p>

        <ul className="duo solo">
          <li>
            <div className="prop">
              <Apercu pret={themePose} niche={config} />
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

        {nouveau && (
          <>
            <h2 className="etapes-titre">La suite</h2>
            <ol className="etapes">
              {ETAPES_UNE.map((texte) => (
                <li key={texte}>
                  <span>{texte}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </main>

      <TarifCredit sansLinkedin />
    </div>
  );
}
