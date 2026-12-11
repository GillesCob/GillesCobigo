/* Barre de navigation des exemples de la page d'accueil de Gilles Cobigo.
   Un seul endroit pour l'aperçu de la page d'accueil et pour les pages ouvertes au clic, afin que les deux montrent les mêmes liens.
   Les fichiers des designs ne sont pas modifiés : le tri est appliqué à l'affichage. Pour La Cave et Boxing, dont la barre complète
   n'apparaît qu'à 90 rem (1440 px), les règles de ce seuil sont rejouées dès 60 rem, pour voir les liens et non le menu replié. */
const DEMO_LIENS={
  artisan:["accueil","a propos","nos services","galerie","tarifs","horaires et lieu","contact"],
  commerce:["accueil","a propos","nos produits","galerie","tarifs","horaires et lieu","contact"],
  "cours-loisirs":["accueil","a propos","ecole et cours","galerie","tarifs","horaires et lieu","contact"]
};
/* Textes de la section « Nos services » (Larrieu) et « Nos produits » (La Cave Voûtée) : dans les designs, cette section reprend le contenu
   d'un club d'échecs ; pour la présentation, ses textes sont remplacés à l'affichage par ceux du métier de l'exemple (les designs ne sont pas modifiés) */
const DEMO_TEXTES={
  artisan:{
    "Cours et formations":"Nos prestations","École et cours":"Nos services",
    "Trois niveaux, chacun une marche de plus : on entre au niveau qui correspond à son jeu.":"Trois types d'intervention, de l'urgence au suivi : on choisit celle qui correspond à votre besoin.",
    "Débutant":"Dépannage","Poser les bases du jeu.":"Intervenir vite, sans attendre.","Prérequis :":"Délai :","Aucun":"Le jour même",
    "Initiation":"Fuite d'eau","Les règles du jeu, la marche des pièces et les premiers mats, pas à pas.":"Recherche de fuite, réparation et remise en eau, au plus vite.",
    "Découverte":"Chauffe-eau en panne","Groupe jeunes. Apprendre en jouant : les pièces, l'échiquier et des défis courts.":"Diagnostic et remplacement d'un chauffe-eau électrique ou gaz.",
    "Intermédiaire":"Installation","Gagner en méthode et en précision.":"Poser du neuf, proprement.","Connaître les règles":"Sur devis",
    "Jeux tactiques":"Robinetterie","Groupe jeunes. Fourchettes, clouages et pièges à reconnaître, sous forme de jeux.":"Remplacement de robinets, de mitigeurs et de siphons.",
    "Perfectionnement":"Douche et salle de bain","Ouvertures, plans de milieu de partie et finales essentielles.":"Pose de receveur, de colonne de douche et de meuble vasque.",
    "Tactique des ados":"Radiateurs","Groupe jeunes. Calcul de variantes et combinaisons, avec l'analyse de ses propres parties.":"Pose et remplacement de radiateurs, avec purge du circuit.",
    "Avancé":"Entretien","Affiner sa compréhension des parties.":"Garder son installation en forme.","Avoir joué en compétition, ou un niveau équivalent":"Contrat annuel",
    "Analyse de parties":"Détartrage","Parties commentées et positions critiques, étudiées en groupe.":"Détartrage du chauffe-eau et contrôle des organes de sécurité.",
    "Préparation compétition":"Entretien de chaudière","Répertoire d'ouvertures, gestion du temps et du calme avant une compétition.":"Contrôle annuel, nettoyage et attestation d'entretien.",
    "__service":"Service"
  },
  "cours-loisirs":{
    "Jouer mieux, à son rythme : des cours pour chaque niveau, ouverts à tous les âges.":"Progresser à son rythme : des cours pour chaque niveau, ouverts à tous les âges.",
    "Poser les bases du jeu.":"Poser les bases de la boxe.",
    "Les règles du jeu, la marche des pièces et les premiers mats, pas à pas.":"La garde, les déplacements et les premiers enchaînements, pas à pas.",
    "Les règles et la marche des pièces":"La garde et les déplacements","Les mats élémentaires":"Les premiers coups","Lire et noter une partie":"Le travail au sac",
    "Groupe jeunes. Apprendre en jouant : les pièces, l'échiquier et des défis courts.":"Groupe jeunes. Apprendre en jouant : la garde, la distance et des jeux d'appuis.",
    "Reconnaître chaque pièce":"Reconnaître les coups","Gagner du matériel":"Gagner en coordination","Mater en deux coups":"Esquiver et riposter",
    "Jeux tactiques":"Jeux d'opposition","Groupe jeunes. Fourchettes, clouages et pièges à reconnaître, sous forme de jeux.":"Groupe jeunes. Distance, esquives et feintes, sous forme de jeux.",
    "Fourchettes et clouages":"Distance et esquives","Protéger ses pièces":"Protéger sa garde","Déjouer un piège":"Déjouer une feinte",
    "Ouvertures, plans de milieu de partie et finales essentielles.":"Enchaînements, jeu de jambes et travail en rounds.",
    "Principes d'ouverture":"Enchaînements de base","Construire un plan":"Construire un enchaînement","Finales de base":"Finir un round",
    "Tactique des ados":"Boxe des ados","Groupe jeunes. Calcul de variantes et combinaisons, avec l'analyse de ses propres parties.":"Groupe jeunes. Enchaînements et combinaisons, avec l'analyse de ses propres passes.",
    "Calculer plusieurs coups":"Enchaîner plusieurs coups","Relire ses parties":"Revoir ses passes",
    "Affiner sa compréhension des parties.":"Affiner son placement et sa lecture de l'adversaire.",
    "Analyse de parties":"Analyse de combats","Parties commentées et positions critiques, étudiées en groupe.":"Combats commentés et situations clés, étudiés en groupe.",
    "Comparer les plans":"Comparer les stratégies",
    "Répertoire d'ouvertures, gestion du temps et du calme avant une compétition.":"Gestion de l'effort, de la distance et du calme avant une compétition.",
    "Construire un répertoire":"Construire son plan de combat","Gérer son temps de réflexion":"Gérer son effort"
  },
  commerce:{
    "Cours et formations":"Notre sélection","École et cours":"Nos produits",
    "Des cours pour progresser, du premier pas aux parties les plus fines.":"Des vins et des produits choisis avec soin, du coffret découverte aux grandes bouteilles.",
    "Débutant":"Pour découvrir","Poser les bases du jeu.":"Goûter sans se tromper.",
    "Initiation":"Coffret découverte","Les règles du jeu, la marche des pièces et les premiers mats, pas à pas.":"Trois bouteilles choisies pour un premier tour des régions.",
    "Les règles et la marche des pièces":"Trois bouteilles, trois régions","Les mats élémentaires":"Une fiche de dégustation","Lire et noter une partie":"Idéal pour offrir",
    "Découverte":"Vins du mois","Groupe jeunes. Apprendre en jouant : les pièces, l'échiquier et des défis courts.":"Une sélection renouvelée chaque mois, à prix doux.",
    "Reconnaître chaque pièce":"Producteurs indépendants","Gagner du matériel":"Prix doux","Mater en deux coups":"Stock limité",
    "Intermédiaire":"Pour les amateurs","Gagner en méthode et en précision.":"Aller plus loin dans la cave.",
    "Perfectionnement":"Grands crus","Ouvertures, plans de milieu de partie et finales essentielles.":"Bouteilles de garde, à ouvrir dans quelques années.",
    "Principes d'ouverture":"Millésimes de garde","Construire un plan":"Conseils de service","Finales de base":"Caisse bois sur demande",
    "Tactique des ados":"Vins naturels","Groupe jeunes. Calcul de variantes et combinaisons, avec l'analyse de ses propres parties.":"Des cuvées vivantes, issues de vignerons engagés.",
    "Calculer plusieurs coups":"Vignerons engagés","Combinaisons classiques":"Sans intrants ajoutés","Relire ses parties":"À servir frais",
    "Jeux tactiques":"Épicerie fine","Groupe jeunes. Fourchettes, clouages et pièges à reconnaître, sous forme de jeux.":"Terrines, conserves et douceurs pour accompagner.",
    "Fourchettes et clouages":"Terrines du Sud-Ouest","Protéger ses pièces":"Conserves de saison","Déjouer un piège":"Chocolats et biscuits",
    "Avancé":"Pour les passionnés","Affiner sa compréhension des parties.":"Un conseil sur mesure.",
    "Analyse de parties":"Dégustation à la cave","Parties commentées et positions critiques, étudiées en groupe.":"Soirées commentées avec le vigneron, en groupe restreint.",
    "Repérer le moment décisif":"Accords mets et vins","Comparer les plans":"Comparer les cépages","Tirer des leçons d'une défaite":"Apprendre à décrire un vin",
    "Préparation compétition":"Cave sur mesure","Répertoire d'ouvertures, gestion du temps et du calme avant une compétition.":"Constituer sa cave selon son budget et ses goûts.",
    "Construire un répertoire":"Définir son budget","Gérer son temps de réflexion":"Choisir ses millésimes","Rester concentré":"Suivre sa cave"
  }
};
function demoRemplace(doc,dico){
  const w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){
    const t=n.textContent.trim();if(!t)continue;
    let r=dico[t];
    if(r===undefined&&dico.__service){const m=/^Cours (\d+)$/.exec(t);if(m)r=dico.__service+" "+m[1];}
    if(r!==undefined)n.textContent=n.textContent.replace(t,r);
  }
  doc.querySelectorAll(".rm-txt,.rm-ok").forEach(e=>e.remove());
}
function demoServices(pageDoc,cle){
  const dico=DEMO_TEXTES[cle];if(!dico)return;
  const appliquer=f=>{
    const go=()=>{try{demoRemplace(f.contentDocument,dico)}catch(e){}};
    f.addEventListener("load",()=>{go();setTimeout(go,400);setTimeout(go,1500);});
    if(f.contentDocument&&f.contentDocument.readyState==="complete")go();
  };
  const cherche=()=>{const f=pageDoc.querySelector("#ecole-cours iframe");if(f&&!f.dataset.demo){f.dataset.demo="1";appliquer(f);}};
  cherche();new MutationObserver(cherche).observe(pageDoc.body,{childList:true,subtree:true});
}
const demoNettoie=t=>t.normalize("NFD").replace(/\p{M}/gu,"").replace(/\s+/g," ").trim().toLowerCase();
function demoBarre(f){
  const cle=(f.getAttribute("src")||f.dataset.src).split("?")[0].split("/").pop().replace(".html","");
  const keep=DEMO_LIENS[cle];if(!keep)return;
  const go=()=>{
    const doc=f.contentDocument;if(!doc||!doc.body||doc.head.querySelector("style[data-demo-barre]"))return;
    const css=doc.createElement("style");css.dataset.demoBarre="";
    for(const sheet of doc.styleSheets){let rules;try{rules=sheet.cssRules}catch(e){continue}
      for(const r of rules)if(r.type===CSSRule.MEDIA_RULE&&/min-width:\s*90rem/.test(r.conditionText))
        css.textContent+="@media (min-width: 60rem){"+[...r.cssRules].map(x=>x.cssText).join("")+"}";}
    doc.head.append(css);
    const clean=()=>doc.querySelectorAll(".nav-bureau a,.nav-liste a").forEach(a=>{if(!keep.includes(demoNettoie(a.textContent)))a.remove();});
    clean();new MutationObserver(clean).observe(doc.body,{childList:true,subtree:true});
    demoServices(doc,cle);
  };
  f.addEventListener("load",go);if(f.contentDocument?.readyState==="complete")go();
}

