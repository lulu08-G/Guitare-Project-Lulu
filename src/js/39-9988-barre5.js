/* 03/12 (choix de Lucas, barre 5) : la barre du bas plus basse, « Créer » = carré orange qui dépasse, avec le + et les deux yeux de Médi au-dessus
   (il cligne des yeux au toucher). Découvrir : l'ancien logo et l'ancienne animation (Lucas, 03/12). Bêta. */
(function tb5Init() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const c = $('tb-creer');
  if (c) c.innerHTML = '<span class="tbc-sq" aria-hidden="true"><span class="tbc-ey"><i></i><i></i></span><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></svg></span><span class="tb-l">Créer</span>';
})();
