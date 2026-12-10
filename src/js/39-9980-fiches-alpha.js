/* ═══════ MES FICHES EN LISTE AVEC POCHETTES + LE CAPO DISCRET (bêta, 02/12) ═══════
   Choix de Lucas sur la maquette https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq : la liste 1B (pochette à gauche),
   sans les boutons grille / liste ; « Changer la pochette » dans le menu ⋯ de chaque fiche (les éditions de l'album trouvées
   chez Apple, la pochette de Médi, ou ta photo). Le capo comme C1, mais discret et pâle (https://claude.ai/artifact/DvFqqQHkUhVbEdmCrX8gYc).
   La pochette choisie est rangée dans la fiche : s.song.artD (adresse ou petite image), s.song.medi = 1 pour la pochette de Médi. */
const faSong = s => s.song || {k: moKey(s.title, s.artist), t: s.title, a: s.artist};
function faCover(s, px, rad, big) { const so = faSong(s); return so.medi ? moPochMedi(s.title, px, rad) : moCover(Object.assign({}, so, {t: s.title, a: s.artist}), px, rad, big); }
const faCapo = c => c > 0 ? `<span class="fa-capo">capo ${c}</span>` : '<span class="fa-capo no">sans capo</span>';

/* ── la liste : la pochette à la place de la tuile, le capo en petite étiquette pâle, « Changer la pochette » dans ⋯ ── */
function faDress() {
  document.querySelectorAll('#v-home .card[data-id]').forEach(card => {
    const s = sheets.find(x => x.id === card.dataset.id); if (!s) return;
    const t = card.querySelector('.tile'); if (t && !t.classList.contains('fa-cv')) { t.classList.add('fa-cv'); t.innerHTML = faCover(s, 56, 12); }
    const sub = card.querySelector('.sub'); if (sub && !sub.querySelector('.fa-capo')) { const a = s.artist && s.artist !== '—' ? esc(s.artist) : ''; sub.innerHTML = `${a ? `<span>${a}</span>` : ''}${faCapo(s.capo)}`; }
    const acts = card.querySelector('.card-acts'); if (acts && !acts.querySelector('.fa-cvb')) acts.insertAdjacentHTML('afterbegin', `<button class="fa-cvb" onclick="event.stopPropagation();faCovOpen('${s.id}')">Pochette</button>`);
  });
}

/* ── « Changer la pochette » : les éditions de l'album, la pochette de Médi, ta photo ── */
async function faCovOpen(id) {
  const s = sheets.find(x => x.id === id); if (!s) return;
  const cur = faSong(s), mine = cur.artD || '';
  const tile = (html, on, fn, l) => `<button type="button" class="fa-ct${on ? ' on' : ''}" onclick="${fn}">${html}<small>${l}</small></button>`;
  const draw = arts => dpOpen('fa-cov', `<h2>La pochette</h2><small class="fa-sub">${esc(s.title)}${s.artist && s.artist !== '—' ? ' · ' + esc(s.artist) : ''}</small>
    <div class="fa-grid">${arts.map(a => tile(moImg(a.u, s.title, 96, 14, '', 'big'), !cur.medi && mine === a.u, `faCovSet('${id}','${esc(a.u)}')`, esc(a.l))).join('')}
      ${tile(moPochMedi(s.title, 96, 14), !!cur.medi, `faCovSet('${id}','medi')`, 'La pochette de Médi')}
      ${tile(`<span class="fa-ph"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-9 8"/></svg></span>`, mine.startsWith('data:'), `faCovPhoto('${id}')`, 'Ma photo')}</div>
    ${arts.length ? `<div class="fa-am">${amBadge(s.title, s.artist, cur.url)}<small>Les pochettes de l’album viennent d’Apple Music.</small></div>` : `<p class="fa-sub">${navigator.onLine === false ? 'Hors ligne : les pochettes de l’album reviendront avec internet.' : 'Je cherche les pochettes de l’album…'}</p>`}`, 'mp-full');
  draw(cur.artD && !cur.artD.startsWith('data:') ? [{u: cur.artD, l: 'Celle-ci'}] : []);
  if (navigator.onLine === false) return;
  try {   // les éditions trouvées chez Apple pour ce titre et cet artiste
    const r = await moJsonp(`https://itunes.apple.com/search?term=${encodeURIComponent(s.title + ' ' + (s.artist && s.artist !== '—' ? s.artist : ''))}&media=music&entity=song&limit=25&country=fr`);
    const want = moN(s.title), seen = new Set(), out = [];
    (r.results || []).filter(x => moN(x.trackName || '').startsWith(want.slice(0, 8))).forEach(x => { const u = moBig(x.artworkUrl100, 300); if (!u || seen.has(x.collectionName)) return; seen.add(x.collectionName); out.push({u, l: (x.collectionName || '').replace(/\s*\((Remastered|Deluxe[^)]*)\)/i, '').slice(0, 28) + (x.releaseDate ? ' · ' + x.releaseDate.slice(0, 4) : '')}); });
    if ($('fa-cov')) draw(out.slice(0, 6));
  } catch (e) { if ($('fa-cov')) draw([]); }
}
async function faCovSet(id, u) {
  const s = sheets.find(x => x.id === id); if (!s) return;
  s.song = Object.assign({}, faSong(s)); delete s.song.medi; delete s.song.artD; delete s.song.ph;
  if (u === 'medi') s.song.medi = 1; else { s.song.artD = u; if (u.startsWith('data:')) s.song.ph = 1; }   // ph : ta photo (pas de badge Apple)
  s.updatedAt = Date.now(); await DB.put('sheets', clone(s));
  dpClose($('fa-cov')); renderHome(); toast('Pochette changée.');
}
function faCovPhoto(id) {   // ta photo, réduite en 300 × 300 (≈ 20 Ko), gardée dans la fiche
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = () => { const f = i.files && i.files[0]; if (!f) return; const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'), m = Math.min(img.width, img.height);
      g.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 300, 300); URL.revokeObjectURL(url); faCovSet(id, c.toDataURL('image/jpeg', .8)); };
    img.src = url; };
  i.click();
}

/* ── branchements (bêta) ── */
(function faInit() {
  document.body.classList.add('fa-on');
  const _rh = renderHome; renderHome = function () { const r = _rh.apply(this, arguments); try { faDress(); } catch (e) {} return r; };
  const _nct = navCloseTop; navCloseTop = function () { if ($('fa-cov') && !$('fa-cov').classList.contains('off')) { dpClose($('fa-cov')); return true; } return _nct.apply(this, arguments); };
})();
