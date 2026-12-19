/* Inclusion d'une section de structure (S-912 Navbar, S-913 Footer) : fichier unique sections/<nom>.html, 4 variantes (Design 1, Design 2, Design 3, Design 4).
   Usage, à l'endroit exact où la navbar ou le footer doit apparaître dans la page : <script src=".../vivants/inclure-section.js" data-section="navbar|footer"></script>
   La variante est celle du design de la page (<html data-template="artisan|commerce|cours|sante">). Le balisage et le style de la variante sont insérés dans la page même,
   jamais en iframe (navbar collante, fenêtre Couleurs, menu replié et thème doivent vivre dans la page) ; une modification de la section source vaut donc pour toutes les pages qui l'incluent.
   Inclusion synchrone, à la lecture de la page : la navbar et le footer existent avant theme.js, appel-sections.js et le script de la page, comme quand ils étaient écrits en dur.
   Textes propres au site (nom, initiales, métier et ville, téléphone, réseaux, mentions légales) : clé « identite » du fichier de contenu de la page (<html data-contenu>, contenu de niche ou d'un club,
   écrit par outil/clubs/construire-contenu.ts) ; sans contenu ou sans clé, la variante garde le contenu de démonstration du design maître. Lien de l'identité : page « accueil » de data-liens-pages s'il existe. */
