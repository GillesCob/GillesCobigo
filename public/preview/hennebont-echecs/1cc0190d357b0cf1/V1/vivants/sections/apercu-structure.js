/* Aperçu seul d'une section de structure (S-912 Navbar, S-913 Footer), ouverte directement ou dans la page Templates du Dashboard (?embed=artisan|commerce|cours|sante, Artisan par défaut).
   À inclure dans le <head> de la section, sans defer. Reprend du design maître choisi ses attributs de page (palettes, design, clé de stockage) et toutes ses feuilles de style,
   dans l'ordre, pour que l'aperçu soit rendu exactement comme dans le design maître ; aucune valeur recopiée ici. */
(function () {
  "use strict";
  var PAGES = { artisan: "artisan", commerce: "commerce", cours: "cours-loisirs", "cours-loisirs": "cours-loisirs", sante: "sante-bien-etre", "sante-bien-etre": "sante-bien-etre" };
  var m = /[?&]embed=([\w-]+)/.exec(location.search);
  var page = new URL("../" + (PAGES[m ? m[1] : ""] || "artisan") + ".html", location.href).href;
  var x = new XMLHttpRequest();
  x.open("GET", page, false);
  x.send();
  if (x.status !== 200) { return; }
  var d = new DOMParser().parseFromString(x.responseText, "text/html");
  var r = document.documentElement, dr = d.documentElement;
  ["data-palettes", "data-template", "data-navbar", "data-cle"].forEach(function (a) { if (dr.hasAttribute(a)) { r.setAttribute(a, dr.getAttribute(a)); } });
  // Navbar : appel-sections.js construit la navigation depuis le manifeste de ce dossier, sans insérer de section dans l'aperçu
  r.setAttribute("data-sections-base", "./");
  r.setAttribute("data-sections-page", "-");
  // Textes d'exemple d'un club d'échecs (identité : nom, réseaux du pied de page), comme sur les pages de club en ligne
  r.setAttribute("data-contenu", "../../../designs-niches/echecs/contenu.js");
  // Boutons de navigation d'une vraie page de club (P2 : Accueil, Le club et les cours, Agenda, Problème du jour, Accès et contact), construits par appel-sections.js comme sur les pages en ligne
  r.setAttribute("data-nav-pages", JSON.stringify([
    { libelle: "Accueil", href: "#", courant: true },
    { libelle: "Le club et les cours", href: "#", courant: false },
    { libelle: "Agenda", href: "#", courant: false },
    { libelle: "Problème du jour", href: "#", courant: false },
    { libelle: "Accès et contact", href: "#", courant: false }
  ]));
  var html = "";
  Array.prototype.forEach.call(d.head.querySelectorAll('link[rel="stylesheet"], style, script:not([src]):not([type])'), function (el) {
    if (el.tagName === "LINK") { html += '<link rel="stylesheet" href="' + new URL(el.getAttribute("href"), page).href + '">'; }
    else if (el.tagName === "STYLE") { html += "<style>" + el.textContent + "</style>"; }
    else { html += "<script>" + el.textContent + "<\/script>"; }
  });
  document.write(html);
})();
