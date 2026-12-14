/* Couche commune des P1 et P2 de clubs (S-318) : bandeau haut (retour à la page d'arrivée), bandeau bas (accès à la page de tarif),
   pose de --decalage-haut/--decalage-bas (le retour en haut, la carte verrouillée et l'agenda viennent de retour-haut.js, contenu-niche.js et agenda-evenements.html, via appel-sections.js).
   Lecture : <html data-prospect-id="..."> et data-jeu="P1|P2". Couleur neutre fixe #18181b (couche de com', jamais l'accent du site).
   Chemins relatifs au document : les pages sont dans clubs/<slug>/p1|p2/, les pages d'arrivée et de tarif dans mockups/ (5 niveaux au-dessus). */
(function () {
  "use strict";
  var root = document.documentElement;
  var id = root.getAttribute("data-prospect-id") || "";
  var jeu = root.getAttribute("data-jeu") === "P2" ? "2ème" : "1ère";
  var q = id ? "?id=" + encodeURIComponent(id) : "";
  var RACINE = "../../../../../";
  // Version publiée (export statique) : adresses absolues de la page d'arrivée et de la page de tarif, posées sur <html> par l'export ; absentes en local.
  var urlEntree = root.getAttribute("data-url-entree");
  var urlTarif = root.getAttribute("data-url-tarif");

  var css = document.createElement("style");
  css.textContent =
    ":root{--decalage-haut:42px;--decalage-bas:42px}" +
    ".com-haut,.com-bas{position:fixed;left:0;right:0;display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:42px;background:#18181b;color:#fff;text-align:center;font:700 12.5px/1.2 system-ui,sans-serif;padding:0 12px;white-space:nowrap}" +
    ".com-haut{top:0;z-index:1000;text-decoration:none;letter-spacing:.04em;text-transform:uppercase}" +
    ".com-haut u{text-underline-offset:3px}" +
    ".com-bas{bottom:0;z-index:900;box-shadow:0 -4px 16px rgba(0,0,0,.2);font-size:16px}" +
    ".com-bas a{display:flex;align-items:center;align-self:stretch;color:#fff;font-weight:800;text-decoration:underline}" +
    ".com-haut:focus-visible,.com-bas a:focus-visible{outline:3px solid #fff;outline-offset:-5px;box-shadow:0 0 0 2px #18181b}" +
    "@media(max-width:480px){.com-haut{font-size:11px;letter-spacing:.02em;padding:0 8px}.com-bas{font-size:13.5px}}" +
    "@media(max-width:360px){.com-bas{font-size:12px}}" +
    "@media print{.com-haut,.com-bas{display:none}}";
  document.head.appendChild(css);

  function init() {
    var haut = document.createElement("a");
    haut.className = "com-haut";
    haut.href = urlEntree || RACINE + "page-entree-deux-propositions.html" + q;
    haut.innerHTML = "<u>← Vos deux propositions</u>&nbsp;· " + jeu + " proposition";
    document.body.insertBefore(haut, document.body.firstChild);

    var bas = document.createElement("div");
    bas.className = "com-bas";
    bas.innerHTML = '<a href="' + (urlTarif || RACINE + "page-tarif.html" + q) + '">Obtenir plus d\'informations →</a>';
    document.body.appendChild(bas);

  }

  // Titre de l'onglet en local seulement (jamais sur le site publié) : « P1 laptop 012 · Accueil… » ou « P1 mobile 012 · … », 012 = numéro fixe du prospect (data/numeros-prospects.json).
  // Mobile = page ouverte dans le cadre téléphone ou fenêtre étroite. Le préfixe est reposé si la page change son titre (navigation interne).
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && id) {
    var cadre = false;
    try { cadre = window.parent !== window && /cadre-telephone\.html$/.test(window.parent.location.pathname); } catch (e) { cadre = false; }
    var machine = cadre || window.innerWidth <= 600 ? "mobile" : "laptop";
    fetch("/Projets/Sites/data/numeros-prospects.json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (nums) {
      var n = nums[id], num = n ? String(n).padStart(3, "0") : "";
      var prefixe = (root.getAttribute("data-jeu") === "P2" ? "P2 " : "P1 ") + machine + (num ? " " + num : "") + " · ";
      var poser = function () { if (document.title.indexOf(prefixe) !== 0) { document.title = prefixe + document.title; } };
      poser();
      var t = document.querySelector("title");
      if (t && window.MutationObserver) { new MutationObserver(poser).observe(t, { childList: true }); }
    });
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
