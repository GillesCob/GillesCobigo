export interface IPreviewProposal {
  label: string;
  screenshot: string;
  htmlPath: string;
  /** Regroupement visuel optionnel (ex. "Pour comparer" vs "À choisir"), pour distinguer une proposition de référence des vrais choix à trancher. Proposals du même round doivent être groupées consécutivement dans le tableau pour un rendu correct. */
  group?: string;
}

export interface IPreviewRound {
  round: string;
  date: string;
  proposals: IPreviewProposal[];
  missingInfo: string[];
  /** Retour du client collé tel quel une fois reçu (ex. copié depuis un mail). */
  clientFeedback?: string;
  /** Modifications prises en compte suite au retour du client sur le round précédent. */
  changesApplied?: string[];
  /** Commentaire de Gilles sur ce round (limites connues, points encore en travaux). */
  ownerNote?: string;
  /** Aperçus visuels illustrant les points d'ownerNote (ex. rendu du repli automatique) : affichés après ownerNote, jamais mélangés à l'avant/après principal de `proposals`. */
  supportingVisuals?: IPreviewProposal[];
  /** Information affichée dans une carte « À savoir » sous les propositions (ex. rappel d'une fonctionnalité des maquettes). Absent = aucune carte. */
  roundInfo?: string;
}

/**
 * Identite visuelle de la page de prix partagee (/preview/<slug>/<secret>/tarif) d'un prospect : palette et polices de ses
 * propositions. Texte et prix sont communs a tous les prospects (PreviewTarif.tsx). Toute valeur est validee avant usage
 * (lib/previewTarif.ts) ; une valeur invalide ou absente ramene a la palette par defaut.
 */
export interface IPreviewTarifTheme {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  ink: string;
  inkSub: string;
  fontTitle: string;
  fontBody: string;
  /** Feuille Google Fonts (https://fonts.googleapis.com/css2?...), absente = polices systeme. */
  fontsUrl?: string;
  /** Ligne sous le nom dans l'en-tete, ex. "Cave à vin à Dax". Absente = nom seul. */
  tagline?: string;
}

export interface IPreviewProject {
  /** Segment d'URL lisible (ex. "dressing-mailys"), affiché mais pas utilisé pour la recherche : la clé de ce Record (le secret) fait foi. */
  slug: string;
  projectName: string;
  logo: string;
  /** Cap la taille d'affichage du logo (px) quand le fichier source est en trop basse resolution
      pour la taille par defaut de PreviewHome.tsx (h-56/h-80) : evite l'agrandissement pixelise. */
  logoMaxWidth?: number;
  contactName: string;
  currentRound: string;
  nextAction?: string;
  feedbackFormId: string;
  /** Message d'orientation pour un premier contact à froid (prospect qui n'a jamais échangé avec Gilles) : qui envoie ce lien, pourquoi, avec un lien vers un exemple de résultat déjà livré. Absent pour un client déjà engagé (ex. Mylène), affiché uniquement si présent. */
  coldIntro?: string;
  /** Numéro de téléphone trouvé en prospection (fiche Google), affiché dans la card tarifs pour confirmer le canal de rappel. Absent pour un client déjà engagé (le numéro se cale en direct avec lui). */
  phone?: string;
  /** Thème initial de la page d'échanges (accueil et rounds). Absent = clair. Le choix du visiteur via le bouton de bascule prime ensuite. */
  defaultTheme?: "dark" | "light";
  /** Aperçu de partage (WhatsApp, etc.) de la page d'échanges : les trois champs ensemble pour l'activer, absents = aperçu général du site. shareImage : URL absolue https, JPG ou PNG. */
  shareTitle?: string;
  shareDescription?: string;
  shareImage?: string;
  /** Identite visuelle de la page de prix partagee. Absente : palette par defaut. */
  tarifTheme?: IPreviewTarifTheme;
  rounds: IPreviewRound[];
}

const BASE = "/preview/dressing-de-mailys";

