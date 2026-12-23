/* ═══════ LE STUDIO (maquette du 23/12, rien dans l'appli avant le oui de Lucas) ═══════
   Une prise s'ouvre en grand : une scène où ton Médi la joue. De là : ajouter une voix ou une guitare, embellir, partager.
   Une piste = un musicien (MX.T). Devant = plus fort, sur le côté = de ce côté dans les écouteurs.
   L'original n'est jamais touché : « Garder » fabrique une nouvelle prise, qui garde sa recette (m.mix) pour être rouverte.
   Tout se passe dans le téléphone (Web Audio), aucune bibliothèque. Préfixe mx. */
const MX_DOSE = {'': {n: 'Tel quel', d: 'base', s: 'Exactement ce que ton micro a entendu.'},
  leger: {n: 'Chambre', d: 'chambre', s: 'Moins de grondement, et une petite pièce autour.'},
  reseaux: {n: 'Studio', d: 'studio', s: 'Clair, près de l’oreille, prêt à être posté.'},
  salle: {n: 'Grande scène', d: 'stade', s: 'Le son part loin et revient doucement.'}};
const MX_COL = {gtr: '#ff8a2a', voix: '#b9a7ff', riff: '#7fe0c0', autre: '#ffd166'};
const MX_MAX = 4;
const MX = {s: null, m: null, pg: '', T: [], len: 1, view: 'scene', sel: -1, eng: null, sc: null, rec: null, exp: null, raf: 0, spd: 1, tok: 0};
const mxQ = s => { const o = $('mx'); return o && o.querySelector(s); };
const mxRg = () => { const E = MX.eng, L = E.len; return E.k === 'file' && !MX.trim && !MX.exp ? [E.ta, E.tb || L] : [0, L]; };
const mxClamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mxPlus = () => typeof plsOn !== 'function' || plsOn();
const mxTag = () => mxPlus() ? '' : '<em class="mx-pls">Médi+</em>';
const MX_I = {
  back: '<path d="M15 5l-7 7 7 7"/>', dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  bell: l1cPk(9.5, 12, 1) + '<path d="M18.5 6.2c1.700 1.6 2.600 3.600 2.600 5.900s-.9 4.300-2.600 5.900" />',
  mute: '<path d="M4 9.500v5h3.800l4.700 3.800v-12.600l-4.700 3.800z"/><path d="M16.500 9.500l4.500 5M21 9.500l-4.500 5"/>', son: '<path d="M4 9.500v5h3.800l4.700 3.800v-12.600l-4.700 3.800z"/><path d="M16 9.300a4 4 0 010 5.400M18.700 7a7.400 7.400 0 010 10"/>',
  loop: '<path d="M6 8.500h9.500a4 4 0 014 4v0a4 4 0 01-4 4h-7a4 4 0 01-4-4"/><path d="M9 5.300L5.800 8.500 9 11.700"/>',
  im: '<rect x="3.500" y="5" width="17" height="14" rx="3.500"/><path d="M4 16.200l4.800-4.500 4 3.600 2.700-2.300 4.500 4"/>',
  acc: '<path d="M6 4v16M10 4v16M14 4v16M18 4v16M6 5h12M6 10.500h12M6 16h12"/>', vit: '<path d="M4.500 17a8 8 0 1115 0"/><path d="M12 15.500l4-5.500"/>', fmt: '<rect x="7" y="3.500" width="10" height="17" rx="2.500"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>'};
