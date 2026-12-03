/* 03/12 (choix de Lucas, barre 5) : la barre du bas plus basse, « Créer » = carré orange qui dépasse, avec le + et les deux yeux de Médi au-dessus
   (il cligne des yeux au toucher) ; Découvrir : Médi ne tourne plus, seul l'anneau tourne (un reflet en fait le tour) pendant qu'il passe du gris à l'orange. Bêta. */
(function tb5Init() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const c = $('tb-creer');
  if (c) c.innerHTML = '<span class="tbc-sq" aria-hidden="true"><span class="tbc-ey"><i></i><i></i></span><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12"/></svg></span><span class="tb-l">Créer</span>';
  const g = (d, cls) => `<g transform="rotate(-20 12 12)"><path class="tbg ${cls}" pathLength="100" d="${d}"/></g>`;
  const RB = 'M1.6 12A10.4 3.3 0 0 1 22.4 12', RF = 'M1.6 12A10.4 3.3 0 0 0 22.4 12';
  TBX.disc.f = `<g class="tbx-orb"><g class="flo">${TBX_RING_B}</g>${g(RB, 'b')}</g><g transform="rotate(-14 12 12)"><path class="fl" d="${TBX_PK}"/></g><g class="tbx-orb"><g class="bgs">${TBX_RING_F}</g><g class="flo">${TBX_RING_F}</g>${g(RF, 'f')}</g><path class="inks" d="M10.3 9.4v2.2M13.7 9.4v2.2" stroke-width="2.2"/><g class="flo"><path d="${TBX_ST}" style="stroke-width:1.3"/></g>`;
  const t = $('tb-trouver'); if (t) { const s = t.querySelectorAll('svg'); if (s[1]) s[1].innerHTML = TBX.disc.f; }
})();