// Clé = secret imprévisible (comme dans videoLinks) : l'URL complète est /preview/<slug>/<secret>,
// le slug est juste lisible pour Mylène, la sécurité vient uniquement du secret.
export const previewProjects: Record<string, IPreviewProject> = {
  EuMLnfc8Uk: {
    slug: "dressing-mailys",
    projectName: "Le Dressing de Maïlys",
    logo: `${BASE}/logo.png`,
    contactName: "Mylène",
    currentRound: "V6",
    nextAction: "Rien à faire de ton côté pour l'instant, merci pour ta réponse ! Le site part en ligne dans les prochains jours.",
    feedbackFormId: "xgoggnej",
    rounds: [
      {
        round: "V6",
        date: "11 août 2026",
        proposals: [
          { label: "V5", screenshot: `${BASE}/screenshots/v7.webp`, htmlPath: `${BASE}/mockup-v7.html`, group: "Pour comparer (avant)" },
          { label: "V6 · avis Google et Instagram réels", screenshot: `${BASE}/screenshots/v8.webp`, htmlPath: `${BASE}/mockup-v8.html`, group: "V6 : à valider" },
        ],
        changesApplied: [
          "Avis Google branchés en vrai (les 5 plus récents envoyés par Google, mis à jour automatiquement toutes les heures), avec un bouton \"Voir tous les avis\" qui renvoie vers ta fiche Google Maps",
          "Posts Instagram branchés en vrai eux aussi (plus figés comme sur la V5), mis à jour automatiquement",
        ],
        missingInfo: [],
        clientFeedback:
          "Coucou Gilles,\nje valide les 2 propositions pour les avis Google et pour le widget Insta gratuit. Pour les photos fixes, tu peux garder celles que tu as déjà.\nMerci pour tout!!",
        ownerNote:
          "Deux limites à connaître avant de valider :\n\n- Google ne nous donne jamais plus de 5 avis (c'est une limite fixe de leur API, impossible à contourner), et parmi ces 5 un avis sans commentaire écrit (juste une note en étoiles) n'est pas affiché : ça peut arriver que tu voies moins de 5 avis à l'écran selon le moment, ce n'est pas un bug (aperçus avec 4, 3, 2 et 1 avis ci-dessous, pour te donner une idée du rendu dans chaque cas).\n\n- Le widget Instagram est sur un plan gratuit : un badge \"Free Instagram Feed Widget\" reste visible sous les posts, et l'affichage est limité à 200 vues par mois. Au-delà, la section Instagram bascule automatiquement sur 3 photos fixes (qui ne se mettent pas à jour toutes seules, contrairement au reste) et un lien direct vers ton compte (aperçu ci-dessous, \"Si le quota Instagram gratuit est dépassé\") le temps que ça se réinitialise le mois suivant. Passer sur le plan payant (4$/mois, environ 3,70€) retire le badge et cette limite, à toi de voir si ça vaut le coup pour toi.",
        supportingVisuals: [
          { label: "Si le quota Instagram gratuit est dépassé", screenshot: `${BASE}/screenshots/v8-instagram-repli.webp`, htmlPath: `${BASE}/mockup-v8-instagram-repli.html`, group: "Aperçu du repli automatique" },
          { label: "4 avis avec commentaire", screenshot: `${BASE}/screenshots/v8-avis-4.webp`, htmlPath: `${BASE}/mockup-v8-avis-4.html`, group: "Aperçu selon le nombre d'avis avec commentaire" },
          { label: "3 avis avec commentaire", screenshot: `${BASE}/screenshots/v8-avis-3.webp`, htmlPath: `${BASE}/mockup-v8-avis-3.html`, group: "Aperçu selon le nombre d'avis avec commentaire" },
          { label: "2 avis avec commentaire", screenshot: `${BASE}/screenshots/v8-avis-2.webp`, htmlPath: `${BASE}/mockup-v8-avis-2.html`, group: "Aperçu selon le nombre d'avis avec commentaire" },
          { label: "1 avis avec commentaire", screenshot: `${BASE}/screenshots/v8-avis-1.webp`, htmlPath: `${BASE}/mockup-v8-avis-1.html`, group: "Aperçu selon le nombre d'avis avec commentaire" },
        ],
      },
      {
        round: "V5",
        date: "10 août 2026",
        proposals: [
          { label: "V4", screenshot: `${BASE}/screenshots/v5.webp`, htmlPath: `${BASE}/mockup-v5.html`, group: "Pour comparer (avant)" },
          { label: "V5 · logo agrandi + aperçu Instagram", screenshot: `${BASE}/screenshots/v7.webp`, htmlPath: `${BASE}/mockup-v7.html`, group: "V5 : à valider" },
        ],
        changesApplied: [
          "Logo agrandi dans le hero, une première fois puis une deuxième sur ton retour",
          "Tes 3 derniers posts Instagram affichés en aperçu dans la section \"Suivez-nous\" (en dur pour l'instant, en attendant de connecter le widget pour une vraie mise à jour automatique)",
          "Mentions légales mises à jour avec ton SIRET et le nom exact de ta société",
          "Ton compte Instagram (dressing_de_mailys, déjà public) me suffit pour la suite, plus besoin de rien de ton côté sur ce point",
        ],
        missingInfo: [],
        clientFeedback:
          "Oups! Je n'avais pas vu!\nJ'en profite pour t'envoyer le SIRET : 93819650800015. Le nom complète c'est LE DRESSING DE MAILYS\nOn peut agrandir un tout petit plus le logo encore stp?\nSi je passe en pro sur Instagram,  je n'ai plus accès aux musiques libres de droit malheureusement 😪\nAux musiques non libres, pardon",
      },
      {
        round: "V4",
        date: "10 août 2026",
        proposals: [
          { label: "V3", screenshot: `${BASE}/screenshots/v4-fredoka.webp`, htmlPath: `${BASE}/mockup-v4-fredoka.html`, group: "Pour comparer (avant)" },
          { label: "V4 · titres Fredoka", screenshot: `${BASE}/screenshots/v5.webp`, htmlPath: `${BASE}/mockup-v5.html`, group: "V4 : à choisir" },
          { label: "V4 · titres Grandstander", screenshot: `${BASE}/screenshots/v6-grandstander.webp`, htmlPath: `${BASE}/mockup-v6-grandstander.html`, group: "V4 : à choisir" },
          { label: "V4 · titres M PLUS Rounded 1c", screenshot: `${BASE}/screenshots/v6-mplusrounded.webp`, htmlPath: `${BASE}/mockup-v6-mplusrounded.html`, group: "V4 : à choisir" },
          { label: "Comparatif rapide (2 nouvelles polices vs Fredoka)", screenshot: `${BASE}/screenshots/v6-comparatif-titres.webp`, htmlPath: `${BASE}/mockup-v6-comparatif-titres.html`, group: "V4 : à choisir" },
        ],
        changesApplied: [
          "Calque blanc remplacé par un calque vert transparent sur l'ensemble de la photo (dégradé vertical uniforme, comme la toute première version), couleur de marque réelle",
          "\"Mont-de-Marsan\" agrandi pour occuper une largeur proche de \"Dépôt-vente et friperie\"",
          "Les 2 photos de droite de la section \"Dans la boutique\" entrent maintenant depuis la droite",
          "Bouton \"retour en haut de page\" ajouté (flottant, visible après le hero)",
          "Police des titres : 2 nouvelles pistes proposées en plus de Fredoka (Grandstander, M PLUS Rounded 1c), voir la page comparatif pour trancher d'un coup d'oeil",
        ],
        missingInfo: [
          "Pouvoir se connecter à ton compte Instagram professionnel, pour afficher automatiquement tes derniers posts sur le site",
          "Le lien vers ta fiche Google (ou l'accès), pour afficher tes vrais avis clients sur le site",
          "Ton numéro de SIRET et le nom exact de ta société, obligatoires pour les mentions légales du site",
          "Ton avis sur les 2 nouvelles pistes de police, ou si Fredoka reste ton choix final",
        ],
        clientFeedback:
          "Parfait! Jim demande si on peut agrandir un peu le logo?\nLes avis se mettent automatiquement ?\nOups! Je n'avais pas vu!\nJ'en profite pour t'envoyer le SIRET : 93819650800015. Le nom complète c'est LE DRESSING DE MAILYS\nJe veux bien les 3 derniers pots insta si tu peux. Si trop compliquer, le lien vers insta suffira ;)\nJe valide Fredoka en police",
      },
      {
        round: "V3",
        date: "10 août 2026",
        proposals: [
          { label: "V2", screenshot: `${BASE}/screenshots/v3-optionD.webp`, htmlPath: `${BASE}/mockup-v3-optionD.html`, group: "Pour comparer (avant)" },
          { label: "V3 · titres Fredoka", screenshot: `${BASE}/screenshots/v4-fredoka.webp`, htmlPath: `${BASE}/mockup-v4-fredoka.html`, group: "V3 : à choisir" },
          { label: "V3 · titres Caveat", screenshot: `${BASE}/screenshots/v4-caveat.webp`, htmlPath: `${BASE}/mockup-v4-caveat.html`, group: "V3 : à choisir" },
          { label: "V3 · titres Baloo 2", screenshot: `${BASE}/screenshots/v4-baloo.webp`, htmlPath: `${BASE}/mockup-v4-baloo.html`, group: "V3 : à choisir" },
          { label: "Comparatif rapide des 3 polices", screenshot: `${BASE}/screenshots/v4-comparatif-titres.webp`, htmlPath: `${BASE}/mockup-v4-comparatif-titres.html`, group: "V3 : à choisir" },
        ],
        changesApplied: [
          "Accroche \"Le neuf n'est plus à la mode\" retirée, remplacée par \"Dépôt-vente et friperie\" / \"Mont-de-Marsan\" sur deux lignes, en plus gros",
          "Calque vert transparent remplacé par un calque blanc (même dégradé, couleur seule changée), lisibilité des titres rattrapée par une ombre portée plutôt qu'un changement de couleur",
          "Photo du hero rétrécie et décentrée vers la droite, uniquement sur mobile (le laptop garde le cadrage d'origine)",
          "Mention \"en seconde main\" ajoutée dans le texte du concept",
          "Police des titres de section : 3 pistes proposées (Fredoka, Caveat, Baloo 2), voir la page comparatif pour trancher d'un coup d'oeil",
        ],
        missingInfo: [
          "Pouvoir se connecter à ton compte Instagram professionnel, pour afficher automatiquement tes derniers posts sur le site",
          "Le lien vers ta fiche Google (ou l'accès), pour afficher tes vrais avis clients sur le site",
          "Ton numéro de SIRET et le nom exact de ta société, obligatoires pour les mentions légales du site",
          "Ton choix de police pour les titres parmi les 3 proposées (Fredoka / Caveat / Baloo 2)",
        ],
        clientFeedback:
          "Merci! Le transparent blanc rend moins bien que ce que je pensais, je suis désolée 😖😖 tu pourrais tester en mettant un calque transparent vert sur l'ensemble de la photo comme tu avais fait au tout début stp?\n\nEst-ce que tu peux mettre \"Mont-de-Marsan\" de la même 'longueur' que \"dépôt-vente et friperie\", en agrandissant la taille du texte stp?\n\nJ'aime bien le côté 'gras' et 'arrondi' de la première écriture Fredoka. Tu en aurais d'autres sur le même style?\n\nPour la section 'dans la boutique', est-ce que tu pourrais faire apparaître les deux photos de droite par la droite ?",
      },
      {
        round: "V2",
        date: "7 août 2026",
        proposals: [
          { label: "Option A", screenshot: `${BASE}/screenshots/v2-optionA.webp`, htmlPath: `${BASE}/mockup-v2-optionA.html` },
          { label: "Option B", screenshot: `${BASE}/screenshots/v2-optionB.webp`, htmlPath: `${BASE}/mockup-v2-optionB.html` },
          { label: "Option C", screenshot: `${BASE}/screenshots/v3-optionA.webp`, htmlPath: `${BASE}/mockup-v3-optionA.html` },
          { label: "Option D", screenshot: `${BASE}/screenshots/v3-optionB.webp`, htmlPath: `${BASE}/mockup-v3-optionB.html` },
          { label: "Option E", screenshot: `${BASE}/screenshots/v3-optionC.webp`, htmlPath: `${BASE}/mockup-v3-optionC.html` },
          { label: "Option F", screenshot: `${BASE}/screenshots/v3-optionD.webp`, htmlPath: `${BASE}/mockup-v3-optionD.html` },
        ],
        changesApplied: [
          "Palette remplacée par tes vraies couleurs de marque, les couleurs trop vives retirées",
          "Mention \"Dépôt-vente & friperie\" retirée au-dessus du logo",
          "Section \"Dans la boutique\" : les 2 photos de la seconde version, la photo avec les lunettes, et ta nouvelle photo du portant de jeans, réduites et affichées en quinconce",
          "Légende \"Vêtements, chaussures et accessoires de mode\" ajoutée sous le titre de la section",
          "Conditions de dépôt-vente reformulées : \"Dépôt uniquement sur rendez-vous, pris en boutique\"",
          "6 options construites pour le hero, toutes avec effet de parallaxe au scroll. A : photo décentrée (mannequin/panneau à droite, texte à gauche), sans voile de couleur. B : pareil que A, avec un voile vert transparent sur la photo. C : la même photo en grand sur toute la largeur, cadrée plus haut (le panneau en bois n'est pas visible). D : pareil que C, avec le voile vert. E : pareil que C (photo en grand), mais cadrée différemment pour que le panneau \"Le Dressing de Maïlys\" reste visible. F : pareil que E, avec le voile vert.",
        ],
        missingInfo: [
          "Pouvoir se connecter à ton compte Instagram professionnel, pour afficher automatiquement tes derniers posts sur le site",
          "Le lien vers ta fiche Google (ou l'accès), pour afficher tes vrais avis clients sur le site",
          "Ton numéro de SIRET et le nom exact de ta société, obligatoires pour les mentions légales du site",
          "Ton choix entre les 6 options (A à F) pour le hero",
        ],
        ownerNote:
          "Un truc pas encore réglé sur les options A et C/E (celles sans voile vert) : le flou du fond derrière le mannequin (net devant, boutique floutée derrière), je n'ai pas encore un rendu assez propre à mon goût, donc pour l'instant la photo est affichée nette sur ces options. Et l'effet de parallaxe au scroll (la photo qui bouge plus lentement que le reste) : vu les proportions de l'image, il ne dure pas sur toute la longueur du scroll, il s'arrête avant la fin.",
        clientFeedback:
          "Coucou Gilles,\n\nMerci pour ton retour! J'aime bien la derniere version \"F\". \nPourrais-tu retirer le \"le neuf n'est plus à la mode\", mettre \"dépôt-vente et friperie\" sur une seule ligne en plus gros et \"Mont-de-Marsan\" sur une ligne juste en dessous en plus gros aussi stp? \n\nJ'aimerais également que le calque vert transparent soit blanc plutôt et il faudrait rétrécir la photo et la décentrer un peu plus vers la droite afin que le mannequin ne soit pas le seul truc que l'on voit sur l'écrandu téléphone. \n\nAprès le \"99 ans\", j'aimerais inclure la mention \"en seconde main\" (\"de 0 à 99 ans, en seconde main, en incluant\"). \n\nEt pour finir, serait possible d émettre une police d'écriture un peu plus fun pour les titres de chaque partie?\n\nMerci 😉",
      },
      {
        round: "V1",
        date: "3 août 2026",
        proposals: [
          { label: "Proposition 1", screenshot: `${BASE}/screenshots/v1.webp`, htmlPath: `${BASE}/mockup-v1.html` },
          { label: "Proposition 2", screenshot: `${BASE}/screenshots/v2.webp`, htmlPath: `${BASE}/mockup-v2.html` },
        ],
        missingInfo: [
          "Pouvoir se connecter à ton compte Instagram professionnel, pour afficher automatiquement tes derniers posts sur le site",
          "Le lien vers ta fiche Google (ou l'accès), pour afficher tes vrais avis clients sur le site",
          "Confirmer si le texte d'accroche actuel (\"Le neuf n'est plus à la mode\") te convient ou si tu préfères autre chose",
          "Ton numéro de SIRET et le nom exact de ta société, obligatoires pour les mentions légales du site",
          "Ton choix entre la proposition 1 et la proposition 2 (ou un mélange des deux)",
        ],
        clientFeedback:
          "Coucou Gilles,\n\nMerci pour les propositions de site !\n\nJ'aime beaucoup la première. Les animations sont tops, et le déroulé des infos me convient parfaitement.\n\nLes couleurs sont trop vives cependant, donc je t'envoie en pièce jointe la palette de couleur que j'utilise en com et sur l'ancien site.\n\nEn première photo, j'aimerais tester qqch comme sur la deuxième pièce jointe que je t'envoie : la photo décentrée avec le mannequin et le panneau en bois sur la droite, avec le texte sur la gauche. Si possible, j'aimerais que le mannequin, son support et le panneau bois soient en clair et le fond en flouté. J'aimerais aussi voir une 2eme option de cette même photo décentrée mais en fond transparent vert comme tu as mis actuellement. J'aimerais enlever la mention \"dépôt-vente et friperie\" qui au dessus du logo.\n\nDans la section \"dans la boutique\", je voudrais les deux photos que tu as mis dans la section correspondante de la seconde version du site, en plus de la photo avec les lunettes ainsi que la photo que je t'envoie en 3eme pièce jointe. Merci de mettre les photos légèrement plus petites et en quinconce si possible. Pourrais-tu y ajouter les mots \"vêtements, chaussures et accessoires de mode\" stp?\n\nConcernant la section sur les \"conditions de dépôt-vente\", merci de remplacer \"Dépôt uniquement sur rendez-vous, pris en début de mois (en boutique, par mail ou réseaux sociaux)\" par \"Dépôt uniquement sur rendez-vous, pris en boutique\".\n\nLe reste est parfait ;)\n\nMerci encore pour tout Gilles! Ça envoie du lourd ^^",
      },
    ],
  },
  // Prospects reels, prospection a froid Mont-de-Marsan (cf Projets/Boutiques/ dans le vault,
  // suivi.html + Prospects/Mont-de-Marsan/<nom>/). htmlPath pointant vers leur propre
  // mockup-v1.html statique. Pas encore signes :
  // aucune page /preview/<slug>/<secret>/<round> pour eux, uniquement cette page d'accueil.
  Ru4wE22dUd: {
    slug: "cave-velours",
    projectName: "Cave Velours",
    logo: "/preview/cave-velours/logo.jpg",
    contactName: "L'équipe Cave Velours",
    phone: "06 62 27 85 73",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "15 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/cave-velours/logo.jpg", htmlPath: "/preview/cave-velours/Ru4wE22dUd/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  "7m2qIY6Hzo": {
    slug: "la-malle-dadour",
    projectName: "La Malle d'Adour",
    logo: "/preview/la-malle-dadour/logo.webp",
    contactName: "L'équipe La Malle d'Adour",
    phone: "06 70 22 42 86",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "21 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/la-malle-dadour/logo.webp", htmlPath: "/preview/la-malle-dadour/7m2qIY6Hzo/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  Xx3dVKxK4O: {
    slug: "lintemporel",
    projectName: "L'Intemporel Concept Store",
    logo: "/preview/lintemporel/logo.jpg",
    // Source 150x150px : au-dela, l'agrandissement pixelise (retour de Gilles le 16/08).
    logoMaxWidth: 150,
    contactName: "Coralie Generosi",
    phone: "06 10 86 13 08",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "15 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/lintemporel/logo.jpg", htmlPath: "/preview/lintemporel/Xx3dVKxK4O/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  WnbclCyz2v: {
    slug: "fripouilles",
    projectName: "Les Frip'ouilles",
    logo: "/preview/fripouilles/logo.jpg",
    // Source 150x150px : au-dela, l'agrandissement pixelise (retour de Gilles le 16/08).
    logoMaxWidth: 150,
    contactName: "Camille Giraudel",
    phone: "07 81 87 34 35",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "15 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/fripouilles/logo.jpg", htmlPath: "/preview/fripouilles/WnbclCyz2v/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  PKpURvgnT5: {
    slug: "trois-petits-muscaris",
    projectName: "Trois Petits Muscaris",
    logo: "/preview/trois-petits-muscaris/logo.jpg",
    contactName: "Claire Faure",
    phone: "06 37 77 62 43",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "15 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/trois-petits-muscaris/logo.jpg", htmlPath: "/preview/trois-petits-muscaris/PKpURvgnT5/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  H2g7uNKQu4: {
    slug: "creation-saint-roch",
    projectName: "Création Saint Roch",
    logo: "/preview/creation-saint-roch/logo.gif",
    // Source 140x140px : au-dela, l'agrandissement pixelise nettement (retour de Gilles le 16/08).
    logoMaxWidth: 140,
    contactName: "L'équipe Création Saint Roch",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "15 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/creation-saint-roch/logo.gif", htmlPath: "/preview/creation-saint-roch/H2g7uNKQu4/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  QIV4Yvs1ah: {
    slug: "maison-creme",
    projectName: "Maison Crème",
    logo: "/preview/maison-creme/logo.jpg",
    contactName: "Mélissa Noto",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "23 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/maison-creme/logo.jpg", htmlPath: "/preview/maison-creme/QIV4Yvs1ah/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  "05oAVszekn": {
    slug: "eve-boutique",
    projectName: "Eve Boutique",
    logo: "/preview/eve-boutique/logo.jpg",
    contactName: "L'équipe Eve Boutique",
    phone: "05 58 75 16 26",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "24 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/eve-boutique/logo.jpg", htmlPath: "/preview/eve-boutique/05oAVszekn/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  "2NgflU4AAy": {
    slug: "peppone",
    projectName: "Miss Peppone / Peppone Homme",
    logo: "/preview/peppone/logo.png",
    contactName: "L'équipe Miss Peppone / Peppone Homme",
    phone: "06 63 14 37 17",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "24 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/peppone/logo.png", htmlPath: "/preview/peppone/2NgflU4AAy/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  "9nkEtXFdsH": {
    slug: "lassalle-et-fils",
    projectName: "Lassalle et Fils",
    logo: "/preview/lassalle-et-fils/logo.png",
    contactName: "L'équipe Lassalle et Fils",
    phone: "05 58 46 68 68",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "24 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/lassalle-et-fils/logo.png", htmlPath: "/preview/lassalle-et-fils/9nkEtXFdsH/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  eDMLOhBID9: {
    slug: "maisonnave",
    projectName: "Maisonnave (Les 3 Pinceaux)",
    logo: "/preview/maisonnave/logo.jpg",
    contactName: "L'équipe Les 3 Pinceaux",
    phone: "05 58 46 57 58",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "24 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/maisonnave/logo.jpg", htmlPath: "/preview/maisonnave/eDMLOhBID9/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  UxNjRu0VN8: {
    slug: "egc-services",
    projectName: "EGC Services",
    logo: "/preview/egc-services/logo.png",
    contactName: "L'équipe EGC Services",
    phone: "06 36 37 64 05",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "24 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/egc-services/logo.png", htmlPath: "/preview/egc-services/UxNjRu0VN8/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  sjV64nFPnv: {
    slug: "art-dit-vin",
    projectName: "L'Art dit Vin",
    logo: "/preview/art-dit-vin/logo.jpg",
    contactName: "L'équipe L'Art dit Vin",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "31 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/art-dit-vin/logo.jpg", htmlPath: "/preview/art-dit-vin/sjV64nFPnv/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  PEd7uyHaUP: {
    slug: "nounout",
    projectName: "Nounout",
    logo: "/preview/nounout/logo.jpg",
    contactName: "L'équipe Nounout",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "31 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/nounout/logo.jpg", htmlPath: "/preview/nounout/PEd7uyHaUP/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  jyGEOXFtJN: {
    slug: "xs-bijoux",
    projectName: "XS Bijoux",
    logo: "/preview/xs-bijoux/logo.jpg",
    contactName: "L'équipe XS Bijoux",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre commerce.",
    rounds: [
      {
        round: "V1",
        date: "31 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/xs-bijoux/logo.jpg", htmlPath: "/preview/xs-bijoux/jyGEOXFtJN/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  nXik5p9XUl: {
    slug: "moussa-boxe-thai",
    projectName: "My Coach Moussa",
    logo: "/preview/moussa-boxe-thai/logo.png",
    contactName: "Moussa",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "31 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/moussa-boxe-thai/logo.png", htmlPath: "/preview/moussa-boxe-thai/nXik5p9XUl/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  yGecZJC6Ap: {
    slug: "maud-roxane-delatte",
    projectName: "Maud-Roxane Delatte",
    // Pas de logo reel (pratique individuelle sans identite de marque, cf fiche prospect,
    // exception kine/osteo actee le 31/08). Monogramme "MRD" genere le 31/08 (sauge #3d6b5c,
    // meme palette que les mockups P1/P2), uniquement pour le badge/favicon de cette page
    // PreviewHome (project.logo requis par IPreviewProject) : a faire valider par Gilles avant
    // envoi, jamais vu dans le mockup vault lui-meme (qui reste 100% typographique en interne).
    logo: "/preview/maud-roxane-delatte/logo.png",
    contactName: "Maud-Roxane Delatte",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro:
      "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    rounds: [
      {
        round: "V1",
        date: "31 août 2026",
        proposals: [
          { label: "Votre site, premier jet", screenshot: "/preview/maud-roxane-delatte/logo.png", htmlPath: "/preview/maud-roxane-delatte/yGecZJC6Ap/V1/P1" },
        ],
        missingInfo: ["Votre avis sur cette première version, ou tout élément à corriger"],
      },
    ],
  },
  // Philippe André (cours de guitare, Rezé) : page d'échanges sans coldIntro ni phone (pas de tarif,
  // pas de tracking). Secret distinct de celui de la maquette statique P1 (8d720daaa28e052a, déjà
  // en ligne, jamais à réutiliser ici : le fichier statique gagnerait sur cette route).
  "3677b1ae2b81935e": {
    slug: "cours-guitare-philippe-andre",
    projectName: "Cours de guitare de Philippe André",
    logo: "/preview/cours-guitare-philippe-andre/logo.svg",
    contactName: "Philippe",
    currentRound: "V1",
    feedbackFormId: "xgoggnej",
    defaultTheme: "dark",
    shareTitle: "Cours de guitare de Philippe André",
    shareDescription: "Deux propositions pour ton site, à découvrir et à commenter.",
    shareImage: "https://www.gillescobigo.com/preview/cours-guitare-philippe-andre/8d720daaa28e052a/assets/img/og.jpg",
    rounds: [
      {
        round: "V1",
        date: "17 novembre 2026",
        roundInfo:
          "Sur chaque page des deux propositions, le bouton « Couleurs » de la barre du haut permet de changer les couleurs. C'est pour te donner des idées de ce que ça peut donner, tu peux revenir aux couleurs de départ quand tu veux.",
        proposals: [
          { label: "Proposition 1", screenshot: "/preview/cours-guitare-philippe-andre/screenshots/proposition-1.webp", htmlPath: "/preview/cours-guitare-philippe-andre/8d720daaa28e052a/", group: "V1 : à choisir" },
          { label: "Proposition 2", screenshot: "/preview/cours-guitare-philippe-andre/screenshots/proposition-2.webp", htmlPath: "/preview/cours-guitare-philippe-andre/3677b1ae2b81935e/V1/P2/", group: "V1 : à choisir" },
        ],
        missingInfo: [
          "Me dire ce qui te plaît dans chaque proposition ou ce qui t'inspire. Cette première passe sert à piocher et à explorer les possibilités pour construire ensemble une version 2.",
          "Me dire quelles couleurs te plaisent le plus. Chaque proposition a un bouton « Couleurs » pour essayer plusieurs palettes et tu peux revenir aux couleurs de départ quand tu veux.",
          "Tarif spécifique du coaching : manquant sur ton site actuel.",
        ],
      },
    ],
  },
  // Entree de demo, donnees factices (nom generique + logo de Gilles), sert a visualiser
  // le template "V1-Echanges" sans exposer de vraie donnee client. Cf Projets/V1-Echanges/suivi.html.
  "demo-template": {
    slug: "demo",
    projectName: "Client Démo",
    logo: "/images/logo-gc-white.png",
    contactName: "Client",
    currentRound: "V1",
    nextAction: "En attente des retours du client sur la V1",
    feedbackFormId: "xgoggnej",
    rounds: [
      {
        round: "V1",
        date: "3 août 2026",
        proposals: [
          { label: "Exemple proposition A", screenshot: `${BASE}/screenshots/v1.webp`, htmlPath: `${BASE}/mockup-v1.html` },
          { label: "Exemple proposition B", screenshot: `${BASE}/screenshots/v2.webp`, htmlPath: `${BASE}/mockup-v2.html` },
        ],
        missingInfo: ["Exemple d'information encore nécessaire de la part du client"],
      },
    ],
  },
  "7c41e9a0b5d3286f": {
    slug: "test-philippe-andre",
    projectName: "Philippe André (test)",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Philippe André (test)",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f4ecdc",
      surface: "#fbf6ea",
      surface2: "#ecddc9",
      border: "#d9c0a2",
      text: "#1a2a30",
      muted: "#4f5f63",
      accent: "#94500c",
      onAccent: "#fffaf0",
      ink: "#10262f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Cours et loisirs à Rezé",
    },
    rounds: [
      {
        round: "V1",
        date: "20 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/test-philippe-andre/7c41e9a0b5d3286f/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/test-philippe-andre/7c41e9a0b5d3286f/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "af7a711691bb4b17": {
    slug: "vet-carmes-dax",
    projectName: "Vet Carmes",
    logo: "/preview/vet-carmes-dax/af7a711691bb4b17/V1/logo.png",
    contactName: "L'équipe Vet Carmes",
    phone: "05 58 90 00 08",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f8f0f4",
      surface: "#fdfbfc",
      surface2: "#f6d9e8",
      border: "#edb3d1",
      text: "#281b21",
      muted: "#614c57",
      accent: "#d01778",
      onAccent: "#ffffff",
      ink: "#301222",
      inkSub: "#c8b9c1",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Magasin de vêtements pour femmes à Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/vet-carmes-dax/af7a711691bb4b17/V1/logo.png", htmlPath: "/preview/vet-carmes-dax/af7a711691bb4b17/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/vet-carmes-dax/af7a711691bb4b17/V1/logo.png", htmlPath: "/preview/vet-carmes-dax/af7a711691bb4b17/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "b938a631e0d5f1f4": {
    slug: "in-vino-veritas-mont-de-marsan",
    projectName: "In Vino Veritas",
    logo: "/preview/in-vino-veritas-mont-de-marsan/b938a631e0d5f1f4/V1/logo.jpg",
    contactName: "L'équipe In Vino Veritas",
    phone: "05 58 75 78 62",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Magasin de vins et spiritueux à Saint-Sever",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/in-vino-veritas-mont-de-marsan/b938a631e0d5f1f4/V1/logo.jpg", htmlPath: "/preview/in-vino-veritas-mont-de-marsan/b938a631e0d5f1f4/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/in-vino-veritas-mont-de-marsan/b938a631e0d5f1f4/V1/logo.jpg", htmlPath: "/preview/in-vino-veritas-mont-de-marsan/b938a631e0d5f1f4/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "c52fe43d2b4120b0": {
    slug: "la-bouteille-40-dax",
    projectName: "La Bouteille 40",
    logo: "/preview/la-bouteille-40-dax/c52fe43d2b4120b0/V1/logo.jpg",
    contactName: "L'équipe La Bouteille 40",
    phone: "05 58 42 20 40",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Caviste à Saint-Paul-lès-Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/la-bouteille-40-dax/c52fe43d2b4120b0/V1/logo.jpg", htmlPath: "/preview/la-bouteille-40-dax/c52fe43d2b4120b0/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/la-bouteille-40-dax/c52fe43d2b4120b0/V1/logo.jpg", htmlPath: "/preview/la-bouteille-40-dax/c52fe43d2b4120b0/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "789d331af3e78253": {
    slug: "cave-verso-vino-hossegor",
    projectName: "Cave Verso Vino",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Cave Verso Vino",
    phone: "05 58 43 82 48",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Caviste à Soorts-Hossegor",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/cave-verso-vino-hossegor/789d331af3e78253/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/cave-verso-vino-hossegor/789d331af3e78253/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "85701dda0adc9bf0": {
    slug: "aux-p-tits-p-chais-hossegor",
    projectName: "Aux P'tits P.chais",
    logo: "/preview/aux-p-tits-p-chais-hossegor/85701dda0adc9bf0/V1/logo.png",
    contactName: "L'équipe Aux P'tits P.chais",
    phone: "05 58 42 10 27",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f8f0f0",
      surface: "#fdfbfb",
      surface2: "#f1dbdb",
      border: "#e4b7b7",
      text: "#281b1b",
      muted: "#614c4c",
      accent: "#af2323",
      onAccent: "#ffffff",
      ink: "#301212",
      inkSub: "#c8b9b9",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Magasin de vins et spiritueux à Soorts-Hossegor",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/aux-p-tits-p-chais-hossegor/85701dda0adc9bf0/V1/logo.png", htmlPath: "/preview/aux-p-tits-p-chais-hossegor/85701dda0adc9bf0/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/aux-p-tits-p-chais-hossegor/85701dda0adc9bf0/V1/logo.png", htmlPath: "/preview/aux-p-tits-p-chais-hossegor/85701dda0adc9bf0/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "6a5eb2a6a01d157a": {
    slug: "l-etiquette-hossegor",
    projectName: "L'Etiquette",
    logo: "/preview/l-etiquette-hossegor/6a5eb2a6a01d157a/V1/logo.png",
    contactName: "L'équipe L'Etiquette",
    phone: "06 34 29 32 54",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f0f4f8",
      surface: "#fbfcfd",
      surface2: "#d7e0e7",
      border: "#b0c2d0",
      text: "#1b2228",
      muted: "#4c5861",
      accent: "#0c4068",
      onAccent: "#ffffff",
      ink: "#122330",
      inkSub: "#b9c2c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Restaurant à Soorts-Hossegor",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/l-etiquette-hossegor/6a5eb2a6a01d157a/V1/logo.png", htmlPath: "/preview/l-etiquette-hossegor/6a5eb2a6a01d157a/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/l-etiquette-hossegor/6a5eb2a6a01d157a/V1/logo.png", htmlPath: "/preview/l-etiquette-hossegor/6a5eb2a6a01d157a/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "1e0d18dd6687d54d": {
    slug: "la-capsule-cave-bar-et-grossiste-hossegor",
    projectName: "La capsule cave, bar et grossiste",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe La capsule cave, bar et grossiste",
    phone: "05 58 98 69 11",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f8f0f5",
      surface: "#fdfbfc",
      surface2: "#f1ddeb",
      border: "#e3bad7",
      text: "#281b24",
      muted: "#614c5b",
      accent: "#ac3089",
      onAccent: "#ffffff",
      ink: "#301228",
      inkSub: "#c8b9c4",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Bar à Saint-Vincent-de-Tyrosse",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/la-capsule-cave-bar-et-grossiste-hossegor/1e0d18dd6687d54d/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/la-capsule-cave-bar-et-grossiste-hossegor/1e0d18dd6687d54d/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "c22df94489636bcf": {
    slug: "o-barricot-hossegor",
    projectName: "O'barricòt",
    logo: "/preview/o-barricot-hossegor/c22df94489636bcf/V1/logo.png",
    contactName: "L'équipe O'barricòt",
    phone: "05 58 48 03 87",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Bar à vin à Vieux-Boucau-les-Bains",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/o-barricot-hossegor/c22df94489636bcf/V1/logo.png", htmlPath: "/preview/o-barricot-hossegor/c22df94489636bcf/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/o-barricot-hossegor/c22df94489636bcf/V1/logo.png", htmlPath: "/preview/o-barricot-hossegor/c22df94489636bcf/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "9aa468bbf37cd2eb": {
    slug: "histoire-de-fleur-mont-de-marsan",
    projectName: "Histoire de Fleur",
    logo: "/preview/histoire-de-fleur-mont-de-marsan/9aa468bbf37cd2eb/V1/logo.png",
    contactName: "L'équipe Histoire de Fleur",
    phone: "05 58 46 25 03",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Fleuriste à Saint-Pierre-du-Mont",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/histoire-de-fleur-mont-de-marsan/9aa468bbf37cd2eb/V1/logo.png", htmlPath: "/preview/histoire-de-fleur-mont-de-marsan/9aa468bbf37cd2eb/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/histoire-de-fleur-mont-de-marsan/9aa468bbf37cd2eb/V1/logo.png", htmlPath: "/preview/histoire-de-fleur-mont-de-marsan/9aa468bbf37cd2eb/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "63a866bd9bbe2de9": {
    slug: "bleu-mandarine-dax",
    projectName: "Bleu Mandarine",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Bleu Mandarine",
    phone: "05 58 58 36 06",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Fleuriste à Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/bleu-mandarine-dax/63a866bd9bbe2de9/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/bleu-mandarine-dax/63a866bd9bbe2de9/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "c9e47cc48981ba84": {
    slug: "floria-dax",
    projectName: "Floria",
    logo: "/preview/floria-dax/c9e47cc48981ba84/V1/logo.png",
    contactName: "L'équipe Floria",
    phone: "05 58 74 91 94",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f8f5f0",
      surface: "#fdfcfb",
      surface2: "#ece6db",
      border: "#d9ceb8",
      text: "#28231b",
      muted: "#615a4c",
      accent: "#8b6827",
      onAccent: "#ffffff",
      ink: "#302612",
      inkSub: "#c8c3b9",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Fleuriste à Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/floria-dax/c9e47cc48981ba84/V1/logo.png", htmlPath: "/preview/floria-dax/c9e47cc48981ba84/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/floria-dax/c9e47cc48981ba84/V1/logo.png", htmlPath: "/preview/floria-dax/c9e47cc48981ba84/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "f6f9466d34b1357a": {
    slug: "chlorophylle-dax",
    projectName: "CHLOROPHYLLE",
    logo: "/preview/chlorophylle-dax/f6f9466d34b1357a/V1/logo.png",
    contactName: "L'équipe CHLOROPHYLLE",
    phone: "05 58 48 04 63",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1e9",
      surface: "#fffdf8",
      surface2: "#ede0d5",
      border: "#d8bead",
      text: "#24211c",
      muted: "#5a5247",
      accent: "#8a3b12",
      onAccent: "#ffffff",
      ink: "#1d2a2f",
      inkSub: "#b9c4c8",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Fleuriste à Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/chlorophylle-dax/f6f9466d34b1357a/V1/logo.png", htmlPath: "/preview/chlorophylle-dax/f6f9466d34b1357a/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/chlorophylle-dax/f6f9466d34b1357a/V1/logo.png", htmlPath: "/preview/chlorophylle-dax/f6f9466d34b1357a/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "8896f0a88f7cbd86": {
    slug: "comme-autrefois-dans-les-landes-dax",
    projectName: "Comme autrefois dans les Landes",
    logo: "/preview/comme-autrefois-dans-les-landes-dax/8896f0a88f7cbd86/V1/logo.png",
    contactName: "L'équipe Comme autrefois dans les Landes",
    phone: "06 50 74 07 88",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f8f5f0",
      surface: "#fdfcfb",
      surface2: "#ede5d8",
      border: "#dcccb1",
      text: "#28231b",
      muted: "#615a4c",
      accent: "#936410",
      onAccent: "#ffffff",
      ink: "#302512",
      inkSub: "#c8c3b9",
      fontTitle: "\"Fraunces\", Georgia, serif",
      fontBody: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
      fontsUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap",
      tagline: "Épicerie à Dax",
    },
    rounds: [
      {
        round: "V1",
        date: "21 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/preview/comme-autrefois-dans-les-landes-dax/8896f0a88f7cbd86/V1/logo.png", htmlPath: "/preview/comme-autrefois-dans-les-landes-dax/8896f0a88f7cbd86/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/preview/comme-autrefois-dans-les-landes-dax/8896f0a88f7cbd86/V1/logo.png", htmlPath: "/preview/comme-autrefois-dans-les-landes-dax/8896f0a88f7cbd86/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "369072fc20cd1ebc": {
    slug: "condom-echecs",
    projectName: "Club d'échecs de Condom",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs de Condom",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f7f5fb",
      surface: "#ffffff",
      surface2: "#ebe6f6",
      border: "#d3cbe6",
      text: "#1b1530",
      muted: "#514a66",
      accent: "#b3124f",
      onAccent: "#fff7fa",
      ink: "#1e1442",
      inkSub: "#c4bbe3",
      fontTitle: "\"Avenir Next\", Avenir, \"Century Gothic\", Futura, \"Trebuchet MS\", sans-serif",
      fontBody: "\"Avenir Next\", Avenir, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "Club d'échecs à Condom",
    },
    rounds: [
      {
        round: "V1",
        date: "29 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/condom-echecs/369072fc20cd1ebc/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/condom-echecs/369072fc20cd1ebc/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "f9272e0264cca7d9": {
    slug: "maubuee-gondoire-echecs",
    projectName: "Maubuée-Gondoire Échecs",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Maubuée-Gondoire Échecs",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f3f7f6",
      surface: "#ffffff",
      surface2: "#e3eeeb",
      border: "#c7dad5",
      text: "#1d2f2c",
      muted: "#4b625d",
      accent: "#1f6b5e",
      onAccent: "#f6fbfa",
      ink: "#1d3b36",
      inkSub: "#b5cdc7",
      fontTitle: "Optima, Candara, \"Noto Sans\", \"Segoe UI\", sans-serif",
      fontBody: "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif",
      tagline: "Club d'échecs à Bussy-Saint-Georges",
    },
    rounds: [
      {
        round: "V1",
        date: "29 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/maubuee-gondoire-echecs/f9272e0264cca7d9/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/maubuee-gondoire-echecs/f9272e0264cca7d9/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "f240a207dff58383": {
    slug: "nailloux-echecs",
    projectName: "Nailloux échecs",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Nailloux échecs",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f2f2ef",
      surface: "#ffffff",
      surface2: "#e4e4df",
      border: "#c9cac4",
      text: "#16181a",
      muted: "#4a4f55",
      accent: "#9a3b00",
      onAccent: "#ffffff",
      ink: "#1b1e22",
      inkSub: "#b8bec5",
      fontTitle: "\"Avenir Next Condensed\", \"Arial Narrow\", \"Roboto Condensed\", \"Helvetica Neue\", Arial, sans-serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "Club d'échecs à Nailloux",
    },
    rounds: [
      {
        round: "V1",
        date: "29 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/nailloux-echecs/f240a207dff58383/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/nailloux-echecs/f240a207dff58383/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "afe4671b00774696": {
    slug: "heyrieux-echecs",
    projectName: "Heyrieux Échecs",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Heyrieux Échecs",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1ea",
      surface: "#fffdf9",
      surface2: "#ede4d6",
      border: "#d9cbbb",
      text: "#231a17",
      muted: "#5c4f48",
      accent: "#8c2f39",
      onAccent: "#fff8f5",
      ink: "#2a1418",
      inkSub: "#cdb9b3",
      fontTitle: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "Club d'échecs à Heyrieux",
    },
    rounds: [
      {
        round: "V1",
        date: "29 novembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/heyrieux-echecs/afe4671b00774696/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/heyrieux-echecs/afe4671b00774696/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "7cd676f5b9ae17f8": {
    slug: "charolais-brionnais-echecs",
    projectName: "Club d'échecs · Paray-le-Monial",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Paray-le-Monial",
    phone: "06 50 88 36 30",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1ea",
      surface: "#fffdf9",
      surface2: "#ede4d6",
      border: "#d9cbbb",
      text: "#231a17",
      muted: "#5c4f48",
      accent: "#8c2f39",
      onAccent: "#fff8f5",
      ink: "#2a1418",
      inkSub: "#cdb9b3",
      fontTitle: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/charolais-brionnais-echecs/7cd676f5b9ae17f8/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/charolais-brionnais-echecs/7cd676f5b9ae17f8/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "7170d5f9b13350e4": {
    slug: "orsay-echecs",
    projectName: "Club d'échecs · Orsay",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Orsay",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f7f5fb",
      surface: "#ffffff",
      surface2: "#ebe6f6",
      border: "#d3cbe6",
      text: "#1b1530",
      muted: "#514a66",
      accent: "#b3124f",
      onAccent: "#fff7fa",
      ink: "#1e1442",
      inkSub: "#c4bbe3",
      fontTitle: "\"Avenir Next\", Avenir, \"Century Gothic\", Futura, \"Trebuchet MS\", sans-serif",
      fontBody: "\"Avenir Next\", Avenir, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/orsay-echecs/7170d5f9b13350e4/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/orsay-echecs/7170d5f9b13350e4/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "8f29ebc42de1a5c0": {
    slug: "villeneuve-tolosane-echecs",
    projectName: "Club d'échecs · Villeneuve-Tolosane",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Villeneuve-Tolosane",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f3f7f6",
      surface: "#ffffff",
      surface2: "#e3eeeb",
      border: "#c7dad5",
      text: "#1d2f2c",
      muted: "#4b625d",
      accent: "#1f6b5e",
      onAccent: "#f6fbfa",
      ink: "#1d3b36",
      inkSub: "#b5cdc7",
      fontTitle: "Optima, Candara, \"Noto Sans\", \"Segoe UI\", sans-serif",
      fontBody: "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/villeneuve-tolosane-echecs/8f29ebc42de1a5c0/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/villeneuve-tolosane-echecs/8f29ebc42de1a5c0/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "6893a55898f5d4e7": {
    slug: "echiquier-gresivaudan-echecs",
    projectName: "Club d'échecs · Chapareillan",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Chapareillan",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f2f2ef",
      surface: "#ffffff",
      surface2: "#e4e4df",
      border: "#c9cac4",
      text: "#16181a",
      muted: "#4a4f55",
      accent: "#9a3b00",
      onAccent: "#ffffff",
      ink: "#1b1e22",
      inkSub: "#b8bec5",
      fontTitle: "\"Avenir Next Condensed\", \"Arial Narrow\", \"Roboto Condensed\", \"Helvetica Neue\", Arial, sans-serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/echiquier-gresivaudan-echecs/6893a55898f5d4e7/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/echiquier-gresivaudan-echecs/6893a55898f5d4e7/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "1cc0190d357b0cf1": {
    slug: "hennebont-echecs",
    projectName: "Club d'échecs · Hennebont",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Hennebont",
    phone: "06 76 60 89 04",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f7f5fb",
      surface: "#ffffff",
      surface2: "#ebe6f6",
      border: "#d3cbe6",
      text: "#1b1530",
      muted: "#514a66",
      accent: "#b3124f",
      onAccent: "#fff7fa",
      ink: "#1e1442",
      inkSub: "#c4bbe3",
      fontTitle: "\"Avenir Next\", Avenir, \"Century Gothic\", Futura, \"Trebuchet MS\", sans-serif",
      fontBody: "\"Avenir Next\", Avenir, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/hennebont-echecs/1cc0190d357b0cf1/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/hennebont-echecs/1cc0190d357b0cf1/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "e8410c5eb2195fcf": {
    slug: "marmande-echecs",
    projectName: "Club d'échecs · Marmande",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Marmande",
    phone: "06 51 94 75 25",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1ea",
      surface: "#fffdf9",
      surface2: "#ede4d6",
      border: "#d9cbbb",
      text: "#231a17",
      muted: "#5c4f48",
      accent: "#8c2f39",
      onAccent: "#fff8f5",
      ink: "#2a1418",
      inkSub: "#cdb9b3",
      fontTitle: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/marmande-echecs/e8410c5eb2195fcf/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/marmande-echecs/e8410c5eb2195fcf/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "4a80f35b8e79acb0": {
    slug: "mont-de-marsan-echecs",
    projectName: "Club d'échecs · Mont-de-Marsan",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Mont-de-Marsan",
    phone: "06 72 04 05 88",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f3f7f6",
      surface: "#ffffff",
      surface2: "#e3eeeb",
      border: "#c7dad5",
      text: "#1d2f2c",
      muted: "#4b625d",
      accent: "#1f6b5e",
      onAccent: "#f6fbfa",
      ink: "#1d3b36",
      inkSub: "#b5cdc7",
      fontTitle: "Optima, Candara, \"Noto Sans\", \"Segoe UI\", sans-serif",
      fontBody: "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/mont-de-marsan-echecs/4a80f35b8e79acb0/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/mont-de-marsan-echecs/4a80f35b8e79acb0/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "fe18c412adb19625": {
    slug: "surgeres-echecs",
    projectName: "Club d'échecs · Surgères",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Surgères",
    phone: "07 80 59 68 43",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f2f2ef",
      surface: "#ffffff",
      surface2: "#e4e4df",
      border: "#c9cac4",
      text: "#16181a",
      muted: "#4a4f55",
      accent: "#9a3b00",
      onAccent: "#ffffff",
      ink: "#1b1e22",
      inkSub: "#b8bec5",
      fontTitle: "\"Avenir Next Condensed\", \"Arial Narrow\", \"Roboto Condensed\", \"Helvetica Neue\", Arial, sans-serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/surgeres-echecs/fe18c412adb19625/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/surgeres-echecs/fe18c412adb19625/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "96c8ae4d5787d571": {
    slug: "saint-etienne-du-rouvray-echecs",
    projectName: "Club d'échecs · Saint-Étienne-du-Rouvray",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Saint-Étienne-du-Rouvray",
    phone: "06 61 07 44 64",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1ea",
      surface: "#fffdf9",
      surface2: "#ede4d6",
      border: "#d9cbbb",
      text: "#231a17",
      muted: "#5c4f48",
      accent: "#8c2f39",
      onAccent: "#fff8f5",
      ink: "#2a1418",
      inkSub: "#cdb9b3",
      fontTitle: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/saint-etienne-du-rouvray-echecs/96c8ae4d5787d571/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/saint-etienne-du-rouvray-echecs/96c8ae4d5787d571/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "c9f191e9fadee15d": {
    slug: "pontarlier-echecs",
    projectName: "Club d'échecs · Pontarlier",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Pontarlier",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f3f7f6",
      surface: "#ffffff",
      surface2: "#e3eeeb",
      border: "#c7dad5",
      text: "#1d2f2c",
      muted: "#4b625d",
      accent: "#1f6b5e",
      onAccent: "#f6fbfa",
      ink: "#1d3b36",
      inkSub: "#b5cdc7",
      fontTitle: "Optima, Candara, \"Noto Sans\", \"Segoe UI\", sans-serif",
      fontBody: "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/pontarlier-echecs/c9f191e9fadee15d/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/pontarlier-echecs/c9f191e9fadee15d/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "b95b4be6b2441a0d": {
    slug: "moyeuvre-grande-echecs",
    projectName: "Club d'échecs · Moyeuvre-Grande",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Moyeuvre-Grande",
    phone: "07 82 88 21 06",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f2f2ef",
      surface: "#ffffff",
      surface2: "#e4e4df",
      border: "#c9cac4",
      text: "#16181a",
      muted: "#4a4f55",
      accent: "#9a3b00",
      onAccent: "#ffffff",
      ink: "#1b1e22",
      inkSub: "#b8bec5",
      fontTitle: "\"Avenir Next Condensed\", \"Arial Narrow\", \"Roboto Condensed\", \"Helvetica Neue\", Arial, sans-serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/moyeuvre-grande-echecs/b95b4be6b2441a0d/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/moyeuvre-grande-echecs/b95b4be6b2441a0d/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "e4f5303c355a6a80": {
    slug: "salon-de-provence-echecs",
    projectName: "Club d'échecs · Salon-de-Provence",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Salon-de-Provence",
    phone: "07 86 11 50 11",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f7f5fb",
      surface: "#ffffff",
      surface2: "#ebe6f6",
      border: "#d3cbe6",
      text: "#1b1530",
      muted: "#514a66",
      accent: "#b3124f",
      onAccent: "#fff7fa",
      ink: "#1e1442",
      inkSub: "#c4bbe3",
      fontTitle: "\"Avenir Next\", Avenir, \"Century Gothic\", Futura, \"Trebuchet MS\", sans-serif",
      fontBody: "\"Avenir Next\", Avenir, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/salon-de-provence-echecs/e4f5303c355a6a80/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/salon-de-provence-echecs/e4f5303c355a6a80/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "999a90c3af77c831": {
    slug: "vandoeuvre-echecs",
    projectName: "Club d'échecs · Vandœuvre-lès-Nancy",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Vandœuvre-lès-Nancy",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f6f1ea",
      surface: "#fffdf9",
      surface2: "#ede4d6",
      border: "#d9cbbb",
      text: "#231a17",
      muted: "#5c4f48",
      accent: "#8c2f39",
      onAccent: "#fff8f5",
      ink: "#2a1418",
      inkSub: "#cdb9b3",
      fontTitle: "\"Iowan Old Style\", \"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif",
      fontBody: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/vandoeuvre-echecs/999a90c3af77c831/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/vandoeuvre-echecs/999a90c3af77c831/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "e99a2fcf838b1c13": {
    slug: "echiquier-lion-belfort",
    projectName: "Club d'échecs · Belfort",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Belfort",
    phone: "06 60 30 36 74",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f7f5fb",
      surface: "#ffffff",
      surface2: "#ebe6f6",
      border: "#d3cbe6",
      text: "#1b1530",
      muted: "#514a66",
      accent: "#b3124f",
      onAccent: "#fff7fa",
      ink: "#1e1442",
      inkSub: "#c4bbe3",
      fontTitle: "\"Avenir Next\", Avenir, \"Century Gothic\", Futura, \"Trebuchet MS\", sans-serif",
      fontBody: "\"Avenir Next\", Avenir, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/echiquier-lion-belfort/e99a2fcf838b1c13/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/echiquier-lion-belfort/e99a2fcf838b1c13/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
  "692742f69a2f535a": {
    slug: "fontenay-le-fleury-echecs",
    projectName: "Club d'échecs · Fontenay-le-Fleury",
    logo: "/images/logo-gc-white.png",
    contactName: "L'équipe Club d'échecs · Fontenay-le-Fleury",
    phone: "07 77 88 20 25",
    currentRound: "V1",
    nextAction: "Premier contact, en attente de retour",
    feedbackFormId: "xgoggnej",
    coldIntro: "Merci d'être venu jusqu'ici ! Découvrez sans plus attendre ma proposition de site pour votre activité.",
    tarifTheme: {
      bg: "#f3f7f6",
      surface: "#ffffff",
      surface2: "#e3eeeb",
      border: "#c7dad5",
      text: "#1d2f2c",
      muted: "#4b625d",
      accent: "#1f6b5e",
      onAccent: "#f6fbfa",
      ink: "#1d3b36",
      inkSub: "#b5cdc7",
      fontTitle: "Optima, Candara, \"Noto Sans\", \"Segoe UI\", sans-serif",
      fontBody: "\"Segoe UI\", system-ui, -apple-system, Roboto, sans-serif",
      tagline: "",
    },
    rounds: [
      {
        round: "V1",
        date: "1 décembre 2026",
        proposals: [
          { label: "Première proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/fontenay-le-fleury-echecs/692742f69a2f535a/V1/P1" },
          { label: "Deuxième proposition", screenshot: "/images/logo-gc-white.png", htmlPath: "/preview/fontenay-le-fleury-echecs/692742f69a2f535a/V1/P2" },
        ],
        missingInfo: ["Votre avis sur ces propositions, ou tout élément à corriger"],
      },
    ],
  },
};
