/* Visite guidée de la page de retour d'EXEMPLE (T-249, S-2351). Chaque étape ouvre une page, sélectionne l'élément concerné (même effet qu'un clic dans le menu de droite : l'aperçu défile et l'entoure), le met en surbrillance forte (aperçu ET carte du menu) et affiche une bulle qui dit quoi regarder.
   Mécanique seule : les clics sont simulés sur les boutons existants de la page (data-goto, data-selsite, data-selsec), le code du modèle n'est pas modifié. La bulle se place dans l'aperçu (en bas à droite sur ordinateur, en bas de l'écran sur mobile) et passe en haut si elle recouvrirait l'élément. Version ordinateur seulement (la visite mobile, qui doit expliquer le tiroir, sera faite à part) : rien ne s'affiche sous 900 px. Textes provisoires. */
(function () {
  var app = document.getElementById('app');
  var ETAPES = [
    { page: 0, cible: '.hs[data-selsite="menu"] .hs-name', fin: '.hs.sel > .hs-sub .cmt', titre: 'Le menu du haut', texte: 'À droite, tu choisis ce que tu veux changer. Ici le menu du haut : il s\'entoure aussi dans l\'aperçu. Tu écris alors ta modification, par exemple remplacer un texte.' },
    { page: 1, cible: '.hs[data-selsec="0"] .hs-name', carte: '.hs.sel > .ctl-sub', place: 'haut', imgRect: { x: 176, y: 522, w: 470, h: 48 }, titre: 'Accueil, section 1', texte: 'Les boutons de cette section sont listés dans le menu de droite. Vérifie qu\'ils mènent au bon endroit, et dis-moi si l\'un d\'eux pose problème.' },
    { page: 1, cible: '.hs[data-selsec="1"] .hs-name', sansCarte: true, spot: '.viewbar > .t:first-child', spotFin: '.viewbar > .seg', libre: '.viewbar .seg', fixe: true, toutSupport: true, titre: 'Ordinateur ou mobile', texte: 'Au-dessus de l\'aperçu, ces boutons passent la page de la version ordinateur à la version mobile.' },
    { page: 1, spot: '.viewbar > span.t:nth-of-type(2)', spotFin: '.viewbar > div.seg:nth-of-type(2)', libre: '.viewbar > div.seg:nth-of-type(2)', place: 'haut', sansCarte: true, toutSupport: true, titre: 'Ouvrir en pleine page', texte: 'À tout moment, tu peux ouvrir ton site en pleine page, en version ordinateur ou mobile, dans un nouvel onglet. Pratique pour le parcourir tranquillement avant de me dire ce que tu veux changer.' }
  ];

  var css = document.createElement('style');
  css.textContent = '.vg{position:fixed;z-index:200;width:min(30rem,calc(100vw - 1.5rem));background:#1f2937;color:#fff;border-radius:14px;padding:.75rem .9rem .8rem;box-shadow:0 8px 28px rgba(0,0,0,.4);font:500 .88rem/1.4 system-ui,sans-serif}' +
    '.vg b{display:block;font-size:.95rem;margin-bottom:.2rem}.vg .vg-hd{display:flex;justify-content:space-between;align-items:center;gap:.5rem;font-size:.75rem;opacity:.85;margin-bottom:.2rem}' +
    '.vg .vg-bt{display:flex;gap:.5rem;justify-content:flex-end;margin-top:.6rem}.vg button{font:inherit;border-radius:8px;padding:.5rem .9rem;min-height:44px;cursor:pointer;border:0}' +
    '.vg .vg-ok{background:#facc15;color:#1f2937;font-weight:700}.vg .vg-av{background:#374151;color:#fff}.vg .vg-passe{background:transparent;color:#fff;text-decoration:underline;min-height:44px;padding:.3rem .2rem}' +
    '.vg-spot{position:fixed;z-index:150;pointer-events:none;border:3px solid #facc15;border-radius:10px;box-shadow:0 0 0 3px rgba(250,204,21,.3),0 0 14px 2px rgba(250,204,21,.55);animation:vgp 1.6s ease-in-out infinite}' +
    '@keyframes vgp{50%{box-shadow:0 0 0 5px rgba(250,204,21,.18),0 0 20px 4px rgba(250,204,21,.7)}}@media(prefers-reduced-motion:reduce){.vg-spot{animation:none}}@media(max-width:899px){.ex-bandeau #ex-visite{display:none}}html.vg-on #frame,html.vg-on .phone-scr,html.vg-on .panel,html.vg-on #pbody{overflow:hidden !important;scrollbar-gutter:stable}html.vg-interdit,html.vg-interdit body{cursor:not-allowed}html.vg-sanszone #frame .zone.hot{border-color:transparent !important;background:transparent !important;box-shadow:none !important}.vg{cursor:default}.vg button{cursor:pointer}';
  document.head.appendChild(css);
  var bulle = document.createElement('div'); bulle.className = 'vg'; bulle.setAttribute('role', 'dialog'); bulle.setAttribute('aria-live', 'polite'); bulle.hidden = true;
  var spotA = document.createElement('div'), spotB = document.createElement('div'); spotA.className = spotB.className = 'vg-spot'; spotA.hidden = spotB.hidden = true;
  document.body.appendChild(spotA); document.body.appendChild(spotB); document.body.appendChild(bulle);
  function clic(sel) { var n = document.querySelector(sel); if (n) n.click(); return !!n; }
  function aller(page) { var b = document.createElement('button'); b.setAttribute('data-goto', page + ',0'); b.hidden = true; app.appendChild(b); b.click(); b.remove(); }
  function coupe(r, c) { var t = Math.max(r.top, c.top), b = Math.min(r.bottom, c.bottom), l = Math.max(r.left, c.left), rr = Math.min(r.right, c.right); return (b - t > 2 && rr - l > 2) ? { top: t, bottom: b, left: l, right: rr } : null; }
  function etend(r, d) { return r && { top: r.top - d, bottom: r.bottom + d, left: r.left - d, right: r.right + d }; }
  function pose(spot, r) { if (!r) { spot.hidden = true; return; } spot.hidden = false; spot.style.top = r.top + 'px'; spot.style.left = r.left + 'px'; spot.style.width = (r.right - r.left) + 'px'; spot.style.height = (r.bottom - r.top) + 'px'; }
  var prev = {};
  function recoupe(a, b) { return a && !(b.bottom < a.top || b.top > a.bottom || b.right < a.left || b.left > a.right); }
  function aire(a, b) { if (!a) return 0; var t = Math.max(a.top, b.top), bo = Math.min(a.bottom, b.bottom), l = Math.max(a.left, b.left), r = Math.min(a.right, b.right); return (bo > t && r > l) ? (bo - t) * (r - l) : 0; }
  /* Tant que la visite est ouverte, le reste de la page est inerte (clics et clavier) : seuls « Précédent », « Suivant » et « Passer la visite » répondent. Les clics simulés par la visite (changement de page, sélection) passent par le code, pas par l'utilisateur. */
  var pageEl = document.querySelector('.page'), etatInert = false;
  /* Vrai entre l'affichage de la page et la première bulle : la page est déjà bloquée (18/12, Gilles). */
  var demarrage = false;
  /* Étape avec « libre » : un seul élément reste utilisable (les boutons Ordinateur / Mobile de l'aperçu). L'inertie passe alors sur tous ses voisins le long de sa branche plutôt que sur la page entière ; recalculée à chaque image car la page se redessine au changement d'aperçu. */
  var inertes = [];
  function libreEl() { return !bulle.hidden && ETAPES[i] && ETAPES[i].libre ? document.querySelector(ETAPES[i].libre) : null; }
  function appliqueLibre(libre) {
    var nouv = [], n = libre;
    while (n && n !== pageEl && n.parentElement) { var p = n.parentElement; Array.prototype.forEach.call(p.children, function (s) { if (s !== n) nouv.push(s); }); n = p; }
    inertes.forEach(function (s) { if (nouv.indexOf(s) < 0) s.inert = false; });
    nouv.forEach(function (s) { s.inert = true; });
    inertes = nouv;
  }
  function inerte() {
    var on = (demarrage || !bulle.hidden) && window.innerWidth >= 900, libre = on ? libreEl() : null;
    if (pageEl) { pageEl.inert = on && !libre; appliqueLibre(libre); }
    document.documentElement.classList.toggle('vg-sanszone', !!(on && ETAPES[i] && ETAPES[i].imgRect));
    if (on !== etatInert) { etatInert = on; document.documentElement.classList.toggle('vg-on', on); }
  }
  /* Pas de défilement par l'utilisateur pendant la visite (molette, tactile, clavier) : seule la visite fait défiler l'aperçu. Capture sur window : passe avant les gestionnaires de la page. */
  function bloque(ev) { if (!etatInert) return; if (ev.target && ev.target.closest && ev.target.closest('.vg')) return; var lib = libreEl(); if (lib && ev.target && lib.contains(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); }
  window.addEventListener('wheel', bloque, { passive: false, capture: true });
  window.addEventListener('touchmove', bloque, { passive: false, capture: true });
  window.addEventListener('keydown', function (ev) { if (etatInert && /^( |PageUp|PageDown|Home|End|ArrowUp|ArrowDown)$/.test(ev.key)) bloque(ev); }, true);
  /* Les clics réels sur la zone inerte atteignent quand même les écouteurs globaux de la page (cible = body) : ils vidaient la sélection et l'entourage de la carte disparaissait. On les arrête en capture ; les clics simulés par la visite (isTrusted faux) passent. */
  ['click', 'dblclick', 'mousedown', 'pointerdown', 'touchstart'].forEach(function (nom) { window.addEventListener(nom, function (ev) { if (ev.isTrusted) bloque(ev); }, { passive: false, capture: true }); });
  /* Curseur « interdit » seulement au-dessus d'un élément cliquable de la page bloquée (boutons, liens, champs, zones de l'aperçu), jamais sur le reste. Les éléments inertes ne reçoivent plus la souris : on teste les rectangles à la main, en tenant compte des conteneurs qui rognent (aperçu défilant, panneau). */
  var CLIQUABLE = 'button,a,input,select,textarea,summary,label,[role="button"],[data-go],[data-goto],[data-move],[data-pho],[data-look],[data-send],[data-hm],[data-ctl],[data-selsec],[data-hsite],[data-selsite],[data-sup],[data-view],[data-rem],[data-mode],[data-open],[data-zsec],[data-zsite],[data-soon],.hs-head,.zone,.pz .mk';
  var souris = null, enAttente = false;
  function dedans(r, x, y) { return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  function visibleEn(el, x, y) {
    for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) { var cs = getComputedStyle(p); if (cs.overflow !== 'visible' && !dedans(p.getBoundingClientRect(), x, y)) return false; }
    return true;
  }
  function majCurseur() {
    enAttente = false;
    var interdit = false;
    if (etatInert && souris && pageEl) {
      var lib = libreEl(), x = souris.x, y = souris.y, liste = pageEl.querySelectorAll(CLIQUABLE);
      for (var k = 0; k < liste.length && !interdit; k++) { var el = liste[k]; if (lib && lib.contains(el)) continue; if (dedans(el.getBoundingClientRect(), x, y) && visibleEn(el, x, y)) interdit = true; }
    }
    document.documentElement.classList.toggle('vg-interdit', interdit);
  }
  window.addEventListener('mousemove', function (ev) { souris = ev.target && ev.target.closest && ev.target.closest('.vg') ? null : { x: ev.clientX, y: ev.clientY }; if (!enAttente) { enAttente = true; requestAnimationFrame(majCurseur); } }, true);
  window.addEventListener('mouseleave', function () { souris = null; majCurseur(); });
  function suivre() {
    inerte();
    if (window.innerWidth < 900) { bulle.hidden = true; }
    if (bulle.hidden) { spotA.hidden = spotB.hidden = true; return; }
    /* Aperçu passé en version mobile : les étapes 1 et 2 visent la version ordinateur (navbar, boutons), la visite se met en pause tant que l'aperçu est en mobile. */
    if (document.querySelector('.phone-wrap') && !ETAPES[i].toutSupport) { bulle.style.visibility = 'hidden'; spotA.hidden = spotB.hidden = true; return; }
    bulle.style.visibility = '';
    var fr = document.getElementById('frame'), hot = fr && fr.querySelectorAll('.hot')[0], panel = document.querySelector('.panel'), carte = (ETAPES[i].carte && document.querySelector(ETAPES[i].carte)) || document.querySelector('.hs.sel > .hs-head') || document.querySelector('.hs.sel');
    var vw = window.innerWidth, vh = window.innerHeight, ecran = { top: 0, bottom: vh, left: 0, right: vw };
    var spotEl = ETAPES[i].spot && document.querySelector(ETAPES[i].spot);
    if (spotEl) { hot = spotEl; }
    var rA = null; var ir = ETAPES[i].imgRect, imgCap = ir && fr && fr.querySelector('.cap img'); if (imgCap) { var ib = imgCap.getBoundingClientRect(), k = ib.width / imgCap.naturalWidth; rA = coupe({ top: ib.top + ir.y * k, bottom: ib.top + (ir.y + ir.h) * k, left: ib.left + ir.x * k, right: ib.left + (ir.x + ir.w) * k }, coupe(fr.getBoundingClientRect(), ecran) || ecran); } else if (spotEl) { var sr = spotEl.getBoundingClientRect(), sf = ETAPES[i].spotFin && document.querySelector(ETAPES[i].spotFin); if (sf) { var sf2 = sf.getBoundingClientRect(); sr = { top: Math.min(sr.top, sf2.top), bottom: Math.max(sr.bottom, sf2.bottom), left: Math.min(sr.left, sf2.left), right: Math.max(sr.right, sf2.right) }; } rA = coupe(sr, ecran); } else if (hot && fr) { var fb = fr.getBoundingClientRect(); rA = coupe(hot.getBoundingClientRect(), coupe(fb, ecran) || fb); }
    var fin = ETAPES[i].fin && document.querySelector(ETAPES[i].fin);
    var rB = null; if (carte) { var pb = panel ? panel.getBoundingClientRect() : ecran, cr = carte.getBoundingClientRect(); if (fin) { var fr2 = fin.getBoundingClientRect(); cr = { top: Math.min(cr.top, fr2.top), bottom: Math.max(cr.bottom, fr2.bottom), left: Math.min(cr.left, fr2.left), right: Math.max(cr.right, fr2.right) }; } rB = coupe(cr, coupe(pb, ecran) || ecran); }
    pose(spotA, etend(rA, imgCap ? 12 : spotEl ? 5 : -3)); pose(spotB, ETAPES[i].sansCarte ? null : etend(rB, 6));
    /* Place de la bulle : dans l'aperçu (bas à droite) sur ordinateur, bas de l'écran sur mobile ; en haut si elle recouvrirait l'élément. */
    var bb = bulle.getBoundingClientRect(), w = bb.width, h = bb.height, band = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--band')) || 0;
    var zone = ecran; if (vw >= 900 && fr) { zone = coupe(fr.getBoundingClientRect(), ecran) || ecran; }
    var gauche = vw >= 900 ? Math.max(8, zone.right - w - 12) : Math.max(8, (vw - w) / 2);
    var pnl = document.querySelector('.panel'), limite = (vw < 900 && pnl && pnl.classList.contains('fold')) ? pnl.getBoundingClientRect().top : vh - band;
    var bas = vw >= 900 ? zone.bottom - h - 12 : limite - h - 8, haut = vw >= 900 ? zone.top + 12 : 8;
    /* Candidats : bas de l'aperçu, haut de l'aperçu, puis sous l'aperçu s'il reste de la place dans l'écran ; on garde celui qui recouvre le moins l'élément. */
    var cand = [bas, haut];
    if (vw >= 900 && fr) { var sous = fr.getBoundingClientRect().bottom + 10; if (sous + h <= vh - band - 4) cand.push(sous); }
    var top = bas, mini = Infinity;
    if (ETAPES[i].place === 'haut') { cand = [haut, bas].concat(cand.slice(2)); } /* haut de l'aperçu de préférence, ailleurs dès que la bulle recouvrirait les boutons visés (18/12, Gilles) */
    var vise = etend(rA, 16);
    /* Aperçu trop bas (petit écran, modale) : la bulle peut sortir dans un coin de l'écran, sans couvrir ni les boutons visés ni la carte du menu. */
    var carteVisee = ETAPES[i].sansCarte ? null : etend(rB, 6), places = cand.map(function (c) { return { t: c, l: gauche }; });
    if (vw >= 900) { var pied = vh - band - h - 8, droite = vw - w - 8; places.push({ t: pied, l: 8 }, { t: pied, l: droite }, { t: 8, l: 8 }, { t: 8, l: droite }); }
    var lg = gauche;
    places.forEach(function (c) { var bx = { top: c.t, bottom: c.t + h, left: c.l, right: c.l + w }, o = aire(vise, bx) + aire(carteVisee, bx); if (o < mini - 1) { mini = o; top = c.t; lg = c.l; } });
    gauche = lg;
    /* La bulle reste invisible tant que l'aperçu défile, puis apparaît à sa place définitive et n'en bouge plus, quelle que soit l'étape (18/12, Gilles). */
    var maintenant = performance.now();
    if (posFixe) { gauche = posFixe.l; top = posFixe.t; }
    else {
      var cle = Math.round(gauche) + ',' + Math.round(top);
      if (cle !== derniereCle) { derniereCle = cle; depuis = maintenant; }
      if ((maintenant - t0 > 600 && maintenant - depuis > 300) || maintenant - t0 > 2000) posFixe = { l: gauche, t: top };
    }
    bulle.style.opacity = posFixe ? '' : '0';
    bulle.style.left = gauche + 'px'; bulle.style.top = Math.max(0, top) + 'px'; bulle.style.right = 'auto'; bulle.style.bottom = 'auto'; bulle.style.transform = 'none';
  }
  (function boucle() { suivre(); requestAnimationFrame(boucle); })();
  var i = 0, posFixe = null, t0 = 0, derniereCle = '', depuis = 0;
  window.addEventListener('resize', function () { posFixe = null; t0 = performance.now(); });
  function montrer() {
    var e = ETAPES[i];
    aller(e.page);
    if (!e.toutSupport) { var vo = document.querySelector('.phone-wrap') && document.querySelector('[data-view="ordi"]'); if (vo) vo.click(); } /* étapes 1 et 2 : on repart de l'aperçu ordinateur */
    setTimeout(function () {
      if (e.cible) clic(e.cible);
      setTimeout(function () { var cs = e.sansCarte ? null : ((e.carte && document.querySelector(e.carte)) || document.querySelector('.hs.sel')); if (cs && cs.scrollIntoView) cs.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 250);
      bulle.innerHTML = '<div class="vg-hd"><span>Visite guidée, ' + (i + 1) + ' sur ' + ETAPES.length + '</span><button type="button" class="vg-passe">Passer la visite</button></div><b>' + e.titre + '</b>' + e.texte +
        '<div class="vg-bt">' + (i > 0 ? '<button type="button" class="vg-av">Précédent</button>' : '') + '<button type="button" class="vg-ok">' + (i < ETAPES.length - 1 ? 'Suivant' : 'Terminer') + '</button></div>';
      bulle.style.opacity = '0'; bulle.hidden = false; demarrage = false; posFixe = null; t0 = performance.now(); inerte();
      var ok = bulle.querySelector('.vg-ok'); if (ok && ok.focus) ok.focus({ preventScroll: true });
    }, 350);
  }
  bulle.addEventListener('click', function (ev) {
    if (ev.target.closest('.vg-passe')) { bulle.hidden = true; return; }
    if (ev.target.closest('.vg-av')) { if (i > 0) { i--; montrer(); } return; }
    if (ev.target.closest('.vg-ok')) { if (i < ETAPES.length - 1) { i++; montrer(); } else { bulle.hidden = true; } }
  });
  var rv = document.createElement('button'); rv.type = 'button'; rv.textContent = 'Revoir la visite'; rv.id = 'ex-visite';
  var bd = document.querySelector('.ex-bandeau'); if (bd) bd.appendChild(rv);
  rv.addEventListener('click', function () { i = 0; montrer(); });
  if (window.innerWidth >= 900) { demarrage = true; inerte(); setTimeout(montrer, 600); }
  document.documentElement.classList.remove('vg-attente');
})();
