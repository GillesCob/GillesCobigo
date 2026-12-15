/* Couche « Modifications de la V2 » : lit window.MODS_V2 = { items: [...] } défini dans chaque page.
   Item : { sel, titre, lignes: [[type, libellé, détail?]], pin?, hote?, suppr?, avant? } (hote : élément qui porte la pastille).
   - type : 'ajoute' | 'supprime' | 'modifie' ; détail : { liste: [...], num?: true } ou { texte: '...' }.
   - suppr : texte du repère hachuré inséré avant l'élément `avant` (section supprimée).
   Retrait : supprimer les inclusions modifs-v2.css / modifs-v2.js et le bloc window.MODS_V2. */
(function () {
  var cfg = window.MODS_V2;
  if (!cfg || !cfg.items || !cfg.items.length) { return; }
  var LAB = { ajoute: 'Ajouté', supprime: 'Supprimé', modifie: 'Modifié' };
  var body = document.body, KEY = 'pa-mods-v2';
  var on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  body.classList.toggle('mods-off', !on);

  var items = cfg.items, zones = [], pins = [], cur = -1;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  items.forEach(function (m, i) {
    var z;
    if (m.suppr) {
      var ref = document.querySelector(m.avant);
      z = el('div', 'mod-supprimee', m.suppr); z.setAttribute('role', 'note');
      if (ref) { ref.parentNode.insertBefore(z, ref); } else { document.querySelector('main').appendChild(z); }
    } else {
      z = document.querySelector(m.sel);
      if (!z) { return; }
    }
    z.setAttribute('data-mod', String(i + 1));
    zones[i] = z;
    var p = el('button', 'mod-pin' + (m.pin ? ' ' + m.pin : ''), String(i + 1));
    p.type = 'button';
    p.setAttribute('aria-label', 'Modification ' + (i + 1) + ' sur ' + items.length);
    p.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); aller(i, false); });
    pins[i] = p;
    (m.hote ? (document.querySelector(m.hote) || z) : z).appendChild(p);
  });
  var ids = items.map(function (m, i) { return i; }).filter(function (i) { return zones[i]; });

  var dock = el('div', 'dock'); dock.id = 'dock'; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Modifications apportées à cette page');
  dock.innerHTML = '<div class="dock-head"><label class="dock-sw"><input type="checkbox" id="swMods"><span>Afficher les modifications</span></label><span class="dock-count" id="dockCount" aria-live="polite"></span><span class="dock-nav"><button type="button" id="dockPrev" aria-label="Modification précédente">‹</button><button type="button" id="dockNext" aria-label="Modification suivante">›</button></span></div><div class="dock-body" id="dockBody"></div>';
  body.appendChild(dock);
  /* Le bas de page reste atteignable : la marge basse suit la hauteur réelle du panneau (ouvert ou non). */
  function marge() { document.documentElement.style.setProperty('--dock-h', (dock.offsetHeight + 28) + 'px'); }
  if (window.ResizeObserver) { new ResizeObserver(marge).observe(dock); } window.addEventListener('resize', marge); marge();
  var db = dock.querySelector('#dockBody'), cnt = dock.querySelector('#dockCount'), sw = dock.querySelector('#swMods');
  sw.checked = on;

  function aller(i, defiler) {
    cur = i; var m = items[i], pos = ids.indexOf(i);
    ids.forEach(function (k) {
      zones[k].classList.toggle('actif', k === i);
      if (pins[k]) { pins[k].classList.toggle('actif', k === i); }
    });
    cnt.textContent = 'Modification ' + (pos + 1) + ' sur ' + ids.length;
    db.textContent = '';
    var t = el('p', 'dock-titre'); t.appendChild(el('span', 'num', String(i + 1))); t.appendChild(el('span', null, m.titre)); db.appendChild(t);
    var ul = el('ul', 'lignes');
    /* Ordre d'affichage : modifié, puis ajouté, puis supprimé (ordre d'origine conservé dans chaque groupe). */
    var RANG = { modifie: 0, question: 0, ajoute: 1, supprime: 2 };
    m.lignes.map(function (l, i) { return { l: l, i: i }; }).sort(function (a, b) { return (RANG[a.l[0]] - RANG[b.l[0]]) || (a.i - b.i); }).map(function (x) { return x.l; }).forEach(function (l) {
      var li = el('li'), chip = el('span', 'chip ' + l[0], LAB[l[0]]);
      if (!l[2]) { li.appendChild(chip); li.appendChild(el('span', null, l[1])); ul.appendChild(li); return; }
      var det = document.createElement('details'); det.name = 'mod-detail';
      var sm = document.createElement('summary'); sm.appendChild(chip); sm.appendChild(el('span', 'lib', l[1])); sm.appendChild(el('span', 'voir', 'Détail')); det.appendChild(sm);
      var c = el('div', 'detail');
      if (l[2].liste) { var o = el(l[2].num ? 'ol' : 'ul'); l[2].liste.forEach(function (x) { o.appendChild(el('li', null, x)); }); c.appendChild(o); } else { c.appendChild(el('p', null, l[2].texte)); }
      det.appendChild(c);
      det.addEventListener('toggle', function () {
        if (!det.open) { return; }
        ul.querySelectorAll('details[open]').forEach(function (o2) { if (o2 !== det) { o2.open = false; } });
        det.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      li.className = 'avec'; li.appendChild(det); ul.appendChild(li);
    });
    db.appendChild(ul);
    if (defiler) {
      var r = zones[i].getBoundingClientRect(), top = r.top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  /* Pages du site dans l'ordre du menu : « suivant » après la dernière modification d'une page ouvre la page suivante (et inversement). */
  var PAGES = ['index', 'cours', 'coaching', 'le-prof', 'interview', 'temoignages', 'modalites', 'liens', 'contact'];
  var ici = PAGES.indexOf((location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index');
  function versPage(d, arrivee) {
    var n = PAGES[(ici + d + PAGES.length) % PAGES.length];
    try { sessionStorage.setItem('pa-mods-arrivee', arrivee); localStorage.setItem(KEY, 'on'); } catch (er) {}
    location.href = n + '.html';
  }
  function pas(d) {
    var k = cur > -1 ? ids.indexOf(cur) : (d > 0 ? -1 : 0);
    if (ici > -1 && cur > -1 && ((d > 0 && k === ids.length - 1) || (d < 0 && k === 0))) { versPage(d, d > 0 ? 'debut' : 'fin'); return; }
    k = (k + d + ids.length) % ids.length; aller(ids[k], true);
  }
  dock.querySelector('#dockPrev').addEventListener('click', function () { pas(-1); });
  dock.querySelector('#dockNext').addEventListener('click', function () { pas(1); });
  sw.addEventListener('change', function (e) {
    body.classList.toggle('mods-off', !e.target.checked);
    try { localStorage.setItem(KEY, e.target.checked ? 'on' : 'off'); } catch (er) {}
    if (e.target.checked) { aller(cur > -1 ? cur : ids[0], false); }
  });
  /* Pastilles de l'en-tête : posées dans la barre, dans l'espace libre à côté de la marque (logo) ou juste avant le menu (ou le bouton du menu sur mobile). */
  function placer() {
    items.forEach(function (m, i) {
      if (!pins[i] || (m.pin !== 'sous-marque' && m.pin !== 'sous-droite')) { return; }
      var h = document.querySelector(m.hote || m.sel), hr = h.getBoundingClientRect(), p = pins[i];
      var cible, x;
      if (m.pin === 'sous-marque') {
        cible = zones[i]; if (!cible) { return; }
        var br = cible.getBoundingClientRect(), nv = h.querySelector('.site-nav'), tg = h.querySelector('.nav-toggle');
        var suiv = (nv && nv.offsetParent !== null && getComputedStyle(nv).display !== 'none') ? nv : tg;
        x = br.right - hr.left + 8;
        /* Pas assez de place entre la marque et le menu pour deux pastilles : celle du logo passe dans la marge à gauche de la marque. */
        if (suiv && suiv.getBoundingClientRect().left - br.right < 2 * p.offsetWidth + 24 && br.left - hr.left >= p.offsetWidth + 4) { x = br.left - hr.left - p.offsetWidth - 4; }
      } else {
        var nav = h.querySelector('.site-nav'), tg = h.querySelector('.nav-toggle');
        cible = (nav && nav.offsetParent !== null && getComputedStyle(nav).display !== 'none') ? nav : tg;
        if (!cible) { return; }
        x = cible.getBoundingClientRect().left - hr.left - p.offsetWidth - 8;
      }
      var cr = cible.getBoundingClientRect();
      p.style.left = x + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto';
      p.style.top = (cr.top - hr.top + cr.height / 2 - p.offsetHeight / 2) + 'px';
    });
  }
  placer(); window.addEventListener('resize', placer); window.addEventListener('load', placer);
  var arr = null;
  try { arr = sessionStorage.getItem('pa-mods-arrivee'); sessionStorage.removeItem('pa-mods-arrivee'); } catch (er) {}
  /* Arrivée par le bouton « suivant » (ou « précédent ») : la première (ou dernière) modification de la page est sélectionnée. */
  aller(arr === 'fin' ? ids[ids.length - 1] : ids[0], !!arr);
})();