/* Thème et coloris d'un exemple, appliqués à l'affichage sans rien écrire dans le stockage du navigateur
   (sinon le choix se retrouverait dans les autres aperçus du même design) : le mode passe par l'attribut de la page,
   le coloris par les contrôles du design, dont la trace dans le stockage est aussitôt retirée. */
function demoTheme(f,mode,pal){
  const go=()=>{
    const d=f.contentDocument;if(!d||!d.documentElement)return;const r=d.documentElement;
    if(mode&&r.getAttribute("data-theme")!==mode)r.setAttribute("data-theme",mode);
    if(pal&&r.getAttribute("data-palette")!==pal){
      const o=d.querySelector('[data-pal="'+pal+'"]');
      if(o){o.click();try{d.defaultView.localStorage.removeItem((r.getAttribute("data-cle")||"site")+"-palette")}catch(e){}}
    }
  };
  f.addEventListener("load",()=>[0,500,1500,3500].forEach(ms=>setTimeout(go,ms)));
  if(f.contentDocument&&f.contentDocument.readyState==="complete")go();
}

/* Rejoue l'animation d'entrée du haut de page d'un exemple (les éléments qui apparaissent un à un) :
   la page est chargée d'avance, son animation s'est donc déjà jouée hors de vue ; on la relance quand l'exemple s'affiche. */
