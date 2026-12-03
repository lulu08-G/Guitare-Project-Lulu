/* ═══════ Découvrir (chemin A) et Profil (chemin A, avec les défis) : seulement avec ?beta (Lucas, 30/11)
   Maquette : https://claude.ai/artifact/BvMXJ6BfUkCyQanXDDouA9 (sections 2 et 3). Pas encore de comptes : le catalogue = les fiches prêtes
   de l'appli (CATALOG), les versions des autres guitaristes, « Suivre » et « dans N carnets » arriveront avec le serveur. */
// une pochette : la couleur du morceau, Médi à l'encre qui écoute (dessin)
const DS_PC = [['#7fe0c0', '#14302a'], ['#ffb877', '#3a2418'], ['#b9a7ff', '#221c3a'], ['#8fc8ff', '#142436'], ['#f6f1ea', '#2a2620']];
const dsHash = t => { let h = 0; for (const c of String(t || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function dsPoch(seed, s = 64, r = 14, joy) {
  const [bg, ink] = DS_PC[dsHash(seed) % DS_PC.length], ey = joy ? 'M66 92 Q80 72 94 92M120 92 Q134 72 148 92' : 'M66 92 Q80 80 94 92M120 92 Q134 80 148 92';
  const w = Array.from({length: 12}, (_, i) => `L${10 + i * 7} ${84 - ((dsHash(seed) >> i) % 11)}`).join(' ');
  return `<svg class="ds-pc" width="${s}" height="${s}" viewBox="0 0 100 100" style="border-radius:${r}px" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/><g transform="translate(44 26) scale(.36) rotate(-14 100 110)"><path d="${MEDI_BODY}" fill="${ink}"/><path d="${ey}" stroke="${bg}" stroke-width="13" fill="none" stroke-linecap="round"/></g><path d="M6 84 ${w}" stroke="${ink}" stroke-width="3" fill="none" opacity=".55"/></svg>`;
}
const DS_I = {search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', rt: '<path d="M9 6l6 6-6 6"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>', carnet: '<path d="M6 3.5h11a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H6z"/><path d="M9 3.5v17M5 7.5h2M5 11.5h2M5 15.5h2"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>', fire: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2 1.2 3.2 3 3.5 5 .9-.8 1.5-2 1.6-3.3 2.4 1.8 4.4 4.6 4.4 7.6 0 3.6-2.6 6.2-6.5 6.2z"/>', edit: '<path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7z"/>', play: '<path d="M8 5l11 7-11 7z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>', cam: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>'};
const dsIc = (n, s = 18) => `<svg class="ds-i" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${DS_I[n]}</svg>`;
const dsQ = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const dsLikes = () => LS.get('gms_likes', []) || [];
const dsMine = x => sheets.find(z => (z.title || '').trim().toLowerCase() === x.t.toLowerCase());
const dsKnown = () => { const k = new Set(sheets.flatMap(s => (s.parts || []).flatMap(p => (p.chords || []).map(c => c.name)))); return k.size ? k : new Set(['G', 'C', 'D', 'Em']); };

/* ── l'accueil ── */
function dsRender() {
  $('disc-hero').innerHTML = '';
  const known = dsKnown(), last = sheets.find(x => x.id === LS.get('gms_last')) || null;
  let h = '';
  if (last) h += `<button type="button" class="ds-last" onclick="viewSheet('${last.id}')">${dsPoch(last.title, 42, 10)}<span class="t"><small>Tu regardais</small><b>${esc(last.title)}</b></span>${dsIc('rt', 16)}</button>`;
  h += mediBulle('contente', 'Ce soir, on joue quoi ? Voilà les morceaux que les autres gardent dans leur carnet.', {size: 38, cls: 'ds-say'});
  h += `<section class="ds-sec"><div class="ds-sh"><h2>Les plus gardés cette semaine</h2></div><div class="ds-row">${CATALOG.map((x, k) => `<button type="button" class="ds-top" onclick="dsSong(${k})">${dsPoch(x.t, 124, 18, k === 0)}<span class="ds-n">${k + 1}</span><b>${esc(x.t)}</b><small>${esc(x.a)}</small></button>`).join('')}</div></section>`;
  const fit = CATALOG.map((x, k) => ({x, k, miss: [...new Set(x.ch)].filter(c => !known.has(c))})).sort((a, b) => a.miss.length - b.miss.length).slice(0, 6);
  h += `<section class="ds-sec"><div class="ds-sh"><h2>Avec tes accords</h2><small>${[...known].slice(0, 6).map(esc).join(' · ')}</small></div><div class="ds-row">${fit.map(({x, k, miss}) => `<button type="button" class="ds-fit" onclick="dsSong(${k})">${dsPoch(x.t, 112, 12)}<b>${esc(x.t)}</b><small>${esc(x.a)}</small><span class="ds-ch">${[...new Set(x.ch)].slice(0, 4).map(esc).join(' ')}</span><span class="ds-bd">${miss.length ? `+${miss.length} accord${miss.length > 1 ? 's' : ''} : ${miss.slice(0, 2).map(esc).join(', ')}` : 'rien de nouveau'}</span></button>`).join('')}</div></section>`;
  h += `<section class="ds-sec"><div class="ds-sh"><h2>Populaires à apprendre</h2><small>avec un tuto</small></div><div class="ds-row">${POPULAR.slice(0, 10).map(([t, a]) => `<button type="button" class="ds-pop" onclick="discGo('${dsQ(t)}','${dsQ(a)}')">${dsPoch(t, 88, 12)}<b>${esc(t)}</b><small>${esc(a)}</small></button>`).join('')}</div></section>`;
  h += `<div class="ds-soon">${mediSVG('clin', {size: 34})}<span>Les versions des autres guitaristes, et celles de ceux que tu suis, arriveront ici avec les comptes.</span></div>`;
  const nx = typeof blocNext === 'function' ? blocNext() : null;
  if (nx) h += `<button type="button" class="ds-last" onclick="go('blocs');blocOpen('${nx.b.id}')"><span class="ds-mur">${dsIc('fire', 20)}</span><span class="t"><small>Ton prochain mur</small><b>${esc(nx.b.n)}</b></span>${dsIc('rt', 16)}</button>`;
  $('disc-body').innerHTML = h;
}

/* ── un morceau, ses versions ── */
function dsSong(k) {
  const x = CATALOG[k]; if (!x) return;
  const mine = dsMine(x), lk = dsLikes().includes('cat:' + x.t);
  dpOpen('ds-song', `<div class="ds-head">${dsPoch(x.t, 92, 18, true)}<div><h2>${esc(x.t)}</h2><small>${esc(x.a)}${x.capo ? ` · capo ${x.capo}` : ' · sans capo'}</small><small><b>1</b> version pour l’instant</small></div></div>
    <div class="ds-best"><div class="ds-bh">${mediSVG('contente', {size: 26})}<b>La plus gardée</b><small>la version de l’appli</small></div>
      <div class="ds-bc">${[...new Set(x.ch)].map(esc).join(' · ')}</div>
      <div class="ds-bs"><span>${dsIc('heart', 14)}${lk ? 1 : 0}</span><span>${dsIc('carnet', 14)}${mine ? 'dans ton carnet' : 'pas encore dans ton carnet'}</span><button type="button" class="mp-btn cr" onclick="dsVer(${k})">Ouvrir</button></div></div>
    ${mine ? `<button type="button" class="ds-last" onclick="dsGoSheet('${mine.id}')">${dsPoch(mine.title, 42, 10)}<span class="t"><small>Ta version</small><b>${esc(mine.title)}</b></span>${dsIc('rt', 16)}</button>` : ''}
    <button type="button" class="ds-last" onclick="dpClose($('ds-song'));discGo('${dsQ(x.t)}','${dsQ(x.a)}')"><span class="ds-mur">${dsIc('play', 18)}</span><span class="t"><small>Les tutos</small><b>Apprendre ${esc(x.t)} en vidéo</b></span>${dsIc('rt', 16)}</button>`, 'mp-full');
}
function dsGoSheet(id) { document.querySelectorAll('.dp-ov').forEach(dpClose); viewSheet(id); }

/* ── une version ouverte : statique comme le PDF, ♥ et « Ajouter à mon carnet » ── */
function dsVer(k) {
  const x = CATALOG[k]; if (!x) return;
  const rh = typeof pRhBlocks === 'function' ? pRhBlocks(rhFromPat(x.pat), true) : '';
  const o = dpOpen('ds-ver', `<h2 class="ds-vt">${esc(x.t)}</h2><small class="ds-vs">${esc(x.a)}${x.capo ? ` · capo ${x.capo}` : ' · sans capo'} · tempo ${x.bpm}</small>
    <div class="ds-who">${mediSVG('contente', {size: 34})}<span><b>La version de l’appli</b><small>préparée par Médi, à vérifier à l’oreille</small></span></div>
    <div class="ds-part"><div class="ds-dgs">${[...new Set(x.ch)].map(n => `<div class="ds-dg"><b>${esc(n)}</b>${chordSVG(newChord(n), {size: .72})}</div>`).join('')}</div><div class="ds-rh">${rh}</div><p>${esc(x.m)}</p></div>
    <div class="ds-act"><button type="button" class="ds-like" id="ds-like" aria-pressed="false" onclick="dsLike(${k})">${dsIc('heart', 20)}J’aime</button><button type="button" class="ds-add" id="ds-add" onclick="dsAdd(${k})"></button></div>`, 'mp-full ds-vero');
  dsVerSync(k); return o;
}
function dsVerSync(k) {
  const x = CATALOG[k], mine = dsMine(x), lk = dsLikes().includes('cat:' + x.t), a = $('ds-add'), l = $('ds-like');
  if (l) { l.classList.toggle('on', lk); l.setAttribute('aria-pressed', lk); }
  if (a) { a.classList.toggle('done', !!mine); a.innerHTML = `${dsIc('carnet', 18)}${mine ? 'Dans ton carnet · Ouvrir' : 'Ajouter à mon carnet'}`; }
}
function dsLike(k) { const key = 'cat:' + CATALOG[k].t, l = dsLikes(), i = l.indexOf(key); if (i < 0) l.push(key); else l.splice(i, 1); LS.set('gms_likes', l); dsVerSync(k); }
async function dsAdd(k) {
  const x = CATALOG[k], mine = dsMine(x);
  if (mine) { dsGoSheet(mine.id); return; }
  const sh = await catAdd(x); sh.fromCat = true; await DB.put('sheets', sh);
  // la fiche file dans l'onglet Fiches
  const src = document.querySelector('#ds-ver .ds-part'), tab = document.querySelector(innerWidth < 900 ? '#tb-fiches' : '#nl-fiches');
  if (src && tab && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const a = src.getBoundingClientRect(), b = tab.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'ds-fly'; f.innerHTML = dsPoch(x.t, 56, 12, true); f.style.left = (a.left + a.width / 2 - 28) + 'px'; f.style.top = (a.top + 10) + 'px'; document.body.appendChild(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top - a.top - 4;
    f.animate([{transform: 'translate(0,0) scale(1)', opacity: 1}, {transform: `translate(${dx * .4}px,${dy * .3 - 60}px) scale(.8) rotate(-12deg)`, offset: .45}, {transform: `translate(${dx}px,${dy}px) scale(.25) rotate(-20deg)`, opacity: .6}], {duration: 650, easing: 'cubic-bezier(.4,0,.6,1)'}).onfinish = () => { f.remove(); tab.classList.remove('ds-bump'); void tab.offsetWidth; tab.classList.add('ds-bump'); };
  }
  dsVerSync(k);
  toast('Elle est dans ton carnet. Change ce que tu veux, l’originale ne bouge pas.', false, async () => { sheets = sheets.filter(z => z.id !== sh.id); await DB.del('sheets', sh.id); dsVerSync(k); });
}

/* ── le profil ── */
const PF = {tab: 0};
const pfGet = () => LS.get('gms_prof', {n: '', bio: '', pins: []});
function pfRender() {
  if (!mpGet()) { $('plus-body').innerHTML = ''; mpPickOpen(() => renderPlus()); return; }
  const P = pfGet(), me = mpMe(), n = dfStreak();
  const pins = (P.pins || []).map(id => sheets.find(s => s.id === id)).filter(Boolean);
  const pin4 = pins.concat(sheets.filter(s => !pins.includes(s)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))).slice(0, 4);
  const tint = me.mat ? '#ffd84a' : me.col;
  // 03/12 (choix de Lucas, profil 1 + pastilles 1) : la molette dans le coin de la carte ; le nom n'a plus de stylo (il viendra du compte), le stylo passe sur la phrase ;
  // les deux pastilles égales et centrées ; « Mes fiches » au lieu de « Mes morceaux »
  let h = `<section class="pf-cover p1" style="--tint:${tint}"><button type="button" class="pf-gear" onclick="pfSettings()" aria-label="Réglages">${dsIc('gear', 20)}</button><div class="pf-ch"><button type="button" class="pf-medi" onclick="mpEdOpen()" aria-label="Habiller mon Médi">${mpSVG(me, 104, {anim: 1})}</button>
      <div class="pf-id"><h2 class="pf-nm${P.n ? '' : ' ph'}">${esc(P.n || 'Ton nom')}</h2>
      <button type="button" class="pf-bio${P.bio ? '' : ' ph'}" onclick="pfEdit('bio')"><span>${esc(P.bio || 'Une phrase sur toi et ta guitare')}</span>${dsIc('edit', 13)}</button>
      <small class="pf-st">${pfStats()}</small></div></div>
      <div class="pf-bdg${dfTop().length ? ' stick' : ''}">${dfTop().map((d, i) => `<span style="transform:rotate(${[-8, 5, -3, 7][i]}deg)">${dfBadge(d, 46)}</span>`).join('') || '<small>Tes badges de défis s’afficheront ici.</small>'}</div></section>
    <div class="pf-chips q1"><button type="button" class="pf-chip fl" onclick="dfOpen()">${dsIc('fire', 18)}<b>${n}</b>jour${n > 1 ? 's' : ''} d’affilée</button><button type="button" class="pf-chip" onclick="dfOpen()">Mes défis${dsIc('rt', 14)}</button></div>`;
  if (pin4.length) h += `<section class="ds-sec"><div class="ds-sh"><h2>Mes 4 morceaux</h2><small>appui long pour épingler</small></div><div class="pf-pin4">${pin4.map(s => `<button type="button" class="prf-song" data-id="${s.id}">${dsPoch(s.title, 72, 12, (P.pins || []).includes(s.id))}<b>${esc(s.title)}</b></button>`).join('')}</div></section>`;
  const media = sheets.flatMap(s => (s.media || []).filter(m => /video|audio/.test(m.type || m.kind || '') || m.mediaId).map(m => ({s, m})));
  h += `<div class="pf-tabs" role="tablist"><button type="button" role="tab" aria-selected="${PF.tab === 0}" class="${PF.tab === 0 ? 'on' : ''}" onclick="PF.tab=0;renderPlus()">Mes fiches</button><button type="button" role="tab" aria-selected="${PF.tab === 1}" class="${PF.tab === 1 ? 'on' : ''}" onclick="PF.tab=1;renderPlus()">Mes prises</button></div>`;
  if (PF.tab === 0) h += sheets.length ? `<div class="pf-grid">${sheets.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '')).map(s => `<button type="button" class="prf-song" data-id="${s.id}">${dsPoch(s.title, 96, 14)}<b>${esc(s.title)}</b></button>`).join('')}</div>` : `<p class="pf-empty">Tes fiches arriveront ici.</p>`;
  else h += media.length ? `<div class="pf-grid tk">${media.sort((a, b) => (b.m.at || 0) - (a.m.at || 0)).map(({s, m}) => fpPoch(m).replace(/onclick="[^"]*"/, `onclick="pfTake('${s.id}','${m.id}',this)"`).replace('</small>', ` · ${esc(s.title)}</small>`)).join('')}</div>` : `<p class="pf-empty">Tes prises audio et vidéo arriveront ici. Enregistre-les depuis une fiche.</p>`;
  $('plus-body').innerHTML = h;
  pfBind(); if (PF.tab === 1) pfHydrate(media);
}
// 03/12 (maquette profil 1) : la ligne « 9 fiches · 0 prise · 3 badges » sous la phrase
function pfStats() {
  const f = sheets.length, p = sheets.reduce((a, s) => a + (s.media || []).filter(m => /video|audio/.test(m.type || m.kind || '') || m.mediaId).length, 0), b = DF.filter(d => dfTier(d)).length;
  const pl = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
  return pl(f, 'fiche') + ' · ' + pl(p, 'prise') + ' · ' + pl(b, 'badge');
}
// Mes prises (Lucas, 30/11) : un toucher lit la prise sur place (vidéo ou audio), sans passer par la fiche
function pfTake(sid, mid, el) {
  const s = sheets.find(x => x.id === sid); if (!s) return;
  stopPlay(); cur = s; PF.live = true; fpMediaPop(mid, el);
}
async function pfHydrate(list) {
  for (const {m} of list) {
    const th = document.querySelector(`#plus-body .fp-th[data-mid="${m.mediaId}"]`); if (!th) continue;
    const url = await mediaURL(m.mediaId); if (!url || !th.isConnected) continue;
    const du = th.querySelector('.fp-du');
    if (m.kind === 'video') { const v = th.querySelector('video'); v.addEventListener('loadedmetadata', () => { if (!du.textContent && isFinite(v.duration)) du.textContent = fpDur(v.duration); }, {once: true}); v.src = url + '#t=' + (m.tt != null ? m.tt : (m.a || 0) + .1); }
    else try { const buf = await recBuffer(m.mediaId), pk = fpPeaks(buf, m.a || 0, Math.min(m.b || buf.duration, buf.duration), 14), w = th.querySelector('.pw');
      if (w) w.setAttribute('d', 'M8 88' + pk.map((x, k) => ` L${(11 + k * 5).toFixed(0)} ${(88 - 3 - x * 14).toFixed(1)} L${(13.5 + k * 5).toFixed(1)} 88`).join(''));
      if (!du.textContent) du.textContent = fpDur(buf.duration); } catch (e) {}
  }
}
// renommée, rognée ou supprimée depuis le profil : le profil se redessine
if (typeof fpPerso === 'function') { const _fpPerso = fpPerso; fpPerso = function () { _fpPerso.apply(this, arguments); if (PF.live && curView === 'plus' && !$('fp-pop')) { PF.live = false; renderPlus(); } }; }
// un toucher ouvre la fiche ; un appui long l'épingle dans « Mes 4 morceaux »
function pfBind() {
  document.querySelectorAll('#plus-body .prf-song').forEach(b => {
    let t = 0, long = false;
    b.addEventListener('pointerdown', () => { long = false; t = setTimeout(() => { long = true; pfPin(b.dataset.id); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, () => clearTimeout(t)));
    b.addEventListener('click', e => { if (long) { e.preventDefault(); return; } viewSheet(b.dataset.id); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
}
function pfPin(id) {
  const P = pfGet(); P.pins = P.pins || []; const i = P.pins.indexOf(id);
  if (i >= 0) { P.pins.splice(i, 1); toast('Retiré de tes 4 morceaux'); } else { P.pins.unshift(id); P.pins = P.pins.slice(0, 4); toast('Épinglé dans tes 4 morceaux'); }
  LS.set('gms_prof', P); renderPlus();
}
function pfEdit(k) {
  const b = document.querySelector(k === 'n' ? '.pf-nm' : '.pf-bio'); if (!b) return;
  const P = pfGet(), inp = document.createElement('input');
  inp.className = 'pf-in ' + (k === 'n' ? 'nm' : 'bio'); inp.value = P[k] || ''; inp.maxLength = k === 'n' ? 24 : 80;
  inp.placeholder = k === 'n' ? 'Ton nom' : 'Une phrase sur toi et ta guitare'; inp.setAttribute('aria-label', inp.placeholder); inp.enterKeyHint = 'done';
  const done = () => { const Q = pfGet(); Q[k] = inp.value.trim(); LS.set('gms_prof', Q); renderPlus(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { inp.value = P[k] || ''; inp.blur(); } });
  inp.addEventListener('blur', done); b.replaceWith(inp); inp.focus();
}
// les réglages (tout ce qui était dans « Moi »), derrière la roue, avec ton Médi en premier
function pfSettings() {
  const pb = $('plus-body'), keep = pb.innerHTML; PF.raw = true; renderPlus(); const set = pb.innerHTML; PF.raw = false; pb.innerHTML = keep; pfBind();
  dpOpen('pf-set', `<h2>Réglages</h2><button type="button" class="ds-last" onclick="dpClose($('pf-set'));setTimeout(mpEdOpen,260)">${mpAvatar(mpMe(), 44)}<span class="t"><small>Mon Médi</small><b>L’habiller</b></span>${dsIc('rt', 16)}</button><div class="pf-setb">${set}</div>`, 'mp-full');
  // un réglage qui ouvre une autre page (Labo, Accordeur, Accords…) ferme d'abord la grande bulle, sinon elle reste par-dessus (bug du 02/12)
  const o = $('pf-set'), sb = o && o.querySelector('.pf-setb'); if (sb) sb.addEventListener('click', e => { if (e.target.closest('[onclick*="go("]')) dpClose(o); }, true);
}

(function dsInit() {
  if (!mpOn()) return;
  const rd = renderDisc; renderDisc = function () { if (!mpOn()) return rd.apply(this, arguments); dsRender(); };
  const rp = renderPlus; renderPlus = function () { if (!mpOn() || PF.raw) return rp.apply(this, arguments); pfRender(); };
  document.body.classList.add('ds-beta');
  const q = $('disc-q'); if (q) q.placeholder = 'Un morceau, un artiste…';
  // nouvelle installation : après les écrans d'accueil, on choisit son Médi
  if (typeof onbEnd === 'function') { const o = onbEnd; onbEnd = function () { const r = o.apply(this, arguments); if (!mpGet()) setTimeout(() => mpPickOpen(), 400); return r; }; }
})();
if (typeof fpTrimSave === 'function') { const _fpTrimSave = fpTrimSave; fpTrimSave = async function () {
  const T = FP.T; if (!(PF.live && curView === 'plus' && T && T.save)) return _fpTrimSave.apply(this, arguments);
  T.save(); fpPopClose(); await fpSave(); toast('C’est rogné'); PF.live = false; renderPlus();
}; }
