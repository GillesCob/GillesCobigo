/* RENDU COMMUN du parcours : identique pour tous les clients. Lit window.PARCOURS (données du client, voir parcours-echanges.<client>.js).
   Contrat des données : { nom, sous, logo, salut, intro, marqueur (un seul contour SVG fermé, viewBox 48, assez plein pour contenir le numéro), fond? ({ src, mode: 'photo' ou 'logo' }, logo de Gilles par défaut), numDy? (décalage vertical du numéro, fraction de la hauteur), etapes: [ { iso, date, etat: 'passee'|'cours', titre, texte,
   vignettes?: [{ href, src?, label }], bilan?: [texte], lien?: { href, label, externe? } } ] }. L'ordre du tableau est l'ordre chronologique ; une seule étape 'cours', la dernière. */
(function () {
  var P = window.PARCOURS, NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function svgUse(cls) { var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 48 48'); if (cls) s.setAttribute('class', cls); var u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#marqueur-client'); s.appendChild(u); return s; }
  /* Tout lien issu de la page s'ouvre dans un nouvel onglet : la page du parcours reste ouverte. */
  function lien(a, l) { a.href = l.href; a.target = '_blank'; a.rel = 'noopener'; return a; }

  document.title = 'Suivi de ton site · ' + P.nom;
  document.getElementById('logo').src = P.logo; document.getElementById('nom').textContent = P.nom; document.getElementById('sous').textContent = P.sous;
  document.getElementById('salut').textContent = P.salut; document.getElementById('intro').textContent = P.intro;
  var f = P.fond || { src: 'assets/logo-gc-black.png', mode: 'logo' }, fd = document.getElementById('fond');
  fd.className = 'fond ' + f.mode; fd.style.backgroundImage = 'url("' + f.src + '")';
  document.getElementById('marqueur-path').setAttribute('d', P.marqueur);

  var ol = document.getElementById('parcours');
  P.etapes.forEach(function (e, i) {
    var cours = e.etat === 'cours', li = el('li', 'station ' + (cours ? 'now' : 'past'));
    if (cours) li.setAttribute('aria-current', 'step');
    var pick = el('span', 'pick'); pick.setAttribute('aria-hidden', 'true');
    if (cours) pick.appendChild(svgUse('halo'));
    pick.appendChild(svgUse()); var num = el('b', null, String(i + 1)); if (P.numDy) num.style.top = (P.numDy * 100) + '%'; pick.appendChild(num); li.appendChild(pick);
    var when = el('p', 'when');
    if (e.iso) { var t = el('time', null, e.date); t.setAttribute('datetime', e.iso); when.appendChild(t); } else when.appendChild(document.createTextNode(e.date));
    if (cours) when.appendChild(el('span', 'tag', 'En cours')); li.appendChild(when);
    var card = el('div', 'card'); card.appendChild(el('h2', null, e.titre)); if (e.texte) card.appendChild(el('p', null, e.texte));
    if (e.vignettes) { var v = el('div', 'vignettes'); e.vignettes.forEach(function (x) { var a = lien(el('a'), { href: x.href, externe: true }); if (x.src) { var im = el('img'); im.src = x.src; im.alt = 'Aperçu : ' + x.label; a.appendChild(im); } a.appendChild(el('span', null, x.label)); v.appendChild(a); }); card.appendChild(v); }
    if (e.bilan) { var u = el('ul', 'bilan'); e.bilan.forEach(function (b) { u.appendChild(el('li', null, b)); }); card.appendChild(u); }
    if (e.lien) card.appendChild(lien(el('a', 'go', e.lien.label), e.lien));
    if (e.liens) { var gl = el('div', 'golinks'); e.liens.forEach(function (l) { gl.appendChild(lien(el('a', 'go', l.label), l)); }); card.appendChild(gl); }
    li.appendChild(card); ol.appendChild(li);
  });

  /* Encart parrainage sous la frise (S-2381) : un clic sur le code le copie. */
  if (P.parrainage) {
    var bloc = el('section', 'parrain'), bouton = el('button', 'code', P.parrainage.code), etat = el('span', 'lu'), retour;
    bouton.type = 'button'; bouton.title = 'Cliquer pour copier'; etat.setAttribute('role', 'status');
    bouton.addEventListener('click', function () {
      var annonce = function (m) { bouton.textContent = etat.textContent = m; clearTimeout(retour); retour = setTimeout(function () { bouton.textContent = P.parrainage.code; }, 1500); };
      var echec = function () { annonce('Copie impossible'); };
      if (navigator.clipboard) navigator.clipboard.writeText(P.parrainage.code).then(function () { annonce('Code copié'); }, echec); else echec();
    });
    bloc.appendChild(el('h2', null, P.parrainage.titre)); bloc.appendChild(bouton); bloc.appendChild(etat); bloc.appendChild(el('p', null, P.parrainage.texte));
    /* Lien de parrainage : ouvrir l'offre, ou copier une phrase d'introduction suivie du lien (18/12, Gilles). */
    var lien = 'https://sites.gillescobigo.com/?parrainage=' + encodeURIComponent(P.parrainage.code);
    var rangee = el('div', 'liens'), voir = el('a', null, 'Voir l\'offre ↗'), partager = el('button', null, 'Partager mon lien'), retourLien;
    voir.href = lien; voir.target = '_blank'; voir.rel = 'noopener noreferrer'; partager.type = 'button';
    partager.addEventListener('click', function () {
      var dire = function (m) { partager.textContent = etat.textContent = m; clearTimeout(retourLien); retourLien = setTimeout(function () { partager.textContent = 'Partager mon lien'; }, 1500); };
      var echec = function () { dire('Copie impossible'); };
      if (navigator.clipboard) navigator.clipboard.writeText('J\'ai fait créer mon site par Gilles : avec mon lien, tu as 10 % de remise. ' + lien).then(function () { dire('Lien copié'); }, echec); else echec();
    });
    rangee.appendChild(voir); rangee.appendChild(partager); bloc.appendChild(rangee);
    ol.parentNode.appendChild(bloc);
  }

  /* Arrivée sur la page : après un court délai, défilement doux vers l'étape en cours (sans animation si le visiteur la réduit, et seulement si l'étape n'est pas déjà à l'écran). */
  var now = ol.querySelector('.station.now');
  /* Pas de défilement quand la page est affichée en aperçu dans un cadre (vignette du Dashboard) : la vignette montre le haut de la page, avec le fond et le début de la frise. */
  if (now && !location.hash && window.self === window.top) setTimeout(function () {
    var r = now.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= innerHeight) return;
    var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    now.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' });
  }, 1200);

  /* Bouton « revenir en haut » : visible dès que la page a défilé d'un demi-écran. */
  var haut = document.getElementById('haut'), calme2 = window.matchMedia('(prefers-reduced-motion: reduce)');
  function majHaut() { haut.classList.toggle('on', scrollY > innerHeight * 0.5); }
  haut.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calme2.matches ? 'auto' : 'smooth' }); });
  addEventListener('scroll', majHaut, { passive: true }); majHaut();
})();
