/* ═══════ MÉTRONOME M1 (bêta, 03/12, validé par Lucas) ═══════
   Maquette : https://claude.ai/artifact/Xs6p6VbLygom2bTsdYEjnM (section 2, M1).
   Médi au centre saute à chaque temps ; − / + et « Tape le tempo » ; les temps et les « et » ; 2/4, 3/4, 4/4, 6/8 ;
   dessous, une case par demi-temps pour Médi (le clic), Boum (grosse caisse sur 1 et 3 et les « et », caisse claire sur 2 et 4)
   et Basile (la basse, à appeler) : toucher une case pose ou retire un coup. Tout passe par le moteur unique (mtPlay).
   Réglages gardés dans gms_mm. L'ancien métronome reste dans le Labo, « Les anciennes pages ». */
const m1On = () => typeof fsBeta === 'function' && fsBeta();
const M1_SIG = {'2/4': {n: 4, sub: 2}, '3/4': {n: 6, sub: 2}, '4/4': {n: 8, sub: 2}, '6/8': {n: 6, sub: 3}};
const M1_DEF = (n, sub) => ({m: Array.from({length: n}, (_, k) => k % sub ? 0 : 1), b: Array.from({length: n}, (_, k) => k % sub ? 0 : 1), s: Array.from({length: n}, (_, k) => k === 0 || k === n / 2 ? 1 : 0)});
const MET1 = Object.assign({bpm: 90, sig: '4/4', pat: {}, bas: false}, LS.get('gms_mm', {}) || {});
MET1.play = false; MET1.taps = [];
const m1Save = () => LS.set('gms_mm', {bpm: MET1.bpm, sig: MET1.sig, pat: MET1.pat, bas: MET1.bas});
const m1Cfg = () => M1_SIG[MET1.sig] || M1_SIG['4/4'];
function m1Pat() {
  const n = m1Cfg().n, p = MET1.pat[MET1.sig];
  if (!p || ['m', 'b', 's'].some(r => !p[r] || p[r].length !== n)) MET1.pat[MET1.sig] = M1_DEF(n, m1Cfg().sub);
  return MET1.pat[MET1.sig];
}
const m1Beat = k => k % m1Cfg().sub === 0;   // un temps (grand rond) ou un « et » (petit)
const m1Lbl = k => MET1.sig === '6/8' ? String(k + 1) : m1Beat(k) ? String(k / 2 + 1) : 'et';
const M1_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M7.5 4.8l12 7.2-12 7.2z"/><g class="ps"><rect x="6" y="5" width="4.4" height="14" rx="1.6"/><rect x="13.6" y="5" width="4.4" height="14" rx="1.6"/></g></svg>';
const m1Boum = z => `<svg class="m1-boum" width="${z}" height="${z}" viewBox="0 0 200 200" aria-hidden="true"><rect x="24" y="56" width="152" height="128" rx="30" class="bd"/><ellipse cx="100" cy="58" rx="76" ry="22" class="tp"/><rect x="70" y="96" width="18" height="36" rx="9" class="ey"/><rect x="112" y="96" width="18" height="36" rx="9" class="ey"/></svg>`;
const m1Basile = z => `<svg class="m1-basile" width="${Math.round(z * .64)}" height="${z}" viewBox="20 0 160 250" aria-hidden="true"><circle cx="52" cy="62" r="11" class="ea"/><circle cx="148" cy="62" r="11" class="ea"/><rect x="52" y="30" width="96" height="210" rx="48" class="bd"/><rect x="74" y="92" width="18" height="36" rx="9" class="ey"/><rect x="108" y="92" width="18" height="36" rx="9" class="ey"/></svg>`;

