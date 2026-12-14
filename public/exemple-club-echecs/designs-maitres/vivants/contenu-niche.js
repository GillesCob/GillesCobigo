/* Contenu de niche : une section générique lit le fichier de contenu d'une niche (mockups/designs-niches/<niche>/contenu.js) passé en paramètre ?contenu=<url> par appel-sections.js,
   et remplace au chargement, avant l'exécution des scripts de la section, les textes (nœuds de texte et attributs alt, aria-label, title, data-cat, data-filtre) et les images listés dans ce fichier.
   Images : table "images" (nom de fichier d'origine vers image) ou, par jeu de photos, "jeux": { P1: { images, sections: { <id de section>: images } }, P2: {...} } ; le jeu est lu dans ?jeu=P1|P2 (transmis par appel-sections.js, P1 par défaut), la table propre à la section l'emporte sur celle du jeu.
   Problème du jour : clé racine "probleme" { fen, sol, san }, commune aux deux jeux (voir contenu.js).
   Sans paramètre ou sans fichier, aucun effet : la section garde son contenu actuel. À placer dans la section juste avant son premier script de fin de page. */
(function () {
  "use strict";
  var m = /[?&]contenu=([^&]+)/.exec(location.search);
  if (!m) { return; }
  var url = decodeURIComponent(m[1]);
  var mj = /[?&]jeu=([^&]+)/.exec(location.search);
  var jeu = mj ? decodeURIComponent(mj[1]) : "P1";
  var id = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  var ATTR = ["alt", "aria-label", "title", "data-cat", "data-filtre", "placeholder"];
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  // Pose la photo de remplacement. Photo de la banque en deux largeurs (-800 et -1600) : le navigateur choisit selon la place réelle de la photo (sizes="auto" pour les images différées, 100vw sinon) au lieu de toujours télécharger la version large
  function poserSrc(img, r) {
    if (!img.hasAttribute("data-origine")) { img.setAttribute("data-origine", img.getAttribute("src")); }
    img.setAttribute("src", r);
    var lg = /^(.*)-1600\.webp$/.exec(r);
    if (lg) { img.setAttribute("srcset", lg[1] + "-800.webp 800w, " + r + " 1600w"); img.setAttribute("sizes", "auto, 100vw"); } else { img.removeAttribute("srcset"); }
  }
  function appliquer() {
    var C = window.CONTENU_NICHE;
    if (!C) { return; }
    // Problème du jour (clé racine "probleme", commune à P1 et P2, jamais dans "jeux") : position (fen), solution (sol, coups départ+arrivée séparés par des espaces) et notation (san, séparée par |) posées sur chaque échiquier de la section ; absente, la position d'origine du fichier reste
    if (C.probleme && id === "probleme-du-jour") {
      Array.prototype.forEach.call(document.querySelectorAll(".board[data-fen]"), function (b) {
        ["fen", "sol", "san"].forEach(function (k) { if (C.probleme[k]) { b.setAttribute("data-" + k, C.probleme[k]); } });
      });
    }
    // Éléments à retirer de la section (table "retirer" : { <id de section>: [sélecteurs] }), avant toute traduction ; absente, rien n'est retiré
    ((C.retirer || {})[id] || []).forEach(function (sel) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) { el.remove(); }); });
    var T = C.textes || {}, S = (C.sections || {})[id] || {}, J = (C.jeux || {})[jeu] || {}, I = Object.assign({}, C.images || {}, J.images || {}, (J.sections || {})[id] || {});
    function cherche(k) {
      if (has(S, k)) { return S[k]; }
      if (has(T, k)) { return T[k]; }
      return null;
    }
    // Chaîne d'origine, avec ses habillages connus : « : Titre » (libellé masqué des liens) et « Télécharger X (PDF) »
    function traduire(s) {
      var r = cherche(s);
      if (r !== null) { return r; }
      var p = /^(: |Télécharger )?(.*?)( \(PDF\))?$/.exec(s);
      if (p) {
        r = cherche(p[2]);
        if (r !== null) { return (p[1] || "") + r + (p[3] || ""); }
      }
      return null;
    }
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, noeuds = [];
    while ((n = w.nextNode())) {
      var tag = n.parentNode && n.parentNode.nodeName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") { continue; }
      noeuds.push(n);
    }
    noeuds.forEach(function (t) {
      var v = t.nodeValue, c = v.trim();
      if (!c) { return; }
      var r = traduire(c);
      if (r !== null) { t.nodeValue = v.replace(c, function () { return r; }); }
    });
    Array.prototype.forEach.call(document.body.querySelectorAll("*"), function (el) {
      ATTR.forEach(function (a) {
        if (!el.hasAttribute(a)) { return; }
        var v = el.getAttribute(a), r = traduire(v.trim());
        if (r !== null) { el.setAttribute(a, r); }
      });
    });
    // Opérations d'un club (table "operations" du fichier de contenu : { <id de section>: [ op, ... ] }, écrite par clubs/construire-contenu.mjs ; absente, rien ne change). Chaque op vise des éléments par sélecteur (s) :
    // { retirer: true, remonter?: "<sélecteur de l'ancêtre à retirer>" } ; { garder: [indices] } retire les autres éléments trouvés ; { n: i } restreint à l'élément i ;
    // { texte: "..." } remplace le premier nœud de texte de l'élément (ou son contenu s'il n'en a pas), { texte: ["a", "b"] } remplace les nœuds de texte non vides dans l'ordre ;
    // { attr: { nom: valeur } } (valeur « @page:<nom> » ou « @page:<nom>#<ancre> » = adresse absolue d'une page du site, lue dans ?pages=) ; { degrouper: true } remplace l'élément par son contenu ; { classe: "x" } ajoute une classe ; { cloner: k } insère k copies après l'élément.
    // Bouton « [data-sujet-contact] » d'une section : défile jusqu'au formulaire de la section Contact de la page et y pré-remplit le sujet (la section Contact peut ne se charger qu'à ce moment, d'où les essais répétés)
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-sujet-contact]");
      if (!b) { return; }
      ev.preventDefault();
      var sujet = b.getAttribute("data-sujet-contact"), p = parent.document, a = p.createElement("a"), essais = 0;
      // Page de contact distincte (P1/P2 de clubs : pas de section Contact sur cette page) : on arrive sur la page de contact avec le sujet dans l'adresse (?sujet=), la section Contact le pré-remplit et défile jusqu'au formulaire
      if (!p.getElementById("contact")) {
        var pc = /[?&]pages=([^&]+)/.exec(location.search), PC = {};
        try { PC = pc ? JSON.parse(decodeURIComponent(pc[1])) : {}; } catch (er) { PC = {}; }
        if (PC.contact) { parent.location.href = PC.contact.split("#")[0] + "?sujet=" + encodeURIComponent(sujet) + "#formulaire-contact"; return; }
      }
      a.href = "#formulaire-contact"; p.body.appendChild(a); a.click(); a.remove();
      (function poser() {
        var f = p.querySelector("#contact iframe"), s = f && f.contentDocument && f.contentDocument.querySelector(".v-" + document.documentElement.getAttribute("data-v") + " select");
        if (s && Array.prototype.some.call(s.options, function (o) { return o.text === sujet; })) { s.value = sujet; return; }
        if (essais++ < 40) { setTimeout(poser, 100); }
      })();
    });
    // Bouton « [data-aller] » d'une section : défile jusqu'à la section nommée de la page
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-aller]");
      if (!b) { return; }
      ev.preventDefault();
      var p = parent.document, a = p.createElement("a");
      a.href = "#" + b.getAttribute("data-aller"); p.body.appendChild(a); a.click(); a.remove();
    });
    // Section Contact ouverte avec ?sujet= dans l'adresse de la page : pré-remplit la nature de la demande et défile jusqu'au formulaire (« 1. Vos coordonnées »), sans montrer l'en-tête ni l'appel téléphonique
    if (id === "contact") {
      var ms = /[?&]sujet=([^&]+)/.exec(parent.location.search);
      if (ms) {
        var sujetUrl = decodeURIComponent(ms[1].replace(/\+/g, " ")), essaisS = 0;
        (function poserSujet() {
          var v = ".v-" + document.documentElement.getAttribute("data-v"), s = document.querySelector(v + " select"), fo = document.querySelector(v + " [data-ancre='formulaire-contact']");
          if (s && fo && Array.prototype.some.call(s.options, function (o) { return o.text === sujetUrl; })) {
            s.value = sujetUrl;
            var defiler = function () { try { parent.postMessage({ t: "vue-defiler", y: Math.round(fo.getBoundingClientRect().top + window.scrollY), marge: 12, calme: true }, "*"); } catch (er) { /* hors cadre */ } };
            defiler(); setTimeout(defiler, 400);
            return;
          }
          if (essaisS++ < 40) { setTimeout(poserSujet, 100); }
        })();
      }
    }
    var OPS = (C.operations || {})[id];
    if (OPS) {
      var mp = /[?&]pages=([^&]+)/.exec(location.search), PAGES = {};
      try { PAGES = mp ? JSON.parse(decodeURIComponent(mp[1])) : {}; } catch (er) { PAGES = {}; }
      // « @page:<nom>#<ancre> » : adresse de la page, son ancre éventuelle remplacée par <ancre> (ex. @page:contact#formulaire-contact)
      var valeur = function (v) { var m = /^@page:([^#]+)(#.+)?$/.exec(v); return m ? (PAGES[m[1]] ? (m[2] ? PAGES[m[1]].split("#")[0] + m[2] : PAGES[m[1]]) : "#") : v; };
      OPS.forEach(function (op) {
        var els = Array.prototype.slice.call(document.querySelectorAll(op.s));
        if (typeof op.n === "number") { els = els.slice(op.n, op.n + 1); }
        if (op.garder) { els.forEach(function (el, i) { if (op.garder.indexOf(i) < 0) { el.remove(); } }); return; }
        els.forEach(function (el) {
          if (op.retirer) { var t = op.remonter ? el.closest(op.remonter) : el; if (t) { t.remove(); } return; }
          if (op.texte !== undefined) {
            var tn = [], w2 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), x;
            while ((x = w2.nextNode())) { if (x.nodeValue.trim() && x.parentNode.nodeName !== "SCRIPT" && x.parentNode.nodeName !== "STYLE") { tn.push(x); } }
            var vals = Array.isArray(op.texte) ? op.texte : [op.texte];
            if (!tn.length) { el.textContent = vals[0]; } else { vals.forEach(function (v, i) { if (tn[i]) { tn[i].nodeValue = v; } }); }
          }
          if (op.attr) { Object.keys(op.attr).forEach(function (k) { el.setAttribute(k, valeur(op.attr[k])); }); }
          if (op.classe) { el.classList.add(op.classe); }
          if (op.apres) { el.insertAdjacentHTML("afterend", op.apres); } // balisage écrit par le fichier de contenu (jamais une saisie de visiteur)
          if (op.html !== undefined) { el.innerHTML = op.html; } // idem : balisage du fichier de contenu
          if (op.cloner) { for (var q = 0; q < op.cloner; q++) { el.parentNode.insertBefore(el.cloneNode(true), el.nextSibling); } }
          if (op.degrouper) { while (el.firstChild) { el.parentNode.insertBefore(el.firstChild, el); } el.remove(); }
        });
      });
    }
    // Carte OpenStreetMap : si le fichier de contenu fournit "carte" (lat, lon, rue, cp, ville, etendue), chaque plan d'accès « .plan » devient un embed openstreetmap.org (sans cookie) suivi des liens « Ouvrir la carte » et « Itinéraire » ; sinon le placeholder reste
    // Jamais un mot seul en fin de texte : les deux derniers mots d'un texte d'au moins trois mots restent liés (espace insécable)
    var vw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), v;
    while ((v = vw.nextNode())) {
      if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(v.parentNode.nodeName) || v.parentNode.closest(".sr-only")) { continue; }
      if (v.nodeValue.trim().split(/ +/).length > 2) { v.nodeValue = v.nodeValue.replace(/ +(?=[^ \n]+\s*$)/, "\u00a0"); }
    }
    // Styles de niche : voile de la carte ; en-tête Design 1 des actualités sans filet plein ni blanc sous lui (en-tête et cartes dans la même section, même fond)
    var stN = document.createElement("style");
    stN.textContent = ".variante.v-cours .tuiles { padding-top: 0.25rem; } " + // formules rapprochées de leur introduction : un seul bloc jusqu'à la ligne de règlement
      ".variante.v-cours .ct-k { padding-top: 1rem; } " + // l'encart « Une question » arrive juste sous la navbar
      "@media (max-width: 30rem) { .variante.v-cours .haut h2 { font-size: 1.9rem; } } " +
      ".variante.v-cours .haut p { max-width: none; } " + // introduction de section sur une ligne dès que la largeur le permet
      ".variante p, .variante li, .variante h2, .variante h3, .variante h4 { text-wrap: balance; } " + // lignes équilibrées : jamais un mot seul à la ligne (retour de Gilles du 10/12)
      ".carte-cadre iframe { pointer-events: none; } .carte-cadre.carte-active iframe { pointer-events: auto; } .carte-voile { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; width: 100%; margin: 0; padding: 1rem; border: 0; border-radius: 0; background: color-mix(in srgb, var(--ink, #000) 28%, transparent); color: var(--on-ink, #fff); font: inherit; font-weight: 800; text-align: center; cursor: pointer; } .carte-voile[hidden] { display: none; } .carte-voile:focus-visible { outline: 3px solid var(--accent, currentColor); outline-offset: -6px; } .v-artisan .entete { border-bottom: 0; } .v-artisan .entete-inner { padding-bottom: 0; }";
    document.head.appendChild(stN);
    var K = C.carte;
    if (K && typeof K.lat === "number" && typeof K.lon === "number") {
      var e = K.etendue || 0.004, f = function (x) { return x.toFixed(5); };
      var bbox = [f(K.lon - e), f(K.lat - e * 0.45), f(K.lon + e), f(K.lat + e * 0.45)].join("%2C");
      var embed = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik&marker=" + f(K.lat) + "%2C" + f(K.lon);
      var lieu = [K.rue, ((K.cp || "") + " " + (K.ville || "")).trim()].filter(Boolean).join(", ");
      var ouvrir = "https://www.openstreetmap.org/?mlat=" + f(K.lat) + "&mlon=" + f(K.lon) + "#map=17/" + f(K.lat) + "/" + f(K.lon);
      var itineraire = "https://www.openstreetmap.org/directions?route=%3B" + f(K.lat) + "%2C" + f(K.lon);
      // Mode « commune » (clubs, coordonnées de l'adresse non confirmées) : carte centrée sur la commune, aucun marqueur, aucun itinéraire vers un point incertain ; le lien « Ouvrir la carte » cherche l'adresse écrite
      if (K.mode === "commune") {
        embed = "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox + "&layer=mapnik";
        ouvrir = "https://www.openstreetmap.org/search?query=" + encodeURIComponent(lieu || K.ville || "");
        itineraire = "";
      }
      Array.prototype.forEach.call(document.querySelectorAll(".plan"), function (plan) {
        plan.classList.add("carte-osm");
        plan.removeAttribute("role");
        plan.removeAttribute("aria-label");
        plan.textContent = "";
        var cadre = document.createElement("div");
        cadre.className = "carte-cadre";
        var fr = document.createElement("iframe");
        fr.src = embed;
        fr.title = "Carte OpenStreetMap : plan d'accès, " + (C.nom ? C.nom + ", " : "") + lieu;
        fr.loading = "lazy";
        fr.width = 600; fr.height = 400;
        fr.setAttribute("referrerpolicy", "no-referrer");
        cadre.appendChild(fr);
        // Carte verrouillée : un clic (ou Entrée) sur le voile l'active ; verrouillée, la molette et le toucher font défiler la page ; elle se reverrouille à la sortie du pointeur ou du clavier
        var voile = document.createElement("button");
        voile.type = "button"; voile.className = "carte-voile";
        voile.textContent = "Cliquer pour activer la carte";
        var verrou = function (v) { cadre.classList.toggle("carte-active", !v); voile.hidden = !v; };
        voile.addEventListener("click", function () { verrou(false); });
        cadre.addEventListener("mouseleave", function () { verrou(true); });
        document.addEventListener("focusin", function (ev) { if (!cadre.classList.contains("carte-active")) { return; } if (!cadre.contains(ev.target)) { verrou(true); } });
        cadre.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { verrou(true); voile.focus(); } });
        cadre.appendChild(voile);
        var liens = document.createElement("p");
        liens.className = "carte-liens";
        [["Ouvrir la carte", ouvrir], ["Itinéraire", itineraire]].forEach(function (l) {
          if (!l[1]) { return; }
          var a = document.createElement("a");
          a.href = l[1]; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.textContent = l[0];
          var sr = document.createElement("span");
          sr.className = "sr-only"; sr.textContent = " (openstreetmap.org, nouvel onglet)";
          a.appendChild(sr);
          liens.appendChild(a);
        });
        plan.appendChild(cadre);
        plan.appendChild(liens);
      });
    }
    var dossier = new URL(url, location.href);
    function remplacer(src) {
      var nom = (src || "").split("?")[0].split("/").pop();
      return has(I, nom) ? new URL(I[nom], dossier).href : null;
    }
    // Portrait du responsable : remplace les initiales du monogramme « .resp » par une photo carrée (table "portrait" du jeu), sinon les initiales restent
    if (J.portrait) {
      Array.prototype.forEach.call(document.querySelectorAll(".resp .monogramme"), function (mono) {
        var p = document.createElement("img");
        p.className = mono.className;
        p.src = new URL(J.portrait.src, dossier).href;
        if (J.portrait.srcset) { p.srcset = J.portrait.srcset.split(",").map(function (x) { var q = x.trim().split(" "); return new URL(q[0], dossier).href + " " + q[1]; }).join(", "); p.sizes = "4rem"; }
        p.alt = J.portrait.alt || "";
        p.width = 160; p.height = 160;
        p.style.cssText = "width:3.75rem;height:3.75rem;max-width:none;object-fit:cover;border-radius:50%;flex:none;display:block";
        mono.parentNode.replaceChild(p, mono);
      });
    }
    // Interrupteur "sansLegendes" (contenu.js) : retire les légendes des photos (figcaption d'une figure à image, hors citations) ; la figure n'a plus de légende, sans espace ni bordure restante
    if (C.sansLegendes) {
      Array.prototype.forEach.call(document.querySelectorAll("figure figcaption"), function (cap) {
        var fig = cap.closest("figure");
        if (fig && fig.querySelector("img, picture") && !fig.querySelector("blockquote")) { cap.parentNode.removeChild(cap); }
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll("img"), function (img) {
      var r = remplacer(img.getAttribute("data-origine") || img.getAttribute("src"));
      if (r) {
        poserSrc(img, r);
        // Texte alternatif de la vraie photo (table "alts" : « echecs-NN » vers description) ; absent, l'alt traduit plus haut reste
        var ak = /(echecs-\d+)-(?:800|1600)\.webp/.exec(r);
        if (ak && C.alts && has(C.alts, ak[1])) { img.setAttribute("alt", C.alts[ak[1]]); }
        // Focalisation propre à une photo (table "focus" du jeu : { <id de section>: { <fichier de la photo>: "x% y%" } }), limitée à la photo du hero commerce (« .v-commerce .vitrine-photo ») : aucun effet sur les autres templates
        var fo = ((J.focus || {})[id] || {})[r.split("/").pop()];
        if (fo && img.closest(".v-commerce .vitrine-photo")) { img.style.objectPosition = fo; }
      }
    });
    // Actualité fictive commune (bloc "actualite" du fichier de contenu, absent = rien de ce qui suit ne s'applique) : tous les « Lire la suite » mènent à la page d'actualité du template, la page garde un retour vers l'accueil et affiche un avis « actualité fictive ».
    // Les adresses (?accueil=, ?actualite=, jeu conservé) viennent d'appel-sections.js ; les liens sont de vrais liens qui naviguent la fenêtre parente (target _top), donc clavier, lecteurs d'écran et clic central fonctionnent sans script.
    var A = C.actualite, ma = /[?&]accueil=([^&]+)/.exec(location.search), mb = /[?&]actualite=([^&]+)/.exec(location.search);
    if (A && ma && mb) {
      var aAccueil = decodeURIComponent(ma[1]), aActu = decodeURIComponent(mb[1]);
      var vers = function (a, href) { a.setAttribute("href", href); a.setAttribute("target", "_top"); };
      var lier = function () { Array.prototype.forEach.call(document.querySelectorAll("a.lien-carte, a.lire"), function (a) { vers(a, aActu); }); };
      lier();
      // Cartes ajoutées après coup (chargement différé de la liste) : mêmes liens
      if (window.MutationObserver) {
        var rafLien = 0;
        new MutationObserver(function () { if (!rafLien) { rafLien = requestAnimationFrame(function () { rafLien = 0; lier(); }); } }).observe(document.body, { childList: true, subtree: true });
      }
      if (id === "article") {
        // Retour vers la page Actualités du site : adresse transmise par la page (?pages=, clé actualites) quand les pages du site sont des fichiers distincts (P1/P2 de clubs) ; sinon l'accueil du template, qui porte la section
        var pg = /[?&]pages=([^&]+)/.exec(location.search), liensP = {};
        try { liensP = pg ? JSON.parse(decodeURIComponent(pg[1])) : {}; } catch (e) { liensP = {}; }
        var retourActu = liensP.actualites || (aAccueil + "#actualites");
        Array.prototype.forEach.call(document.querySelectorAll("a.retour"), function (a) { vers(a, retourActu); });
        Array.prototype.forEach.call(document.querySelectorAll("a.voisin"), function (a) { vers(a, aActu); });
        if (A.datetime) { Array.prototype.forEach.call(document.querySelectorAll(".art time"), function (t) { t.setAttribute("datetime", A.datetime); }); }
        // Une page d'article qui porte déjà la note « Article d'exemple » n'affiche pas en plus l'avis « actualité fictive » (doublon, décision de Gilles du 14/12)
        if (A.fictive && !document.querySelector(".art .note-exemple")) {
          var st = document.createElement("style");
          st.textContent = ".art .avis-fictif { display: block; width: fit-content; max-width: 100%; margin: 0 0 1rem; padding: 0.45rem 0.85rem; font-family: var(--font-body); font-size: 0.875rem; font-style: normal; font-weight: 400; letter-spacing: 0; text-transform: none; line-height: 1.4; text-align: left; color: var(--muted); background: var(--surface-2); border-left: 3px solid var(--accent); border-radius: min(var(--radius, 0px), 0.75rem); } .v-commerce .art .avis-fictif, .v-sante .art .avis-fictif { margin-inline: auto; }";
          document.head.appendChild(st);
          Array.prototype.forEach.call(document.querySelectorAll(".art header"), function (h) {
            var p = document.createElement("p");
            p.className = "avis-fictif";
            p.setAttribute("role", "note");
            p.textContent = A.fictive;
            h.insertBefore(p, h.firstChild);
          });
        }
      }
    }
  }
  window.__appliquerContenuNiche = appliquer;
  // Inclusion dans le <head> (<script src="../contenu-niche.js" data-tete>) : charge le fichier de contenu tout de suite et remplace les images (src d'origine remplacé dès l'insertion par l'analyseur, avant que le navigateur ne lance le téléchargement de la photo d'origine, jamais affichée) ; textes et reste : second appel en fin de page, sans nouveau chargement
  if (document.currentScript && document.currentScript.hasAttribute("data-tete")) {
    document.write("<script src=\"" + url.replace(/"/g, "%22") + "\"><\/script>");
    if (window.MutationObserver) {
      var tI = null, tDossier = new URL(url, location.href);
      var tEchanger = function (img) {
        var C = window.CONTENU_NICHE;
        if (!C || img.hasAttribute("data-origine")) { return; }
        if (!tI) { var J = (C.jeux || {})[jeu] || {}; tI = Object.assign({}, C.images || {}, J.images || {}, (J.sections || {})[id] || {}); }
        var nom = (img.getAttribute("src") || "").split("?")[0].split("/").pop();
        if (has(tI, nom)) { poserSrc(img, new URL(tI[nom], tDossier).href); }
      };
      new MutationObserver(function (muts) {
        muts.forEach(function (mu) {
          Array.prototype.forEach.call(mu.addedNodes, function (n) {
            if (n.nodeType !== 1) { return; }
            if (n.nodeName === "IMG") { tEchanger(n); } else { Array.prototype.forEach.call(n.querySelectorAll("img"), tEchanger); }
          });
        });
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    return;
  }
  // Fichier déjà chargé par l'inclusion du <head> : application directe
  if (window.CONTENU_NICHE) { appliquer(); return; }
  // Chargement synchrone du fichier de contenu, puis application, avant le script suivant de la section
  document.write("<script src=\"" + url.replace(/"/g, "%22") + "\"><\/script><script>window.__appliquerContenuNiche();<\/script>");
})();

/* Jamais de mot coupé (décision de Gilles, 14/12) : un titre dont le mot le plus long ne tient pas dans sa boîte voit sa taille réduite jusqu'à ce qu'il tienne
   (le mot passe entier à la ligne, la taille baisse seulement si la ligne ne suffit pas). Remplace la coupure de mot « overflow-wrap: break-word » des titres. */
(function () {
  "use strict";
  var SEL = "h1, h2, h3, h4, .ttl";
  var st = document.createElement("style");
  st.textContent = SEL + " { overflow-wrap: normal !important; word-break: normal !important; hyphens: manual !important; }";
  (document.head || document.documentElement).appendChild(st);
  var raf = 0;
  function ajuster() {
    raf = 0;
    Array.prototype.forEach.call(document.querySelectorAll(SEL), function (e) {
      e.style.fontSize = "";
      if (!e.clientWidth) { return; }
      var fs = parseFloat(getComputedStyle(e).fontSize), n = 0;
      while (e.scrollWidth > e.clientWidth + 1 && n < 14) { fs *= 0.94; e.style.fontSize = fs + "px"; n++; }
    });
  }
  function planifier() { if (!raf) { raf = requestAnimationFrame(ajuster); } }
  function demarrer() {
    planifier();
    window.addEventListener("resize", planifier);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(planifier); }
    if (window.MutationObserver) { new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", demarrer); } else { demarrer(); }
})();

/* Typographie française (décision de Gilles du 14/12) : une ponctuation ne commence jamais une ligne. L'espace avant « : ; ! ? » » (et après « « ») devient insécable
   (insécable fine avant ; ! ?, insécable avant : et »), sans quoi le navigateur coupe dessus et rejette le signe seul sur la ligne suivante. Une parenthèse ouvrante peut commencer une ligne, jamais la fermante. */
(function () {
  "use strict";
  var NBSP = "\u00A0", FINE = "\u202F";
  function corriger(t) {
    return t.replace(/ +([;!?])/g, FINE + "$1").replace(/ +([:»])/g, NBSP + "$1").replace(/(«) +/g, "$1" + NBSP);
  }
  var raf = 0;
  function passer() {
    raf = 0;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return /SCRIPT|STYLE|TEXTAREA|NOSCRIPT/.test(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    }), n, a;
    while ((n = w.nextNode())) { a = corriger(n.nodeValue); if (a !== n.nodeValue) { n.nodeValue = a; } }
  }
  function planifier() { if (!raf) { raf = requestAnimationFrame(passer); } }
  function demarrer() {
    passer();
    if (window.MutationObserver) { new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", demarrer); } else { demarrer(); }
})();

