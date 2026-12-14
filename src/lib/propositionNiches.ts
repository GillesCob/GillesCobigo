/** Pages « une seule proposition » par niche : adresse, site type montre en apercu, textes propres au metier. La page des echecs est celle d'origine. */

export type NicheProposition = "echecs" | "equitation";

export interface INicheProposition {
  /** Route de la page ; la page de prix est sous <chemin>/tarif. */
  chemin: string;
  urlExemple: string;
  /** Images d'apercu du site type (ordinateur 1440 px, telephone en densite 2), prises sur l'exemple : evitent de charger le site entier dans deux iframes (14/12/2026). */
  imagePc: string;
  imageTel: string;
  /** Cle de theme du site type, posee a « light » avant le chargement de l'iframe. */
  cleTheme: string;
  /** Largeur du cadre telephone de l'apercu, en pixels. */
  largeurTelephone: 375 | 390;
  nomRepli: string;
  titre: string;
  principe: string;
  /** Champ « source » de la demande envoyee. */
  source: string;
}

export const NICHES_PROPOSITION: Record<NicheProposition, INicheProposition> = {
  echecs: {
    chemin: "/proposition",
    urlExemple: "/exemple-club-echecs/designs-niches/echecs/cours-loisirs.html?palette=ocean",
    imagePc: "/images/proposition/echecs-pc.webp",
    imageTel: "/images/proposition/echecs-tel.webp",
    cleTheme: "demo-echecs-cours-theme",
    largeurTelephone: 390,
    nomRepli: "votre club",
    titre: "Voici à quoi peut ressembler le site d'un club d'échecs",
    principe:
      "Cet exemple vous montre ce que je peux construire pour un club. Si vous le souhaitez, je réalise gratuitement deux propositions à partir des informations de votre site actuel, pour que vous voyiez concrètement ce que le vôtre pourrait devenir.",
    source: "Test A - page d'entrée une proposition",
  },
  equitation: {
    chemin: "/proposition/equitation",
    urlExemple: "/exemple-centre-equestre/designs-niches/equitation/cours-loisirs.html?palette=ocean",
    imagePc: "/images/proposition/equitation-pc.webp",
    imageTel: "/images/proposition/equitation-tel.webp",
    cleTheme: "demo-equitation-cours-theme",
    largeurTelephone: 375,
    nomRepli: "votre centre équestre",
    titre: "Voici à quoi peut ressembler le site d'un centre équestre",
    principe:
      "Cet exemple vous montre ce que je peux construire pour un centre équestre. Si vous le souhaitez, je réalise gratuitement deux propositions à partir des informations de votre site actuel, pour que vous voyiez concrètement ce que le vôtre pourrait devenir.",
    source: "Test A équitation - page d'entrée une proposition",
  },
};