/* arrivée sur l'écran : la page est retenue avant son apparition tant que l'écran n'est pas découvert, sinon l'animation se joue hors de vue */
function demoRetenir(f,delai){
  const fin=performance.now()+delai;
  (function essai(){
    let d;try{d=f.contentDocument.querySelector("#accueil iframe").contentDocument;}catch(e){}
    if(!d||!d.body||!d.body.children.length){if(performance.now()<fin)setTimeout(essai,60);return;}
    const pris=new Set(),oter=()=>d.querySelectorAll(".is-visible").forEach(e=>{pris.add(e);e.classList.remove("is-visible");});
    const veille=new MutationObserver(oter);
    oter();veille.observe(d.body,{subtree:true,attributes:true,attributeFilter:["class"]});
    setTimeout(()=>{veille.disconnect();pris.forEach(e=>e.classList.add("is-visible"));},Math.max(0,fin-performance.now()));
  })();
}
function demoRejouer(f){
  try{
    const d=f.contentDocument.querySelector("#accueil iframe").contentDocument;
    const els=[...d.querySelectorAll(".is-visible")];
    els.forEach(e=>e.classList.remove("is-visible"));
    d.body.offsetHeight;
    setTimeout(()=>els.forEach(e=>e.classList.add("is-visible")),120);
  }catch(e){}
}
