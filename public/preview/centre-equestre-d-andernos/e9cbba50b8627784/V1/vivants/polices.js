/* polices.js : bouton « Polices », voisin du bouton « Couleurs » (theme.js). Quatre associations titre + texte, plus celle du design (« Signature »).
   Choix persisté par proposition (data-cle). Inclus avec la navbar (sections/navbar.html), styles dans polices.css. */
(function () {
  "use strict";
  var root = document.documentElement, couleurs = document.querySelector(".palette-toggle"), couleursPop = document.getElementById("palette-pop");
  if (!couleurs || !couleursPop) { return; }
  var CHOIX = [["origine", "Signature"], ["classique", "Classique"], ["moderne", "Moderne"], ["elegante", "Élégante"], ["sportive", "Sportive"]];
  var IDS = CHOIX.map(function (c) { return c[0]; });
  var CLE = (root.getAttribute("data-cle") || "site") + "-police";

  var bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "icon-btn police-toggle";
  bouton.setAttribute("aria-expanded", "false");
  bouton.setAttribute("aria-controls", "police-pop");
  bouton.innerHTML = '<span class="aa" aria-hidden="true">Aa</span><span class="lbl">Polices</span><span class="sr-only">: choisir une police</span>';
  bouton.title = "Polices";
  couleurs.title = "Couleurs";
  couleurs.after(bouton);

  var pop = document.createElement("div");
  pop.className = "palette-pop";
  pop.id = "police-pop";
  pop.hidden = true;
  pop.setAttribute("role", "group");
  pop.setAttribute("aria-labelledby", "police-title");
  var coche = couleursPop.querySelector(".pal-check").outerHTML;
  pop.innerHTML = '<p class="palette-title" id="police-title">Choisir une police</p><div class="palette-list" role="radiogroup" aria-labelledby="police-title">' +
    CHOIX.map(function (c) {
      return '<button type="button" role="radio" class="pal-opt pol-opt" data-police="' + c[0] + '"><span class="pal-sw" aria-hidden="true"></span><span class="pal-name">' + c[1] + "</span>" + coche + "</button>";
    }).join("") + "</div>";
  couleursPop.after(pop);
  var options = Array.prototype.slice.call(pop.querySelectorAll(".pol-opt"));

  function appliquer(id) {
    var p = IDS.indexOf(id) > -1 ? id : IDS[0];
    if (p === IDS[0]) { root.removeAttribute("data-police"); } else { root.setAttribute("data-police", p); }
    try {
      if (p === IDS[0]) { localStorage.removeItem(CLE); } else { localStorage.setItem(CLE, p); }
    } catch (e) { /* stockage indisponible */ }
    options.forEach(function (o) {
      var actif = o.getAttribute("data-police") === p;
      o.setAttribute("aria-checked", actif ? "true" : "false");
      o.tabIndex = actif ? 0 : -1;
    });
  }
  function ouvrir(oui, rendreFocus) {
    if (oui === !pop.hidden) { return; }
    pop.hidden = !oui;
    bouton.setAttribute("aria-expanded", oui ? "true" : "false");
    if (oui) {
      Array.prototype.forEach.call(document.querySelectorAll("details"), function (d) { d.open = false; });
      pop.style.maxHeight = Math.max(120, window.innerHeight - pop.getBoundingClientRect().top - 12) + "px";
      pop.querySelector('[aria-checked="true"]').focus();
    } else if (rendreFocus) { bouton.focus(); }
  }

  /* La largeur des textes change avec la police : la navbar se réajuste (écouteur resize d'appel-sections.js) */
  function reajuster() { requestAnimationFrame(function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { window.dispatchEvent(new Event("resize")); }); }); }
  options.forEach(function (o) { o.addEventListener("click", reajuster); o.addEventListener("focus", reajuster); });

  var memo = null;
  try { memo = localStorage.getItem(CLE); } catch (e) { /* stockage indisponible */ }
  appliquer(memo);

  /* La fenêtre Couleurs se ferme d'elle-même (clic hors d'elle, theme.js) ; celle des Polices fait de même ci-dessous. */
  bouton.addEventListener("click", function () { ouvrir(pop.hidden, false); });
  options.forEach(function (o, i) {
    /* Sur mobile (moins de 40 rem), choisir une police referme la fenetre Polices tout de suite */
    o.addEventListener("click", function () { appliquer(o.getAttribute("data-police")); if (window.matchMedia("(max-width: 40rem)").matches) { ouvrir(false, false); } });
    o.addEventListener("keydown", function (e) {
      var pas = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (!pas) { return; }
      e.preventDefault();
      var suivant = options[(i + pas + options.length) % options.length];
      appliquer(suivant.getAttribute("data-police"));
      suivant.focus();
    });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { ouvrir(false, true); } });
  document.addEventListener("click", function (e) { if (!pop.contains(e.target) && !bouton.contains(e.target)) { ouvrir(false, false); } });
  window.addEventListener("blur", function () {
    if (document.activeElement && document.activeElement.tagName === "IFRAME") { ouvrir(false, false); }
  });
})();
