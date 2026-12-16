import { useEffect } from "react";
import { Link } from "react-router-dom";
import { DOMAIN_PRICE_YEAR, SUBSCRIPTION_PRICE_YEAR, START_PRICE, eur } from "@/lib/tarifPricing";

// Page publique des CGV du flux "Boutiques" (prospection a froid de commerces locaux, cf
// Projets/Boutiques/ dans le vault). Contenu porte depuis le mockup de reference
// _templates/cgv-template-v1.html (vault), source de verite pour toute evolution future (cf
// Moi/regle-portage-mockup-prod.md section 6) : ne jamais modifier ce fichier directement sans
// passer par le mockup d'abord.
// Layout bare (pas de navbar/footer du portfolio), meme traitement que /cas-client et /preview,
// cf App.tsx isBareLayout. Theme force clair (themeStore.ts, isProspectFacing), aucun bouton de
// bascule sur cette page (20/08, alignee sur le mockup).

// Tarif (decision du 16/12/2026, remplace celle du 25/11) : 5 allers-retours inclus (V1 a V5, V0 = version
// gratuite envoyee) et la mise en ligne, a partir de 230€ (prix de depart global, START_PRICE). Les 5
// allers-retours sont valables jusqu'a la mise en ligne : ceux non utilises sont perdus, sans report ni
// remboursement, et plus de scenario d'arret en cours de projet.
// Aller-retour supplementaire (au-dela de 5) ou modification apres la mise en ligne : 90€, sans plafond ni palier.
// Nombre d'allers-retours propre a cette page : lib/tarifPricing (AR_INCLUDED, 2) reste celui des pages deja envoyees aux prospects.
// Niveaux 2 (domaine, 20€/an) et 3 (abonnement, 120€/an) : montants lus dans lib/tarifPricing (chiffres-source.json),
// non cumulables, memes valeurs que la page de prix S-203. Contenu de l'abonnement repris du modele eco du 29/11
// (point M) et de la clause d'usage raisonnable du brouillon de CGV (article 8 du brouillon).
const BASE_TOTAL = START_PRICE;
const AR_INCLUS = 5;

