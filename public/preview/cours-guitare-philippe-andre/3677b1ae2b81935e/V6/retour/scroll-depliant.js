// Scroll a l'ouverture d'un <details> (ouverture par clic ou clavier sur le <summary> uniquement) :
// - page qui defile (document) : le haut du depliant s'aligne en haut de la zone visible, sous la navbar sticky (decision du 21/12, remplace le centrage du 09/12) ;
// - depliant dans une zone de contenu qui defile (overflow auto/scroll, ex. .hub-right, .main, modale) : la zone defile pour que le depliant soit ENTIEREMENT visible (le haut si le depliant est plus haut que la zone).
// Partage par les pages _dashboard/*.html et Projets/*/suivi.html via <script defer src="...">. Aucune dependance, aucun defilement au chargement, sauf lien direct vers un depliant (#id).
(function () {
  "use strict";
  var GAP = 8;
  var clicked = null;
  var clickedAt = 0;

  function noteSummary(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var summary = t.closest("summary");
    if (!summary || !summary.parentElement || summary.parentElement.tagName !== "DETAILS") return;
    clicked = summary.parentElement;
    clickedAt = Date.now();
  }
  document.addEventListener("click", noteSummary, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") noteSummary(e);
  }, true);

  function headerOffset() {
    var nav = document.querySelector(".navbar");
    if (!nav) return 0;
    var pos = getComputedStyle(nav).position;
    return pos === "sticky" || pos === "fixed" ? nav.offsetHeight : 0;
  }

  function inOwnScroller(el) {
    for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      var cs = getComputedStyle(p);
      if (cs.position === "fixed") return true;
      if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight + 1) return true;
    }
    return false;
  }

  function scrollers(el) {
    var list = [];
    for (var p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      var cs = getComputedStyle(p);
      if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight + 1) list.push(p);
      if (cs.position === "fixed") break;
    }
    return list;
  }

  function reveal(details, list) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.forEach(function (sc) {
      var d = details.getBoundingClientRect();
      var s = sc.getBoundingClientRect();
      var delta = 0;
      var g = Math.max(0, Math.min(GAP, (sc.clientHeight - d.height) / 2));
      if (d.height > sc.clientHeight) delta = d.top - s.top - GAP;
      else if (d.top < s.top + g) delta = d.top - s.top - g;
      else if (d.bottom > s.bottom - g) delta = d.bottom - s.bottom + g;
      if (Math.abs(delta) > 2) sc.scrollBy({ top: delta, behavior: reduced ? "auto" : "smooth" });
    });
  }

  function alignInParent(topInFrame, reduced) {
    try {
      var fe = window.frameElement;
      if (!fe || window.parent === window) return false;
      if (document.documentElement.scrollHeight > window.innerHeight + 2) return false; // le cadre defile lui-meme : comportement normal
      var pd = window.parent.document;
      var fr = fe.getBoundingClientRect();
      var sc = null;
      for (var p = fe.parentElement; p && p !== pd.body && p !== pd.documentElement; p = p.parentElement) {
        var cs = window.parent.getComputedStyle(p);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight + 1) { sc = p; break; }
      }
      var nav = pd.querySelector(".navbar");
      var navH = nav && /^(sticky|fixed)$/.test(window.parent.getComputedStyle(nav).position) ? nav.offsetHeight : 0;
      var base = sc ? sc.getBoundingClientRect().top : navH;
      var delta = fr.top + topInFrame - base - GAP;
      if (Math.abs(delta) <= 2) return true;
      var opts = { top: delta, behavior: reduced ? "auto" : "smooth" };
      if (sc) sc.scrollBy(opts); else window.parent.scrollBy(opts);
      return true;
    } catch (e) { return false; }
  }

  function align(details) {
    if (!details.open || !details.isConnected) return;
    var header = headerOffset();
    var target = header + GAP;
    var rect = details.getBoundingClientRect();
    var top = rect.top;
    // Haut du depliant toujours aligne en haut de la zone visible, sous la navbar sticky (Gilles, 21/12 : remplace le centrage vertical du 09/12).
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Page embarquee dans un cadre (iframe) a la hauteur de son contenu : c'est la page parente qui defile, pas le cadre (21/12, Gilles : verifications de mise en prod dans la fiche client).
    if (alignInParent(rect.top, reduced)) return;
    if (Math.abs(top - target) <= 2) return;
    window.scrollTo({ top: window.pageYOffset + top - target, behavior: reduced ? "auto" : "smooth" });
  }

  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d || d.tagName !== "DETAILS" || !d.open) return;
    if (d !== clicked || Date.now() - clickedAt > 600) return;
    clicked = null;
    if (d.closest(".sidenav, nav, .navbar")) return;
    // Deux frames : laisse finir la fermeture automatique d'un autre depliant du meme groupe (attribut name) avant de mesurer.
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var list = scrollers(d);
      if (list.length) {
        reveal(d, list);
        setTimeout(function () { if (d.open) reveal(d, scrollers(d)); }, 400);
      } else if (!inOwnScroller(d)) {
        align(d);
        // La hauteur grandit apres l'ouverture (animation, aperçus chargés) : on réaligne, sauf si l'utilisateur a défilé entre-temps (10/12, Gilles).
        var moved = false;
        var stop = function () { moved = true; };
        ["wheel", "touchstart", "mousedown"].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true }); });
        [450, 1000].forEach(function (ms) { setTimeout(function () { if (!moved && d.open) align(d); }, ms); });
      }
    }); });
  }, true);
  // ---- Memorisation du depliant ouvert (actualisation de la page) ----
  // Un seul depliant memorise par page (coherent avec la regle 1-1-21 : un seul ouvert a la fois). sessionStorage, cle = chemin de la page.
  // Identifiant : id, sinon data-id, sinon "i:<index>" parmi les <details> de la page hors nav. Restauration par la propriete open : aucune animation, aucun scroll.
  var STORE_KEY = "depliant-ouvert:" + location.pathname;
  var userAt = 0;

  function eligible(d) { return !d.closest(".sidenav, nav, .navbar"); }
  function allDetails() { return Array.prototype.filter.call(document.querySelectorAll("details"), eligible); }
  function keyOf(d) {
    if (d.id) return "id:" + d.id;
    var di = d.getAttribute("data-id");
    if (di) return "data-id:" + di;
    return "i:" + allDetails().indexOf(d);
  }
  function readStore() { try { return sessionStorage.getItem(STORE_KEY); } catch (e) { return null; } }
  function writeStore(v) {
    try { if (v === null) sessionStorage.removeItem(STORE_KEY); else sessionStorage.setItem(STORE_KEY, v); } catch (e) { /* stockage indisponible : sans effet */ }
  }
  function findByKey(k) {
    var list = allDetails();
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === k) return list[i];
    return null;
  }

  function noteUser(e) {
    var t = e.target;
    if (t && t.closest && t.closest("summary")) userAt = Date.now();
  }
  document.addEventListener("click", noteUser, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") noteUser(e);
  }, true);

  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d || d.tagName !== "DETAILS" || !eligible(d)) return;
    var k = keyOf(d);
    // Memorise seulement une ouverture faite par l'utilisateur, jamais une ouverture au chargement ou par le script de la page.
    if (d.open) { if (Date.now() - userAt < 600) writeStore(k); }
    else if (readStore() === k) writeStore(null);
  }, true);

  var restored = false;
  function restore() {
    if (restored) return;
    var k = readStore();
    // Arrivee par un lien de surbrillance (?surligner=, Bibliotheque Sites) : la page decide seule de ce qui est ouvert, rien n'est restaure.
    if (/[?&]surligner=/.test(location.search)) { restored = true; return; }
    if (!k || (location.hash.length > 1 && document.getElementById(location.hash.slice(1)))) { restored = true; return; }
    var d = findByKey(k);
    if (!d) return;
    restored = true;
    for (var p = d; p; p = p.parentElement ? p.parentElement.closest("details") : null) {
      if (!p.open) p.open = true;
    }
  }
  // ---- Lien direct vers un depliant (page.html#id) : ouvre le depliant vise et ses parents, puis l'amene a l'ecran ----
  function openFromHash() {
    var id = location.hash.slice(1);
    var d = id && document.getElementById(id);
    if (!d || d.tagName !== "DETAILS" || d.open) return;
    for (var p = d; p; p = p.parentElement ? p.parentElement.closest("details") : null) p.open = true;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var list = scrollers(d);
      if (list.length) reveal(d, list); else align(d);
    }); });
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  restore();
  document.addEventListener("DOMContentLoaded", restore);
  window.addEventListener("load", restore);
  // Depliants crees par du JS apres le chargement : nouvel essai pendant 5 s.
  if (!restored && window.MutationObserver) {
    var mo = new MutationObserver(function () { restore(); if (restored) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 5000);
  }
})();
