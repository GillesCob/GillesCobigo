import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import {
  AR_INCLUDED,
  AR_PRICE,
  DOMAIN_PRICE_YEAR,
  START_PRICE,
  SUBSCRIPTION_PRICE_YEAR,
  eur,
} from "@/lib/tarifPricing";
import type { ITarifOptions } from "@/hooks/useTarifOptions";
import type { StatutParrainage } from "@/hooks/useParrainage";

type Bulle = "AR" | "Domaine" | "Abo";

const DOMAINE_COMPREND = [
  "Hébergement de votre site sur mon serveur",
  "Achat ou transfert de votre adresse web si vous en avez déjà une",
  "Configuration",
  "Renouvellement chaque année",
  "Mises à jour techniques",
];

const ABO_COMPREND = [
  "Mise en ligne de votre site",
  "Gestion de votre adresse web, de l'achat ou du transfert au renouvellement, avec configuration et mises à jour",
  "Modifications du contenu à votre demande (texte, événement, article)",
];

const MESSAGES_PARRAINAGE: Record<StatutParrainage, (remisePct: number) => string> = {
  repos: () => "",
  verification: () => "Vérification du code…",
  valide: (pct) => `Code appliqué : -${pct} % sur la création de votre site.`,
  invalide: () => "Ce code n'est pas valide. Vérifiez-le ou laissez le champ vide.",
  injoignable: () => "Impossible de vérifier le code pour le moment : le prix affiché est le prix normal. Réessayez dans un instant.",
};

function ListeBulle({ items }: { items: string[] }) {
  return (
    <span className="b-lst" role="list">
      {items.map((item) => (
        <span className="b-li" role="listitem" key={item}>
          <span className="puce" />
          <span>{item}</span>
        </span>
      ))}
    </span>
  );
}