const mxI = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${MX_I[k] || L1C_IC[k] || SH_IC[k]}</svg>`;

/* ── les musiciens ── */
const mxGuit = (b, e) => `<g class="ins" transform="translate(84 160) rotate(66) scale(.68) translate(-100 -150)"><rect x="92" y="-60" width="16" height="150" rx="4" fill="#5a3a1e"/>${[-36, -12, 12, 36].map(y => `<path d="M92 ${y}h16" stroke="#d9d4dc" stroke-width="2"/>`).join('')}<path d="M86 -56L90 -86H110L114 -56Z" fill="#2a1a0e"/><path d="M100 66C64 66 50 92 56 118C60 134 44 144 42 170C40 214 70 238 100 238C130 238 160 214 158 170C156 144 140 134 144 118C150 92 136 66 100 66Z" fill="${b}" stroke="${e}" stroke-width="6"/><circle cx="100" cy="150" r="18" fill="#2a1a0e"/><rect x="80" y="196" width="40" height="9" rx="3" fill="#2a1a0e"/><path d="M94 -56V200M98 -56V200M102 -56V200M106 -56V200" stroke="#f6f1ea" stroke-opacity=".6" stroke-width="1.400"/></g>`;
const MX_INS = {
  gtr: mxGuit('#c9652a', '#7a3a16'), riff: mxGuit('#f3e6cf', '#b98f5a'),
  voix: '<g class="ins"><path d="M150 172L118 226" stroke="#2a2730" stroke-width="15" stroke-linecap="round"/><path d="M143 184l-9 16" stroke="#ff8a2a" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="154" r="24" fill="#a19ca8"/><path d="M137 146h38M133 156h45M138 167h36" stroke="#5d5863" stroke-width="3"/></g>',
  autre: '<g class="ins"><rect x="58" y="128" width="96" height="30" rx="9" fill="#a19ca8"/><rect x="58" y="138" width="96" height="10" fill="#5d5863"/><path d="M74 138v10M90 138v10M106 138v10M122 138v10M138 138v10" stroke="#121014" stroke-width="4"/></g>'};
function mxMus(k, col) {
  return `<svg class="mx-sv" viewBox="-40 -14 290 250" aria-hidden="true"><g transform="rotate(-10 100 214)"><path d="${MEDI_BODY}" fill="${col}"/><path d="M34 60Q36 34 62 25" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/><g class="yo"><rect x="66" y="60" width="21" height="44" rx="10.500" fill="#121014"/><rect x="118" y="60" width="21" height="44" rx="10.500" fill="#121014"/></g><g class="yf" fill="none" stroke="#121014" stroke-width="10" stroke-linecap="round"><path d="M64 90Q76 72 88 90"/><path d="M117 90Q129 72 141 90"/></g></g>${MX_INS[k] || MX_INS.autre}</svg>`;
}

/* ── le son : des pistes en mémoire, un gain et une place par musicien ── */
const mxGain = t => t.mute || t.vol < .04 ? 0 : Math.pow(t.vol / .62, 1.7);
function mxEnv(b) {   // combien ça sonne, 40 fois par seconde : les musiciens bougent avec leur vrai son
  const d = b.getChannelData(0), st = Math.floor(b.sampleRate / 40), n = Math.ceil(d.length / st), e = new Float32Array(n); let mx = .001;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * st, z = Math.min(d.length, j + st); j < z; j += 3) s += Math.abs(d[j]); e[i] = s / (st / 3); mx = Math.max(mx, e[i]); }
  for (let i = 0, y = 0; i < n; i++) { const x = e[i] / mx; y = x > y ? x : y * .86; e[i] = y; } return e;
}
const mxAt = (t, p) => { if (!t.env || t.mute) return 0; let q = p - t.off; if (q < 0) return 0; if (t.loop) q %= t.buf.duration; return t.env[Math.floor(q * 40)] || 0; };
async function mxLoad(t) { if (t.live) return t; if (!t.buf) { t.buf = await recBuffer(t.mid); if (t.a != null && t.b) { const q = t.buf, z = q.sampleRate, i = Math.floor(t.a * z), n = Math.max(1, Math.min(q.length, Math.floor(t.b * z)) - i); t.buf = audio().createBuffer(q.numberOfChannels, n, z); for (let c = 0; c < q.numberOfChannels; c++) t.buf.copyToChannel(q.getChannelData(c).subarray(i, i + n), c); } } if (!t.env) t.env = mxEnv(t.buf); if (t.dose) await mxWet(t, t.dose); return t; }
async function mxWet(t, k) {   // le traitement déjà écrit (lsnChain), au même volume que l'original
  t.wet = t.wet || {}; if (!k || t.wet[k]) return;
  const id = t.a != null ? t.mid + ':' + t.a + ':' + t.b : t.mid; recBuf[id] = t.buf; const M = await lsnMeasure({mid: id, a: 0, b: t.buf.duration}, k); t.wet[k] = M.ok ? {b: M.wet, g: M.mk / M.dry} : {b: t.buf, g: 1};
}
const mxLen = () => Math.max(1, ...MX.T.filter(t => !t.loop && t.buf).map(t => t.off + t.buf.duration));
function mxNode(ac, t, out, at, p, end) {
  const w = t.dose && t.wet && t.wet[t.dose], src = ac.createBufferSource(), g0 = ac.createGain(), g = ac.createGain(), pn = ac.createStereoPanner();
  src.buffer = w && !MX.brut ? w.b : t.buf; g0.gain.value = (w && !MX.brut ? w.g : 1) * (src.buffer.numberOfChannels > 1 ? 1 : 1.414);   // une prise mono est partagée entre les deux oreilles : même volume que la version traitée
  g.gain.value = mxGain(t); pn.pan.value = t.pan;
  src.connect(g0); g0.connect(g); g.connect(pn); pn.connect(out);
  const D = t.buf.duration, s = t.off - p;
  if (t.loop) { src.loop = true; src.loopEnd = D; s >= 0 ? src.start(at + s) : src.start(at, (-s) % D); src.stop(at + Math.max(.01, end - p)); }
  else if (s >= 0) src.start(at + s); else if (-s < D) src.start(at, -s);
  return {src, g, pn};
}
const mxLim = ac => { const L = ac.createDynamicsCompressor(); L.threshold.value = -3; L.knee.value = 2; L.ratio.value = 14; L.attack.value = .003; L.release.value = .12; return L; };
// moteur « pistes » (mix, embellir, enregistrer) et moteur « fichier » (une prise, l'export : la vitesse garde la note)
function mxEngMix() {
  const E = {on: false, p: 0, k: 'mix', N: new Map(), get len() { return MX.len; },
    now() { if (!E.on) return E.p; const t = audio().currentTime - E.z; return t >= MX.len ? (E.end ? (E.end(), E.p) : (E.play(0), 0)) : Math.max(0, t); },
    play(p) { E.cut(); if (p != null) E.p = p; const ac = audio(); ac.resume().catch(() => {}); E.bus = mxLim(ac); E.bus.connect(OUT(ac)); const at = ac.currentTime + .05; E.z = at - E.p; MX.T.forEach(t => { if (t.buf && !t.live) E.N.set(t, mxNode(ac, t, E.bus, at, E.p, MX.len)); }); E.on = true; mxUi(); mxLoop(); },
    cut() { E.N.forEach(n => { try { n.src.stop(); } catch (e) {} try { n.pn.disconnect(); } catch (e) {} }); E.N.clear(); if (E.bus) { try { E.bus.disconnect(); } catch (e) {} } },
    pause() { E.p = E.now(); E.on = false; E.cut(); mxUi(); }, seek(p) { E.p = mxClamp(p, 0, MX.len - .02); if (E.on) E.play(); else mxPaint(); },
    live(t) { const n = E.N.get(t); if (!n) return; const c = audio().currentTime; n.g.gain.setTargetAtTime(mxGain(t), c, .02); n.pn.pan.setTargetAtTime(t.pan, c, .02); },
    redo() { if (E.on) E.play(E.now()); }, stop() { E.on = false; E.cut(); }};
  return E;
}
async function mxEngFile(m) {
  const a = new Audio(), u = await mediaURL(m.snd || m.son || m.mediaId); a.src = u; a.loop = true; a.preservesPitch = true; a.playbackRate = MX.spd; a.preload = 'auto';
  if (audio().state === 'suspended') audio().resume().catch(() => {});
  const E = {on: false, k: 'file', a, ta: 0, tb: 0, get len() { return a.duration && isFinite(a.duration) ? a.duration : m.dur || 1; },
    now() { const b = E.tb || E.len; if (E.on && (a.currentTime >= b || a.currentTime < E.ta - .3)) a.currentTime = E.ta; return a.currentTime; },
    play(p) { if (p != null) a.currentTime = p; a.volume = volGain(); a.play().catch(() => {}); E.on = true; mxUi(); mxLoop(); }, pause() { a.pause(); E.on = false; mxUi(); },
    seek(p) { a.currentTime = mxClamp(p, 0, E.len - .02); mxPaint(); }, rate(r) { a.playbackRate = r; const v = mxQ('.mx-scr video'); if (v) v.playbackRate = r; }, live() {}, redo() {}, stop() { a.pause(); E.on = false; a.removeAttribute('src'); }};
  await new Promise(r => { a.onloadedmetadata = r; a.onerror = r; setTimeout(r, 2500); }); if (m.b && !m.snd) { E.ta = m.a || 0; E.tb = m.b; a.currentTime = E.ta; }
  return E;
}
async function mxRender() {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(MX.len * sr), sr), L = mxLim(oc); L.connect(oc.destination);
  MX.T.forEach(t => { if (t.buf && mxGain(t)) mxNode(oc, t, L, 0, 0, MX.len); }); return mxWav(await oc.startRendering());
}
function mxWav(b) {
  const n = b.length, c = b.numberOfChannels, B = new DataView(new ArrayBuffer(44 + n * c * 2)), W = (p, s) => [...s].forEach((x, i) => B.setUint8(p + i, x.charCodeAt(0))), D = Array.from({length: c}, (_, i) => b.getChannelData(i));
  W(0, 'RIFF'); B.setUint32(4, 36 + n * c * 2, true); W(8, 'WAVEfmt '); B.setUint32(16, 16, true); B.setUint16(20, 1, true); B.setUint16(22, c, true); B.setUint32(24, b.sampleRate, true); B.setUint32(28, b.sampleRate * c * 2, true); B.setUint16(32, c * 2, true); B.setUint16(34, 16, true); W(36, 'data'); B.setUint32(40, n * c * 2, true);
  for (let i = 0, p = 44; i < n; i++) for (let q = 0; q < c; q++, p += 2) B.setInt16(p, mxClamp(D[q][i], -1, 1) * 32767, true); return new Blob([B], {type: 'audio/wav'});
}

/* ── la scène ── */
const MX_FD = '#543070';   // « tel quel » : le fond uni, dans la couleur de Médi
const MX_HZ = .5;   // où commence le sol
function mxScene(host, o = {}) {
  host.classList.add('mx-sc'); host.innerHTML = '<div class="mx-dec"></div><div class="mx-scr"></div><div class="mx-fl"><i></i><i></i><i></i><b class="f">fort</b><b class="d">doux</b></div><div class="mx-ms"></div>';
  const S = {host, o, d: null, el: [],
    decor(k) { if (S.d === k) return; S.d = k; const D = tmDecor(MX_DOSE[k].d), w = document.createElement('div'); w.className = 'pl'; w.style.background = k ? D.sol : MX_FD; w.innerHTML = `<img src="${D.loin}" alt=""><img src="${D.milieu}" alt="">`; const h = host.querySelector('.mx-dec'); h.appendChild(w); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('v'))); setTimeout(() => { while (h.children.length > 1 && h.firstChild !== w) h.firstChild.remove(); }, 700); S.fit(); },
    screen(url, big) { const h = host.querySelector('.mx-scr'); host.classList.toggle('vid', !!url); host.classList.toggle('big', !!big); if (url && h.dataset.u !== url) { h.dataset.u = url; h.innerHTML = `<video src="${url}" muted loop playsinline preload="auto"></video>`; } if (!url) { h.innerHTML = ''; h.dataset.u = ''; } S.fit(); },
    musos() { const h = host.querySelector('.mx-ms'); h.innerHTML = MX.T.map((t, i) => `<div class="mx-mu${t.live ? ' live' : ''}" data-i="${i}" ${o.tap ? `role="button" tabindex="0" aria-label="${esc(t.n)} : glisser pour le volume, toucher pour ses réglages"` : ''}><span class="po" style="--c:${t.col}"></span><span class="co">${mxMus(t.k, t.col)}</span>${o.tap ? `<span class="na">${esc(t.n)}</span>` : ''}</div>`).join('') + (o.tap && MX.T.length < MX_MAX && !MX.rec ? `<button type="button" class="mx-add" onclick="mxAddOpen()" aria-label="Ajouter une voix, une guitare ou une prise"><svg viewBox="-40 -14 290 250" aria-hidden="true"><path d="${MEDI_BODY}" transform="rotate(-10 100 214)"/><path class="p" d="M98 62v64M66 94h64"/></svg><span>Ajouter</span></button>` : ''); S.el = [...h.querySelectorAll('.mx-mu')]; S.fit(); },
    fit() {
      const W = host.clientWidth, H = host.clientHeight; if (!W || !H) return; S.W = W; S.H = H; const hz = o.hz || MX_HZ, s = Math.max(W / 400, H * (1 - hz) / 236, H * hz / 432);
      host.querySelectorAll('.mx-dec img').forEach(i => { i.style.cssText = `width:${480 * s}px;left:${W / 2 - 240 * s}px;top:${H * hz - 432 * s}px`; });
      S.u = o.u || Math.min(MX.T.length > 1 || o.tap ? 138 : 190, W * .46, H * (MX.T.length > 1 ? .28 : .42)); MX.T.forEach((t, i) => S.put(i)); const a = host.querySelector('.mx-add'); if (a) { const far = x => Math.min(...MX.T.map(t => Math.hypot(S.x(t) / W - x, (t.vol - .3) * .3))), x = [.86, .14, .7, .5, .3].reduce((a, b) => far(b) > far(a) + .02 ? b : a); const plein = MX.T.length > 2; a.classList.toggle('ql', plein); S.pose(a, (plein ? (x < .3 ? .1 : x > .8 ? .9 : x) : x) * W, plein ? 0 : .3); }
    },
    x: t => S.W * (.5 + t.pan / 1.8 * .8), y: v => { const a = S.H * ((o.hz || MX_HZ) + .1); return a + v * (S.H - (o.tap ? 44 : S.H * .05) - a); },
    pose(e, x, v) { const k = .62 + v * .62, w = S.u * k; e.style.width = w + 'px'; e.style.transform = `translate(${x - w / 2}px,${S.y(v)}px) translateY(-100%)`; e.style.zIndex = Math.round(v * 100) + 1; },
    put(i) { const t = MX.T[i], e = S.el[i]; if (!e) return; S.pose(e, S.x(t), t.vol); e.classList.toggle('mu', !!t.mute || t.vol < .04); },
    paint(p, on) { MX.T.forEach((t, i) => { const e = S.el[i]; if (!e) return; const v = on ? (t.live ? t.lv || 0 : mxAt(t, p)) : 0, c = e.children; c[1].style.transform = `translateY(${(-v * 9).toFixed(1)}%) scale(${(1 + v * .05).toFixed(3)},${(1 - v * .03).toFixed(3)}) rotate(${((i % 2 ? -1 : 1) * v * 5).toFixed(1)}deg)`; c[0].style.transform = `scale(${(.75 + v * .6).toFixed(2)})`; e.classList.toggle('jo', v > .1); }); const vd = host.querySelector('.mx-scr video'); if (vd && vd.readyState) { if (on && vd.paused) vd.play().catch(() => {}); if (!on && !vd.paused) vd.pause(); const D = vd.duration; if (D && isFinite(D)) { const q = p % D; if (Math.abs(vd.currentTime - q) > .35 && Math.abs(vd.currentTime - q) < D - .35) vd.currentTime = q; } } }};
  if (o.tap) mxDrag(host, S);
  S.ro = new ResizeObserver(() => S.fit()); S.ro.observe(host); return S;
}
// un musicien se déplace au doigt : devant = fort, à gauche = dans l'oreille gauche ; un simple toucher ouvre sa bulle
function mxDrag(host, S) {
  let g = null;
  host.addEventListener('pointerdown', e => { const m = e.target.closest('.mx-mu'); if (!m) { if (!e.target.closest('.mx-bu,.mx-add')) mxBu(); return; } if (MX.rec || MX.pg === 'emb') return; const i = +m.dataset.i, t = MX.T[i]; g = {i, t, m, x: e.clientX, y: e.clientY, ox: S.x(t), oy: S.y(t.vol), go: false}; try { host.setPointerCapture(e.pointerId); } catch (_) {} });
  host.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.go) { if (Math.hypot(dx, dy) < 7) return; g.go = true; mxBu(); host.classList.add('dr'); g.m.classList.add('pr'); }
    const y0 = S.y(0), y1 = S.y(1); g.t.vol = mxClamp((g.oy + dy - y0) / (y1 - y0), 0, 1); g.t.pan = mxClamp(((g.ox + dx) / S.W - .5) / .8 * 1.8, -.9, .9); if (Math.abs(g.t.pan) < .06) g.t.pan = 0; if (g.t.mute) { g.t.mute = false; } S.put(g.i); MX.eng.live(g.t);
    const na = g.m.querySelector('.na'); if (na) na.textContent = mxSay(g.t); mxBandVol(g.i); });
  const up = () => { if (!g) return; const q = g; g = null; host.classList.remove('dr'); q.m.classList.remove('pr'); if (q.go) { MX.dirty = true; const na = q.m.querySelector('.na'); if (na) na.textContent = q.t.n; } else mxBu(q.i); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('keydown', e => { const m = e.target.closest && e.target.closest('.mx-mu'); if (!m) return; const i = +m.dataset.i, t = MX.T[i], K = {ArrowUp: ['vol', -.06], ArrowDown: ['vol', .06], ArrowLeft: ['pan', -.1], ArrowRight: ['pan', .1]}[e.key]; if (e.key === 'Enter') return mxBu(i); if (!K) return; e.preventDefault(); t[K[0]] = mxClamp(t[K[0]] + K[1], K[0] === 'vol' ? 0 : -.9, K[0] === 'vol' ? 1 : .9); S.put(i); MX.eng.live(t); });
}
const mxSay = t => (t.vol < .04 ? 'muet' : t.vol < .3 ? 'doux' : t.vol < .55 ? 'derrière' : t.vol < .75 ? 'normal' : 'fort') + (Math.abs(t.pan) < .15 ? '' : t.pan < 0 ? ', à gauche' : ', à droite');
// la bulle d'un musicien
function mxBu(i) {
  const h = $('mx'); if (!h) return; h.querySelectorAll('.mx-bu').forEach(x => x.remove()); h.querySelectorAll('.mx-mu.se,.mx-rw.se').forEach(x => x.classList.remove('se')); MX.sel = -1; if (i == null) return;
  const t = MX.T[i], sh = MX.T.length > 1 && t.buf.duration < MX.len * .8; MX.sel = i;
  const b = document.createElement('div'); b.className = 'mx-bu'; b.innerHTML = `<b>${esc(t.n)}</b><div><button type="button" onclick="mxMute(${i})">${mxI(t.mute ? 'son' : 'mute')}<span>${t.mute ? 'Remettre' : 'Couper'}</span></button><button type="button" onclick="mxEmb(${i})">${mxI('bell')}<span>Embellir</span></button>${sh || t.loop ? `<button type="button" class="${t.loop ? 'on' : ''}" aria-pressed="${!!t.loop}" onclick="mxLoopT(${i})">${mxI('loop')}<span>En boucle</span></button>` : ''}${i ? `<button type="button" onclick="mxDel(${i})">${mxI('trash')}<span>Retirer</span></button>` : ''}</div>`;
  const host = MX.view === 'scene' ? mxQ('.mx-top') : mxQ('.mx-tr'), m = host.querySelector(MX.view === 'scene' ? `.mx-mu[data-i="${i}"]` : `.mx-rw[data-i="${i}"]`); m.classList.add('se'); host.appendChild(b);
  const H = host.getBoundingClientRect(), S = MX.sc, q = MX.view === 'scene' && S.u * (.62 + t.vol * .62), r = q ? {left: H.left + S.x(t) - q / 2, width: q, top: H.top + S.y(t.vol) - q * .9, bottom: H.top + S.y(t.vol) + 26} : m.getBoundingClientRect(), w = b.offsetWidth, hh = b.offsetHeight, cx = r.left - H.left + Math.min(r.width / 2, 60), x = mxClamp(cx - w / 2, 10, H.width - w - 10); let y = r.top - H.top - hh - 6; if (y < 64) { y = MX.view === 'scene' ? Math.min(r.bottom - H.top + 8, H.height - hh - 8) : r.bottom - H.top + 4; b.classList.add('ba'); }
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ax', mxClamp(cx - x, 20, w - 20) + 'px');
}
function mxMute(i) { const t = MX.T[i]; t.mute = !t.mute; if (!t.mute && t.vol < .04) t.vol = .5; MX.dirty = true; MX.eng.live(t); if (MX.sc) MX.sc.put(i); mxBandVol(i); mxBu(); }
function mxLoopT(i) { const t = MX.T[i]; t.loop = !t.loop; MX.dirty = true; mxBu(); mxBands(); MX.eng.redo(); }
function mxDel(i) { const t = MX.T[i]; MX.T.splice(i, 1); MX.dirty = true; mxBu(); MX.len = mxLen(); if (t.vid) MX.vid = ''; mxShow(MX.pg, true); MX.eng.redo(); toast(`« ${t.n} » est sorti de la scène.`, false, () => { MX.T.splice(i, 0, t); if (t.vid) MX.vid = t.vid; MX.len = mxLen(); mxShow(MX.pg, true); MX.eng.redo(); }); }

/* ── les bandes : le calage dans le temps ── */
function mxWave(t, w) {
  const D = t.buf.duration, n = Math.max(6, Math.round(w / 5)), st = t.env.length / n; let d = '';
  for (let i = 0; i < n; i++) { let v = 0; for (let j = Math.floor(i * st); j < (i + 1) * st; j++) v = Math.max(v, t.env[j] || 0); const h = Math.max(1, v * 17); d += `M${(i * 5 + 2.5).toFixed(1)} ${(20 - h).toFixed(1)}v${(h * 2).toFixed(1)}`; }
  return `<svg viewBox="0 0 ${n * 5} 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