(function () {
  "use strict";
  var script = document.currentScript;
  if (!script) { return; }
  var root = document.documentElement;
  var nom = script.getAttribute("data-section");
  var variante = root.getAttribute("data-template");
  if (!nom || !variante) { return; }
  // miniature (?apercu=, landing) : le pied de page n'est jamais visible, il n'est pas chargé (moins de requêtes bloquantes)
  if (nom === "footer" && /[?&]apercu=/.test(location.search)) { script.remove(); return; }
  var source = new URL("sections/" + nom + ".html", script.src).href;
  var cache = window.__sectionsIncluses || (window.__sectionsIncluses = {});

  function lire(url) {
    var x = new XMLHttpRequest();
    x.open("GET", url, false);
    x.send();
    return x.status === 200 || (x.status === 0 && x.responseText) ? x.responseText : null;
  }

  // Contenu de la page (clé « identite ») : déjà chargé, ou chargé ici de façon synchrone, une seule fois pour la navbar et le footer
  function contenu() {
    if (window.CONTENU_NICHE) { return window.CONTENU_NICHE; }
    var c = root.getAttribute("data-contenu");
    if (!c) { return null; }
    var texte = lire(new URL(c, location.href).href);
    if (texte) {
      var s = document.createElement("script");
      s.textContent = texte;
      document.head.appendChild(s);
      s.remove();
    }
    return window.CONTENU_NICHE || null;
  }

  function poserTexte(frag, slot, valeur) {
    Array.prototype.forEach.call(frag.querySelectorAll('[data-slot="' + slot + '"]'), function (el) { el.textContent = valeur; });
  }

  // Textes propres au site, posés avant l'insertion (aucun saut visible)
  function personnaliser(frag) {
    var I = (contenu() || {}).identite;
    // Plus aucun bouton d'appel dans la navbar, pour tous les designs et toutes les pages (décision de Gilles du 14/12 : remplace l'attribut data-sans-telephone, devenu inutile)
    var sansTel = true;
    Array.prototype.forEach.call(frag.querySelectorAll('[data-slot="telephone-lien"]'), function (a) { a.remove(); });
    if (I) {
      if (typeof I.nom === "string") { poserTexte(frag, "nom", I.nom); }
      if (typeof I.initiales === "string") { poserTexte(frag, "logo", I.initiales); }
      if (typeof I.metierVille === "string") { poserTexte(frag, "metier-ville", I.metierVille); }
      // Téléphone : null = le site n'en a pas, le bouton d'appel est retiré (décision de Gilles du 28/11) ; { texte, lien } = numéro affiché et adresse tel:
      if (I.telephone === null) {
        Array.prototype.forEach.call(frag.querySelectorAll('[data-slot="telephone-lien"]'), function (a) { a.remove(); });
      } else if (!sansTel && I.telephone && typeof I.telephone === "object") {
        poserTexte(frag, "telephone", I.telephone.texte);
        Array.prototype.forEach.call(frag.querySelectorAll('[data-slot="telephone-lien"]'), function (a) { a.setAttribute("href", I.telephone.lien); });
      }
      if (I.mentionsLegales === null) {
        Array.prototype.forEach.call(frag.querySelectorAll('[data-slot="mentions-legales"]'), function (p) { p.remove(); });
      }
    }
    // Réseaux du pied de page (icônes Facebook et Instagram, 30/11) : seulement si le contenu les fournit, sinon la liste est retirée (designs maîtres)
    Array.prototype.forEach.call(frag.querySelectorAll("[data-reseaux]"), function (ul) {
      var R = I && I.reseaux;
      if (!R) { ul.remove(); return; }
      Array.prototype.forEach.call(ul.querySelectorAll("a[data-reseau]"), function (a) {
        var url = R[a.getAttribute("data-reseau")];
        if (typeof url === "string" && url) { a.setAttribute("href", url); }
        else { (a.closest("li") || a).remove(); } // réseau absent : jamais un lien vers l'accueil du réseau
      });
      ul.removeAttribute("data-reseaux");
    });
    // Lien de l'identité vers la page d'accueil d'un site à plusieurs pages (P1 et P2 des clubs)
    try {
      var lp = JSON.parse(root.getAttribute("data-liens-pages") || "{}");
      if (lp.accueil) { Array.prototype.forEach.call(frag.querySelectorAll("a.brand"), function (a) { a.setAttribute("href", lp.accueil); }); }
    } catch (e) { /* attribut illisible : lien d'origine */ }
    Array.prototype.forEach.call(frag.querySelectorAll("[data-annee]"), function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  var doc = cache[source];
  if (!doc) {
    var html = lire(source);
    if (!html) { return; }
    doc = cache[source] = new DOMParser().parseFromString(html, "text/html");
  }
  var modele = doc.querySelector('template[data-variante="' + variante + '"]');
  if (!modele) { return; }
  // Style : commun à la section puis propre à la variante, posé une seule fois dans le <head>
  if (!document.querySelector('style[data-section-incluse="' + nom + '"]')) {
    Array.prototype.forEach.call(doc.querySelectorAll('style[data-commun], style[data-variante="' + variante + '"]'), function (st) {
      var s = document.createElement("style");
      s.setAttribute("data-section-incluse", nom);
      s.textContent = st.textContent;
      document.head.appendChild(s);
    });
  }
  // Fichiers communs aux 4 variantes (<link data-commun>, <script data-commun src>), chemins relatifs à la section
  Array.prototype.forEach.call(doc.querySelectorAll("link[data-commun]"), function (l) {
    var feuille = document.createElement("link");
    feuille.rel = "stylesheet";
    feuille.href = new URL(l.getAttribute("href"), source).href;
    document.head.appendChild(feuille);
  });
  var frag = document.importNode(modele.content, true);
  personnaliser(frag);
  // Scripts de la variante (comportement propre à la navbar ou au footer) : recréés pour s'exécuter une fois le balisage en place
  var scripts = Array.prototype.slice.call(frag.querySelectorAll("script"));
  scripts.forEach(function (s) { s.remove(); });
  script.parentNode.insertBefore(frag, script);
  scripts.forEach(function (s) {
    var n = document.createElement("script");
    n.textContent = s.textContent;
    script.parentNode.insertBefore(n, script);
    n.remove();
  });
  Array.prototype.forEach.call(doc.querySelectorAll("script[data-commun][src]"), function (c) {
    var code = lire(new URL(c.getAttribute("src"), source).href);
    if (!code) { return; }
    var n = document.createElement("script");
    n.textContent = code;
    script.parentNode.insertBefore(n, script);
    n.remove();
  });
  script.remove();
})();
