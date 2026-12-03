/* ═══════ MON COFFRE (bêta, 03/12, choix de Lucas : le haut de C1, le bas de C2) : à la place de S'entraîner ═══════
   Maquette : https://claude.ai/artifact/Xs6p6VbLygom2bTsdYEjnM (section 3).
   - En haut (C1) : « Mon coffre », les deux outils (accordeur, métronome : les logos actuels de l'appli),
     puis « M'enregistrer » (audio ou vidéo) sans créer de fiche.
   - En bas (C2) : toutes les prises (celles des fiches et celles du coffre), rangées par jour, en pochettes.
   - Une prise faite ici se relie ensuite à un morceau (juste le titre), à une de mes fiches (elle va dans ses prises),
     ou à rien. Les prises libres sont rangées dans gms_coffre (le son ou la vidéo dans IndexedDB « media », comme les autres).
   L'ancien S'entraîner (vue « ent ») et l'ancienne fiche « Modifier » sont dans le Labo, « Les anciennes pages ». */
const cofOn = () => typeof fsBeta === 'function' && fsBeta();
const COF = {live: false, rec: false, cur0: null, last: null, link: null};
const COF_BOX = Object.assign({id: 'coffre', title: 'Mon coffre', artist: '', parts: [], media: [], bpm: 90, capo: 0}, (() => { try { return {media: (LS.get('gms_coffre', {}) || {}).media || []}; } catch (e) { return {}; } })());
const cofSave = () => LS.set('gms_coffre', {media: COF_BOX.media});
const cofIsBox = s => s === COF_BOX;
const COF_TUN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="acc-arc" d="M4 17.5 A8 8 0 0 1 20 17.5"/><path class="acc-tk" d="M12 3.6v2.6"/><g class="acc-n"><path transform="translate(7.3 9.4) scale(.047)" d="${MEDI_BODY_PATH()}"/></g></svg>`;
function MEDI_BODY_PATH() { return typeof FS_BODY !== 'undefined' ? FS_BODY : 'M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z'; }
const COF_MET = '<svg class="cof-met" viewBox="50 16 76 116" aria-hidden="true"><g transform="translate(46 22)"><path d="M10 104 L58 104 L46 0 L22 0 Z" class="b"/><g class="pd"><line x1="34" y1="86" x2="34" y2="12"/><rect x="27" y="30" width="14" height="12" rx="3"/></g><circle cx="34" cy="86" r="4" class="pv"/></g></svg>';

/* ── toutes les prises : les fiches + le coffre ── */
function cofAll() {
  const out = (COF_BOX.media || []).map(m => ({s: COF_BOX, m}));
  (sheets || []).forEach(s => (s.media || []).forEach(m => { if (m.kind === 'video' || m.kind === 'audio') out.push({s, m}); }));
  return out.sort((a, b) => (b.m.at || 0) - (a.m.at || 0));
}
function cofDay(at) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = d0.getTime(), D = 864e5;
  return at >= t ? 'Aujourd’hui' : at >= t - D ? 'Hier' : at >= t - 6 * D ? 'Cette semaine' : at >= t - 30 * D ? 'Ce mois-ci' : 'Plus tôt';
}
const cofLbl = ({s, m}) => cofIsBox(s) ? (m.song ? m.song.t : 'sans lien') : s.title;
function cofTile(o) {
  const {s, m} = o;
  return fpPoch(m).replace(/onclick="[^"]*"/, `onclick="cofTake('${s.id}','${m.id}',this)"`).replace(/<small>[^<]*<\/small>(?![\s\S]*<small>)/, `<small>${esc(cofLbl(o))}</small>`);
}
function cofHTML() {
  const all = cofAll(), groups = [];
  all.forEach(o => { const k = cofDay(o.m.at || 0), g = groups[groups.length - 1]; if (g && g.k === k) g.l.push(o); else groups.push({k, l: [o]}); });
  const kind = LS.get('gms_cof_k', 'audio');
  return `<div class="cof-tools">
      <button type="button" class="cof-tool" onclick="go('tuner')"><span class="ic acc-w">${COF_TUN}</span><span><b>Accordeur</b><small>Mi La Ré Sol Si Mi</small></span></button>
      <button type="button" class="cof-tool" onclick="cofMetro()"><span class="ic">${COF_MET}</span><span><b>Métronome</b><small>Médi et la bande</small></span></button></div>
    <div class="cof-rec"><button type="button" class="cof-rb" id="cof-rb" onclick="cofRec()"><span class="rd">${mediSVG('contente', {size: 44, anim: 'blink'})}<em></em></span><span class="tx"><b>M’enregistrer</b><small>sans créer de fiche</small></span></button>
      <div class="cof-seg" role="radiogroup" aria-label="Audio ou vidéo">${[['audio', 'Audio'], ['video', 'Vidéo']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${kind === k}" class="${kind === k ? 'on' : ''}" onclick="cofKind('${k}')">${l}</button>`).join('')}</div></div>
    <h2 class="cof-t">Mes prises</h2>
    ${all.length ? groups.map(g => `<p class="cof-day">${g.k}</p><div class="cof-g">${g.l.map(cofTile).join('')}</div>`).join('')
      : `<div class="fp-empty">${mediSVG('curieuse', {size: 40})}<p>Joue, et garde-le ici : un audio ou une vidéo, avec ou sans fiche.</p></div>`}
    <button type="button" class="cof-lab" onclick="go('labo')">Le labo de tests ›</button>`;
}
function cofRender() {
  const h = $('cof-body'); if (!h) return;
  if (cofIsBox(cur) && !COF.rec && !FP.R && !$('fp-pop') && !$('fp-cam')) cur = COF.cur0;   // la prise est rangée : la fiche d'avant redevient la fiche en cours
  h.innerHTML = cofHTML();
  cofHydrate(h);
}
async function cofHydrate(h) {
  const map = {}; cofAll().forEach(o => { map[o.m.mediaId] = o.m; });
  for (const th of h.querySelectorAll('.fp-th[data-mid]')) {
    const m = map[th.dataset.mid]; const url = await mediaURL(th.dataset.mid).catch(() => null); if (!url || !th.isConnected) continue;
    const du = th.querySelector('.fp-du');
    if (th.dataset.k === 'video') { const v = th.querySelector('video'); if (v) v.src = url + '#t=' + (m && m.tt != null ? m.tt : .1); }
    else try { const buf = await recBuffer(th.dataset.mid), pk = fpPeaks(buf, m && m.a || 0, Math.min(m && m.b || buf.duration, buf.duration), 14);
      const w = th.querySelector('.pw'); if (w) w.setAttribute('d', 'M8 88' + pk.map((x, k) => ` L${(11 + k * 5).toFixed(0)} ${(88 - 3 - x * 14).toFixed(1)} L${(13.5 + k * 5).toFixed(1)} 88`).join(''));
      if (du && !du.textContent) du.textContent = fpDur(buf.duration); } catch (e) {}
  }
}
function cofKind(k) { LS.set('gms_cof_k', k); document.querySelectorAll('.cof-seg button').forEach(b => { const on = b.textContent === (k === 'audio' ? 'Audio' : 'Vidéo'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
function cofMetro() { go(typeof m1On === 'function' && m1On() ? 'm1' : 'metro'); }

/* ── s'enregistrer sans fiche : l'enregistreur des fiches, sur la boîte du coffre ── */
function cofRec() {
  stopPlay();
  if (!cofIsBox(cur)) COF.cur0 = cur;
  cur = COF_BOX; COF.rec = true; COF.live = false;
  const k = LS.get('gms_cof_k', 'audio');
  if (k === 'video') fpCamOpen(); else fpRecAudio('audio', $('cof-rb'), null);
}
function cofTake(sid, mid, el) {
  stopPlay();
  const s = sid === 'coffre' ? COF_BOX : sheets.find(x => x.id === sid); if (!s) return;
  if (!cofIsBox(cur) && cur !== s) COF.cur0 = cur;
  cur = s; COF.live = true; COF.last = sid === 'coffre' ? mid : null; fpMediaPop(mid, el);
}

/* ── relier une prise : un morceau, une de mes fiches, ou rien ── */
function cofLinkOpen(mid) {
  const m = COF_BOX.media.find(x => x.id === mid); if (!m) return;
  COF.link = {mid, k: m.song ? 'song' : 'none', q: m.song ? m.song.t : '', song: m.song || null, sid: null};
  let h = $('cof-sh');
  if (!h) { document.body.insertAdjacentHTML('beforeend', '<div class="rf-bg" id="cof-bg" onclick="cofLinkClose()"></div><div class="rf-sh cof-sh" id="cof-sh" role="dialog" aria-modal="true" aria-label="Relier ta prise"></div>'); h = $('cof-sh'); }
  cofLinkRender();
  requestAnimationFrame(() => { $('cof-bg').classList.add('on'); h.classList.add('on'); });
}
function cofLinkClose() {
  const h = $('cof-sh'), b = $('cof-bg'); if (!h) return;
  h.classList.remove('on'); b.classList.remove('on'); setTimeout(() => { h.remove(); b.remove(); }, 220); COF.link = null;
}
function cofCat() { const c = typeof CATALOG !== 'undefined' ? CATALOG : typeof CATALOG_V1 !== 'undefined' ? CATALOG_V1 : []; return c.filter(x => x && x.t); }
function cofLinkRender() {
  const h = $('cof-sh'), L = COF.link; if (!h || !L) return;
  const m = COF_BOX.media.find(x => x.id === L.mid); if (!m) return;
  const N = s => (typeof hmN === 'function' ? hmN(s) : String(s || '').toLowerCase());
  const q = N(L.q), seen = new Set();
  const res = !q ? [] : cofCat().filter(x => N(x.t + ' ' + (x.a || '')).includes(q)).filter(x => { const k = N(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
  const opt = (k, ic, b, s) => `<button type="button" class="cof-opt${L.k === k ? ' on' : ''}" role="radio" aria-checked="${L.k === k}" onclick="cofLinkK('${k}')"><span class="oi">${ic}</span><span class="ot"><b>${b}</b><small>${s}</small></span><span class="rdo" aria-hidden="true"></span></button>`;
  const shs = (sheets || []).filter(s => s.title).slice(0, 12);
  h.innerHTML = `<span class="rf-grab" aria-hidden="true"></span>
    <input class="rf-nm cof-nm" value="${esc(m.name || 'Ma prise')}" maxlength="40" aria-label="Le nom de la prise" onfocus="this.select()">
    <p class="cof-ll">La relier à…</p>
    ${opt('song', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>', 'Un morceau', 'sans fiche, juste le titre')}
    ${L.k === 'song' ? `<input class="cof-q" id="cof-q" value="${esc(L.q)}" placeholder="Cherche un titre" aria-label="Le titre du morceau" oninput="COF.link.q=this.value;COF.link.song=this.value.trim()?{t:this.value.trim()}:null;cofLinkRes()">
      <div class="cof-res" id="cof-res">${cofResHTML(res)}</div>` : ''}
    ${opt('sheet', mediSVG('contente', {size: 22, anim: 'still'}), 'Une de mes fiches', 'elle ira dans ses prises')}
    ${L.k === 'sheet' ? `<div class="cof-shs">${shs.map(s => `<button type="button" class="${L.sid === s.id ? 'on' : ''}" onclick="COF.link.sid='${s.id}';cofLinkRender()">${typeof dsPoch === 'function' ? dsPoch(s.title, 56, 12) : ''}<b>${esc(s.title)}</b></button>`).join('')}</div>` : ''}
    ${opt('none', '<span class="dsh"></span>', 'Rien', 'je la garde comme ça')}
    <button type="button" class="rf-ok cof-ok" onclick="cofLinkSave()">Garder</button>`;
}
function cofResHTML(res) {
  const L = COF.link;
  return res.map(x => `<button type="button" class="${L.song && L.song.t === x.t ? 'on' : ''}" onclick="COF.link.song={t:${esc(JSON.stringify(x.t))},a:${esc(JSON.stringify(x.a || ''))}};COF.link.q=COF.link.song.t;cofLinkRender()">${typeof dsPoch === 'function' ? dsPoch(x.t, 40, 9) : ''}<span><b>${esc(x.t)}</b><small>${esc(x.a || '')}</small></span></button>`).join('');
}
function cofLinkRes() {
  const r = $('cof-res'); if (!r) return; const L = COF.link, N = s => (typeof hmN === 'function' ? hmN(s) : String(s || '').toLowerCase()), q = N(L.q), seen = new Set();
  r.innerHTML = !q ? '' : cofResHTML(cofCat().filter(x => N(x.t + ' ' + (x.a || '')).includes(q)).filter(x => { const k = N(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4));
}
function cofLinkK(k) { const nm = document.querySelector('#cof-sh .cof-nm'), m = COF_BOX.media.find(x => x.id === COF.link.mid); if (nm && m) m.name = nm.value.trim().slice(0, 40) || m.name; COF.link.k = k; cofLinkRender(); if (k === 'song') { const q = $('cof-q'); if (q) q.focus(); } }
async function cofLinkSave() {
  const L = COF.link; if (!L) return;
  const i = COF_BOX.media.findIndex(x => x.id === L.mid); if (i < 0) { cofLinkClose(); return; }
  const m = COF_BOX.media[i], nm = document.querySelector('#cof-sh .cof-nm'); if (nm && nm.value.trim()) m.name = nm.value.trim().slice(0, 40);
  if (L.k === 'sheet') {
    const s = sheets.find(x => x.id === L.sid); if (!s) { toast('Choisis une fiche', true); return; }
    COF_BOX.media.splice(i, 1); delete m.song; s.media = s.media || []; s.media.push(m); s.updatedAt = Date.now();
    await DB.put('sheets', clone(s)); cofSave(); cofLinkClose(); toast('Rangée dans ' + s.title); cofRender(); return;
  }
  if (L.k === 'song' && L.song && L.song.t) m.song = L.song; else delete m.song;
  cofSave(); cofLinkClose(); toast('Ta prise est gardée'); cofRender();
}

/* ── branchements ── */
(function cofInit() {
  if (!cofOn()) return;
  const lab = $('v-labo'); if (!lab) return;
  const v = document.createElement('div'); v.className = 'view'; v.id = 'v-cof';
  v.innerHTML = '<div class="wrap-narrow cof" id="cof-body"></div>'; lab.parentNode.insertBefore(v, lab);
  SPACE_OF.cof = 'train'; VIEW_TITLE.cof = 'Mon coffre';
  if (!NAV_KEEP.includes('cof')) NAV_KEEP.push('cof');
  document.querySelectorAll('#tb-train span, #tb-train > :not(svg)').forEach(e => { if (/entra/i.test(e.textContent)) e.textContent = 'Coffre'; });
  const nl = $('nl-train'); if (nl && nl.lastChild && nl.lastChild.nodeType === 3) nl.lastChild.textContent = 'Coffre';
  goTrain = function () { go('cof'); };
  const _go = go; go = function (w) {
    if (curView === 'cof' && w !== 'cof') { if (cofIsBox(cur)) cur = COF.cur0; cofLinkClose(); }
    const r = _go.apply(this, arguments); if (w === 'cof' && curView === 'cof') cofRender(); return r;
  };
  const _sub = renderSubnav; renderSubnav = function (w) { if (w === 'cof') { curView = w; document.querySelectorAll('.subnav,.tr-head').forEach(e => e.remove()); return; } return _sub.apply(this, arguments); };
  // la boîte du coffre n'est pas une fiche : on la garde à part
  const _fs = fpSave; fpSave = async function () { if (cofIsBox(cur)) { cofSave(); return; } return _fs.apply(this, arguments); };
  const _vs = viewSheet; viewSheet = function (id) {
    if (id === 'coffre' || cofIsBox(cur) && id === COF_BOX.id) {
      const wasRec = COF.rec; COF.rec = false; cur = COF.cur0;
      if (curView !== 'cof') go('cof'); else cofRender();
      const m = wasRec ? COF_BOX.media[COF_BOX.media.length - 1] : COF_BOX.media.find(x => x.id === COF.last);
      if (m) setTimeout(() => cofLinkOpen(m.id), wasRec ? 250 : 60);   // juste enregistrée (ou « Sa fiche » d'une prise libre) : la relier
      return Promise.resolve();
    }
    return _vs.apply(this, arguments);
  };
  if (typeof fpPerso === 'function') { const _p = fpPerso; fpPerso = function () { if (curView === 'cof') { COF.live = false; if (!$('fp-pop')) cofRender(); return; } return _p.apply(this, arguments); }; }
  // l'enregistrement abandonné : la fiche d'avant redevient la fiche en cours
  const _pc = fpPopClose; fpPopClose = function () { const r = _pc.apply(this, arguments); if (curView === 'cof' && COF.rec) setTimeout(() => { if (COF.rec && !FP.R && !$('fp-pop') && !$('fp-cam')) { COF.rec = false; cofRender(); } }, 400); return r; };
})();