function mxBands() {
  const h = mxQ('.mx-tr'); if (!h) return; MX.len = mxLen(); const W = h.clientWidth - (MX.view === 'scene' ? 0 : 62) || 340, L = MX.len, big = MX.view !== 'scene';
  h.classList.toggle('big', big);
  h.innerHTML = MX.T.map((t, i) => { const D = t.buf.duration, w = D / L * W, n = t.loop ? Math.ceil((L - t.off) / D) : 1, wv = mxWave(t, w);
    return `<div class="mx-rw${t.mute ? ' mu' : ''}" data-i="${i}" style="--c:${t.col}">${big ? `<button type="button" class="hd" onclick="mxBu(${i})" aria-label="${esc(t.n)}, ses réglages"><span class="co">${mxMus(t.k, t.col)}</span></button>` : ''}<div class="cl" role="slider" tabindex="0" aria-label="${esc(t.n)} : glisser pour caler" aria-valuenow="${t.off.toFixed(2)}">${Array.from({length: n}, (_, k) => `<div class="b${k ? ' g' : ''}" style="left:${(t.off + k * D) / L * 100}%;width:${D / L * 100}%"><span class="w0">${wv}</span><span class="w1">${wv}</span></div>`).join('')}${big ? `<span class="nn">${esc(t.n)}</span>` : ''}</div></div>`; }).join('')
    + (big && MX.T.length < MX_MAX ? `<button type="button" class="mx-rwa" onclick="mxAddOpen()">${mxI('plus')}Ajouter une voix, une guitare</button>` : '') + '<span class="mx-ba"><i></i></span>';
  MX.T.forEach((t, i) => mxBandVol(i)); mxPaint();
}
function mxBandVol(i) { const r = mxQ(`.mx-tr .mx-rw[data-i="${i}"]`), t = MX.T[i]; if (r) { r.style.setProperty('--v', (.25 + t.vol * .75).toFixed(2)); r.classList.toggle('mu', !!t.mute || t.vol < .04); } }
function mxBandBind(h) {   // glisser une bande = la caler (elle s'accroche doucement au temps) ; en vue « bandes », haut / bas = le volume
  let g = null;
  h.addEventListener('pointerdown', e => { const c = e.target.closest('.cl'); if (!c) return; const i = +c.parentNode.dataset.i, t = MX.T[i]; g = {i, t, c, x: e.clientX, y: e.clientY, o: t.off, v: t.vol, W: c.clientWidth, L: MX.len, k: ''}; try { h.setPointerCapture(e.pointerId); } catch (_) {} mxBu(); });
  h.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; if (!g.k) { if (Math.hypot(dx, dy) < 7) return; g.k = MX.view === 'bandes' && Math.abs(dy) > Math.abs(dx) ? 'v' : 'x'; g.c.parentNode.classList.add('dr'); }
    if (g.k === 'v') { g.t.vol = mxClamp(g.v - dy / 130, 0, 1); g.t.mute = false; mxBandVol(g.i); MX.eng.live(g.t); mxTip(g.c, mxSay({vol: g.t.vol, pan: 0})); return; }
    let o = g.o + dx / g.W * g.L; const bt = 60 / (MX.s.bpm || 90), q = Math.round(o / bt) * bt; if (Math.abs(o - q) < .07) { if (!g.ac && q !== g.o) vibre && vibre('cocher'); g.ac = 1; o = q; } else g.ac = 0; g.t.off = mxClamp(o, -g.t.buf.duration * .7, g.L * .9); const D = g.t.buf.duration; [...g.c.querySelectorAll('.b')].forEach((b, k) => { b.style.left = (g.t.off + k * D) / g.L * 100 + '%'; });
    const d = g.t.off - 0; mxTip(g.c, g.ac ? 'pile sur le temps' : Math.abs(d) < .02 ? 'au début' : (d > 0 ? '+ ' : '− ') + Math.abs(d).toFixed(2).replace('.', ',') + ' s'); });
  const up = e => { if (!g) return; const q = g; g = null; mxTip(); if (!q.k) { if (MX.view === 'bandes' && e.type === 'pointerup') { const r = q.c.getBoundingClientRect(); MX.eng.seek((e.clientX - r.left) / r.width * MX.len); } else if (e.type === 'pointerup') { const r = q.c.getBoundingClientRect(); MX.eng.seek((e.clientX - r.left) / r.width * MX.len); } return; } MX.dirty = true; q.c.parentNode.classList.remove('dr'); if (q.k === 'x') { mxBands(); MX.eng.redo(); } };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  h.addEventListener('keydown', e => { const c = e.target.closest('.cl'); if (!c || !/^Arrow/.test(e.key)) return; e.preventDefault(); const i = +c.parentNode.dataset.i, t = MX.T[i]; if (/Left|Right/.test(e.key)) t.off += e.key === 'ArrowLeft' ? -.02 : .02; else t.vol = mxClamp(t.vol + (e.key === 'ArrowUp' ? .06 : -.06), 0, 1); MX.dirty = true; mxBands(); MX.eng.redo(); mxQ(`.mx-rw[data-i="${i}"] .cl`).focus(); });
}
function mxTip(c, s) { let t = mxQ('.mx-tip'); if (!c) { if (t) t.remove(); return; } if (!t) { t = document.createElement('span'); t.className = 'mx-tip'; mxQ('.mx-tr').appendChild(t); } t.textContent = s; t.style.top = c.parentNode.offsetTop - 30 + 'px'; }

