/* ═══════ Le lecteur d'une prise (Mes prises), L1C — choix de Lucas 03/12, seulement avec ?beta ═══════
   Maquette : https://claude.ai/artifact/QDf4PKsDfcwEWJEpnnjJy9 (L1c).
   En haut, Médi te tend les outils dans sa bulle (logos avec un médiator : Rogner, Renommer, Partager, Sa fiche, Supprimer),
   le nom, la vidéo en grand, puis le lecteur de la fiche (le son en colonnes, la bille-médiator qui saute au tempo,
   Médi à droite = ▶), et le tempo en fine ligne, sans fond. Le moteur reste celui de fpMediaPop (FP.pl). */
const L1C_PK = 'M12 20.2c-.8 0-5.8-5.5-6.2-9.4C5.5 7 8.3 4.4 12 4.4s6.5 2.6 6.2 6.4c-.4 3.9-5.4 9.4-6.2 9.4z';
const l1cPk = (x, y, s, r = -14) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-12 -12)" d="${L1C_PK}"/>`;
const L1C_IC = {
  cut: l1cPk(6.5, 6.6, .3) + l1cPk(6.5, 17.4, .3, 194) + '<path d="M9 8.6L20 16.6M9 15.4L20 7.4"/>',
  edit: l1cPk(9.5, 11, .62) + '<path d="M7.2 9.6h4.6M7.6 12.6h3"/><path d="M14.5 20.5l1-3.2 5.2-5.2 2.2 2.2-5.2 5.2z"/>',
  share: '<path d="M9.6 21c-.8 0-5.5-5.2-5.9-9C3.3 8.2 5.8 6.3 9.6 6.3c1 0 1.9.1 2.7.4"/><path d="M12.6 11.4L20 4M14.6 4H20v5.4"/><path d="M8 11v2M11.2 11v2" stroke-width="1.7"/>',
  sheet: '<rect x="4.5" y="6" width="15" height="15" rx="2.8"/><path d="M8 6v15"/><path class="fi" d="M14 10.6c-.6 0-3.7-3.4-3.9-5.4-.1-1.9 1.6-3 3.9-3s4 1.1 3.9 3c-.2 2-3.3 5.4-3.9 5.4z"/>',
  trash: '<path d="M4.5 8.2h15M6.6 8.2l.9 12h9l.9-12M10.2 12v5M13.8 12v5"/>' + l1cPk(12, 5.2, .26, 76),
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'
};
const l1cIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${L1C_IC[k]}</svg>`;
const l1cOn = () => typeof fsBeta === 'function' && fsBeta();
const L1C = {id: null, nb: -1};

{ const _mp = fpMediaPop; fpMediaPop = async function (id, el) {
  if (!l1cOn()) return _mp.apply(this, arguments);
  const m = (cur.media || []).find(x => x.id === id); if (!m) return;
  stopPlay();
  const v = m.kind === 'video', d = m.b ? m.b - (m.a || 0) : (m.dur || 0);
  L1C.id = id; L1C.nb = -1;
  const tools = [['cut', 'Rogner', `fpTrimMedia('${id}')`], ['edit', 'Renommer', 'l1cRename()'], ['share', 'Partager', `l1cShare('${id}')`], ['sheet', 'Sa fiche', 'l1cSheet()'], ['trash', 'Supprimer', `fpMediaDel('${id}')`]];
  const html = `<div class="l1c-top"><span class="l1c-md">${mediSVG('neutre', {size: 34, anim: 'blink'})}</span><div class="l1c-bb">${tools.map(([k, n, f]) => `<button type="button" class="l1c-t${k === 'trash' ? ' del' : ''}" onclick="${f}" aria-label="${n}" title="${n}">${l1cIc(k)}</button>`).join('')}</div></div>
    <div class="l1c-nm">${fpNameHTML(m.name || (v ? 'Ma vidéo' : 'Mon audio'), `'media','${id}'`)}<small class="fp-meta">${[esc(cur.title || ''), fpDate(m.at), d ? fpDur(d) : ''].filter(Boolean).join(' · ')}</small></div>
    ${v ? `<div class="fp-vid l1c-vid"><video playsinline preload="metadata"></video><button type="button" class="l1c-fs" onclick="fpFull()" aria-label="Plein écran">${l1cIc('full')}</button></div>` : ''}
    <div class="flr-way has l1c-pl" id="l1c-w" data-m="snd" style="--dz:${(120 / ((cur && cur.bpm) || 90)).toFixed(3)}s">
      <span class="flr-tg fx" aria-hidden="true"><span class="car"><span class="hc c1">${FLR_SON}</span></span><span class="mk">${flrMi(24, 'mkm')}</span></span>
      <div class="flr-stage"><div class="flr-snd" role="slider" tabindex="0" aria-label="Position dans ma prise" onpointerdown="fpScrubDown(event)">
        <span class="flr-band"></span><span class="flr-cols">${flrCols(null)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span>
        <span class="flr-tm">0:00 / ${fpDur(d)}</span></div>
      <button type="button" class="flr-go" onclick="fpToggle()" aria-label="Lire ma prise"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button></div></div>
    <div class="l1c-tp">${fpTempoHTML()}</div>`;
  const pop = fpPopOpen(el, html, 'fp-media l1c');
  const url = await mediaURL(m.mediaId); if (!url || $('fp-pop') !== pop) return;
  const el2 = v ? pop.querySelector('video') : new Audio();
  if (v) fpVidFit(pop.querySelector('.fp-vid'), el2);
  el2.src = url;
  el2.addEventListener('loadedmetadata', () => { fpPlace(); l1cPaint(); }, {once: true});
  fpPlInit(el2, m.a || 0, m.b || 0);
  if (FP.pl) FP.pl.loop = true; if (!m.b) el2.loop = true;   // 03/12 (Lucas) : Médi ▶ joue en boucle
  FP.adj = false;
  try { const buf = await recBuffer(m.mediaId); if ($('fp-pop') === pop && buf) { const c = pop.querySelector('.flr-cols'); if (c) c.innerHTML = flrCols(fpPeaks(buf, m.a || 0, Math.min(m.b || buf.duration, buf.duration), FLR_N)); } } catch (e) {}
  fpPlace(); l1cPaint();
}; }
function l1cRename() { const b = $('fp-pop') && $('fp-pop').querySelector('.l1c-nm .fp-nm'); if (b) b.click(); }
async function l1cShare(id) {
  const m = (cur.media || []).find(x => x.id === id); fpPopClose();
  if (typeof shvOpen !== 'function') return;
  await shvOpen();
  const i = m && SHV.opts ? SHV.opts.findIndex(o => o.id === m.mediaId) : -1; if (i > 0) shvPick(i);
}
function l1cSheet() { const s = cur; fpPopClose(); if (s) viewSheet(s.id); }
// le lecteur suit FP.pl : colonnes allumées, bille qui saute à chaque temps (tempo de la fiche × vitesse), Médi danse en lecture
function l1cPaint() {
  const w = $('l1c-w'), P = FP.pl; if (!w || !P) return;
  const len = Math.max(.01, (P.b || P.el.duration || 1) - P.a), t = Math.max(0, Math.min(len, P.el.currentTime - P.a)), on = !P.el.paused;
  w.classList.toggle('on', on); w.classList.toggle('started', t > 0 || on);
  w.querySelector('.flr-tm').textContent = fpDur(t) + ' / ' + fpDur(len);
  const sn = w.querySelector('.flr-snd'), r = sn.getBoundingClientRect(); if (!r.width) return;
  const cols = [...sn.querySelectorAll('.flr-cols i')], n = cols.length; if (!n) return;
  const G = cols.map(e => { const q = e.getBoundingClientRect(); return {x: q.left - r.left + q.width / 2, y: q.top - r.top}; });
  const p = Math.min(1, t / len) * (n - 1), k = Math.min(n - 1, Math.floor(p)), u = p - k;
  cols.forEach((c, j) => c.classList.toggle('lit', j <= k && t > 0));
  const a = G[k], b = G[Math.min(k + 1, n - 1)], x = a.x + (b.x - a.x) * u;
  let y = a.y + (b.y - a.y) * u, sx = 1, sy = 1, rot = 0;
  if (on) {
    const bt = 60 / (((cur && cur.bpm) || 90) * (P.rate || 1)) * (P.rate || 1), tt = P.el.currentTime, nb = Math.floor(tt / bt), vv = (tt % bt) / bt;
    if (nb !== L1C.nb) { L1C.nb = nb; const c = cols[Math.round(p)]; if (c) { c.classList.remove('land'); void c.offsetWidth; c.classList.add('land'); }
      const ds = sn.querySelector('.flr-dust'); ds.style.transform = `translate(${x - 3}px,${y - 2}px)`; ds.classList.remove('go1'); void ds.offsetWidth; ds.classList.add('go1'); }
    y -= 14 * 4 * vv * (1 - vv);
    const q = vv < .12 ? 1 - (.12 - vv) * 2.2 : vv > .9 ? 1 - (vv - .9) * 1.2 : 1 + .08 * Math.sin(vv * Math.PI);
    sx = 2 - q; sy = q; rot = (vv - .5) * 22;
  }
  const ball = sn.querySelector('.flr-ball');
  ball.style.transform = `translate(${x - 6}px,${y - 12}px)`; ball.firstElementChild.style.transform = `rotate(${rot}deg) scale(${sx},${sy})`;
}
{ const _pp = fpPlPaint; fpPlPaint = function () { const r = _pp.apply(this, arguments); if ($('l1c-w')) l1cPaint(); return r; }; }
{ const _pb = fpPlBtn; fpPlBtn = function (on) { const r = _pb.apply(this, arguments); const w = $('l1c-w'); if (w) { w.classList.toggle('on', on); const g = w.querySelector('.flr-go'); if (g) g.setAttribute('aria-label', on ? 'Mettre en pause' : 'Lire ma prise'); } return r; }; }
