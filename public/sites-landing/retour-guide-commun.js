/* Mécaniques communes aux pages de retour guidées : S-569 (retour V0) et S-1103 (retour de version V1, V2, V3…).
   Une règle qui vaut pour les deux se modifie ICI, une seule fois. Chargé par chaque page avant son script (<script src="../retour-guide-commun.js">).
   Fonctions pures ou très génériques : chaque page garde son propre état et son rendu. */
(function () {
  var RG = window.RG = {};

  /* Une section « à modifier » est complète si au moins un élément ou une photo est coché, et si chaque élément coché a un texte.
     elements : [{ on: booléen, c: texte }] ; photoModifiee : booléen. */
  RG.sectionComplete = function (elements, photoModifiee) {
    var coches = elements.filter(function (e) { return e.on; });
    if (!coches.length && !photoModifiee) return false;
    return coches.every(function (e) { return String(e.c || '').trim() !== ''; });
  };

  /* Menu du haut, pied de page, menu mobile : « à modifier » exige un texte. */
  RG.siteComplete = function (modifie, texte) { return !modifie || String(texte || '').trim() !== ''; };

  /* « As-tu d'autres remarques ? » : Non, ou Oui accompagné d'un texte. st : 'yes' | 'no' | ''. */
  RG.remOk = function (st, texte) {
    var t = String(texte || '').trim();
    var s = st || (t ? 'yes' : '');
    return s === 'no' || (s === 'yes' && t !== '');
  };

  /* « Suivant » incomplet : le bouton est grisé (aria-disabled) mais reste cliquable ; au clic, les éléments non renseignés sont entourés en rouge (aucun texte à côté du bouton).
     statut : '' (on peut continuer), 'mod' (une modification sans texte) ou 'rem' (dernière question sans réponse). */
  RG.texteNav = function () { return ''; };
  RG.navHtml = function () { return ''; };
  RG.nextAttrs = function (statut) { return ' data-next="1"' + (statut ? ' aria-disabled="true" data-incomplete="' + statut + '"' : ''); };
  /* Met à jour le bouton « Suivant » sans refaire le rendu (frappe dans un champ). */
  RG.majNav = function (racine, statut) {
    var b = racine.querySelector('[data-next]');
    if (b) { if (statut) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('data-incomplete', statut); } else { b.removeAttribute('aria-disabled'); b.removeAttribute('data-incomplete'); } }
    RG.clearMissing(racine);
  };
  RG.clearMissing = function (racine) { racine.querySelectorAll('.rv-miss').forEach(function (n) { n.classList.remove('rv-miss'); }); };
  /* Entoure en rouge les éléments donnés (nœuds du DOM) et amène le premier en vue. */
  RG.showMissing = function (racine, nodes) {
    RG.clearMissing(racine);
    nodes.forEach(function (n) { if (n) n.classList.add('rv-miss'); });
    /* nodes est dans l'ordre du menu de droite : on amène le plus haut en vue (s'il est seul et hors écran, ex. « autres remarques » en bas, la page défile jusqu'à lui). */
    if (nodes[0] && nodes[0].scrollIntoView) nodes[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

})();