/* ── le lecteur (colonnes + bille-médiator, Médi = ▶), celui de la fiche en plus grand ── */
const mxGo = (z, lab) => `<button type="button" class="flr-go mx-go" onclick="mxToggle()" aria-label="${lab}"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(z, 'gmi')}</span><span class="bd"><svg class="ip" width="11" height="11" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.500l12 7.500-12 7.500z"/></svg><svg class="iz" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></svg></span></button>`;
const MX_N = 30;
function mxPlHTML(trim) { return `<div class="flr-way mx-pl" id="mx-pl" style="--dz:${(120 / (MX.s.bpm || 90)).toFixed(3)}s"><div class="flr-snd mx-sn" role="slider" tabindex="0" aria-label="Position dans la prise"><span class="flr-cols">${Array.from({length: MX_N}, (_, k) => `<i style="--i:${k};--j:${MX_N - 1 - k};--h:10"></i>`).join('')}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span>${trim ? '<span class="mx-ct" style="left:0"><i></i></span><span class="mx-ct r" style="left:100%"><i></i></span>' : ''}</div>${mxGo(46, 'Lire')}</div>`; }
async function mxPlFill() {
  const m = MX.m, h = mxQ('#mx-pl'); if (!h) return; let b = null; try { b = await recBuffer(m.snd || m.son || m.mediaId); } catch (e) {} if (!b || !h.isConnected) return; const [ra, rb] = mxRg(), pk = fpPeaks(b, ra, Math.min(rb, b.duration), MX_N); h.querySelectorAll('.flr-cols i').forEach((c, k) => c.style.setProperty('--h', Math.round(5 + pk[k] * 33))); MX.G = null;
}
function mxPlBind() {
  const s = mxQ('.mx-sn'); if (!s) return; let d = null;
  const at = e => { const r = s.getBoundingClientRect(); return mxClamp((e.clientX - r.left - 10) / (r.width - 20), 0, 1); };
  s.addEventListener('pointerdown', e => { try { s.setPointerCapture(e.pointerId); } catch (_) {} const X = MX.exp || MX.trim, p = at(e), L = MX.eng.len; if (X && MX.eng.k === 'file') { const a = MX.eng.ta / L, b = (MX.eng.tb || L) / L, w = 24 / s.clientWidth; if (Math.abs(p - a) < w) d = 'a'; else if (Math.abs(p - b) < w) d = 'b'; else d = 't'; } else d = 't'; mv(e); });
  const mv = e => { if (!d) return; const L = MX.eng.len, [ra, rb] = mxRg(), p = ra + at(e) * (rb - ra), E = MX.eng; if (d === 't') { const w = mxQ('#mx-pl'), v = e.movementX; w.classList.toggle('ffw', v > 0); w.classList.toggle('rew', v < 0); clearTimeout(w._t); w._t = setTimeout(() => w.classList.remove('ffw', 'rew'), 220); E.seek(p); } else { if (d === 'a') E.ta = mxClamp(p, 0, (E.tb || L) - 1); else E.tb = mxClamp(p, E.ta + 1, L); mxTrimUi(); } };
  s.addEventListener('pointermove', mv); s.addEventListener('pointerup', () => { if (d === 'a' || d === 'b') MX.eng.seek(MX.eng.ta); d = null; }); s.addEventListener('pointercancel', () => { d = null; });
  s.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); MX.eng.seek(MX.eng.now() + (e.key === 'ArrowLeft' ? -1 : 1)); } });
}
function mxTrimUi() { const E = MX.eng, L = E.len, c = document.querySelectorAll('#mx .mx-ct'); if (!c.length) return; const f = x => `calc(10px + ${x} * (100% - 20px))`; c[0].style.left = f(E.ta / L); c[1].style.left = f((E.tb || L) / L); document.querySelectorAll('#mx .mx-sn .flr-cols i').forEach((i, k) => { const q = (k + .5) / MX_N * L; i.classList.toggle('ho', q < E.ta || q > (E.tb || L)); }); const d = mxQ('.mx-du'); if (d) d.textContent = fpDur(((E.tb || L) - E.ta) / MX.spd); }
function mxPlPaint(p) {
  const w = mxQ('#mx-pl'); if (!w) return; const on = MX.eng.on, L = MX.eng.len; w.classList.toggle('on', on); w.classList.toggle('started', p > (MX.eng.ta || 0) || on);
  const sn = w.firstElementChild, cols = sn.querySelectorAll('.flr-cols i'), n = cols.length;
  if (!MX.G || MX.G.w !== sn.clientWidth) { const r = sn.getBoundingClientRect(); MX.G = {w: sn.clientWidth, L: [...cols].map(e => { const q = e.getBoundingClientRect(); return {x: q.left - r.left + q.width / 2, y: q.top - r.top}; })}; MX.lk = -1; }
  const [ra, rb] = mxRg(), a0 = (MX.eng.ta || 0) / L * n, q = mxClamp((p - ra) / (rb - ra), 0, 1) * (n - 1), k = Math.min(n - 1, Math.floor(q)), u = q - k, G = MX.G.L; if (MX.lk !== k) { MX.lk = k; cols.forEach((c, j) => c.classList.toggle('lit', j <= k && p > ra && (ra || j >= a0 - .5))); }
  const a = G[k], b = G[Math.min(k + 1, n - 1)], x = a.x + (b.x - a.x) * u; mxBall(sn.querySelector('.flr-ball'), sn.querySelector('.flr-dust'), x, a.y + (b.y - a.y) * u, p, on, 14, cols[Math.round(q)]);
  const tm = mxQ('.mx-tm'); if (tm) { const E = MX.eng, s = fpDur(p - (E.ta || 0)) + ' / ' + fpDur((E.tb || L) - (E.ta || 0)); if (tm.textContent !== s) tm.textContent = s; }
}
function mxBall(ball, dust, x, y, p, on, h, col) {
  let sx = 1, sy = 1, rot = 0; if (on) { const bt = 60 / (MX.s.bpm || 90), nb = Math.floor(p / bt), v = (p % bt) / bt; if (nb !== MX.nb) { MX.nb = nb; if (col) { col.classList.remove('land'); void col.offsetWidth; col.classList.add('land'); } if (dust) { dust.style.transform = `translate(${x - 3}px,${y - 2}px)`; dust.classList.remove('go1'); void dust.offsetWidth; dust.classList.add('go1'); } } y -= h * 4 * v * (1 - v); const q = v < .12 ? 1 - (.12 - v) * 2.2 : 1 + .08 * Math.sin(v * Math.PI); sx = 2 - q; sy = q; rot = (v - .5) * 22; }
  ball.style.transform = `translate(${x - 6}px,${y - 12}px)`; ball.firstElementChild.style.transform = `rotate(${rot}deg) scale(${sx},${sy})`;
}

/* ── tout ce qui bouge passe par ici, une fois par image ── */
function mxLoop() { if (!MX.raf) MX.raf = requestAnimationFrame(mxTick); }
function mxTick() { MX.raf = 0; if (!$('mx') || !MX.eng) return; mxPaint(); if (MX.eng.on) mxLoop(); }
function mxPaint() {
  if (!MX.eng) return; const on = MX.eng.on, p = MX.eng.now(); if (MX.sc) MX.sc.paint(p, on); mxPlPaint(p);
  const tr = mxQ('.mx-tr'); if (tr && tr.firstElementChild) { const L = MX.len, off = MX.view === 'scene' ? 0 : 62, W = tr.clientWidth - off; MX.T.forEach((t, i) => { const D = t.buf ? t.buf.duration : 1; tr.querySelectorAll(`.mx-rw[data-i="${i}"] .b`).forEach((b, k) => { b.style.setProperty('--p', mxClamp((p - t.off - k * D) / D, 0, 1) * 100 + '%'); }); }); const ba = tr.querySelector('.mx-ba'); if (ba) { mxBall(ba, null, off + p / L * W, 4, p, on, 13); ba.classList.toggle('v', on || p > 0); } if (MX.view !== 'scene') tr.querySelectorAll('.mx-rw').forEach((r, i) => { const v = on ? mxAt(MX.T[i], p) : 0; r.querySelector('.co').style.transform = `translateY(${-v * 8}%) scale(${1 + v * .06},${1 - v * .04})`; r.classList.toggle('jo', v > .1); }); }
  const t2 = mxQ('.mx-t2'); if (t2) { const s = fpDur(p) + ' / ' + fpDur(MX.eng.len); if (t2.textContent !== s) t2.textContent = s; }
  if (MX.exp) mxExpPaint(p);
}
function mxUi() { document.querySelectorAll('#mx .mx-bar,#mx .mx-pl').forEach(e => e.classList.toggle('on', !!(MX.eng && MX.eng.on))); document.querySelectorAll('#mx .mx-go').forEach(b => b.setAttribute('aria-label', MX.eng && MX.eng.on ? 'Pause' : 'Lire')); if (MX.eng && !MX.eng.on) mxPaint(); }
function mxToggle() { const E = MX.eng; if (!E) return; E.on ? E.pause() : E.play(); }

