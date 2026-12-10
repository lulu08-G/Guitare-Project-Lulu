/* ═══════ 10/12, choix de Lucas (maquette A, https://claude.ai/artifact/7WL1A9uydbmBW4vWdKn26g) : un gros coffre ═══════
   Au-dessus des filtres : une recherche (nom de la prise, morceau, artiste, fiche) et « Trier » : les plus récentes (par jour),
   les plus anciennes, par morceau (pochette en en-tête, les libres à la fin), les plus longues, de A à Z. Le tri est gardé (gms_cof_sort). */
const CV = {q: '', sort: LS.get('gms_cof_sort', 'new')};
const CV_LOUPE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.6"/><path d="M12.8 12.8l4.4 4.4"/></svg>';
const CV_SORT = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5.5h12M6 10h8M8 14.5h4"/></svg>';
const CV_SORTS = [['new', 'Les plus récentes', 'Récentes'], ['old', 'Les plus anciennes', 'Anciennes'], ['song', 'Par morceau', 'Par morceau'], ['long', 'Les plus longues', 'Longues'], ['az', 'De A à Z', 'A à Z']];
const cvSec = m => m.b ? m.b - (m.a || 0) : (m.dur || 0);
const cvKey = o => cofIsBox(o.s) ? (o.m.song && o.m.song.t ? 'song:' + moN(o.m.song.t) : 'free') : 'sheet:' + o.s.id;
const cvName = o => cofIsBox(o.s) ? (o.m.song && o.m.song.t ? o.m.song.t : 'Libres') : o.s.title;
const cvArt = o => cofIsBox(o.s) ? (o.m.song && o.m.song.a || '') : (o.s.artist && o.s.artist !== '—' ? o.s.artist : '');
function cvCov(o, px) {
  if (!cofIsBox(o.s)) return faCover(o.s, px, 10);
  if (o.m.song && o.m.song.t) return moCover(o.m.song, px, 10);
  return `<span class="cv-free" style="width:${px}px;height:${px}px">${mediSVG('curieuse', {size: Math.round(px * .62), anim: 'still'})}</span>`;
}
function cvItems() {
  const f = CC1.f, q = hmN(CV.q).trim();
  let L = cofAll().filter(o => f === 'all' || (f === 'audio' && o.m.kind === 'audio') || (f === 'video' && o.m.kind === 'video') || (f === 'free' && cc1Free(o)));
  if (q) L = L.filter(o => hmN([o.m.name, cvName(o), cvArt(o)].join(' ')).includes(q));
  return L.sort((x, y) => (y.m.at || 0) - (x.m.at || 0));
}
function cvGroups(L) {
  const g = new Map(); L.forEach(o => { const k = cvKey(o); if (!g.has(k)) g.set(k, {k, l: [], o}); g.get(k).l.push(o); });
  return [...g.values()].sort((a, b) => (a.k === 'free') - (b.k === 'free') || ((b.l[0].m.at || 0) - (a.l[0].m.at || 0)));
}
const cvByDay = L => { const G = []; L.forEach(o => { const k = cc1DayLbl(o.m.at || 0), g = G[G.length - 1]; if (g && g.k === k) g.l.push(o); else G.push({k, l: [o]}); }); return G.map(g => `<p class="cc1-day">${g.k}</p>${g.l.map(cc1Row).join('')}`).join(''); };
const cvHead = g => `<div class="cv-gh${g.k === 'free' ? ' free' : ''}">${cvCov(g.o, 44)}<span class="cv-gt"><b>${esc(cvName(g.o))}</b><small>${g.l.length} prise${g.l.length > 1 ? 's' : ''} · ${cc1DayLbl(g.l[0].m.at || 0).toLowerCase()}${cvArt(g.o) ? ' · ' + esc(cvArt(g.o)) : ''}</small></span></div>`;
cc1List = function () {
  const all = cofAll(), L = cvItems();
  if (!L.length) return `<div class="cc1-empty">${mediSVG('curieuse', {size: 40})}<p>${!all.length ? 'Joue, et garde-le ici : un audio ou une vidéo, avec ou sans fiche.' : CV.q ? `Rien pour « ${esc(CV.q)} ». Essaie le nom d’un morceau ou d’une prise.` : 'Rien dans ce rangement pour l’instant.'}</p></div>`;
  if (CV.sort === 'song') return cvGroups(L).map(g => cvHead(g) + g.l.map(cc1Row).join('')).join('');
  if (CV.sort === 'old') return cvByDay(L.reverse());
  if (CV.sort === 'long') return L.sort((a, b) => cvSec(b.m) - cvSec(a.m)).map(cc1Row).join('');
  if (CV.sort === 'az') return L.sort((a, b) => (a.m.name || '').localeCompare(b.m.name || '', 'fr')).map(cc1Row).join('');
  return cvByDay(L);
};
function cvBar() {
  const s = CV_SORTS.find(x => x[0] === CV.sort) || CV_SORTS[0];
  return `<div class="cv-bar"><label class="cv-q">${CV_LOUPE}<input id="cv-q" type="search" enterkeyhint="search" placeholder="Prise, morceau…" aria-label="Chercher une prise ou un morceau" value="${esc(CV.q)}" oninput="cvQ(this.value)" autocomplete="off"></label><button type="button" class="cv-sb" onclick="cvSortOpen()" aria-haspopup="menu" aria-label="Trier : ${s[1]}">${CV_SORT}<span>${s[2]}</span></button></div>`;
}
function cvDraw() { const l = $('cc1-list'); if (l) { l.innerHTML = cc1List(); cofHydrate(l); } }
function cvQ(v) { CV.q = v; cvDraw(); }
function cvPopClose() { const p = $('cv-pop'); if (p) p.remove(); }
function cvSortOpen() {
  if ($('cv-pop')) { cvPopClose(); return; }
  const b = document.querySelector('.cv-sb'); if (!b) return; const r = b.getBoundingClientRect();
  document.body.insertAdjacentHTML('beforeend', `<div class="cv-pop" id="cv-pop" role="menu" style="top:${r.bottom + 6}px;right:${innerWidth - r.right}px"><b>Trier</b>${CV_SORTS.map(([k, l]) => `<button type="button" role="menuitemradio" aria-checked="${CV.sort === k}" onclick="cvSortSet('${k}')">${l}${CV.sort === k ? '<i></i>' : ''}</button>`).join('')}</div>`);
  setTimeout(() => document.addEventListener('pointerdown', function c(e) { if (!e.target.closest('#cv-pop,.cv-sb')) { cvPopClose(); document.removeEventListener('pointerdown', c); } }), 0);
}
function cvSortSet(k) { CV.sort = k; LS.set('gms_cof_sort', k); cvPopClose(); const b = document.querySelector('.cv-bar'); if (b) b.outerHTML = cvBar(); cvDraw(); }
NAVX.unshift(['#cv-pop', cvPopClose]);
{ const _r = cofRender; cofRender = function () {
  _r.apply(this, arguments);
  const f = document.querySelector('#cof-body .cc1-flt'); if (f && !$('cv-q')) f.insertAdjacentHTML('beforebegin', cvBar());
}; }
