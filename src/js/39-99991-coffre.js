/* ═══════ MON COFFRE (bêta, 03/12, choix de Lucas : le haut de C1, le bas de C2) : à la place de S'entraîner ═══════
   Maquette : https://claude.ai/artifact/Xs6p6VbLygom2bTsdYEjnM (section 3).
   - En haut (C1) : « Mon coffre », les deux outils (accordeur, métronome : les logos actuels de l'appli),
     puis « M'enregistrer » (audio ou vidéo) sans créer de fiche.
   - En bas (C2) : toutes les prises (celles des fiches et celles du coffre), rangées par jour, en pochettes.
   - Une prise faite ici se relie ensuite à un morceau (juste le titre), à une de mes fiches (elle va dans ses prises),
     ou à rien. Les prises libres sont rangées dans gms_coffre (le son ou la vidéo dans IndexedDB « media », comme les autres).
   L'ancien S'entraîner (vue « ent ») et l'ancienne fiche « Modifier » sont dans le Labo, « Les anciennes pages ». */
const COF = {live: false, rec: false, cur0: null, last: null, link: null};
const COF_BOX = Object.assign({id: 'coffre', title: 'Mon coffre', artist: '', parts: [], media: [], bpm: 90, capo: 0}, (() => { try { return {media: (LS.get('gms_coffre', {}) || {}).media || []}; } catch (e) { return {}; } })());
const cofSave = () => { prNoms(COF_BOX); return LS.set('gms_coffre', {media: COF_BOX.media}); };
const cofIsBox = s => s === COF_BOX;
const COF_TUN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="acc-arc" d="M4 17.5 A8 8 0 0 1 20 17.5"/><path class="acc-tk" d="M12 3.6v2.6"/><g class="acc-n"><path transform="translate(7.3 9.4) scale(.047)" d="${MEDI_BODY_PATH()}"/></g></svg>`;
function MEDI_BODY_PATH() { return typeof FS_BODY !== 'undefined' ? FS_BODY : 'M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z'; }
// 10/12 (Lucas) : l'ancien logo de l'onglet S'entraîner revient : le métronome-Médi orange, ses deux yeux sur le socle ; le haut transparent (contour blanc), le socle orange, aiguille blanche ; elle se balance une fois à l'ouverture de l'appli
const COF_MET = () => `<svg class="cof-met cmx" viewBox="0 0 24 24" aria-hidden="true"><path class="b" d="M6.2 14.6h11.6L19 20.5H5z"/><path class="w" d="M6.4 15L9 3.5h6l2.6 11.5"/><g class="tbx-tick"><path class="w" d="M12 15l3.6-10"/><circle class="wf" cx="14.5" cy="8" r="1.6"/></g><path class="k" d="M10.4 16.7v2M13.6 16.7v2" stroke-width="2"/></svg>`;

/* ── toutes les prises : les fiches + le coffre ── */
function cofAll() {
  const out = (COF_BOX.media || []).map(m => ({s: COF_BOX, m}));
  (sheets || []).forEach(s => (s.media || []).forEach(m => { if (m.kind === 'video' || m.kind === 'audio') out.push({s, m}); }));
  return out.sort((a, b) => (b.m.at || 0) - (a.m.at || 0));
}
const cofLbl = ({s, m}) => cofIsBox(s) ? (m.song ? m.song.t : 'sans lien') : s.title;
// la liste des prises (cofTile, cofHTML) : 39-9999993-coffre-c1.js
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
function cofMetro() { go('m1'); }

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
// le nom écrit à la main dans la feuille est à toi ; pas touché, il suit le morceau choisi
function cofNm(m) { const nm = document.querySelector('#cof-sh .cof-nm'), v = nm && nm.value.trim().slice(0, 40); if (v && v !== nm.defaultValue) { m.name = v; m.auto = 0; } }
function cofNmVu(m) { const L = COF.link, s = L.k === 'sheet' && sheets.find(x => x.id === L.sid); return !m.auto ? m.name : prBase(s || COF_BOX, {...m, song: L.k === 'song' ? L.song : null}); }
function cofCat() { const c = typeof CATALOG !== 'undefined' ? CATALOG : typeof CATALOG_V1 !== 'undefined' ? CATALOG_V1 : []; return c.filter(x => x && x.t); }
function cofLinkRender() {
  const h = $('cof-sh'), L = COF.link; if (!h || !L) return;
  const m = COF_BOX.media.find(x => x.id === L.mid); if (!m) return; cofNm(m);
  const N = s => (typeof hmN === 'function' ? hmN(s) : String(s || '').toLowerCase());
  const q = N(L.q), seen = new Set();
  const res = !q ? [] : cofCat().filter(x => N(x.t + ' ' + (x.a || '')).includes(q)).filter(x => { const k = N(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
  const opt = (k, ic, b, s) => `<button type="button" class="cof-opt${L.k === k ? ' on' : ''}" role="radio" aria-checked="${L.k === k}" onclick="cofLinkK('${k}')"><span class="oi">${ic}</span><span class="ot"><b>${b}</b><small>${s}</small></span><span class="rdo" aria-hidden="true"></span></button>`;
  const shs = (sheets || []).filter(s => s.title).slice(0, 12);
  h.innerHTML = `<span class="rf-grab" aria-hidden="true"></span>
    <input class="rf-nm cof-nm" value="${esc(cofNmVu(m))}" maxlength="40" aria-label="Le nom de la prise" onfocus="this.select()">
    <p class="cof-ll">La relier à…</p>
    ${opt('song', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>', 'Un morceau', 'sans fiche, juste le titre')}
    ${L.k === 'song' ? `<input class="cof-q" id="cof-q" value="${esc(L.q)}" placeholder="Cherche un titre" aria-label="Le titre du morceau" oninput="COF.link.q=this.value;COF.link.song=this.value.trim()?{t:this.value.trim()}:null;cofLinkRes()">
      <div class="cof-res" id="cof-res">${cofResHTML(res)}</div>` : ''}
    ${opt('sheet', mediSVG('contente', {size: 22, anim: 'still'}), 'Une de mes fiches', 'elle ira dans ses prises')}
    ${L.k === 'sheet' ? `<div class="cof-shs">${shs.map(s => `<button type="button" class="${L.sid === s.id ? 'on' : ''}" onclick="COF.link.sid='${s.id}';cofLinkRender()">${dsPoch(s.title, 56, 12)}<b>${esc(s.title)}</b></button>`).join('')}</div>` : ''}
    ${opt('none', '<span class="dsh"></span>', 'Rien', 'je la garde comme ça')}
    <button type="button" class="rf-ok cof-ok" onclick="cofLinkSave()">Garder</button>`;
}
function cofResHTML(res) {
  const L = COF.link;
  return res.map(x => `<button type="button" class="${L.song && L.song.t === x.t ? 'on' : ''}" onclick="COF.link.song={t:${esc(JSON.stringify(x.t))},a:${esc(JSON.stringify(x.a || ''))}};COF.link.q=COF.link.song.t;cofLinkRender()">${dsPoch(x.t, 40, 9)}<span><b>${esc(x.t)}</b><small>${esc(x.a || '')}</small></span></button>`).join('');
}
function cofLinkRes() {
  const r = $('cof-res'); if (!r) return; const L = COF.link, N = s => (typeof hmN === 'function' ? hmN(s) : String(s || '').toLowerCase()), q = N(L.q), seen = new Set();
  r.innerHTML = !q ? '' : cofResHTML(cofCat().filter(x => N(x.t + ' ' + (x.a || '')).includes(q)).filter(x => { const k = N(x.t); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4));
}
function cofLinkK(k) { COF.link.k = k; cofLinkRender(); if (k === 'song') { const q = $('cof-q'); if (q) q.focus(); } }
async function cofLinkSave() {
  const L = COF.link; if (!L) return;
  const i = COF_BOX.media.findIndex(x => x.id === L.mid); if (i < 0) { cofLinkClose(); return; }
  const m = COF_BOX.media[i]; cofNm(m);
  if (L.k === 'sheet') {
    const s = sheets.find(x => x.id === L.sid); if (!s) { toast('Choisis une fiche', true); return; }
    COF_BOX.media.splice(i, 1); delete m.song; s.media = s.media || []; s.media.push(m); prNoms(s); s.updatedAt = Date.now();
    await DB.put('sheets', clone(s)); cofSave(); cofLinkClose(); toast('Rangée dans ' + s.title); cofRender(); return;
  }
  if (L.k === 'song' && L.song && L.song.t) m.song = L.song; else delete m.song;
  cofSave(); cofLinkClose(); toast('Ta prise est gardée'); cofRender();
}

/* ── branchements ── */
(function cofInit() {
  const lab = $('v-labo'); if (!lab) return;
  const v = document.createElement('div'); v.className = 'view'; v.id = 'v-cof';
  v.innerHTML = '<div class="wrap-narrow cof" id="cof-body"></div>'; lab.parentNode.insertBefore(v, lab);
  SPACE_OF.cof = 'train'; VIEW_TITLE.cof = 'Mon coffre';
  if (!NAV_KEEP.includes('cof')) NAV_KEEP.push('cof');
  document.querySelectorAll('#tb-train span, #tb-train > :not(svg)').forEach(e => { if (/entra/i.test(e.textContent)) e.textContent = 'Coffre'; });
  const nl = $('nl-train'); if (nl && nl.lastChild && nl.lastChild.nodeType === 3) nl.lastChild.textContent = 'Coffre';
  const _go = go; go = function (w) {
    if (curView === 'cof' && w !== 'cof') { if (cofIsBox(cur)) cur = COF.cur0; cofLinkClose(); }
    const r = _go.apply(this, arguments); if (w === 'cof' && curView === 'cof') cofRender(); return r;
  };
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
  { const _p = fpPerso; fpPerso = function () { if (curView === 'cof') { COF.live = false; if (!$('fp-pop')) cofRender(); return; } return _p.apply(this, arguments); }; }
  // l'enregistrement abandonné : la fiche d'avant redevient la fiche en cours
  const _pc = fpPopClose; fpPopClose = function () { const r = _pc.apply(this, arguments); if (curView === 'cof' && COF.rec) setTimeout(() => { if (COF.rec && !FP.R && !$('fp-pop') && !$('fp-cam')) { COF.rec = false; cofRender(); } }, 400); return r; };
})();
