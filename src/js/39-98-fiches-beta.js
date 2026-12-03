/* ═══════ ÉCRAN FICHES, VERSION BÊTA (Lucas, 26/11) ═══════
   Seulement avec ?beta (classe « beta » sur <body>). Maquette validée : https://claude.ai/artifact/5o6CGV5J7fQ44ZJukEmn6S
   - la pilule orange « Accordeur » (logo : l'arc + Médi en aiguille) dans Découvrir, Fiches et S'entraîner ;
   - « Mes fiches » plus petit, le PDF retiré du haut ;
   - filtres : Tout · Favoris (« Je sais / J'apprends » cachés) ;
   - l'encart de Médi qui défile tout seul (6 s, fondu doux) ou au doigt : « Le rejouer » et « Mon carnet ». */
const FS_BODY = 'M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z';
function accPill() {
  return `<button type="button" class="acc-pill" onclick="go('tuner')" aria-label="Accordeur"><span class="acc-w"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="acc-arc" d="M4 17.5 A8 8 0 0 1 20 17.5"/><path class="acc-tk" d="M12 3.6v2.6"/><g class="acc-n"><path transform="translate(7.3 9.4) scale(.047)" d="${FS_BODY}"/></g></svg></span>Accordeur</button>`;
}
const FS_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
// filtres : Tout · Favoris
function fsFilters() {
  if (homeFilter === 'know' || homeFilter === 'learn') homeFilter = 'all';
  const fa = $('filt-all'), fv = document.querySelector('#home-filters .filt[data-f="fav"]');
  if (fa) fa.textContent = `Tout · ${sheets.length}`;
  if (fv) fv.innerHTML = `${FS_HEART}Favoris · ${sheets.filter(s => s.favorite).length}`;
  // les groupes créés depuis une fiche (le « + » à côté du cœur), à la suite de Favoris
  const host = $('home-filters'); if (!host) return;
  host.querySelectorAll('.fsg-f').forEach(b => b.remove());
  host.insertAdjacentHTML('beforeend', fsGroupsAll().map(g => { const n = sheets.filter(s => (s.groups || []).includes(g.id)).length, k = 'g:' + g.id;
    return `<button type="button" class="filt fsg-f${homeFilter === k ? ' on' : ''}" data-f="${k}" onclick="setHomeFilter('${k}')">${fsGIcon(g.ic)}${esc(g.n)} · ${n}</button>`; }).join(''));
}
// l'encart de Médi : un ou plusieurs messages qui défilent
// au lancement : la classe sur <body> et les pilules dans les en-têtes fixes
(function fsInit() {
  document.body.classList.add('beta');
  const hm = $('hm-menu'); if (hm) hm.insertAdjacentHTML('beforebegin', accPill());
  const dt = document.querySelector('#v-disc .hm-top .tun-btn'); if (dt) dt.insertAdjacentHTML('beforebegin', accPill());
})();