export default function CGVBoutiques() {
  // Scroll vers l'ancre au chargement (20/08, lien depuis la checklist "Appel" de
  // Boutiques/suivi.html vers /cgv-boutiques#remboursement) : sur une navigation complete
  // (nouvel onglet), le scroll natif du navigateur tente de s'executer avant que React ait
  // peint le DOM, donc rate sa cible. Meme pattern que Home.tsx (scrollIntoView differe apres
  // un court delai plutot que de compter sur le scroll natif).
  // Mise en surbrillance temporaire du titre de la section ciblee (portee le 20/08 depuis
  // _templates/cgv-template-v1.html, seule reference jusqu'ici : le lien "Confidentialite" du
  // bandeau bas des propositions pointe vers /cgv-boutiques#donnees-confidentialite, cette
  // animation n'existait que sur le mockup). Delai de 500ms apres le scroll (pas de callback
  // natif sur scrollIntoView smooth) pour laisser le temps a l'animation de scroll de se
  // terminer avant de declencher le grossissement. Cible le h2 de la section, pas la section
  // entiere (precise par Gilles). Classe retiree a la fin de l'animation (animationend), pour
  // rester rejouable si le hash change a nouveau sans recharger la page.
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    let highlightTimeout: ReturnType<typeof setTimeout> | undefined;
    const scrollTimeout = setTimeout(() => {
      const el = document.getElementById(hash);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      const title = el.querySelector("h2");
      if (!title) return;
      highlightTimeout = setTimeout(() => {
        title.classList.add("cgv-highlight");
        title.addEventListener(
          "animationend",
          function onEnd() {
            title.classList.remove("cgv-highlight");
          },
          { once: true },
        );
      }, 500);
    }, 100);
    return () => {
      clearTimeout(scrollTimeout);
      clearTimeout(highlightTimeout);
    };
  }, []);

  const levels = [
    { label: "1. Création seule, sans option", today: BASE_TOTAL, detail: "", yearly: 0 },
    {
      label: "2. Option : hébergement et gestion de votre nom de domaine par le prestataire",
      today: BASE_TOTAL + DOMAIN_PRICE_YEAR,
      detail: ` (${eur(BASE_TOTAL)} + ${eur(DOMAIN_PRICE_YEAR)})`,
      yearly: DOMAIN_PRICE_YEAR,
    },
    {
      label: "3. Option : abonnement annuel (hébergement, nom de domaine et modifications de contenu)",
      today: BASE_TOTAL + SUBSCRIPTION_PRICE_YEAR,
      detail: ` (${eur(BASE_TOTAL)} + ${eur(SUBSCRIPTION_PRICE_YEAR)})`,
      yearly: SUBSCRIPTION_PRICE_YEAR,
    },
  ];

  return (
    <div className="min-h-dvh bg-background flex flex-col relative">
      <div className="flex-1 px-6 md:px-12 py-14 md:py-20">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Conditions générales de vente</h1>
          <p className="text-sm text-muted-foreground mb-10">Création de site vitrine pour associations et professionnels locaux</p>

          <div className="space-y-8 text-sm text-foreground/90 leading-relaxed">
            <section>
              <h2 className="text-base font-semibold text-foreground mb-2">1. Prestation</h2>
              <p className="mb-2">Le prestataire est Gilles Cobigo, SIRET 940 452 816 00017.</p>
              <p>La prestation est la création d'un site vitrine one page, en HTML, CSS et JavaScript. Elle comprend :</p>
              <ul className="list-disc list-outside pl-5 space-y-1 mt-2">
                <li>la création du site</li>
                <li>la V0 (deux propositions réalisées gratuitement avant tout engagement)</li>
                <li>{AR_INCLUS} allers-retours*, de la V1 à la V5, pour aller jusqu'au site que vous souhaitez</li>
                <li>la mise en ligne</li>
                <li>un site qui vous appartient, avec l'export complet de son code pour le faire reprendre par la personne de votre choix</li>
                <li>une notice (README) qui accompagne le code</li>
                <li>la correction gratuite, sans limite de durée, de tout ce qui devait fonctionner au moment de la mise en ligne du site</li>
              </ul>
              <p className="text-xs text-muted-foreground mt-3">
                * Un aller-retour consiste à lister par écrit les modifications souhaitées sur la version
                en cours. Elles sont appliquées dans la version suivante (V1 après le premier
                aller-retour, V2 après le deuxième, et ainsi de suite jusqu'à la V5). Une version peut proposer plusieurs variations à
                comparer (couleurs, polices). Cela reste un seul aller-retour.{" "}
                <Link to="/cas-client/v1" target="_blank" rel="noopener" className="underline hover:text-foreground">
                  Voir un exemple d'allers-retours
                </Link>
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-foreground mb-2">2. Tarifs</h2>
              <ul className="list-disc list-outside pl-5 space-y-1">
                <li>{`À partir de ${eur(BASE_TOTAL)} : la création du site, ${AR_INCLUS} allers-retours et la mise en ligne.`}</li>
                <li>Aller-retour supplémentaire, ou modification du site après la mise en ligne : 90€, sans plafond, sauf les modifications de contenu comprises dans l'abonnement annuel (article 5).</li>
                <li>{`Hébergement et gestion de votre nom de domaine par le prestataire : ${eur(DOMAIN_PRICE_YEAR)}/an, renouvellement et gestion technique compris.`}</li>
                <li>{`Abonnement annuel, optionnel : ${eur(SUBSCRIPTION_PRICE_YEAR)}/an (article 5).`}</li>
                <li>Gestion de votre nom de domaine par vos soins : toute demande technique fait l'objet d'un devis, à partir de 40€ (article 9).</li>
                <li>Toute évolution ou projet plus ambitieux : devis séparé.</li>
              </ul>
              <p className="text-xs text-muted-foreground mt-2">TVA non applicable, art. 293 B du CGI.</p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-foreground mb-2">3. Propriété et réversibilité du code</h2>
              <p>
                Le site vous appartient entièrement. Le nom de domaine est toujours enregistré à votre nom. Le
                code source reste hébergé sur un repository privé chez le prestataire. Un export complet du
                code vous est fourni dès la mise en ligne du site. Le prestataire reste disponible pour vous le
                renvoyer à tout moment par la suite.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-foreground mb-2">4. Nom de domaine</h2>
              <p>Deux possibilités existent pour votre nom de domaine.</p>
              <h3 className="font-semibold text-foreground mt-3">1. Vous gérez vous-même votre hébergement et votre nom de domaine</h3>
              <p className="mt-1">
                Vous gardez votre nom de domaine sur le site où vous l'avez acheté (votre registrar) et vous le
                gérez vous-même. Vous créez votre propre compte chez l'hébergeur de votre choix, selon le jeu
                d'instructions fourni par le prestataire, qui met votre site en ligne.
              </p>
              <p className="mt-2">
                Ensuite, vous êtes seul responsable de l'hébergement, du paramétrage de votre compte et du
                maintien de votre site dans le temps. Dans la limite permise par la loi, le prestataire décline
                toute responsabilité à ce sujet, sauf intervention demandée et rémunérée.
              </p>
              <p className="mt-2">Tout besoin technique est facturé conformément à l'article 2 (tarifs).</p>
              <h3 className="font-semibold text-foreground mt-3">2. Le prestataire héberge votre site et gère votre nom de domaine</h3>
              <p className="mt-1">
                Le forfait de l'article 2 couvre l'hébergement de votre site par le prestataire, le renouvellement
                du domaine et sa gestion technique.
              </p>
              <p className="mt-2">
                Il s'applique que le prestataire achète le domaine pour votre compte ou que vous le fassiez
                transférer chez lui.
              </p>
              <p className="mt-2">
                Ce forfait est facturé dès la première année, quelle que soit la date d'échéance de votre domaine.
              </p>
              <p className="mt-2">
                Si le prestataire achète le domaine pour votre compte, son renouvellement annuel est facturé avant
                chaque échéance (environ 2 mois à l'avance). Sans règlement à cette date, le domaine n'est pas
                renouvelé : le prestataire ne prend jamais en charge un renouvellement non payé.
              </p>
              <p className="mt-2">
                Si vous souhaitez transférer chez le prestataire un nom de domaine que vous avez déjà acheté, vous
                en faites vous-même la demande auprès du site où vous l'avez acheté (déverrouillage du domaine et
                code de transfert). Le prestataire vous accompagne pour réaliser ces démarches.
              </p>
            </section>

            <section id="abonnement">
              <h2 className="text-base font-semibold text-foreground mb-2">5. Abonnement annuel</h2>
              <p>
                L'abonnement annuel est optionnel : votre site peut être réalisé sans abonnement. Dans ce cas, toute
                modification du site après la mise en ligne est facturée conformément à l'article 2 (tarifs).
              </p>
              <p className="mt-2">{`L'abonnement coûte ${eur(SUBSCRIPTION_PRICE_YEAR)} par an. Il comprend :`}</p>
              <ul className="list-disc list-outside pl-5 space-y-1 mt-2">
                <li>l'hébergement de votre site par le prestataire</li>
                <li>
                  la gestion de votre nom de domaine, de l'achat ou du transfert au renouvellement, avec configuration
                  et mises à jour
                </li>
                <li>les modifications du contenu de votre site à votre demande (texte, événement, article)</li>
              </ul>
              <p className="mt-2">
                Les évolutions du site (nouvelle page, nouvelle fonctionnalité) ne sont pas comprises dans
                l'abonnement et font l'objet d'un devis.
              </p>
              <p className="mt-2">
                {`L'abonnement inclut l'hébergement et la gestion de votre nom de domaine : il ne se cumule pas avec le forfait de gestion du nom de domaine à ${eur(DOMAIN_PRICE_YEAR)} par an.`}
              </p>
              <p className="mt-2">
                La première année de l'abonnement est réglée avec la création du site. L'abonnement n'est pas reconduit
                tacitement : s'il est reconduit, il est facturé pour chaque année suivante.
              </p>
              <p className="mt-2">
                Sans reconduction à l'échéance, l'hébergement et la gestion de votre nom de domaine par le prestataire
                prennent fin.
              </p>
              <h3 className="font-semibold text-foreground mt-3">Usage raisonnable des modifications incluses</h3>
              <p className="mt-1">
                Les modifications de contenu incluses dans l'abonnement sont illimitées en principe. Toute demande
                abusive ou dépassant un usage normal peut être refusée ou facturée par le prestataire.
              </p>
            </section>

            <section id="remboursement">
              <h2 className="text-base font-semibold text-foreground mb-2">6. Durée et résiliation</h2>
              <p>
                {`Le forfait de création (${eur(BASE_TOTAL)}) est réglé à la signature. Il comprend la création du site, les ${AR_INCLUS} allers-retours (V1 à V5) et la mise en ligne : les ${AR_INCLUS} allers-retours sont inclus dans la création et ne se dissocient pas du forfait. Ils sont valables jusqu'à la mise en ligne : ceux qui n'ont pas été utilisés avant sont perdus, sans report ni remboursement.`}
              </p>
              <p className="mt-2">
                Chaque nouvel aller-retour demandé au-delà des 5 inclus, ou chaque modification du site après la
                mise en ligne, est facturé 90€, sauf les modifications de contenu comprises dans l'abonnement
                annuel (article 5).
              </p>
              <p className="mt-2 mb-4">Trois niveaux sont possibles. Les deux options ne se cumulent pas.</p>

              <table className="w-full text-sm mb-2">
                <thead>
                  <tr className="text-left text-muted-foreground border-b border-border">
                    <th className="font-medium py-1.5 pr-2">Niveau</th>
                    <th className="font-medium py-1.5 pr-2">À payer à la signature</th>
                    <th className="font-medium py-1.5">Ensuite, chaque année</th>
                  </tr>
                </thead>
                <tbody>
                  {levels.map((level) => (
                    <tr key={level.label} className="border-b border-border/60">
                      <td className="py-1.5 pr-2">{level.label}</td>
                      <td className="py-1.5 pr-2">{`${eur(level.today)}${level.detail}`}</td>
                      <td className="py-1.5">{eur(level.yearly)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer list-none text-foreground hover:underline">+ d'infos sur ce tableau</summary>
                <p className="mt-2">
                  {`La mise en ligne, comprise dans le forfait, correspond au déploiement technique, pas à une version de conception. Les ${eur(DOMAIN_PRICE_YEAR)} d'hébergement et de nom de domaine sont acquis dès la signature, indépendamment de la suite. La colonne « Ensuite, chaque année » vaut si l'option est reconduite (article 5).`}
                </p>
              </details>
            </section>

            <section>
              <h2 className="text-base font-semibold text-foreground mb-2">7. Contenus fournis par le client</h2>
              <p>
                Les textes, photos et autres contenus intégrés au site sont ceux que vous fournissez. Vous
                garantissez disposer des droits nécessaires sur ces contenus (droits d'auteur, droit à l'image)
                et en assumez l'entière responsabilité. En cas de réclamation d'un tiers liée à ces contenus,
                vous garantissez le prestataire contre toute conséquence de cette réclamation.
              </p>
            </section>

            <section id="donnees-confidentialite">
              <h2 className="text-base font-semibold text-foreground mb-2">8. Données et confidentialité</h2>
              <p>
                Le prestataire (Gilles Cobigo) traite deux types de données personnelles vous concernant :
                celles que vous transmettez via le formulaire de contact du site (nom, email, message), et un
                suivi de votre progression sur les pages de proposition qui vous sont adressées (quelle page a
                été consultée, à quel moment), pour comprendre où en est l'échange et améliorer la
                présentation. Ce suivi ne dépose aucun cookie ni traceur dans votre navigateur.
              </p>
              <p className="mt-2">
                Ces données sont utilisées uniquement dans le cadre du suivi commercial de votre projet et de
                l'amélioration du service, sur la base de l'intérêt légitime du prestataire à mener sa relation
                commerciale avec vous. Elles ne sont jamais partagées avec un tiers, ni revendues, ni utilisées
                à des fins publicitaires.
              </p>
              <p className="mt-2">
                Conservées le temps de la relation commerciale, puis 3 ans maximum après le dernier échange.
                Vous pouvez à tout moment demander l'accès, la rectification ou la suppression de vos données
                par simple mail au prestataire.
              </p>
            </section>

            <section id="assistance">
              <h2 className="text-base font-semibold text-foreground mb-2">9. Assistance après la mise en ligne</h2>
              <p>
                Si vous gérez vous-même votre nom de domaine, tout souci technique (domaine, DNS, mail, site qui
                ne fonctionne plus...) fait l'objet d'un devis, facturé 40€ de l'heure avec un minimum de 40€ par
                demande. Le montant facturé est celui du devis.
              </p>
              <p className="mt-2">
                Le devis ne couvre que les problématiques qui y sont listées. Toute demande ajoutée donne lieu
                à un nouveau devis.
              </p>
              <p className="mt-2">
                Si le prestataire héberge votre site et gère votre nom de domaine (forfait annuel de l'article 2 ou
                abonnement annuel de l'article 5), ses interventions techniques sont comprises dans ce forfait ou cet abonnement.
              </p>
              <p className="mt-2">
                Un problème lié à la mise en place réalisée par le prestataire (défaut de sa livraison) est
                toujours compris dans ce que vous avez déjà payé, sans devis ni limite de durée.
              </p>
            </section>

            <section id="parrainage">
              <h2 className="text-base font-semibold text-foreground mb-2">10. Parrainage</h2>
              <p>Chaque client dispose d'un code de parrainage personnel.</p>
              <p className="mt-2">
                Un nouveau client qui utilise ce code (le filleul) bénéficie d'une remise de 10 % sur la création
                de son site, appliquée sur sa facture.
              </p>
              <p className="mt-2">
                Le client qui a transmis le code (le parrain) reçoit un avoir de 20€ par parrainage validé. Un
                parrainage est validé lorsque le filleul a réglé l'intégralité de la création de son site. Chaque
                cinquième parrainage validé (5e, 10e, 15e, etc.) donne un avoir de 40€ au lieu de 20€. Le nombre de
                parrainages n'est pas plafonné et aucun délai n'est imposé pour atteindre ces paliers.
              </p>
              <p className="mt-2">
                L'avoir est imputable sur toute facture du parrain (abonnement, hébergement et gestion du nom de domaine ou toute
                autre prestation). Il n'est pas remboursable en espèces.
              </p>
              <p className="mt-2">
                Les avantages du parrainage ne sont cumulables avec aucune autre offre ou promotion.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