/** Carte du forfait : contenu, options, totaux et bouton « Ça m'intéresse » (maquette S-203 du 29/11, montants de lib/tarifPricing). */
export default function TarifOfferCard({ options, onInterested, arIncluded = AR_INCLUDED }: { options: ITarifOptions; onInterested: () => void; arIncluded?: number }) {
  const { withSubscription, subscriptionActive, domainActive, today, yearly, toggleDomain, toggleSubscription, parrainage, creationDiscount, creationPrice } = options;
  const remise = creationDiscount > 0 && parrainage.code !== null;
  // Une seule bulle ouverte a la fois, fermee par un clic n'importe ou ailleurs ou par Echap (le focus revient sur son bouton).
  const [open, setOpen] = useState<Bulle | null>(null);
  const buttons = useRef<Partial<Record<Bulle, HTMLButtonElement | null>>>({});

  useEffect(() => {
    if (open === null) return;
    const close = () => setOpen(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      buttons.current[open]?.focus();
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle(name: Bulle) {
    return (e: MouseEvent) => {
      e.stopPropagation();
      setOpen((current) => (current === name ? null : name));
    };
  }
  const stop = (e: MouseEvent) => e.stopPropagation();
  const register = (name: Bulle) => (el: HTMLButtonElement | null) => {
    buttons.current[name] = el;
  };

  return (
    <div className="carte">
      <p className="lib">Forfait de base de création d'un site web</p>
      <p className="prix">
        {remise ? (
          <>
            {"à partir de "}
            <del aria-label={`prix normal ${eur(START_PRICE)}`}>{eur(START_PRICE)}</del>{" "}
            <span data-testid="prix-remise">{eur(creationPrice)}</span>
          </>
        ) : (
          `à partir de ${eur(START_PRICE)}`
        )}
      </p>

      <p className="lib">Comprend :</p>
      <ul className="compris">
        <li>
          <span className="puce" />
          <span className="txt">Votre site</span>
        </li>
        <li>
          <span className="puce" />
          <span className="txt">
            <span>{`${arIncluded} allers-retours pour faire évoluer votre site à partir de vos remarques`}</span>
            <button
              type="button"
              className="info"
              ref={register("AR")}
              aria-label="Comment ça se passe concrètement ?"
              aria-expanded={open === "AR"}
              onClick={toggle("AR")}
            >
              ⓘ
            </button>
            {open === "AR" && (
              <span className="bulle" onClick={stop}>
                Par écrit, vous listez les modifications que vous souhaitez apporter sur la version en cours : rédaction de
                contenu, insertion d'image, modification du design… Tout est personnalisable à la carte !
                <br />
                <br />
                Les corrections sont appliquées puis mises à jour dans la version suivante.
              </span>
            )}
          </span>
        </li>
        <li>
          <span className="puce" />
          <span className="txt">Mise en ligne</span>
        </li>
      </ul>

      <p className="opt-titre">Options</p>

      <div className="opt-wrap">
        <label className="opt avec-i">
          <input type="checkbox" checked={domainActive} onChange={(e) => toggleDomain(e.target.checked)} />
          <span className="case" aria-hidden="true">
            <Check strokeWidth={3} />
          </span>
          <span className="corps-opt">
            <span className="t">
              Hébergement et gestion de votre nom de domaine
              <span className={subscriptionActive ? "inclus" : undefined}>
                {subscriptionActive ? ", inclus dans l'abonnement" : `, +${eur(DOMAIN_PRICE_YEAR)} par an`}
              </span>
            </span>
            {open === "Domaine" && (
              <span className="bulle domaine" onClick={stop}>
                <span className="b-intro">Cette option comprend :</span>
                <ListeBulle items={DOMAINE_COMPREND} />
                <span className="b-fin">Vous restez propriétaire de votre adresse web.</span>
              </span>
            )}
          </span>
        </label>
        <button
          type="button"
          className={`i-btn${open === "Domaine" ? " actif" : ""}`}
          ref={register("Domaine")}
          aria-label="Que comprend l'hébergement et la gestion du nom de domaine ?"
          aria-expanded={open === "Domaine"}
          onClick={toggle("Domaine")}
        >
          ⓘ
        </button>
      </div>

      <div className="opt-wrap">
        <label className="opt avec-i">
          <input type="checkbox" checked={withSubscription} onChange={(e) => toggleSubscription(e.target.checked)} />
          <span className="case" aria-hidden="true">
            <Check strokeWidth={3} />
          </span>
          <span className="corps-opt">
            <span className="t">{`Abonnement annuel, ${eur(SUBSCRIPTION_PRICE_YEAR)} par an`}</span>
            <span className="sous">inclut l'hébergement et la gestion du nom de domaine</span>
            {open === "Abo" && (
              <span className="bulle abo" onClick={stop}>
                <span className="b-intro">L'abonnement comprend :</span>
                <ListeBulle items={ABO_COMPREND} />
              </span>
            )}
          </span>
        </label>
        <button
          type="button"
          className={`i-btn${open === "Abo" ? " actif" : ""}`}
          ref={register("Abo")}
          aria-label="Que comprend l'abonnement annuel ?"
          aria-expanded={open === "Abo"}
          onClick={toggle("Abo")}
        >
          ⓘ
        </button>
      </div>

      <div className="parrain">
        <label className="parrain-l" htmlFor="tarif-parrainage">
          Code de parrainage <span className="fac">(facultatif)</span>
        </label>
        <div className="parrain-ligne">
          <input
            id="tarif-parrainage"
            className="parrain-champ"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            aria-describedby="tarif-parrainage-msg"
            aria-invalid={parrainage.statut === "invalide"}
            value={parrainage.input}
            onChange={(e) => parrainage.setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              parrainage.appliquer();
            }}
          />
          <button
            type="button"
            className="btn btn-sec parrain-btn"
            disabled={parrainage.statut === "verification" || parrainage.input.trim() === ""}
            onClick={parrainage.appliquer}
          >
            Appliquer
          </button>
        </div>
        <p id="tarif-parrainage-msg" className="parrain-msg" data-statut={parrainage.statut} role="status">
          {MESSAGES_PARRAINAGE[parrainage.statut](parrainage.remisePct)}
        </p>
      </div>

      <div className="totaux" aria-live="polite">
        <div className="total">
          <span className="l">À payer aujourd'hui</span>
          <span className="m" data-testid="total-aujourdhui">{eur(today)}</span>
        </div>
        {yearly > 0 && (
          <div className="total suite">
            <span className="l">Ensuite, chaque année</span>
            <span className="m" data-testid="total-annuel">{eur(yearly)}</span>
          </div>
        )}
      </div>

      <ul className="detail">
        <li>
          <span className="puce" />
          <span className="n">{`Site, ${arIncluded} allers-retours et mise en ligne`}</span>
          <span className="p">
            {remise ? (
              <>
                <del aria-label={`prix normal ${eur(START_PRICE)}`}>{eur(START_PRICE)}</del> {eur(creationPrice)}
              </>
            ) : (
              eur(START_PRICE)
            )}
          </span>
        </li>
        {remise && (
          <li>
            <span className="puce" />
            <span className="n">{`Code ${parrainage.code} : -${parrainage.remisePct} % sur la création`}</span>
          </li>
        )}
        {domainActive && (
          <li>
            <span className="puce" />
            <span className="n">Hébergement et gestion du nom de domaine</span>
            <span className="p">{`${eur(DOMAIN_PRICE_YEAR)} par an`}</span>
          </li>
        )}
        {subscriptionActive && (
          <li>
            <span className="puce" />
            <span className="n">Abonnement annuel (hébergement, nom de domaine et modifications du contenu)</span>
            <span className="p">{`${eur(SUBSCRIPTION_PRICE_YEAR)} par an`}</span>
          </li>
        )}
      </ul>

      <p className="note">
        Tout aller-retour supplémentaire (nouvelle version du site) : <span>{`${AR_PRICE} €`}</span>.
      </p>
      <p className="note-s">Évolution plus importante (vente en ligne...) : devis à part.</p>
      <p className="note-s">
        <a href="/cgv-boutiques" target="_blank" rel="noopener noreferrer">
          Voir les conditions générales complètes
        </a>
      </p>

      <button type="button" className="btn btn-cta" onClick={onInterested}>
        Ça m'intéresse, on en parle <ArrowRight />
      </button>
    </div>
  );
}