/* ── ouvrir, changer d'écran, fermer ── */
const mxTk = m => m.mix ? m.mix.map(t => Object.assign({}, t)) : [{k: 'gtr', n: m.kind === 'video' ? 'La vidéo' : 'Ta guitare', col: MX_COL.gtr, mid: m.son || m.mediaId, a: m.b ? m.a || 0 : null, b: m.b, off: 0, vol: .62, pan: 0, dose: m.emb || '', base: 1}];
async function mxOpen(id, pg) {
  const o = cofAll().find(x => x.m.id === id); if (!o) return; stopPlay(); try { fpPopClose(); } catch (e) {} mxStopAll();
  let h = $('mx'); if (!h) { h = document.createElement('div'); h.id = 'mx'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Ta prise'); document.body.appendChild(h); } document.body.classList.add('mx-on');
  Object.assign(MX, {s: o.s, m: o.m, T: mxTk(o.m), rec: null, exp: null, sel: -1, spd: 1, trim: false, dirty: false, brut: false, vid: '', back: null});
  const v = o.m.kind === 'video' ? await mediaURL(o.m.vid || o.m.mediaId) : ''; MX.vid = v; MX.T.forEach(t => { if (t.base && v && !o.m.mix) t.vid = v; });
  h.innerHTML = '<div class="mx-top"></div><div class="mx-pn"></div>'; await mxShow(pg || 'prise');
}
function mxStopAll() { if (MX.eng) { try { MX.eng.stop(); } catch (e) {} } MX.eng = null; cancelAnimationFrame(MX.raf); MX.raf = 0; if (MX.sc) { MX.sc.ro.disconnect(); MX.sc = null; } }
function mxClose() { mxStopAll(); MX.rec = null; MX.exp = null; const h = $('mx'); if (h) h.remove(); document.body.classList.remove('mx-on'); try { if (curView === 'sheet' && MX.s && !cofIsBox(MX.s)) viewSheet(MX.s.id); else if (curView === 'cof') cofRender(); } catch (e) {} }
async function mxShow(pg, same) {
  const tok = ++MX.tok, was = MX.eng, p0 = was ? was.now() : 0, on0 = was && was.on; const file = pg === 'prise' || pg === 'exp';
  if (!same || !MX.sc) { if (MX.eng) { MX.eng.stop(); MX.eng = null; } }
  MX.pg = pg; const h = $('mx'); h.className = 'p-' + pg + (MX.view === 'bandes' && pg === 'mix' ? ' vb' : '');
  if (!file) { h.classList.add('at'); await Promise.all(MX.T.map(mxLoad)); h.classList.remove('at'); if (tok !== MX.tok) return; MX.len = mxLen(); if (!MX.eng) { MX.eng = mxEngMix(); MX.eng.p = Math.min(p0, MX.len - .1); } }
  else { MX.eng = await mxEngFile(MX.m); if (tok !== MX.tok) return; MX.eng.rate(MX.spd); Promise.all(MX.T.map(mxLoad)).catch(() => {}); if (p0) MX.eng.a.currentTime = Math.min(p0, MX.eng.len - .1); }
  MX.G = null; ({prise: mxPrise, mix: mxMix, emb: mxEmbP, exp: mxExp, rec: mxRecP})[pg](); if (on0 && !file) MX.eng.play(); mxPaint();
}
const mxHead = (t, r) => `<div class="mx-hd"><button type="button" class="mx-rd" onclick="mxBack()" aria-label="Retour">${mxI('back')}</button>${t ? `<b>${t}</b>` : '<b></b>'}${r || '<span class="mx-rd vide"></span>'}</div>`;
function mxStage(head, o) { const top = mxQ('.mx-top'); if (MX.sc && MX.sc.key === o.key) { mxQ('.mx-hd').outerHTML = head; MX.sc.musos(); return; } if (MX.sc) { MX.sc.ro.disconnect(); } top.innerHTML = '<div class="mx-st"></div>' + head; MX.sc = mxScene(top.firstElementChild, o); MX.sc.key = o.key; MX.sc.musos(); }
const mxDoseAll = () => { const d = MX.T.map(t => t.dose || ''); return d.find(Boolean) && d.every(x => x === d[0]) ? d[0] : d[0] || ''; };
function mxBack() {
  mxBu(); if (mxQ('.mx-ov')) return mxOvX();
  if (MX.trim) return mxTrimX(); if (MX.pg === 'rec') return mxRecX(); if (MX.pg === 'emb') return mxEmbX(); if (MX.pg === 'exp') { MX.exp = null; return mxShow('prise'); }
  if (MX.pg === 'mix') { if (!MX.dirty) return mxOut(); MX.eng.on && MX.eng.pause(); return mxAsk('Ton mix n’est pas gardé. Tu le laisses ?', [['Continuer', 'mxOvX()'], ['Le laisser', 'mxOvX();mxOut()', 1]]); }
  mxClose();
}
function mxOut() { MX.T = mxTk(MX.m); MX.dirty = false; if (MX.m.kind === 'video') MX.T.forEach(t => { if (t.base && !MX.m.mix) t.vid = MX.vid; }); else MX.vid = ''; mxShow('prise'); }
if (typeof NAVX !== 'undefined') NAVX.unshift(['#mx', () => mxBack()]);
// Médi demande, en bas
function mxAsk(t, B, cls) { mxOvX(); const o = document.createElement('div'); o.className = 'mx-ov ' + (cls || ''); o.innerHTML = `<div class="mx-ask">${mediSVG('curieuse', {size: 58, anim: 'blink'})}<div class="bu"><p>${t}</p></div><div class="bt">${B.map(b => `<button type="button" class="${b[2] ? 'k' : ''}" onclick="${b[1]}">${b[0]}</button>`).join('')}</div></div>`; o.onclick = e => { if (e.target === o) mxOvX(); }; $('mx').appendChild(o); }
function mxOvX() { document.querySelectorAll('#mx .mx-ov').forEach(x => x.remove()); }
function mxNeed(t) { mxAsk(t, [['Plus tard', 'mxOvX()'], ['Voir Médi+', 'mxOvX();mxPlusGo()', 1]]); }
function mxPlusGo() { if (MX.eng && MX.eng.on) MX.eng.pause(); plsP2(); }

/* ── 1. la prise ── */
function mxPrise() {
  const m = MX.m, s = MX.s, v = m.kind === 'video', mix = !!m.mix;
  mxStage(mxHead('', `<button type="button" class="mx-rd" onclick="mxMenu()" aria-label="Rogner, sa fiche, supprimer">${mxI('dots')}</button>`), {key: 'pr', hz: .56}); MX.sc.decor(m.emb || (mix ? mxDoseAll() : '')); MX.sc.screen(MX.vid, !mix && v); mxQ('.mx-st').classList.toggle('solo', v && !mix);
  const n = MX.T.length, mu = MX.T.map(t => t.n.toLowerCase());
  mxQ('.mx-pn').innerHTML = `<div class="mx-ti"><div><button type="button" class="nm" onclick="mxName()"><b>${esc(m.name)}</b>${l1cIc('edit')}</button><small>${esc([cofIsBox(s) ? '' : s.title, fpDate(m.at)].filter(Boolean).join(' · '))} · <span class="mx-tm">0:00 / ${fpDur(m.dur)}</span></small></div></div>
    ${mxPlHTML(MX.trim)}
    ${MX.trim ? `<p class="mx-ds">Tire les bords orange : tu gardes ce qui est entre les deux. <b class="mx-du"></b></p><div class="mx-bt"><button type="button" onclick="mxTrimX()">Annuler</button><button type="button" class="k" onclick="mxTrimOk()">Terminé</button></div>` : `<div class="mx-vi">${mxI('vit')}<span class="ra"><input type="range" min="50" max="120" step="5" value="${Math.round(MX.spd * 100)}" aria-label="Vitesse" oninput="mxSpd(this.value)"></span><output>${mxSpdL()}</output></div>
    <div class="mx-ac"><button type="button" class="w" onclick="${mix ? "mxShow('mix')" : 'mxAddOpen()'}"><span class="du">${mix ? MX.T.slice(0, 3).map(t => mxMus(t.k, t.col)).join('') : mxMus('voix', MX_COL.voix) + mxMus('riff', MX_COL.riff)}</span><span class="tx"><b>${mix ? 'Rouvrir le mix' : 'Chanter ou jouer dessus'}</b><small>${mix ? esc(mu.join(', ')).replace(/^./, c => c.toUpperCase()) : 'Une voix, une guitare, une prise'}</small></span></button>
      <button type="button" onclick="mxEmb(-1)">${mxI('bell')}<b>Embellir</b><small>${MX_DOSE[m.emb || mxDoseAll()].n}</small></button><button type="button" onclick="mxExpGo()">${mxI('share')}<b>Partager</b><small>Vidéo ou son</small></button></div>`}`;
  mxTrimUi(); mxPlFill(); mxPlBind(); mxSpdFill();
}
const mxSpdL = () => MX.s.bpm ? Math.round(MX.s.bpm * MX.spd) + ' bpm' : Math.round(MX.spd * 100) + ' %';
function mxSpd(v) { v = Math.abs(v - 100) < 4 ? 100 : +v; MX.spd = v / 100; if (MX.eng.rate) MX.eng.rate(MX.spd); document.querySelectorAll('#mx .mx-vi output').forEach(o => { o.textContent = mxSpdL(); }); mxSpdFill(); mxTrimUi(); }
function mxSpdFill() { const r = mxQ('.mx-vi input'); if (r) r.parentNode.style.setProperty('--f', (MX.spd * 100 - 50) / 70 * 100 + '%'); }
function mxName() { const b = mxQ('.mx-ti .nm'), i = document.createElement('input'); i.value = MX.m.name; i.maxLength = 40; i.enterKeyHint = 'done'; i.setAttribute('aria-label', 'Le nom de cette prise'); b.replaceWith(i); i.focus(); i.select(); let ok = 0; const fin = () => { if (ok++) return; MX.m.name = i.value.trim() || MX.m.name; mxSaveS(); mxShow('prise'); }; i.onblur = fin; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; }
async function mxSaveS() { if (cofIsBox(MX.s)) cofSave(); else { MX.s.updatedAt = Date.now(); await DB.put('sheets', clone(MX.s)); } }
function mxMenu() {
  mxOvX(); const o = document.createElement("div"), b = [['cut', 'Rogner', 'mxTrimGo()'], ...(cofIsBox(MX.s) ? [] : [['sheet', 'Sa fiche', 'mxClose()']]), ['trash', 'Supprimer', 'mxDelTake()']]; o.className = 'mx-ov me'; o.innerHTML = `<div class="mx-men">${b.map(x => `<button type="button" onclick="${x[2]}">${mxI(x[0])}${x[1]}</button>`).join('')}</div>`; o.onclick = e => { if (e.target === o) mxOvX(); }; $('mx').appendChild(o);
}
function mxTrimGo() { mxOvX(); if (MX.m.mix) return toast('Rouvre le mix pour rogner une de ses prises.'); MX.trim = true; const s = MX.m.snd; delete MX.m.snd; mxShow('prise').then(() => { MX.m.snd = s; if (!s) delete MX.m.snd; }); }
function mxTrimX() { MX.trim = false; mxShow('prise'); }
async function mxTrimOk() { const E = MX.eng, m = MX.m, L = E.len; E.on && E.pause(); if (E.ta > .05 || (E.tb && E.tb < L - .05)) { m.a = E.ta; m.b = E.tb || L; m.dur = m.b - m.a; } else { delete m.a; delete m.b; m.dur = L; } MX.trim = false; MX.T = mxTk(m); MX.T.forEach(t => { t.vid = MX.vid || undefined; }); if (m.emb) { await Promise.all(MX.T.map(mxLoad)); await mxDoseSave(m.emb); } await mxSaveS(); await mxShow('prise'); toast('C’est rogné. Tu peux toujours revenir en arrière.'); }
function mxDelTake() { mxAsk(`Tu supprimes « ${esc(MX.m.name)} » ?${MX.m.mix ? ' Les prises d’origine restent.' : ''}`, [['Garder', 'mxOvX()'], ['Supprimer', 'mxDelGo()', 1]]); }
async function mxDelGo() { const s = MX.s, i = s.media.indexOf(MX.m); if (i >= 0) s.media.splice(i, 1); await mxSaveS(); mxClose(); toast('Prise supprimée.'); }

/* ── 2. ajouter un musicien ── */
function mxAddOpen() {
  mxBu(); if (MX.eng && MX.eng.on) MX.eng.pause(); if (MX.T.length >= MX_MAX) return toast('Quatre musiciens, la scène est pleine.');
  if (MX.T.length >= 2 && !mxPlus()) return mxNeed('Deux sur scène, c’est gratuit. À trois ou quatre, c’est dans Médi+.');
  mxOvX(); const o = document.createElement('div'); o.className = 'mx-ov sh'; o.innerHTML = `<div class="mx-sh" role="dialog" aria-label="Ajouter"><i class="gr"></i><h3>Qui monte sur scène ?</h3>
    <button type="button" onclick="mxRecGo('voix')">${mxMus('voix', MX_COL.voix)}<span><b>Ta voix</b><small>Tu chantes pendant que ta guitare joue</small></span></button>
    <button type="button" onclick="mxRecGo('riff')">${mxMus('riff', MX_COL.riff)}<span><b>Une autre guitare</b><small>Un solo, un arpège, une deuxième rythmique</small></span></button>
    <button type="button" onclick="mxPick()"><span class="pi">${mxPile()}</span><span><b>Une prise déjà faite</b><small>Un riff, une vidéo, un fichier de ton téléphone</small></span></button></div>`; o.onclick = e => { if (e.target === o) mxOvX(); }; $('mx').appendChild(o); mxSwipe(o.firstElementChild);
}
const mxPile = () => [2, 1, 0].map(i => `<i style="--k:${i};background:${['#ff8a2a', '#7fe0c0', '#b9a7ff'][i]}"></i>`).join('');
function mxSwipe(el) { let y = null; el.addEventListener('pointerdown', e => { if (e.target.closest('button,input') || el.scrollTop > 0) return; y = e.clientY; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (y != null) el.style.transform = `translateY(${Math.max(0, e.clientY - y)}px)`; }); el.addEventListener('pointerup', e => { if (y == null) return; const d = e.clientY - y; y = null; if (d > 70) mxOvX(); else el.style.transform = ''; }); }
async function mxPick() {
  mxOvX(); const L = cofAll().filter(o => o.m.id !== MX.m.id && !o.m.mix && !(MX.vid && o.m.kind === 'video')); MX.pk = L; const o = document.createElement('div'); o.className = 'mx-ov sh';
  o.innerHTML = `<div class="mx-sh li" role="dialog" aria-label="Une prise déjà faite"><i class="gr"></i><h3>Laquelle vient jouer ?</h3><div class="ls">${L.map((x, i) => `<div class="r"><button type="button" class="ec" onclick="mxPrev(${i},this)" aria-label="Écouter ${esc(x.m.name)}">${flrMi(34, 'gmi')}<span class="bd"><svg width="9" height="9" viewBox="0 0 24 24"><path class="ip" d="M8 4.500l12 7.500-12 7.500z"/><path class="iz" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></span></button><button type="button" class="tx" onclick="mxPicked(${i})"><b>${esc(x.m.name)}</b><small>${esc(cofIsBox(x.s) ? 'sans fiche' : x.s.title)} · ${x.m.kind === 'video' ? 'vidéo · ' : ''}${fpDur(x.m.dur)}</small></button><button type="button" class="mt" onclick="mxPicked(${i})">Ajouter</button></div>`).join('')}</div><button type="button" class="im" onclick="mxOvX();toast('Ici s’ouvrent les fichiers de ton téléphone, comme aujourd’hui.')">${mxI('plus')}Importer de mon téléphone</button></div>`; o.onclick = e => { if (e.target === o) { mxPrevX(); mxOvX(); } }; $('mx').appendChild(o); mxSwipe(o.firstElementChild);
}
async function mxPrev(i, b) { const was = b.classList.contains('on'); mxPrevX(); if (was) return; const m = MX.pk[i].m, a = MX.pa = new Audio(await mediaURL(m.son || m.mediaId)); a.volume = volGain(); a.onended = mxPrevX; b.classList.add('on'); a.play().catch(() => {}); }
function mxPrevX() { if (MX.pa) { MX.pa.pause(); MX.pa = null; } document.querySelectorAll('#mx .ec.on').forEach(b => b.classList.remove('on')); }
function mxPicked(i) { mxPrevX(); const x = MX.pk[i]; if (x.m.kind === 'video') return mxAsk(`« ${esc(x.m.name)} » passe à l’écran. On entend aussi son son ?`, [['Juste l’image', `mxPut(${i},1)`], ['Avec son son', `mxPut(${i})`, 1]]); mxPut(i); }
async function mxPut(i, mu) {
  mxOvX(); const {m} = MX.pk[i], v = m.kind === 'video', col = MX.T.some(t => t.col === MX_COL.riff) ? MX_COL.autre : MX_COL.riff, k = v ? 'gtr' : MX.T.some(t => t.k === 'riff') ? 'autre' : 'riff';
  const t = {k, n: m.name, col: v ? '#ff9d7a' : col, mid: m.son || m.mediaId, off: 0, vol: .5, pan: mxSide(), dose: '', mute: !!mu}; if (v) { t.vid = MX.vid = await mediaURL(m.mediaId); MX.vm = m.mediaId; }
  await mxLoad(t); if (t.buf.duration < mxLen() * .8) t.loop = true; MX.T.push(t); MX.dirty = true; await mxShow('mix', MX.pg === 'mix'); MX.eng.play(0); mxPop(MX.T.length - 1); toast(t.loop ? 'Il est court, je le fais tourner en boucle.' : 'Avance-le pour l’entendre plus fort.');
}
const mxSide = () => [.62, -.62, .3, -.3, 0].find(x => !MX.T.some(t => Math.abs(t.pan - x) < .28)) || 0;
function mxPop(i) { const e = MX.sc && MX.sc.el[i]; if (e) { e.classList.add('ent'); setTimeout(() => e.classList.remove('ent'), 700); } }

/* ── 3. enregistrer par-dessus ── */
async function mxRecGo(k) { mxOvX(); if (!MX.dirty) MX.dirty = MX.T.length > 1; MX.rec = {k, st: 'pret'}; const t = {k, n: k === 'voix' ? 'Ta voix' : 'Ta 2e guitare', col: MX_COL[k], mid: '', off: 0, vol: .78, pan: 0, dose: '', live: 1, lv: 0}; MX.rec.T0 = MX.T.map(x => [x, x.vol, x.pan]); const n = MX.T.length; MX.T.forEach((x, i) => { x.vo = x.vol; x.pa = x.pan; x.vol = x.vol * .3; x.pan = n > 1 ? -.6 + 1.2 * i / (n - 1) : -.55; }); MX.T.push(t); MX.rec.t = t; MX.view0 = MX.view; await mxShow('rec', false); }
function mxRecP() {
  const R = MX.rec, sg = !cofIsBox(MX.s) && MX.s.parts && MX.s.parts[0] ? MX.s.parts[0].chords.slice(0, 5) : [];
  mxStage(mxHead(R.k === 'voix' ? 'Ta voix' : 'Une autre guitare'), {key: 'rec'}); MX.sc.decor(mxDoseAll()); MX.sc.screen(MX.vid, false); mxQ('.mx-st').classList.remove('solo');
  mxQ('.mx-pn').innerHTML = `${sg.length ? `<div class="mx-cho">${sg.map(c => `<span><b>${esc(c.name || '')}</b>${chordSVG(c, {})}</span>`).join('')}</div>` : ''}<div class="mx-rz"></div>`; mxRecUi();
}
function mxRecUi() {
  const R = MX.rec, z = mxQ('.mx-rz'); if (!z || !R) return; $('mx').dataset.r = R.st;
  if (R.st === 'pret') z.innerHTML = `<div class="mx-ec">${MX_CASQ}<p>Mets tes écouteurs, sinon ta guitare repasse dans le micro.</p></div><button type="button" class="mx-rb" onclick="mxRecStart()" aria-label="Enregistrer">${MX_REC}</button><p class="su">Touche, je compte 4 temps.</p>`;
  if (R.st === 'compte') z.innerHTML = `<div class="mx-lv"><span></span></div><button type="button" class="mx-rb go" onclick="mxRecX()" aria-label="Arrêter">${MX_REC}</button><p class="su">Prépare-toi…</p>`;
  if (R.st === 'rec') z.innerHTML = `<div class="mx-lv" style="--c:${R.t.col}"><svg viewBox="0 0 320 40" preserveAspectRatio="none"><path/></svg><span></span></div><button type="button" class="mx-rb go" onclick="mxRecStop()" aria-label="Arrêter">${MX_REC}</button><p class="su"><b class="mx-t2">0:00</b></p>`;
  if (R.st === 'fin') z.innerHTML = `<div class="mx-bar">${mxGo(50, 'Lire')}<p>${R.k === 'voix' ? 'Vous voilà deux.' : 'Ça sonne à plusieurs.'} On garde ?</p></div><div class="mx-bt"><button type="button" onclick="mxRecAgain()">Refaire</button><button type="button" class="k" onclick="mxRecKeep()">Garder</button></div>`;
}
const MX_REC = `<svg viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path d="${MEDI_BODY}" fill="#f6f1ea"/></g><rect class="rd" x="58" y="52" width="80" height="80" rx="40" fill="#ff6b66"/></svg>`;
const MX_CASQ = '<svg class="cas" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 15v-2.500a7.500 7.500 0 0115 0V15"/><rect x="3" y="13.500" width="4.500" height="7" rx="2.200"/><rect x="16.500" y="13.500" width="4.500" height="7" rx="2.200"/></svg>';
async function mxRecStart() {
  const R = MX.rec; if (!R || R.st !== 'pret') return; R.st = 'compte'; mxRecUi(); const src = R.src = await mxMic(R.k); if (MX.rec !== R || R.st !== 'compte') return;
  const ac = audio(); await ac.resume().catch(() => {}); const bt = 60 / (MX.s.bpm || 90), st = mxQ('.mx-st');
  for (let k = 1; k <= 4; k++) { if (MX.rec !== R || R.st !== 'compte') return; click(ac.currentTime + .01, k === 1); R.t.lv = .9; MX.sc.paint(0, true); setTimeout(() => { R.t.lv = 0; if (MX.rec === R && R.st === 'compte') MX.sc.paint(0, true); }, 160); st.insertAdjacentHTML('beforeend', `<span class="mx-n" style="--x:${k % 2 ? -46 : 46}px">${k}</span>`); await new Promise(r => setTimeout(r, bt * 1000)); }
  if (MX.rec !== R || R.st !== 'compte') return; st.querySelectorAll('.mx-n').forEach(x => x.remove()); R.st = 'rec'; mxRecUi(); R.e = mxEnv(src); R.pts = []; MX.eng.end = () => { MX.eng.end = null; mxRecStop(); }; MX.eng.play(0);
  const p = mxQ('.mx-lv path'), W = 320, it = () => { if (MX.rec !== R || R.st !== 'rec') return; const q = MX.eng.now(); R.t.lv = R.e[Math.floor(q * 40)] || 0; const n = Math.floor(q / MX.len * W / 5); while (R.pts.length <= n) R.pts.push(R.t.lv); if (R.t.lv > R.pts[n]) R.pts[n] = R.t.lv; p.setAttribute('d', R.pts.map((v, i) => { const h = Math.max(1, v * 17); return `M${i * 5 + 2.5} ${20 - h}v${h * 2}`; }).join('')); R.raf = requestAnimationFrame(it); }; it();
}
function mxRecStop() {
  const R = MX.rec; if (!R || R.st !== 'rec') return; const d = Math.max(1, Math.min(MX.eng.now() || MX.len, R.src.duration)) || R.src.duration, z = MX.eng.p === 0 && !MX.eng.on ? R.src.duration : d; MX.eng.end = null; MX.eng.stop();
  const n = Math.floor(Math.min(z, R.src.duration) * R.src.sampleRate), b = audio().createBuffer(1, n, R.src.sampleRate); b.copyToChannel(R.src.getChannelData(0).subarray(0, n), 0); const id = 'mx' + uid(); recBuf[id] = b; Object.assign(R.t, {buf: b, env: null, mid: id, live: 0, lv: 0}); mxLoad(R.t);
  MX.T.forEach(t => { if (t.vo != null) { t.vol = t.vo; t.pan = t.pa; } }); R.t.vol = .72; R.t.pan = MX.T.length > 2 ? mxSide() : .45; if (MX.T.length === 2) MX.T[0].pan = -.4; R.st = 'fin'; mxRecUi(); MX.sc.musos(); mxQ('.mx-st').classList.add('ens'); MX.eng.p = 0; MX.eng.play(0);
}
function mxRecAgain() { const R = MX.rec; MX.eng.stop(); MX.eng.p = 0; Object.assign(R.t, {buf: null, env: null, live: 1, vol: .78, pan: 0}); const n = MX.T.length - 1; MX.T.forEach((x, i) => { if (x !== R.t) { x.vo = x.vol; x.pa = x.pan; x.vol *= .3; x.pan = n > 1 ? -.6 + 1.2 * i / (n - 1) : -.55; } }); R.st = 'pret'; MX.sc.musos(); mxRecUi(); }
async function mxRecKeep() { const R = MX.rec; MX.T.forEach(t => { delete t.vo; delete t.pa; }); await DB.put('media', {id: R.t.mid, blob: mxWav(R.t.buf), type: 'audio/wav'}); MX.rec = null; MX.dirty = true; await mxShow('mix'); MX.eng.play(0); if (!MX.vuCale) { MX.vuCale = 1; toast('Pas pile ensemble ? Glisse sa bande, en bas.'); } }
function mxRecX() {
  const R = MX.rec; if (!R) return; if (R.st === 'fin' || R.st === 'rec') { if (MX.eng.on && R.st === 'fin') MX.eng.pause(); if (R.st === 'rec') mxRecStop(); return mxAsk('Tu laisses cet enregistrement ? Rien ne sera gardé.', [['Rester', 'mxOvX()'], ['Le laisser', 'mxOvX();mxRecQ()', 1]]); } mxRecQ();
}
function mxRecQ() { const R = MX.rec; MX.rec = null; MX.eng.stop(); MX.T = MX.T.filter(t => t !== R.t); MX.T.forEach(t => { if (t.vo != null) { t.vol = t.vo; t.pan = t.pa; delete t.vo; delete t.pa; } }); R.T0.forEach(([x, v, p]) => { x.vol = v; x.pan = p; }); if (MX.T.length > 1) mxShow('mix'); else mxShow('prise'); }

/* ── 4. le mix : A la scène, B les bandes ── */
function mxMix() {
  const A = MX.view === 'scene', keep = `<button type="button" class="mx-kp" onclick="mxKeep()"${MX.T.length < 2 ? ' disabled' : ''}>Garder</button>`;
  if (A) { mxStage(mxHead('Ton mix', keep), {key: 'mix', tap: 1, hz: .39}); MX.sc.decor(mxDoseAll()); MX.sc.screen(MX.vid, false); mxQ('.mx-st').classList.remove('solo'); }
  else { if (MX.sc) { MX.sc.ro.disconnect(); MX.sc = null; } mxQ('.mx-top').innerHTML = mxHead('Ton mix', keep) + (MX.vid ? `<div class="mx-vb"><video src="${MX.vid}" muted loop playsinline></video></div>` : ''); }
  mxQ('.mx-pn').innerHTML = `<div class="mx-tr"></div><div class="mx-bar"><span class="mx-t2">0:00</span><button type="button" class="mx-pi" onclick="mxEmb(-1)">${mxI('bell')}Embellir</button>${mxGo(50, 'Lire')}</div>`;
  mxBandBind(mxQ('.mx-tr')); mxBands(); mxUi();
}
async function mxKeep() {
  if (MX.busy) return; MX.busy = 1; MX.eng.on && MX.eng.pause(); mxOvX(); const o = document.createElement('div'); o.className = 'mx-ov mxg'; o.innerHTML = `<div class="mx-gb">${MX.T.map(t => `<span style="--d:${Math.random() * .2}s">${mxMus(t.k, t.col)}</span>`).join('')}</div><b>On répète, et c’est dans la boîte…</b>`; $('mx').appendChild(o); const t0 = Date.now();
  const id = 'mx' + uid(); await DB.put('media', {id, blob: await mxRender(), type: 'audio/wav'}); const mu = MX.T, vo = mu.some(t => t.k === 'voix'), re = MX.m.mix && !MX.neuf;
  const rec = mu.map(({k, n, col, mid, a, b, off, vol, pan, mute, loop, dose, base}) => ({k, n, col, mid, a, b, off, vol, pan, mute, loop, dose, base}));
  const base = MX.m.name.replace(/, (avec voix|à \d guitares)$/, ''), m = {id: uid(), mediaId: MX.vid ? MX.m.vid || (MX.m.kind === 'video' ? MX.m.mediaId : MX.vm) : id, kind: MX.vid ? 'video' : 'audio', name: base + (vo ? ', avec voix' : `, à ${mu.length} guitares`), at: Date.now(), dur: MX.len, snd: id, mix: rec, xc: MX.m.xc};
  if (MX.vid) m.vid = m.mediaId; MX.s.media.push(m); await mxSaveS(); await new Promise(r => setTimeout(r, Math.max(0, 1300 - (Date.now() - t0)))); MX.busy = 0; mxOvX(); MX.m = m; MX.T = mxTk(m); MX.dirty = false; try { son('garde'); } catch (e) {} await mxShow('prise'); MX.eng.play(0); toast('C’est une nouvelle prise. L’originale n’a pas bougé.');
}

/* ── 5. embellir = où tu joues ── */
async function mxEmb(i) {
  mxBu(); MX.eb = {i, from: MX.pg, d0: MX.T.map(t => t.dose || '')}; const on = MX.eng && MX.eng.on; await mxShow('emb', MX.pg === 'mix' && MX.view === 'scene'); if (!on || !MX.eng.on) MX.eng.play();
}
const mxEbK = () => { const E = MX.eb; return E.i >= 0 ? MX.T[E.i].dose || '' : mxDoseAll(); };
function mxEmbP() {
  const E = MX.eb, one = E.i >= 0 ? MX.T[E.i] : null, solo = MX.vid && MX.T.length === 1; mxStage(mxHead(one ? 'Embellir ' + esc(one.n.toLowerCase()) : 'Embellir'), {key: 'emb', hz: .56}); MX.sc.screen(MX.vid, solo); mxQ('.mx-st').classList.toggle('solo', !!solo); MX.sc.decor(mxEbK()); MX.sc.el.forEach((e, i) => e.classList.toggle('pa', !!one && i !== E.i));
  mxQ('.mx-pn').innerHTML = `<h3 class="mx-h3">Où est-ce que tu joues ?</h3><div class="mx-dos">${Object.entries(MX_DOSE).map(([k, d]) => { const D = tmDecor(d.d); return `<button type="button" data-k="${k}" onclick="mxDose('${k}')"><span class="im" style="background:${k ? D.sol : MX_FD}"><img src="${D.loin}" alt=""><img src="${D.milieu}" alt=""></span><b>${d.n}</b></button>`; }).join('')}</div><p class="mx-ds"></p>
    <div class="mx-bar"><button type="button" class="mx-cmp">Tiens pour réentendre l’original</button>${mxGo(50, 'Lire')}</div><button type="button" class="mx-big" onclick="mxEmbOk()"></button>`;
  const c = mxQ('.mx-cmp'), br = v => { if (!!MX.brut === v) return; MX.brut = v; c.classList.toggle('on', v); c.textContent = v ? 'L’original' : 'Tiens pour réentendre l’original'; MX.sc.decor(v ? '' : mxEbK()); if (MX.eng.on) MX.eng.redo(); else if (v) MX.eng.play(); };
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch (_) {} br(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.addEventListener(n, () => br(false))); c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); br(true); } }); c.addEventListener('keyup', () => br(false));
  mxEmbUi(); mxUi();
}
function mxEmbUi() { const k = mxEbK(); document.querySelectorAll('#mx .mx-dos button').forEach(b => { const o = b.dataset.k === k; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); }); mxQ('.mx-ds').textContent = MX_DOSE[k].s; mxQ('.mx-cmp').disabled = !k; const b = mxQ('.mx-big'); b.innerHTML = k ? `Garder ce son${mxTag()}` : 'Le laisser tel quel'; }
async function mxDose(k) { const E = MX.eb, L = E.i >= 0 ? [MX.T[E.i]] : MX.T; $('mx').classList.add('at'); await Promise.all(L.map(t => mxWet(t, k))); $('mx').classList.remove('at'); if (MX.pg !== 'emb') return; L.forEach(t => { t.dose = k; }); MX.sc.decor(k); mxEmbUi(); if (MX.eng.on) MX.eng.redo(); else MX.eng.play(); }
function mxEmbX() { const E = MX.eb; MX.T.forEach((t, i) => { t.dose = E.d0[i]; }); mxShow(E.from === 'mix' ? 'mix' : E.from === 'exp' ? 'exp' : 'prise'); }
async function mxEmbOk() {
  const E = MX.eb, k = mxEbK(); if (k && !mxPlus()) { MX.eng.on && MX.eng.pause(); return mxNeed('Écouter, c’est gratuit. Garder ce son, partout dans l’appli, c’est dans Médi+.'); }
  if (E.from === 'mix') { MX.dirty = true; return mxShow('mix'); }
  await mxDoseSave(k); await mxShow(E.from); if (E.from === 'prise') { MX.eng.play(0); if (k) toast('C’est fait. Ton original reste là, tu peux y revenir.'); }
}
async function mxDoseSave(k) { const m = MX.m; if (m.mix) m.mix = MX.T.map(({k, n, col, mid, a, b, off, vol, pan, mute, loop, dose, base}) => ({k, n, col, mid, a, b, off, vol, pan, mute, loop, dose, base})); else m.emb = k; if (!k && !m.mix) delete m.snd; else { MX.len = mxLen(); const id = 'mx' + uid(); await DB.put('media', {id, blob: await mxRender(), type: 'audio/wav'}); m.snd = id; } await mxSaveS(); }