function m1HTML() {
  const c = m1Cfg(), p = m1Pat(), K = [...Array(c.n).keys()];
  const cells = r => `<div class="m1-cells" style="--n:${c.n}">${K.map(k => `<button type="button" class="m1-cl ${r}${m1Beat(k) ? '' : ' e'}${p[r][k] ? ' on' : ''}" data-k="${k}" aria-pressed="${!!p[r][k]}" aria-label="${r === 'm' ? 'Médi' : r === 'b' ? 'Boum' : 'Basile'}, ${m1Lbl(k)}" onclick="m1Cell('${r}',${k})"></button>`).join('')}</div>`;
  return `<div class="m1-top"><button type="button" class="m1-back" onclick="go('cof')" aria-label="Retour au coffre">‹</button></div>
    <div class="m1-medi" id="m1-medi">${mediSVG('contente', {size: 96, anim: 'blink'})}</div>
    <div class="m1-bpm"><button type="button" class="m1-rb" aria-label="Moins vite" onpointerdown="m1Hold(-1,event)">−</button><div class="m1-big" aria-live="polite"><b id="m1-n">${MET1.bpm}</b><small>BPM</small></div><button type="button" class="m1-rb" aria-label="Plus vite" onpointerdown="m1Hold(1,event)">+</button></div>
    <button type="button" class="m1-tap" onclick="m1Tap()">Tape le tempo</button>
    <div class="m1-beats" id="m1-beats">${K.map(k => `<div class="m1-bt ${m1Beat(k) ? 't' : 'e'}${k === 0 ? ' ac' : ''}" data-k="${k}"><i></i><b>${m1Lbl(k)}</b></div>`).join('')}</div>
    <div class="m1-chips" role="radiogroup" aria-label="La mesure">${Object.keys(M1_SIG).map(s => `<button type="button" role="radio" aria-checked="${s === MET1.sig}" class="${s === MET1.sig ? 'on' : ''}" onclick="m1Sig('${s}')">${s}</button>`).join('')}</div>
    <div class="m1-gr" id="m1-gr"><div class="m1-hd" style="--n:${c.n}">${K.map(k => `<span class="${m1Beat(k) ? '' : 'e'}">${m1Lbl(k)}</span>`).join('')}</div>
      <div class="m1-row"><span class="m1-who">${mediSVG('contente', {size: 22, anim: 'still'})}Médi</span>${cells('m')}</div>
      <div class="m1-row"><span class="m1-who">${m1Boum(26)}Boum</span>${cells('b')}</div>
      <div class="m1-row${MET1.bas ? '' : ' off'}"><span class="m1-who">${m1Basile(26)}Basile</span>${MET1.bas ? cells('s') : '<button type="button" class="m1-call" onclick="m1Call()">Appeler Basile (la basse)</button>'}</div></div>
    <div class="m1-gol"><button type="button" class="m1-play${MET1.play ? ' on' : ''}" id="m1-play" onclick="m1Toggle()" aria-label="${MET1.play ? 'Arrêter' : 'Lancer'}">${M1_PLAY}</button></div>`;
}
function m1Render() { const h = $('m1-body'); if (h) h.innerHTML = m1HTML(); }
function m1Cell(r, k) { const p = m1Pat(); p[r][k] = p[r][k] ? 0 : 1; m1Save(); const b = document.querySelector(`.m1-cl.${r}[data-k="${k}"]`); if (b) { b.classList.toggle('on', !!p[r][k]); b.setAttribute('aria-pressed', !!p[r][k]); } }
function m1Call() { MET1.bas = true; m1Save(); m1Render(); const s = document.querySelector('.m1-basile'); if (s) metroBump(s, 10, 420, .12); }
function m1Sig(s) { MET1.sig = s; m1Save(); const was = MET1.play; if (was) m1Stop(); m1Render(); if (was) m1Start(); }
function m1Set(v) { MET1.bpm = Math.max(30, Math.min(240, Math.round(v))); const n = $('m1-n'); if (n) n.textContent = MET1.bpm; m1Save(); }
function m1Hold(d, e) {
  e.preventDefault(); m1Set(MET1.bpm + d);
  let t = setTimeout(function rep() { m1Set(MET1.bpm + d); t = setTimeout(rep, 70); }, 420);
  const up = () => { clearTimeout(t); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function m1Tap() {
  const now = performance.now(); MET1.taps = MET1.taps.filter(t => now - t < 2500); MET1.taps.push(now);
  metroBump($('m1-medi'), 8, 300, .1);
  if (MET1.taps.length < 2) return;
  const d = (MET1.taps[MET1.taps.length - 1] - MET1.taps[0]) / (MET1.taps.length - 1);
  m1Set(60000 / d * (MET1.sig === '6/8' ? 1 : 1));
}
function m1Toggle() { MET1.play ? m1Stop() : m1Start(); }
function m1Start() {
  stopPlay(); MET1.play = true; m1Paint();
  const c = m1Cfg();
  mtPlay({owner: 'm1', dur: () => 60 / MET1.bpm / c.sub,
    step: (k, t) => {
      const i = k % c.n, p = m1Pat(), h = {};
      if (p.m[i]) { metroClick(t, i === 0); h.m = 1; }
      if (p.b[i]) { const sn = m1Beat(i) && (i / c.sub) % 2 === 1; sn ? metroSnare(t) : metroKick(t); h.b = sn ? 2 : 1; }
      if (MET1.bas && p.s[i]) { metroBass(t); h.s = 1; }
      return h;
    },
    vis: (k, t, d, T, h) => m1Vis(k % c.n, d, h || {}),
    onKill: () => { MET1.play = false; m1Paint(); }});
}
function m1Stop() { mtStop('m1'); MET1.play = false; m1Paint(); }
function m1Paint() {
  const b = $('m1-play'); if (b) { b.classList.toggle('on', MET1.play); b.setAttribute('aria-label', MET1.play ? 'Arrêter' : 'Lancer'); }
  if (!MET1.play) document.querySelectorAll('#v-m1 .now').forEach(e => e.classList.remove('now'));
}
function m1Vis(i, d, h) {
  const v = $('v-m1'); if (!v) return;
  v.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
  v.querySelectorAll(`.m1-bt[data-k="${i}"], .m1-cl[data-k="${i}"]`).forEach(e => e.classList.add('now'));
  const ms = Math.max(160, Math.min(420, d * 1000 * 1.6));
  if (m1Beat(i)) metroBump($('m1-medi'), i === 0 ? 14 : 10, ms, i === 0 ? .14 : .08);
  if (h.b) metroBump(v.querySelector('.m1-row .m1-boum'), h.b === 2 ? 5 : 3, ms, .1);
  if (h.s) metroBump(v.querySelector('.m1-row .m1-basile'), 4, ms, .1);
}

/* ── branchements ── */
(function m1Init() {
  if (!m1On()) return;
  const lab = $('v-labo'); if (!lab) return;
  const v = document.createElement('div'); v.className = 'view'; v.id = 'v-m1';
  v.innerHTML = '<div class="wrap-narrow m1" id="m1-body"></div>'; lab.parentNode.insertBefore(v, lab);
  SPACE_OF.m1 = 'train'; VIEW_TITLE.m1 = 'Métronome';
  if (!NAV_KEEP.includes('m1')) NAV_KEEP.push('m1');
  const _go = go; go = function (w) {
    if (w === 'metro' && !MET1.old) w = 'm1';            // le nouveau métronome remplace l'ancien (l'ancien : Labo, anciennes pages)
    MET1.old = false;
    if (curView === 'm1' && w !== 'm1' && MET1.play) m1Stop();
    const r = _go.call(this, w, ...[].slice.call(arguments, 1)); if (w === 'm1' && curView === 'm1') m1Render(); return r;
  };
  const _sub = renderSubnav; renderSubnav = function (w) { if (w === 'm1') { curView = w; document.querySelectorAll('.subnav,.tr-head').forEach(e => e.remove()); return; } return _sub.apply(this, arguments); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && MET1.play) m1Stop(); });
})();
