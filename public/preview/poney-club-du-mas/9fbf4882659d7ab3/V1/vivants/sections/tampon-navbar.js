/* Zone tampon navbar / pied de page pour une section plein cadre ouverte seule (hors iframe).
   Affiche au-dessus et au-dessous de <main> deux bandes qui reprennent la hauteur réelle de la navbar et du pied de page du design,
   mesurée dans le design lui-même à la largeur courante, et pose sur <html> la variable --zone-h (hauteur restante) à utiliser à la place de 100vh.
   Dans une iframe (design maître, page Templates) : rien, --zone-h n'existe pas et la page garde 100vh.
   Réglage par attributs du <script> :
     data-designs  JSON { "<valeur de data-v>": { "url": "<page du design>", "repli": [ [haut, bas] large, [haut, bas] étroit (< 700 px) ] } }
     data-ref      sélecteur de l'élément qui porte les jetons du design (défaut ".variante", premier élément affiché)
   Jetons lus : surface, border, text (navbar), surface-2, text (pied de page). */
(function () {
  "use strict";
  if (window.self !== window.top) { return; }
  var script = document.currentScript || document.querySelector("script[data-designs]");
  if (!script) { return; }
  var root = document.documentElement, designs, refSel = script.getAttribute("data-ref") || ".variante";
  try { designs = JSON.parse(script.getAttribute("data-designs") || "{}"); } catch (e) { return; }
  var cle = root.getAttribute("data-v"), d = designs[cle];
  if (!d) { return; }

  var haut = null, bas = null, hauteurs = d.repli[window.innerWidth < 700 ? 1 : 0].slice();

  function bande(nom, libelle) {
    var b = document.createElement("div");
    b.className = "tampon tampon-" + nom;
    b.setAttribute("aria-hidden", "true");
    b.textContent = libelle;
    return b;
  }
  var css = document.createElement("style");
  css.textContent =
    ".tampon { box-sizing: border-box; display: flex; align-items: center; justify-content: center; font: 600 0.85rem/1 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; letter-spacing: 0.06em; text-transform: uppercase; overflow: hidden; }" +
    ".tampon-haut { background: var(--surface); color: var(--text); border-bottom: 1px solid var(--border); }" +
    ".tampon-bas { background: var(--surface-2); color: var(--text); border-top: 2px solid var(--text); }";
  document.head.appendChild(css);

  function appliquer() {
    if (!haut) { return; }
    haut.style.height = hauteurs[0] + "px";
    bas.style.height = hauteurs[1] + "px";
    root.style.setProperty("--zone-h", "calc(100vh - " + (hauteurs[0] + hauteurs[1]) + "px)");
  }
  function jetons() {
    var ref = Array.prototype.filter.call(document.querySelectorAll(refSel), function (e) { return getComputedStyle(e).display !== "none"; })[0];
    if (!ref) { return; }
    var cs = getComputedStyle(ref);
    ["surface", "surface-2", "border", "text", "ink-deep", "on-ink"].forEach(function (k) {
      var v = cs.getPropertyValue("--" + k).trim();
      if (v) { haut.style.setProperty("--" + k, v); bas.style.setProperty("--" + k, v); }
    });
  }

  // Mesure réelle : le design est chargé dans une iframe masquée à la largeur courante, navbar complète comprise
  var sonde = null, minuteur = 0, tickId = 0, dernierDepart = 0;
  function annuler() {
    if (tickId) { clearInterval(tickId); tickId = 0; }
    if (sonde) { sonde.remove(); sonde = null; }
  }
  function mesurer() {
    annuler();
    dernierDepart = Date.now();
    var f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true"); f.tabIndex = -1; f.title = "";
    f.style.cssText = "position:fixed;left:-99999px;top:0;width:" + window.innerWidth + "px;height:800px;visibility:hidden;border:0;pointer-events:none";
    f.src = d.url;
    f.addEventListener("load", function () {
      if (sonde !== f) { return; }
      var doc, essais = 0;
      try { doc = f.contentDocument; doc.documentElement.style.overflow = "hidden"; } catch (e) { annuler(); return; }
      tickId = setInterval(function () {
        if (sonde !== f) { return; }
        essais++;
        var h = doc.querySelector(".site-header"), p = doc.querySelector(".site-footer");
        if (h && p && (doc.querySelector(".nav-sections") || essais > 20)) {
          clearInterval(tickId); tickId = 0;
          var cadre = function (e) { var r = e.getBoundingClientRect(), c = doc.defaultView.getComputedStyle(e); return r.height + parseFloat(c.marginTop || 0) + parseFloat(c.marginBottom || 0); };
          var fin = function () {
            if (sonde !== f) { return; }
            hauteurs = [cadre(h), cadre(p)];
            appliquer();
            annuler();
          };
          if (doc.fonts && doc.fonts.ready) { doc.fonts.ready.then(function () { requestAnimationFrame(fin); }); } else { fin(); }
        } else if (essais > 30) { annuler(); }
      }, 150);
    });
    sonde = f;
    document.body.appendChild(f);
  }

  function init() {
    var main = document.querySelector("main");
    if (!main) { return; }
    haut = bande("haut", "Navbar");
    bas = bande("bas", "Pied de page");
    main.parentNode.insertBefore(haut, main);
    main.parentNode.insertBefore(bas, main.nextSibling);
    jetons(); appliquer(); mesurer();
    window.addEventListener("resize", function () {
      // Les dernières hauteurs mesurées restent affichées pendant le glissement (repli seulement avant toute mesure)
      if (!sonde && Date.now() - dernierDepart >= 150) { mesurer(); }
      clearTimeout(minuteur); minuteur = setTimeout(mesurer, 200);
    });
    new MutationObserver(jetons).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-v", "style"] });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) { mq.addEventListener("change", jetons); }
    }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
})();
