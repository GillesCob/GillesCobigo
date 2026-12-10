/* Appel des sections validées : lit sections/sections-validees.json et insère, dans le design maître courant
   (<html data-template="commerce|artisan|sante|cours">), une iframe vers le fichier unique de chaque section,
   avec la variante du template (?embed=<k>), et génère la navbar complète du site type (entrées des sections non validées grisées). Aucune copie de contenu.
   Hauteur ajustée par postMessage "vue-h". Valider une section = ajouter une ligne à "sections" du manifeste (son entrée de navbar devient cliquable). Entrée groupée : champ "groupe" (ids des autres sections regroupées), cliquable dès qu'une section du groupe est validée, elle pointe sur la première validée. */
(function () {
  "use strict";
  var root = document.documentElement;
  var tpl = root.getAttribute("data-template");
  if (!tpl) { return; }
  // Bouton « Retour en haut » partagé (retour-haut.js, même dossier que ce script)
  try {
    var cs = document.currentScript;
    if (cs && cs.src) { var rh = document.createElement("script"); rh.src = cs.src.replace(/[^\/]*(\?.*)?$/, "retour-haut.js"); rh.defer = true; document.head.appendChild(rh); }
  } catch (e) {}
  var TOKENS = ["bg", "surface", "surface-2", "text", "muted", "border", "field-border", "accent", "on-accent", "ink", "ink-deep", "on-ink", "on-ink-muted", "accent-on-ink", "on-accent-ink", "shadow"];
  var frames = [];
  // Template de niche (mockups/designs-niches/<niche>/) : dossier des sections et ids exclus lus sur <html> ; sans ces attributs, comportement inchangé
  var base = root.getAttribute("data-sections-base") || "sections/";
  var exclus = (root.getAttribute("data-exclure") || "").split(/[\s,]+/).filter(Boolean);
  // Contenu de niche : fichier de contenu (chemin relatif au template) transmis à chaque section, qui le lit via contenu-niche.js ; absent, les sections gardent leur contenu actuel
  var contenu = root.getAttribute("data-contenu");
  var contenuUrl = contenu ? new URL(contenu, location.href).href : "";
  // Jeu de photos de la niche (P1 ou P2) : ?jeu= de l'adresse du template, sinon data-jeu sur <html>, sinon P1 ; transmis à chaque section
  var jeuParam = /[?&]jeu=(P[12])\b/.exec(location.search);
  var jeu = jeuParam ? jeuParam[1] : (root.getAttribute("data-jeu") || "P1");
  // Page d'une actualité d'un template de niche (?page=actualite, seulement avec un contenu de niche) : le même fichier affiche alors la page Article (S-407) à la place des sections, avec la même navbar et le même pied de page.
  // accueilUrl / actuUrl : adresses du template (jeu conservé), transmises aux sections pour que « Lire la suite », le retour et la navbar naviguent la fenêtre parente
  var pageActu = !!contenuUrl && /[?&]page=actualite\b/.test(location.search);
  // Pages multiples d'un club (P1 ou P2 d'un prospect, mockups/designs-niches/<niche>/clubs/<club>/<p1|p2>/) : trois attributs facultatifs sur <html>, sans effet quand ils sont absents.
  // data-sections-page = « id[:mode] id[:mode] ... » (sections de CETTE page, dans cet ordre, au lieu du manifeste complet ; le mode est transmis à la section en ?mode=, ex. agenda-evenements:apercu) ;
  // data-nav-pages = JSON [{ "libelle": "Accueil", "href": "index.html", "courant": true }] (la navbar du design maître devient une navigation entre pages) ;
  // data-liens-pages = JSON { "agenda": "agenda.html" } (adresses des pages, résolues en absolu et transmises aux sections en ?pages=, pour leurs liens « Voir plus »).
  var sectionsPage = (root.getAttribute("data-sections-page") || "").split(/\s+/).filter(Boolean);
  var navPages = null, liensPages = {};
  try { navPages = JSON.parse(root.getAttribute("data-nav-pages") || "null"); } catch (e) { navPages = null; }
  try { var lp = JSON.parse(root.getAttribute("data-liens-pages") || "{}"); Object.keys(lp).forEach(function (k) { liensPages[k] = new URL(lp[k], location.href).href; }); } catch (e) { liensPages = {}; }
  var accueilUrl = location.pathname + "?jeu=" + jeu;
  var actuUrl = location.pathname + "?jeu=" + jeu + "&page=actualite";
  if (pageActu) {
    var marque = document.querySelector(".site-header .brand");
    if (marque) { marque.setAttribute("href", accueilUrl); }
  }

  // Navbar propre au design (design maître seulement) : attribut data-navbar sur <html> (artisan|commerce|cours|sante). Sans cet attribut (templates de niche), l'ancienne navbar est conservée à l'identique.
  var navMaitre = root.getAttribute("data-navbar");
  var scriptSrc = document.currentScript && document.currentScript.src;
  if (navMaitre && scriptSrc) {
    var lien = document.createElement("link");
    lien.rel = "stylesheet";
    lien.href = new URL("navbar-maitres.css", scriptSrc).href;
    document.head.appendChild(lien);
  }
  var css = document.createElement("style");
  var cssNavAncienne =
    ".nav-sections { flex: 1 1 auto; min-width: 0; display: flex; justify-content: center; gap: 0.15rem; overflow-x: auto; scrollbar-width: none; }" +
    ".nav-sections::-webkit-scrollbar { display: none; }" +
    ".nav-sections a { flex: none; padding: 0.55rem 0.7rem; color: var(--text); text-decoration: none; font-weight: 600; font-size: 0.95rem; border-radius: 0.5rem; border-bottom: 2px solid transparent; white-space: nowrap; }" +
    ".nav-sections a[href]:hover, .nav-sections a[href]:focus-visible { color: var(--accent); border-bottom-color: var(--accent); }" +
    ".nav-sections a[aria-disabled=\"true\"] { color: var(--muted); font-weight: 400; cursor: default; user-select: none; }" +
    ".header-inner.nav-bas { flex-wrap: wrap; row-gap: 0; } .header-inner.nav-bas .brand { order: 1; } .header-inner.nav-bas .header-actions { order: 2; } .header-inner.nav-bas .nav-sections { order: 3; flex: 1 0 100%; justify-content: flex-start; margin-inline: -0.35rem; padding-bottom: 0.35rem; }" +
    "@media (max-width: 40rem) { .nav-sections a { padding: 0.5rem 0.55rem; font-size: 0.9rem; } }";
  css.textContent = "#main-content { min-height: 60vh; } #main-content.page-plein { flex: none; min-height: 0; } html.page-plein { background: var(--ink-deep, var(--bg)); } html.page-plein body { min-height: 0; } .section-appelee { scroll-margin-top: 0; } .section-appelee iframe.plein-ecran { position: fixed !important; top: 0; left: 0; z-index: 2147483647; width: 100% !important; height: 100% !important; height: 100dvh !important; min-height: 0 !important; }" + (navMaitre ? "" : cssNavAncienne) +
    " .brand-logo-picto { padding: 0.45rem; border-style: solid; border-color: var(--border); background: var(--surface-2); color: var(--accent); }";
  document.head.appendChild(css);
  // Pictogramme du logo de la navbar : sur un template de niche qui porte data-picto-logo sur <html>, le tracé SVG « pictoLogo » du fichier de contenu (data-contenu) remplace les initiales ; sans cet attribut, sans contenu ou sans pictoLogo, les initiales restent.
  // Le fichier de contenu est chargé ici s'il ne l'est pas déjà (déjà préchargé par le template).
  function poserPicto() {
    var d = window.CONTENU_NICHE && window.CONTENU_NICHE.pictoLogo, l = document.querySelector(".site-header .brand-logo[data-slot=\"logo\"]");
    if (!d || !l) { return; }
    l.innerHTML = '<svg viewBox="0 0 100 100" width="100%" height="100%" focusable="false" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + d + '"/></svg>';
    l.classList.add("brand-logo-picto");
  }
  if (root.hasAttribute("data-picto-logo") && contenuUrl) {
    if (window.CONTENU_NICHE) { poserPicto(); } else {
      var sc = document.createElement("script");
      sc.src = contenuUrl;
      sc.onload = poserPicto;
      document.head.appendChild(sc);
    }
  }
  var nav = null;
  // Défilement vers une ancre : une seule fonction pour tous les liens d'ancre de la page (navbar comprise).
  // Les sections appelées sont des iframes dont la hauteur change après le clic : la destination (haut de la cible pile sous la navbar sticky) est donc relue à chaque image et la trajectoire s'y adapte, sans saut ni recalage après coup.
  function bas() {
    var hdr = document.querySelector(".site-header");
    return hdr ? Math.round(hdr.getBoundingClientRect().height + (parseFloat(getComputedStyle(hdr).top) || 0)) : 0;
  }
  // Ancre interne d'une section (champ « ancres » du manifeste, ex. formulaire-contact de la section contact) : l'adresse page.html#<ancre> fait défiler jusqu'à l'élément [data-ancre="<ancre>"] visible dans l'iframe de la section, pas seulement jusqu'au haut de la section.
  var ancresInternes = {}, MARGE_ANCRE = 16;
  function sectionDe(id) { return document.getElementById(id) || (ancresInternes[id] ? document.getElementById(ancresInternes[id]) : null); }
  function decalageInterne(sec, ancre) {
    var f = sec.querySelector("iframe");
    try {
      var els = f && f.contentDocument ? f.contentDocument.querySelectorAll("[data-ancre=\"" + ancre + "\"]") : [];
      for (var i = 0; i < els.length; i++) { if (els[i].getClientRects().length) { return Math.max(0, els[i].getBoundingClientRect().top - MARGE_ANCRE); } }
    } catch (e) { /* iframe d'une autre origine : haut de la section */ }
    return null; // élément pas encore rendu (iframe en cours de chargement) : haut de la section en attendant
  }
  function destination(cible, ancre) {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, window.scrollY + cible.getBoundingClientRect().top + (ancre ? decalageInterne(cible, ancre) || 0 : 0) - bas()));
  }
  var rafId = 0;
  // Entrée de navbar verrouillée pendant le défilement déclenché par un clic : le suivi de section active ne souligne que cette entrée, jamais celles traversées. majNav et idsNav sont posés par la navbar du design maître.
  var verrou = null, majNav = null, idsNav = {};
  function deverrouiller() { if (verrou) { verrou = null; if (majNav) { majNav(); } } }
  function arreter() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } deverrouiller(); }
  function defilerVers(id) {
    var cible = sectionDe(id), ancre = cible && cible.id !== id ? id : null;
    arreter();
    if (!cible) { return; }
    id = cible.id;
    chargerJusqua(cible);
    if (idsNav[id]) { verrou = id; if (majNav) { majNav(); } }
    var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var depart = window.scrollY, debut = performance.now(), stable = 0;
    // Durée proportionnelle à la distance, bornée (400 à 900 ms)
    var duree = calme ? 0 : Math.min(900, Math.max(400, Math.abs(destination(cible, ancre) - depart) * 0.4));
    function pas(t) {
      var fin = destination(cible, ancre), p = duree ? Math.min(1, (t - debut) / duree) : 1;
      var e = 1 - Math.pow(1 - p, 3); // easeOutCubic
      window.scrollTo({ top: depart + (fin - depart) * e, behavior: "instant" });
      // Après l'animation, on suit encore la cible jusqu'à ce que la mise en page soit stable (iframes qui finissent de charger), 4 s au plus
      stable = p < 1 || Math.abs(fin - window.scrollY) > 1 || (ancre && decalageInterne(cible, ancre) === null) ? 0 : stable + 1;
      rafId = stable < 20 && t - debut < 4000 ? requestAnimationFrame(pas) : 0;
      if (!rafId) { deverrouiller(); } // fin du défilement (stable ou plafond de 4 s) : le suivi de section reprend la main
    }
    rafId = requestAnimationFrame(pas);
  }
  // L'utilisateur reprend la main (molette, tactile, clavier, barre de défilement) : on s'arrête
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, arreter, { passive: true }); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^=\"#\"]");
    if (!a || a.classList.contains("skip-link") || a.getAttribute("href").length < 2) { return; } // le lien d'évitement garde le comportement natif (déplace le focus)
    var id = a.getAttribute("href").slice(1);
    if (!sectionDe(id)) { return; }
    e.preventDefault();
    try { history.replaceState(null, "", "#" + id); } catch (x) { /* file:// */ }
    defilerVers(id);
  });
  // Changement d'ancre dans l'URL sans rechargement : même défilement que le clic
  window.addEventListener("hashchange", function () { var id = location.hash.slice(1); if (id && sectionDe(id)) { defilerVers(id); } });
  // Navigation complète du site type (ordre et libellés propres au template, lus dans le manifeste) ; une entrée est cliquable seulement si sa section est validée
  // Navbar propre au design maître (data-navbar) : une barre « bureau » (<nav>) et un menu replié (<details name="menu-site">, un seul name sur la page) construits avec les mêmes liens ; le CSS (navbar-maitres.css) montre l'un ou l'autre selon la largeur. aria-current="location" sur l'entrée de la section visible.
  function construireNavMaitre(entrees, validees) {
    var inner = document.querySelector(".site-header .header-inner");
    if (!inner || !entrees || !entrees.length) { return; }
    var liens = [];
    function fabriquer(etiquette) {
      var n = document.createElement("nav");
      n.setAttribute("aria-label", etiquette);
      entrees.forEach(function (e) {
        var a = document.createElement("a");
        a.textContent = e.libelle;
        // Navigation entre pages d'un club : lien direct, page courante marquée, jamais suivi par le suivi de section
        if (e.href) {
          a.href = e.href;
          if (e.courant) { a.setAttribute("aria-current", "page"); }
          liens.push({ a: a, ids: [], fixe: true });
          n.appendChild(a);
          return;
        }
        var cible = [e.section].concat(e.groupe || []).filter(function (id) { return validees[id]; })[0];
        if (cible) { a.href = (pageActu ? accueilUrl : "") + "#" + cible; } else { a.setAttribute("role", "link"); a.setAttribute("aria-disabled", "true"); }
        liens.push({ a: a, ids: [e.section].concat(e.groupe || []) });
        [e.section].concat(e.groupe || []).forEach(function (i) { idsNav[i] = true; });
        n.appendChild(a);
      });
      return n;
    }
    nav = fabriquer("Navigation du site");
    nav.className = "nav-bureau";
    var det = document.createElement("details");
    det.className = "nav-menu";
    det.setAttribute("name", "menu-site");
    var sum = document.createElement("summary");
    sum.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="l1" d="M4 7h16"/><path class="l2" d="M4 12h16"/><path class="l3" d="M4 17h16"/></svg><span class="lbl">Menu</span><span class="sr-only">de navigation du site</span>';
    det.appendChild(sum);
    var liste = fabriquer("Navigation du site (menu)");
    liste.className = "nav-liste";
    det.appendChild(liste);
    var act = inner.querySelector(".header-actions");
    inner.insertBefore(nav, act);
    inner.insertBefore(det, act);
    // Le menu se ferme après un choix, avec Échap (le focus revient sur le bouton) ou au clic ailleurs
    liste.addEventListener("click", function (e) { if (e.target.closest("a[href]")) { det.open = false; } });
    det.addEventListener("keydown", function (e) { if (e.key === "Escape" && det.open) { det.open = false; sum.focus(); } });
    document.addEventListener("click", function (e) { if (det.open && !det.contains(e.target)) { det.open = false; } });
    var pb = inner.querySelector(".palette-toggle");
    if (pb) { pb.addEventListener("click", function () { det.open = false; }); }
    // Entrée active : dernière section dont le haut est passé sous la navbar (marge de 35 % de la fenêtre)
    var courant = null, raf = 0;
    function actif() {
      raf = 0;
      var seuil = bas() + window.innerHeight * 0.35, id = null;
      if (verrou) { id = verrou; } else if (pageActu) { id = "actualites"; } else {
        frames.forEach(function (f) { var sec = f.parentNode; if (sec.getBoundingClientRect().top <= seuil) { id = sec.id; } });
      }
      if (id === courant) { return; }
      courant = id;
      liens.forEach(function (l) {
        if (l.fixe) { return; }
        if (id && l.ids.indexOf(id) > -1 && l.a.hasAttribute("href")) { l.a.setAttribute("aria-current", pageActu ? "page" : "location"); } else { l.a.removeAttribute("aria-current"); }
      });
    }
    majNav = actif;
    function planifier() { if (!raf) { raf = requestAnimationFrame(actif); } }
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier, { passive: true });
    setTimeout(actif, 300);
    setTimeout(actif, 1500);
  }
  function construireNav(entrees, validees) {
    if (navMaitre) { return construireNavMaitre(entrees, validees); }
    var inner = document.querySelector(".site-header .header-inner");
    if (!inner || !entrees || !entrees.length) { return; }
    nav = document.createElement("nav");
    nav.className = "nav-sections";
    nav.setAttribute("aria-label", "Navigation du site");
    entrees.forEach(function (e) {
      var a = document.createElement("a");
      a.textContent = e.libelle;
      // Entrée groupée : cliquable dès qu'une section du groupe est validée, elle pointe sur la première validée (la sienne d'abord, puis la liste "groupe")
      var cible = [e.section].concat(e.groupe || []).filter(function (id) { return validees[id]; })[0];
      if (cible) {
        a.href = (pageActu ? accueilUrl : "") + "#" + cible;
      } else {
        a.setAttribute("role", "link");
        a.setAttribute("aria-disabled", "true");
      }
      nav.appendChild(a);
    });
    inner.insertBefore(nav, inner.querySelector(".header-actions"));
    // La navbar passe sur une seconde ligne sous l'identité dès qu'elle ne tient pas entre l'identité et les actions
    function ajuster() {
      inner.classList.remove("nav-bas");
      var bas = nav.scrollWidth > nav.clientWidth + 1;
      inner.classList.toggle("nav-bas", bas);
      root.classList.toggle("nav-bas-actif", bas);
    }
    ajuster();
    window.addEventListener("resize", ajuster);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(ajuster); }
  }

  function tokens() {
    var cs = getComputedStyle(root), o = {};
    TOKENS.forEach(function (k) { var v = cs.getPropertyValue("--" + k).trim(); if (v) { o[k] = v; } });
    return o;
  }
  function envoyer(f) {
    try { f.contentWindow.postMessage({ t: "vue-theme", v: root.getAttribute("data-theme") }, "*"); f.contentWindow.postMessage({ t: "vue-tokens", v: tokens() }, "*"); } catch (e) { /* iframe pas prête */ }
  }
  function envoyerTous() { frames.forEach(envoyer); }

  // Image agrandie d'une section : son iframe passe en plein écran (classe, sans toucher à sa hauteur en ligne) et la page est figée à sa place.
  // body en position fixed : seul blocage qui tient aussi au doigt sur iOS (overflow: hidden n'y suffit pas). La section garde sa hauteur pour que rien ne bouge dessous.
  var pleinEcran = null;
  function ouvrirPleinEcran(f) {
    if (pleinEcran) { return; }
    var y = window.scrollY, b = document.body.style;
    pleinEcran = { f: f, y: y, body: document.body.getAttribute("style"), racine: root.style.overflow };
    f.parentNode.style.minHeight = f.parentNode.offsetHeight + "px";
    f.classList.add("plein-ecran");
    b.position = "fixed"; b.top = -y + "px"; b.left = "0"; b.right = "0"; b.width = "100%";
    root.style.overflow = "hidden";
  }
  function fermerPleinEcran(f) {
    if (!pleinEcran || pleinEcran.f !== f) { return; }
    var p = pleinEcran; pleinEcran = null;
    if (p.body === null) { document.body.removeAttribute("style"); } else { document.body.setAttribute("style", p.body); }
    root.style.overflow = p.racine;
    f.classList.remove("plein-ecran");
    f.parentNode.style.minHeight = "";
    window.scrollTo({ top: p.y, behavior: "instant" });
  }

  window.addEventListener("message", function (e) {
    var d = e.data;
    // Une section demande d'aller à une autre section de la page (bouton du héros, ex. « Voir le planning »)
    if (d && d.t === "vue-ancre" && typeof d.id === "string") { if (sectionDe(d.id)) { try { history.replaceState(null, "", "#" + d.id); } catch (x) { /* file:// */ } defilerVers(d.id); } return; }
    if (d && d.t === "vue-plein-ecran") { frames.forEach(function (f) { if (f.contentWindow === e.source) { (d.ouvert ? ouvrirPleinEcran : fermerPleinEcran)(f); } }); return; }
    // Une section demande de faire défiler la fenêtre pour amener sa barre de filtres sous la navbar (jamais vers le haut)
    if (d && d.t === "vue-defiler" && typeof d.y === "number") {
      frames.forEach(function (f) {
        if (f.contentWindow !== e.source) { return; }
        function defiler() {
          var hdr = document.querySelector(".site-header");
          var nb = hdr ? hdr.getBoundingClientRect().bottom : 0;
          var haut = f.getBoundingClientRect().top + d.y;
          if (haut <= nb + (d.marge || 0) + 1) { return; }
          window.scrollTo({ top: window.scrollY + haut - nb - (d.marge || 0), behavior: d.calme ? "auto" : "smooth" });
        }
        defiler();
        // La hauteur de l'iframe suit le contenu avec un léger retard : second passage une fois la page réajustée
        setTimeout(defiler, 350);
      });
      return;
    }
    // Section plein cadre (ex. Problème du jour) : l'iframe prend la hauteur de la fenêtre moins navbar moins pied de page, sans défilement
    // Section qui demande la hauteur fixe de la fenêtre (Agenda commerce, largeur ordinateur) : seules ces sections sont concernées, les autres suivent leur contenu
    if (d && d.t === "vue-fixe") { frames.forEach(function (f) { if (f.contentWindow === e.source) { f.fixeDemande = true; } }); ajusterFixe(); return; }
    if (d && d.t === "vue-plein") { frames.forEach(function (f) { if (f.contentWindow === e.source) { f.plein = true; } }); ajusterFixe(); return; }
    // Parallaxe du fond du hero (variante santé) : la section s'inscrit, le parent lui transmet sa position par rapport à la fenêtre (un seul écouteur passif, une image à la fois)
    if (d && d.t === "vue-parallaxe") { frames.forEach(function (f) { if (f.contentWindow === e.source && parFrames.indexOf(f) < 0) { parFrames.push(f); } }); parDemarrer(); return; }
    if (!d || d.t !== "vue-h") { return; }
    frames.forEach(function (f) { if (f.contentWindow === e.source && !f.hautFixe && !f.plein) { f.style.minHeight = "0"; f.style.height = d.h + "px"; } /* la réserve min-height des CSS de page (24rem, avant chargement) tombe dès que la section a rendu sa vraie hauteur : plus de bande vide (29/11) */ });
  });
  var parFrames = [], parRaf = 0, parOn = false;
  function parEnvoyer() {
    parRaf = 0;
    var vh = window.innerHeight;
    parFrames.forEach(function (f) {
      var r = f.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) { return; }
      try { f.contentWindow.postMessage({ t: "vue-scroll", y: -r.top, vh: vh }, "*"); } catch (x) { /* iframe pas prête */ }
    });
  }
  function parPlanifier() { if (!parRaf) { parRaf = requestAnimationFrame(parEnvoyer); } }
  function parDemarrer() {
    if (!parOn) {
      parOn = true;
      window.addEventListener("scroll", parPlanifier, { passive: true });
      window.addEventListener("resize", parPlanifier, { passive: true });
    }
    parPlanifier();
  }
  // Mode hauteur fixe (Design 2, largeur ordinateur) : l'iframe prend la hauteur de la fenêtre moins la navbar, la section ne renvoie pas de hauteur de contenu
  function ajusterFixe() {
    var hdr = document.querySelector(".site-header"), ftr = document.querySelector(".site-footer");
    var rsv = document.querySelector(".reserve-haut"); // bandeau réservé au-dessus de la navbar (navbar Design 2), compté aussi (28/11)
    var pad = parseFloat(getComputedStyle(document.body).paddingTop) || 0; // réserve haute du funnel, comptée aussi (29/11)
    frames.forEach(function (f) {
      if (f.plein) {
        f.hautFixe = true;
        var mc = document.getElementById("main-content"); if (mc) { mc.classList.add("page-plein"); root.classList.add("page-plein"); }
        // marge haute du footer (4rem, footer S-913) comptée aussi : la section pleine ne touche pas le pied de page (01/12)
        f.style.height = Math.max(320, window.innerHeight - pad - (hdr ? hdr.offsetHeight : 0) - (ftr ? ftr.offsetHeight + (parseFloat(getComputedStyle(ftr).marginTop) || 0) : 0) - (rsv ? rsv.offsetHeight : 0)) + "px";
        return;
      }
      var fixe = !!f.fixeDemande && tpl === "commerce" && window.innerWidth >= 1000;
      f.hautFixe = fixe;
      if (fixe) { f.style.height = Math.max(480, window.innerHeight - (hdr ? hdr.offsetHeight : 0)) + "px"; }
    });
  }
  // Page courte : le pied de page reste en bas de la fenêtre (pied de page collant défini dans la section Footer S-913, décision de Gilles du 01/12, remplace la règle du 29/11 où il suivait le contenu)
  window.addEventListener("resize", ajusterFixe);
  window.addEventListener("load", function () { setTimeout(ajusterFixe, 400); });

  // Chargement échelonné des sections (mesuré le 23/11 : les 11 iframes partaient ensemble et se disputaient la bande passante, chacune avec son fichier de contenu et ses images, la section visible attendait les autres).
  // 1) une section qui entre dans la fenêtre se charge tout de suite ; 2) les autres se chargent à raison de 2 à la fois, de la plus proche de la fenêtre à la plus éloignée, dès la page chargée (le cache sert les fichiers communs) ; 3) un clic d'ancre charge la cible puis ce qui la précède.
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting && (!prioritaire || en.target === prioritaire)) { io.unobserve(en.target); charger(en.target); } });
  }, { rootMargin: "0px" }) : null;
  var enCours = 0, fondTimer = 0;
  function charger(f) {
    if (!f.srcPlan || f.getAttribute("src")) { return; }
    enCours++;
    f.src = f.srcPlan;
  }
  // Section cible d'un clic d'ancre : tant qu'elle n'est pas chargée, aucune autre section ne se charge (elles se disputeraient la bande passante, mesuré le 23/11)
  var prioritaire = null, prioTimer = 0;
  function liberer() { prioritaire = null; clearTimeout(prioTimer); }
  function finChargement(e) {
    enCours = Math.max(0, enCours - 1);
    if (prioritaire && e && e.target === prioritaire) { liberer(); }
    clearTimeout(fondTimer); fondTimer = setTimeout(fond, 100);
  }
  function ordre() { return frames.slice().sort(function (a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; }); }
  function distance(f) {
    var r = f.getBoundingClientRect(), vh = window.innerHeight;
    return r.bottom < 0 ? -r.bottom : (r.top > vh ? r.top - vh : 0);
  }
  function fond() {
    if (prioritaire) { return; }
    while (enCours < 2) {
      var f = null, dmin = Infinity;
      frames.forEach(function (x) { if (x.srcPlan && !x.getAttribute("src")) { var d = distance(x); if (d < dmin) { dmin = d; f = x; } } });
      if (!f) { return; }
      if (io) { io.unobserve(f); }
      charger(f);
    }
  }
  function demarrerFond() {
    if (document.readyState === "complete") { fondTimer = setTimeout(fond, 300); } else { window.addEventListener("load", function () { fondTimer = setTimeout(fond, 300); }); }
  }
  // Clic d'ancre : la cible se charge seule et en premier ; les sections qui la précèdent suivent ensuite par le chargement de fond (la destination du défilement est relue à chaque image, la cible reste calée)
  function chargerJusqua(sec) {
    var f = sec.querySelector("iframe");
    if (!f) { return; }
    if (io) { io.unobserve(f); }
    if (!f.getAttribute("src")) {
      liberer();
      prioritaire = f;
      prioTimer = setTimeout(function () { prioritaire = null; fond(); }, 8000);
    }
    charger(f);
  }

  var pending = 0;
  function rafEnvoi() { if (pending) { return; } pending = requestAnimationFrame(function () { pending = 0; envoyerTous(); }); }
  new MutationObserver(rafEnvoi).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-palette", "style"] });
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) { mq.addEventListener("change", rafEnvoi); }
  }

  // Ordre de la navbar = ordre d'affichage des sections dans la page, jamais celui du manifeste : une entrée prend la place de sa section cible (la première validée de son groupe) dans le DOM.
  // Page d'une actualité (une seule section dans le DOM) : ordre d'insertion de l'accueil, c'est-à-dire celui des sections du manifeste. Une entrée sans section validée (grisée) suit l'entrée validée qui la précède dans le manifeste (en tête de liste s'il n'y en a pas).
  function ordonnerEntrees(entrees, validees, idsManifeste) {
    function rang(e) {
      var cible = [e.section].concat(e.groupe || []).filter(function (id) { return validees[id]; })[0];
      if (!cible) { return -1; }
      if (pageActu) { return idsManifeste.indexOf(cible); }
      var el = document.getElementById(cible);
      return el ? ordre().indexOf(el.querySelector("iframe")) : -1;
    }
    var blocs = [], tete = [];
    entrees.forEach(function (e) {
      var r = rang(e);
      if (r >= 0) { blocs.push({ r: r, entrees: [e] }); } else if (blocs.length) { blocs[blocs.length - 1].entrees.push(e); } else { tete.push(e); }
    });
    blocs.sort(function (a, b) { return a.r - b.r; });
    return blocs.reduce(function (liste, b) { return liste.concat(b.entrees); }, tete);
  }

  // « apercu-pret » : émis une seule fois, dès que toutes les sections visibles dans la fenêtre sont peintes avec la palette de la page (la page lève alors son logo d'attente)
  var annonce = false;
  function signalerPret() {
    if (annonce) { return; }
    var vh = window.innerHeight;
    if (frames.some(function (f) { var r = f.getBoundingClientRect(); return !f.levee && r.top < vh && r.bottom > 0; })) { return; }
    annonce = true;
    window.dispatchEvent(new Event("apercu-pret"));
  }

  fetch(base + "sections-validees.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (m) {
    var validees = {};
    (m.sections || []).forEach(function (s) { if (s.emplacements && s.emplacements[tpl]) { validees[s.id] = true; } });
    var liste = pageActu ? (m.pages || []).filter(function (p) { return p.id === "article"; }) : (m.sections || []), modes = {};
    if (sectionsPage.length && !pageActu) {
      liste = [];
      sectionsPage.forEach(function (tok) {
        // Un id absent des sections est cherché dans les pages du manifeste (ex. « article », S-407 : page article.html d'un club, la même pour toutes ses actualités)
        var pt = tok.split(":"), sx = (m.sections || []).concat(m.pages || []).filter(function (x) { return x.id === pt[0]; })[0];
        if (sx) { liste.push(sx); modes[sx.id] = pt[1] || ""; }
      });
    }
    liste.forEach(function (s) {
      if (exclus.indexOf(s.id) >= 0) { return; }
      var emp = s.emplacements && s.emplacements[tpl];
      if (!emp) { return; }
      var main = document.getElementById("main-content");
      var cible = emp.avant ? document.querySelector(emp.avant) : null;
      if (!cible && !main) { return; }
      var sec = document.createElement("section");
      sec.id = s.id;
      (s.ancres || []).forEach(function (a) { ancresInternes[a] = s.id; });
      sec.className = "section-appelee";
      sec.setAttribute("aria-label", emp.titre || s.titre);
      var f = document.createElement("iframe");
      f.title = emp.titre || s.titre;
      f.srcPlan = base + s.fichier + "?embed=" + encodeURIComponent(emp.embed) + (root.hasAttribute("data-sans-etats") ? "&sans-etats=1" : "") + (contenuUrl ? "&contenu=" + encodeURIComponent(contenuUrl) + "&jeu=" + encodeURIComponent(jeu) + "&accueil=" + encodeURIComponent(accueilUrl) + "&actualite=" + encodeURIComponent(actuUrl) : "") + (modes[s.id] ? "&mode=" + encodeURIComponent(modes[s.id]) : "") + (Object.keys(liensPages).length ? "&pages=" + encodeURIComponent(JSON.stringify(liensPages)) : "") + (modes[s.id] === "page" && /[?&]evenement=(\w+)/.test(location.search) ? "&evenement=" + /[?&]evenement=(\w+)/.exec(location.search)[1] : "");
      f.setAttribute("scrolling", "no");
      // Anti-flash (Portfolio uniquement, T-158) : la section peint d'abord ses jetons par défaut (Framboise), la palette de la page ne lui arrive que par postMessage (envoyer). Invisible jusqu'à la deuxième image qui suit son chargement : le message est alors traité et la palette posée. Filet : visible 3 s après le chargement quoi qu'il arrive.
      f.style.opacity = "0"; f.style.transition = "opacity .2s ease";
      f.addEventListener("load", function () {
        if (!f.getAttribute("src")) { envoyer(f); return; } /* le about:blank initial déclenche aussi « load » : seule la vraie page lève le voile */
        // Les transitions de couleur de la section feraient glisser Framboise vers la palette (mesuré le 09/12 sur les boutons du hero) : coupées le temps que la palette se pose
        var st = null;
        try { st = f.contentDocument.createElement("style"); st.textContent = "*, *::before, *::after { transition: none !important; }"; f.contentDocument.head.appendChild(st); } catch (e) { st = null; }
        var lever = function () { f.style.opacity = ""; if (st) { st.remove(); st = null; } f.levee = true; signalerPret(); };
        envoyer(f);
        requestAnimationFrame(function () { requestAnimationFrame(lever); });
        setTimeout(lever, 3000);
      });
      f.addEventListener("load", finChargement);
      f.addEventListener("error", finChargement);
      sec.appendChild(f);
      if (cible) { cible.parentNode.insertBefore(sec, cible); } else { main.appendChild(sec); }
      frames.push(f);
      if (io) { io.observe(f); } else { charger(f); }
      ajusterFixe();
    });
    // Navbar construite une fois les sections en place : son ordre suit celui de la page (voir ordonnerEntrees)
    if (navPages && navMaitre) { construireNav(navPages, validees); } else construireNav(ordonnerEntrees(((m.navigation || {})[tpl] || []).filter(function (e) { return exclus.indexOf(e.section) < 0; }), validees, (m.sections || []).map(function (s) { return s.id; })), validees);
    ajusterFixe();
    demarrerFond();
    if (location.hash.length > 1 && sectionDe(location.hash.slice(1))) { defilerVers(location.hash.slice(1)); }
    signalerPret();
  }).catch(function () { window.dispatchEvent(new Event("apercu-pret")); /* manifeste indisponible : aucune section appelée */ });
})();