/* ── 6. partager : une seule page, rien à refermer ── */
async function mxExpGo() { const v = MX.m.kind === 'video'; MX.exp = {t: 'im', im: v ? 'video' : 'scene', acc: MX.m.xc ? 'carte' : 'non', pl: v ? 'bas' : 'haut', f: '9:16', sig: true, son: MX.m.emb || ''}; await mxShow('exp'); }
const MX_TAB = [['im', 'Image', 'im'], ['acc', 'Accords', 'acc'], ['son', 'Son', 'bell'], ['vit', 'Vitesse', 'vit'], ['fmt', 'Format', 'fmt']];
function mxExp() {
  const top = mxQ('.mx-top'); if (MX.sc) { MX.sc.ro.disconnect(); MX.sc = null; }
  top.innerHTML = mxHead('Partager', '<span class="mx-du"></span>') + '<div class="mx-pv"><div class="mx-fr"><div class="mx-st"></div><div class="mx-xo"></div></div></div>';
  MX.sc = mxScene(top.querySelector('.mx-st'), {hz: .56}); MX.sc.key = 'exp'; MX.sc.musos();
  mxQ('.mx-pn').innerHTML = `${mxPlHTML(1)}<div class="mx-tb" role="tablist">${MX_TAB.map(([k, n, i]) => `<button type="button" role="tab" data-t="${k}" onclick="mxTab('${k}')">${mxI(i)}<span>${n}</span></button>`).join('')}</div><div class="mx-tc"></div><button type="button" class="mx-big" onclick="mxSend()"></button>`;
  mxPlFill(); mxPlBind(); mxTab(MX.exp.t); mxFrame(); mxTrimUi();
}
function mxFrame() {   // l'image à partager
  const X = MX.exp, pv = mxQ('.mx-pv'), fr = mxQ('.mx-fr'); if (!pv) return; const [a, b] = X.f === 'son' ? [1, 1] : X.f.split(':').map(Number), W = pv.clientWidth, H = pv.clientHeight, k = Math.min(W / a, H / b); fr.style.width = a * k + 'px'; fr.style.height = b * k + 'px'; fr.style.setProperty('--e', Math.min(a * k, b * k * .7) / 100 + 'px');
  const vid = X.im === 'video' && X.f !== 'son'; fr.className = 'mx-fr i-' + (X.f === 'son' ? 'son' : X.im) + ' f' + X.f.replace(':', 'x') + ' a-' + X.pl; MX.sc.o.u = Math.min(a * k * (MX.T.length > 1 ? .42 : .6), b * k * (MX.T.length > 1 ? .34 : .44)); MX.sc.decor(X.son || (MX.m.mix ? mxDoseAll() : '')); MX.sc.screen(vid ? MX.vid : '', vid); if (vid) MX.sc.fit();
  const s = MX.s, t = cofIsBox(s) ? MX.m.name : s.title, ar = cofIsBox(s) ? '' : s.artist || ''; mxQ('.mx-xo').innerHTML = `${X.im === 'poch' && X.f !== 'son' ? `<div class="po">${moPochMedi(t, 200, 18)}</div>` : ''}${X.f === 'son' ? `<div class="fi">${mxMus('gtr', MX_COL.gtr)}<b>${esc(MX.m.name)}</b><small>Juste le son, en fichier</small></div>` : `<div class="ti"><b>${esc(t)}</b><small>${esc(ar)}</small></div><div class="ac"></div>${X.sig ? `<div class="sg">${mediSVG('contente', {size: 22, anim: 'still'})}<span>Médi : carnet de guitare</span></div>` : ''}`}`; X.ca = null; MX.sc.fit(); mxPaint();
  mxQ('.mx-big').innerHTML = `${mxI('share')}${X.f === 'son' ? 'Partager le son' : 'Partager la vidéo'}`;
}
function mxExpPaint(p) {
  const X = MX.exp, h = mxQ('.mx-xo .ac'), L = MX.m.xc; if (!h) return; if (X.acc === 'non' || !L) { if (X.ca) { h.innerHTML = ''; X.ca = null; } return; }
  let i = 0; while (i + 1 < L.length && L[i + 1].t <= p + .03) i++; const key = X.acc + i; if (X.ca === key) return; X.ca = key; const c = n => { const q = newChord(n); return `<b>${esc(n)}</b>${chordSVG(q, {})}`; };
  h.innerHTML = X.acc === 'carte' ? `<div class="k1">${c(L[i].n)}</div>` : `<div class="k3">${[0, 1, 2, 3].map(j => L[i + j] ? `<span class="${j ? '' : 'on'}">${c(L[i + j].n)}</span>` : '').join('')}</div>`;
}
function mxTab(k) {
  const X = MX.exp; X.t = k; document.querySelectorAll('#mx .mx-tb button').forEach(b => { const o = b.dataset.t === k; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); }); const c = mxQ('.mx-tc'), P = (n, v, l, x) => `<button type="button" class="pi${X[n] === v ? ' on' : ''}" aria-pressed="${X[n] === v}" onclick="mxSet('${n}','${v}')">${x || ''}${l}</button>`;
  c.innerHTML = {
    im: () => `<div class="rw">${MX.vid ? P('im', 'video', 'Ma vidéo') : ''}${P('im', 'scene', 'La scène')}${P('im', 'poch', 'La pochette')}</div><button type="button" class="li" aria-pressed="${X.sig}" onclick="mxSig()"><span class="mx-sw${X.sig ? ' on' : ''}">${flrMi(20, 'x')}</span>Signé Médi${X.sig ? mxTag() : ''}</button>`,
    acc: () => MX.m.xc ? `<div class="rw">${P('acc', 'non', 'Aucun')}${P('acc', 'carte', 'Un à la fois')}${P('acc', 'ruban', 'Le ruban')}</div>${X.acc === 'non' ? '' : `<div class="rw">${P('pl', 'haut', 'En haut')}${P('pl', 'bas', 'En bas')}<button type="button" class="pi li2" onclick="toast('Ici s’ouvre le calage des accords, comme aujourd’hui.')">Caler mes accords</button></div>`}` : `<p>Tes accords s’affichent une fois calés sur la prise.</p><div class="rw"><button type="button" class="pi" onclick="toast('Ici s’ouvre le calage des accords, comme aujourd’hui.')">Caler mes accords</button></div>`,
    son: () => `<div class="mx-dos s">${Object.entries(MX_DOSE).map(([d, z]) => { const D = tmDecor(z.d); return `<button type="button" class="${X.son === d ? 'on' : ''}" aria-pressed="${X.son === d}" onclick="mxSonX('${d}')"><span class="im" style="background:${d ? D.sol : MX_FD}"><img src="${D.loin}" alt=""><img src="${D.milieu}" alt=""></span><b>${z.n}</b></button>`; }).join('')}</div>`,
    vit: () => `<div class="mx-vi">${mxI('vit')}<span class="ra"><input type="range" min="50" max="120" step="5" value="${Math.round(MX.spd * 100)}" aria-label="Vitesse" oninput="mxSpd(this.value)"></span><output>${mxSpdL()}</output></div><p>Plus lent ou plus rapide, la note reste juste.</p>`,
    fmt: () => `<div class="mx-fo">${[['9:16', 'Story', 15, 26], ['1:1', 'Carré', 22, 22], ['16:9', 'Paysage', 30, 17], ['son', 'Juste le son', 0, 0]].map(([f, n, w, h]) => `<button type="button" class="${X.f === f ? 'on' : ''}" aria-pressed="${X.f === f}" onclick="mxSet('f','${f}')"><span>${w ? `<i style="width:${w}px;height:${h}px"></i>` : mxI('son')}</span><b>${n}</b></button>`).join('')}</div>`}[k]();
  mxSpdFill();
}
function mxSet(n, v) { MX.exp[n] = v; mxTab(MX.exp.t); mxFrame(); }
function mxSig() { const X = MX.exp; if (X.sig && !mxPlus()) return mxNeed('Sans ma signature, c’est dans Médi+.'); X.sig = !X.sig; mxTab('im'); mxFrame(); }
async function mxSonX(k) {
  const X = MX.exp; if (X.son === k) return; if (MX.eng.on) MX.eng.pause(); $('mx').classList.add('at'); await Promise.all(MX.T.map(mxLoad)); await Promise.all(MX.T.map(t => mxWet(t, k))); MX.T.forEach(t => { t.dose = k; }); MX.len = mxLen(); X.son = k; const p = MX.eng.now(), ta = MX.eng.ta, tb = MX.eng.tb, u = k ? URL.createObjectURL(await mxRender()) : await mediaURL(MX.m.mix ? MX.m.snd : MX.m.son || MX.m.mediaId); const a = MX.eng.a; a.src = u; await new Promise(r => { a.onloadedmetadata = r; setTimeout(r, 1500); }); a.currentTime = p; a.playbackRate = MX.spd; $('mx').classList.remove('at'); mxTab('son'); mxFrame(); mxTrimUi(); MX.eng.play();
}
async function mxSend() {
  const X = MX.exp; if (X.son && !mxPlus()) { MX.eng.on && MX.eng.pause(); return mxNeed('Tu peux l’écouter autant que tu veux. Partager avec ce son, c’est dans Médi+.'); }
  MX.eng.on && MX.eng.pause(); mxOvX(); const o = document.createElement('div'); o.className = 'mx-ov mxg'; o.innerHTML = `<div class="mx-gb"><span>${mxMus('gtr', MX_COL.gtr)}</span></div><b>${X.f === 'son' ? 'Je prépare ton fichier…' : 'Je fabrique ta vidéo…'}</b><div class="ba"><i></i></div><small>Tout se passe dans ton téléphone.</small>`; $('mx').appendChild(o);
  for (let i = 1; i <= 24; i++) { await new Promise(r => setTimeout(r, 90)); const b = mxQ('.mxg .ba i'); if (!b) return; b.style.width = i / 24 * 100 + '%'; } mxOvX(); shSend(null, (MX.m.name || 'prise') + (X.f === 'son' ? '.m4a' : '.mp4'));
}
addEventListener('resize', () => { if (MX.exp && $('mx')) { mxFrame(); mxTrimUi(); } });

/* ── la porte : toucher une prise, partout ── */
fpMediaPop = async function (id) { return mxOpen(id); };
cofTake = function (sid, mid) { return mxOpen(mid); };
/* enregistrer par-dessus : ici le vrai micro ; l'aperçu le remplace */
async function mxMic(k) { throw new Error('micro'); }
