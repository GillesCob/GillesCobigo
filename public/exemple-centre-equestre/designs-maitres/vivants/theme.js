/* theme.js, partagé par les 8 pages (4 designs maîtres et 4 mockups Échecs) : bascule clair ou sombre, sélecteur de palette,
   exclusivité des menus dépliants. Les identifiants de palettes viennent de l'attribut data-palettes de <html>
   (le premier est la palette par défaut du design) ; la clé de stockage vient de data-cle.
   Le pré-thème anti-flash reste inline dans le head de chaque page. Aucun cookie, aucun script tiers. */
(function () {
  "use strict";
  var root = document.documentElement;
  var CLE = root.getAttribute("data-cle") || "site";

  // Mode clair ou sombre : choix dans la fenêtre Couleurs, persisté, prioritaire sur la préférence système (règle R-D)
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) { return t === "dark"; }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  // Menus dépliants : un seul ouvert sur toute la page (règle 1-1-21)
  var details = Array.prototype.slice.call(document.querySelectorAll("details"));
  details.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) { return; }
      details.forEach(function (o) { if (o !== d) { o.open = false; } });
      setPop(false, false);
    });
  });

  // Sélecteur de palette (règle R-A) : huit identifiants fixes, partagés entre les propositions d'un même prospect
  var IDS = (root.getAttribute("data-palettes") || "").split(" ").filter(Boolean);
  var palBtn = document.querySelector(".palette-toggle");
  var palPop = document.getElementById("palette-pop");
  var palOpts = palPop ? Array.prototype.slice.call(palPop.querySelectorAll(".pal-opt")) : [];
  // data-palettes-ordre sur <html> : la liste des couleurs suit l'ordre de data-palettes (la première, par défaut, en tête)
  if (root.hasAttribute("data-palettes-ordre")) {
    palOpts.sort(function (a, b) { return IDS.indexOf(a.getAttribute("data-pal")) - IDS.indexOf(b.getAttribute("data-pal")); });
    palOpts.forEach(function (o) { o.parentNode.appendChild(o); });
  }
  function currentPalette() { var p = root.getAttribute("data-palette"); return IDS.indexOf(p) > -1 ? p : IDS[0]; }
  function paintPalette() {
    var cur = currentPalette();
    palOpts.forEach(function (o) {
      var on = o.getAttribute("data-pal") === cur;
      o.setAttribute("aria-checked", on ? "true" : "false");
      o.tabIndex = on ? 0 : -1;
    });
  }
  function setPalette(id) {
    var p = IDS.indexOf(id) > -1 ? id : IDS[0];
    root.setAttribute("data-palette", p);
    try {
      if (p === IDS[0]) { localStorage.removeItem(CLE + "-palette"); } else { localStorage.setItem(CLE + "-palette", p); }
    } catch (e) { /* stockage indisponible */ }
    paintPalette();
  }
  // Hauteur maximale du panneau : de son bord haut jusqu'au bandeau fixe du bas (ou au bas de la fenêtre), défilement interne au-delà
  function fitPalettePop() {
    if (!palPop || palPop.hidden) { return; }
    var bas = document.querySelector(".com-bas, .retour-bandeau");
    var reserve = bas ? bas.getBoundingClientRect().height : (parseFloat(getComputedStyle(root).getPropertyValue("--decalage-bas")) || 0);
    palPop.style.maxHeight = Math.max(120, window.innerHeight - palPop.getBoundingClientRect().top - reserve - 12) + "px";
  }
  window.addEventListener("resize", fitPalettePop);
  function setPop(open, returnFocus) {
    if (!palBtn || !palPop) { return; }
    if (open === !palPop.hidden) { return; }
    palPop.hidden = !open;
    palBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      details.forEach(function (d) { d.open = false; });
      fitPalettePop();
      var chk = palPop.querySelector('.pal-opt[aria-checked="true"]');
      if (chk) { chk.focus(); }
    } else if (returnFocus) { palBtn.focus(); }
  }
  if (palBtn && palPop) {
    paintPalette();
    palBtn.addEventListener("click", function () { setPop(palPop.hidden, false); });
    palOpts.forEach(function (o, i) {
      /* Sur mobile (moins de 40 rem), choisir une couleur referme la fenetre Couleurs tout de suite */
      o.addEventListener("click", function () { setPalette(o.getAttribute("data-pal")); if (window.matchMedia("(max-width: 40rem)").matches) { setPop(false, false); } });
      o.addEventListener("keydown", function (e) {
        var k = e.key, n = -1;
        if (k === "ArrowRight" || k === "ArrowDown") { n = (i + 1) % palOpts.length; }
        else if (k === "ArrowLeft" || k === "ArrowUp") { n = (i + palOpts.length - 1) % palOpts.length; }
        if (n > -1) { e.preventDefault(); setPalette(palOpts[n].getAttribute("data-pal")); palOpts[n].focus(); }
      });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !palPop.hidden) { setPop(false, true); } });
    document.addEventListener("click", function (e) {
      if (!palPop.hidden && !palPop.contains(e.target) && !palBtn.contains(e.target)) { setPop(false, false); }
    });
    // Un clic dans une section embarquée (iframe) n'atteint pas ce document : la fenêtre perd le focus au profit de l'iframe
    window.addEventListener("blur", function () {
      if (!palPop.hidden && document.activeElement && document.activeElement.tagName === "IFRAME") { setPop(false, false); }
    });
  }

  // Verrou de défilement (demande de Gilles, 14/12) : tant qu'un menu est ouvert (menu hamburger, Couleurs, Polices), la page derrière ne défile plus,
  // sous 72 rem (là où le menu hamburger existe). overflow: hidden sur <html> + blocage de la molette et du glissement du doigt hors du menu :
  // pas de body en position fixed, qui ferait sortir l'en-tête collant de l'écran. Le menu lui-même reste défilable. Un seul observateur couvre les trois menus.
  var verrou = false, overflowAvant = "", voile = null;
  function menuOuvert() {
    var pops = document.querySelectorAll(".palette-pop");
    for (var i = 0; i < pops.length; i++) { if (!pops[i].hidden) { return true; } }
    return !!document.querySelector(".nav-menu[open]");
  }
  function bloquer(e) { if (!(e.target.closest && e.target.closest(".palette-pop, .nav-liste"))) { e.preventDefault(); } }
  function majVerrou() {
    var doit = menuOuvert() && window.matchMedia("(max-width: 72rem)").matches;
    if (doit === verrou) { return; }
    verrou = doit;
    if (doit) {
      // Voile transparent sous l'en-tête, au-dessus du contenu (iframes comprises) : le clic qui ferme un menu n'atteint jamais la page (lien, courriel, bouton) ; un second clic est nécessaire (demande de Gilles, 14/12)
      voile = document.createElement("div");
      voile.setAttribute("aria-hidden", "true");
      voile.style.cssText = "position:fixed;inset:0;z-index:90;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent";
      document.body.appendChild(voile);
      overflowAvant = root.style.overflow;
      root.style.overflow = "hidden";
      document.addEventListener("wheel", bloquer, { passive: false });
      document.addEventListener("touchmove", bloquer, { passive: false });
    } else {
      if (voile && voile.parentNode) { voile.parentNode.removeChild(voile); }
      voile = null;
      root.style.overflow = overflowAvant;
      document.removeEventListener("wheel", bloquer);
      document.removeEventListener("touchmove", bloquer);
    }
  }
  if (window.MutationObserver) { new MutationObserver(majVerrou).observe(root, { subtree: true, attributes: true, attributeFilter: ["hidden", "open"] }); }
  window.addEventListener("resize", majVerrou);

  // Mode clair ou sombre, dans la fenêtre Couleurs
  var modeOpts = palPop ? Array.prototype.slice.call(palPop.querySelectorAll(".mode-opt")) : [];
  function paintMode() {
    var cur = isDark() ? "dark" : "light";
    modeOpts.forEach(function (o) {
      var on = o.getAttribute("data-mode") === cur;
      o.setAttribute("aria-checked", on ? "true" : "false");
      o.tabIndex = on ? 0 : -1;
    });
  }
  function setMode(m) {
    root.setAttribute("data-theme", m);
    try { localStorage.setItem(CLE + "-theme", m); } catch (e) { /* stockage indisponible */ }
    paintMode();
  }
  if (modeOpts.length) {
    paintMode();
    modeOpts.forEach(function (o, i) {
      /* Sur mobile (moins de 40 rem), choisir clair ou sombre referme aussi la fenetre Couleurs */
      o.addEventListener("click", function () { setMode(o.getAttribute("data-mode")); if (window.matchMedia("(max-width: 40rem)").matches) { setPop(false, false); } });
      o.addEventListener("keydown", function (e) {
        var k = e.key, n = -1;
        if (k === "ArrowRight" || k === "ArrowDown") { n = (i + 1) % modeOpts.length; }
        else if (k === "ArrowLeft" || k === "ArrowUp") { n = (i + modeOpts.length - 1) % modeOpts.length; }
        if (n > -1) { e.preventDefault(); setMode(modeOpts[n].getAttribute("data-mode")); modeOpts[n].focus(); }
      });
    });
  }

  // Appel d'attention sur le bouton Couleurs : cinq halos de 800 ms à la première visite de la proposition, puis plus jamais.
  // localStorage (et non sessionStorage) : « première visite » doit survivre à la fermeture de l'onglet ; clé par proposition (data-cle).
  // Rien si prefers-reduced-motion: reduce, si le stockage est indisponible (sinon l'animation rejouerait à chaque page) ou si le bouton est masqué.
  // Halo en box-shadow (aucun effet sur la mise en page), couleur d'accent de la palette courante (opacité 0.9 au départ), lisible dans les deux modes et sur toutes les palettes.
  (function attirerOeil() {
    if (!palBtn || typeof palBtn.animate !== "function") { return; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    var cleVu = CLE + "-couleurs-vu";
    try {
      if (localStorage.getItem(cleVu)) { return; }
      localStorage.setItem(cleVu, "1");
    } catch (e) { return; }
    if (!palBtn.getClientRects().length) { return; }
    // Jeton d'accent de la palette courante (hexadécimal), repli sur la couleur du bouton ; opacité de départ 0.9 (contraste >= 4.5:1 contre le fond de la barre sur les 8 palettes, clair et sombre)
    var hex = (getComputedStyle(root).getPropertyValue("--accent") || "").trim();
    var rgb = /^#[0-9a-f]{6}$/i.test(hex)
      ? [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }).join(", ")
      : (getComputedStyle(palBtn).color.match(/\d+(\.\d+)?/g) || ["0", "0", "0"]).slice(0, 3).join(", ");
    var anim = palBtn.animate([
      { boxShadow: "0 0 0 0 rgba(" + rgb + ", 0.9)" },
      { boxShadow: "0 0 0 0.6rem rgba(" + rgb + ", 0)" }
    ], { duration: 800, iterations: 5, delay: 500, easing: "ease-out" });
    function arreter() {
      anim.cancel();
      ["pointerdown", "keydown", "focus"].forEach(function (t) { palBtn.removeEventListener(t, arreter); });
    }
    ["pointerdown", "keydown", "focus"].forEach(function (t) { palBtn.addEventListener(t, arreter); });
  })();
})();
