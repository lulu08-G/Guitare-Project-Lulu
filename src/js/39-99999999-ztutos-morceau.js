/* ═══════ La page d'un morceau : « Apprendre avec des tutos » (15/12, choix T1 de Lucas) ═══════
   Maquette : https://claude.ai/artifact/UQC2MwtZJKt3391iGQ5oHX (T1, en plus petit : la carte de recherche à la hauteur des vidéos).
   Une ligne qui ne défile pas : 2 vidéos (Shorts YouTube d'abord, sinon TikTok / Instagram ; pas de nom de créateur mis en avant)
   + « Un tuto sur les réseaux » : YouTube, TikTok, Instagram ouvrent leur propre recherche « <titre> tuto guitare »
   (ces deux derniers ne laissent pas chercher depuis une autre appli : on ne peut pas afficher leurs résultats ici).
   Plus de « Coller un lien » ici (15/12, Lucas : on ajoute ses tutos dans sa fiche). */
const TUM_NET = {
  yt: ['YouTube', q => 'https://www.youtube.com/results?search_query=' + q,
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>'],
  tt: ['TikTok', q => 'https://www.tiktok.com/search?q=' + q,
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5v11.2a3.3 3.3 0 1 1-3.3-3.3"/><path d="M13.5 3.5c.4 2.6 2.3 4.4 5 4.6"/></svg>'],
  ig: ['Instagram', q => 'https://www.instagram.com/explore/search/keyword/?q=' + q,
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>']};
function tumGo(n) {
  const s = DVS.s, N = TUM_NET[n]; if (!s || !N) return;
  window.open(N[1](encodeURIComponent(`${s.t} tuto guitare`)), '_blank', 'noopener');
}
dvsRow = function () {
  const r = $('dvs-row'); if (!r || !DVS.s) return;
  const all = dvsList(DVS.sk), key = LS.get('gms_ytkey', '');
  const l = DVS.l = [...all.filter(v => v.id), ...all.filter(v => !v.id)].slice(0, 2)
    .map(v => ({...v, t: (v.t || '').replace(/\s+·\s+[^·]+$/, '')}));   // pas de nom de créateur mis en avant (pas de partenariat pour l'instant)
  r.classList.toggle('tum-0', !l.length);
  r.innerHTML = l.map(dvsTile).join('') + `<div class="tum-s"><div class="tum-h">${mediSVG('curieuse', {size: 26, anim: 'still'})}<b>Un tuto sur<br>les réseaux</b></div>
    <div class="tum-l">${Object.keys(TUM_NET).map(n => `<button type="button" onclick="tumGo('${n}')" aria-label="Chercher sur ${TUM_NET[n][0]}">${TUM_NET[n][2]}<span>${TUM_NET[n][0]}</span></button>`).join('')}</div></div>`;
  tumFit(); if (document.fonts) document.fonts.ready.then(tumFit);
  if (key && !(dvsCache()[DVS.sk] && Date.now() - dvsCache()[DVS.sk].at < 7 * 864e5)) dvsFetch(DVS.sk, DVS.s, key);
};
(function tumInit() {
  const _ds = dvvSong;
  dvvSong = function (s) {
    const r = _ds.apply(this, arguments);
    try {
      const sh = document.querySelector('#ds-song .dvs-sec .ds-sh'); if (!sh) return r;
      sh.innerHTML = `<h2>Apprendre avec des tutos</h2>`;
      $('dvs-row').classList.add('tum-row');
    } catch (e) { console.error(e); }
    return r;
  };
})();
// 15/12 : si un nom de réseau ou la phrase ne tient pas (écran étroit, texte agrandi), trois ronds à logo.
function tumFit() {
  const c = document.querySelector('.tum-s'); if (!c) return;
  c.classList.remove('tum-ic');
  const over = e => e.scrollWidth > e.clientWidth + 1;
  const h = c.querySelector('.tum-h'), tooTall = h && c.querySelector('.tum-l') && c.scrollHeight > c.clientHeight + 1;
  if ([...c.querySelectorAll('.tum-l span, .tum-h b')].some(over) || tooTall) c.classList.add('tum-ic');
}
addEventListener('resize', () => { if (document.querySelector('.tum-s')) tumFit(); });
