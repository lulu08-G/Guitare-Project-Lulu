/* ═══════ JOUER DESSUS (maquette du 28/12, rien dans l'appli avant le oui de Lucas) ═══════
   Lucas, 28/12 : « on quitte la fiche carrément. Pas un truc un peu plus tranquille ». Remplace le studio du 23/12.
   La bulle d'une prise ne change pas quand on écoute. Deux mots en bas : « Jouer dessus » et « Embellir ». Une voix, une guitare
   ou une prise vient se poser en ligne SOUS le lecteur, dans la même bulle ; son petit musicien se range sous Médi ▶.
   Le lecteur reste celui de L1C (FP.pl) : dès qu'il y a deux sons, FP.pl.el devient tqrEl(), qui joue les pistes ensemble (Web Audio).
   L'original n'est jamais touché : « Garder » fabrique une nouvelle prise avec sa recette (m.mix). Préfixe tqr. */
const tqrGuit = (b, e) => `<g class="ins" transform="translate(84 160) rotate(66) scale(.68) translate(-100 -150)"><rect x="92" y="-60" width="16" height="150" rx="4" fill="#5a3a1e"/>${[-36, -12, 12, 36].map(y => `<path d="M92 ${y}h16" stroke="#d9d4dc" stroke-width="2"/>`).join('')}<path d="M86 -56L90 -86H110L114 -56Z" fill="#2a1a0e"/><path d="M100 66C64 66 50 92 56 118C60 134 44 144 42 170C40 214 70 238 100 238C130 238 160 214 158 170C156 144 140 134 144 118C150 92 136 66 100 66Z" fill="${b}" stroke="${e}" stroke-width="6"/><circle cx="100" cy="150" r="18" fill="#2a1a0e"/><rect x="80" y="196" width="40" height="9" rx="3" fill="#2a1a0e"/><path d="M94 -56V200M98 -56V200M102 -56V200M106 -56V200" stroke="#f6f1ea" stroke-opacity=".6" stroke-width="1.400"/></g>`;
const TQR_INS = {
  gtr: tqrGuit('#c9652a', '#7a3a16'), riff: tqrGuit('#f3e6cf', '#b98f5a'),
  voix: '<g class="ins"><path d="M150 172L118 226" stroke="#2a2730" stroke-width="15" stroke-linecap="round"/><path d="M143 184l-9 16" stroke="#ff8a2a" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="154" r="24" fill="#a19ca8"/><path d="M137 146h38M133 156h45M138 167h36" stroke="#5d5863" stroke-width="3"/></g>',
  autre: '<g class="ins"><rect x="58" y="128" width="96" height="30" rx="9" fill="#a19ca8"/><rect x="58" y="138" width="96" height="10" fill="#5d5863"/><path d="M74 138v10M90 138v10M106 138v10M122 138v10M138 138v10" stroke="#121014" stroke-width="4"/></g>'};
function tqrMus(k, col) {
  return `<svg class="tqr-sv" viewBox="-40 -14 290 250" aria-hidden="true"><g transform="rotate(-10 100 214)"><path d="${MEDI_BODY}" fill="${col}"/><path d="M34 60Q36 34 62 25" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/><g class="yo"><rect x="66" y="60" width="21" height="44" rx="10.500" fill="#121014"/><rect x="118" y="60" width="21" height="44" rx="10.500" fill="#121014"/></g><g class="yf" fill="none" stroke="#121014" stroke-width="10" stroke-linecap="round"><path d="M64 90Q76 72 88 90"/><path d="M117 90Q129 72 141 90"/></g></g>${TQR_INS[k] || TQR_INS.autre}</svg>`;
}

/* ── le son : des pistes en mémoire, un gain et une place par musicien ── */
const TQR_COL = {gtr: '#ff8a2a', voix: '#b9a7ff', riff: '#7fe0c0', autre: '#ffd166'}, TQR_MAX = 4;
const TQR_LV = [['Derrière', .36], ['Pareil', .62], ['Devant', .86], ['Coupé', 0]];
const TQR_DO = [['', 'Tel quel', 'Ce que ton micro a entendu.'], ['leger', 'Chambre', 'Une petite pièce autour de toi.'], ['reseaux', 'Studio', 'Clair et près de l’oreille.'], ['salle', 'Scène', 'Le son part loin et revient doucement.']];
const TQR = {s: null, m: null, T: [], z: '', dose: '', dirty: false, rec: null, vid: null, el: null, op: -1, len: 1};
const tqrQ = s => { const p = $('fp-pop'); return p && p.querySelector(s); };
const tqrPlus = () => typeof plsOn !== 'function' || plsOn();
const tqrBt = () => 60 / (TQR.s && TQR.s.bpm || 90);
const tqrMixOn = () => TQR.T.length > 1 || !!TQR.dose;

/* ── les pistes ── */
function tqrEnv(b) {   // combien ça sonne, 40 fois par seconde : le musicien bouge avec son vrai son
  const d = b.getChannelData(0), st = Math.floor(b.sampleRate / 40), n = Math.ceil(d.length / st), e = new Float32Array(n); let mx = .001;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * st, z = Math.min(d.length, j + st); j < z; j += 3) s += Math.abs(d[j]); e[i] = s / (st / 3); mx = Math.max(mx, e[i]); }
  for (let i = 0, y = 0; i < n; i++) { const x = e[i] / mx; y = x > y ? x : y * .86; e[i] = y; } return e;
}
async function tqrLoad(t) {
  if (!t.buf) { t.buf = await recBuffer(t.mid); if (t.b) { const q = t.buf, z = q.sampleRate, i = Math.floor((t.a || 0) * z), n = Math.max(1, Math.min(q.length, Math.floor(t.b * z)) - i), o = audio().createBuffer(q.numberOfChannels, n, z); for (let c = 0; c < q.numberOfChannels; c++) o.copyToChannel(q.getChannelData(c).subarray(i, i + n), c); t.buf = o; } }
  if (!t.env) t.env = tqrEnv(t.buf); if (TQR.dose) await tqrWet(t, TQR.dose); return t;
}
async function tqrWet(t, k) {   // le traitement déjà écrit (lsnChain), au même volume que l'original
  t.wet = t.wet || {}; if (!k || t.wet[k]) return; const id = t.b ? t.mid + ':' + (t.a || 0) + ':' + t.b : t.mid; recBuf[id] = t.buf;
  const M = await lsnMeasure({mid: id, a: 0, b: t.buf.duration}, k); t.wet[k] = M.ok ? {b: M.wet, g: M.mk / M.dry} : {b: t.buf, g: 1};
}
const tqrLen = () => Math.max(1, ...TQR.T.filter(t => !t.loop && t.buf).map(t => t.off + t.buf.duration));
const tqrPan = t => { const g = TQR.T.filter(x => x.k !== 'voix'), i = g.indexOf(t); return i < 0 || g.length < 2 ? 0 : i === 0 ? -.35 : i === 1 ? .45 : .1; };   // deux guitares : une dans chaque oreille
const tqrGain = t => t.lv === 3 ? 0 : Math.pow(TQR_LV[t.lv][1] / .62, 1.7);
function tqrNode(ac, t, out, at, p, end) {
  const w = TQR.dose && t.wet && t.wet[TQR.dose], src = ac.createBufferSource(), g0 = ac.createGain(), g = ac.createGain(), pn = ac.createStereoPanner(), D = t.buf.duration, s = t.off - p;
  src.buffer = w ? w.b : t.buf; g0.gain.value = (w ? w.g : 1) * (src.buffer.numberOfChannels > 1 ? 1 : 1.414); g.gain.value = tqrGain(t); pn.pan.value = tqrPan(t); src.connect(g0); g0.connect(g); g.connect(pn); pn.connect(out);
  if (t.loop) { src.loop = true; src.loopEnd = D; s >= 0 ? src.start(at + s) : src.start(at, (-s) % D); src.stop(at + Math.max(.01, end - p)); } else if (s >= 0) src.start(at + s); else if (-s < D) src.start(at, -s);
  return {src, g, pn};
}
const tqrLim = ac => { const L = ac.createDynamicsCompressor(); L.threshold.value = -3; L.knee.value = 2; L.ratio.value = 14; L.attack.value = .003; L.release.value = .12; return L; };
// se fait passer pour un <audio> : le lecteur de la bulle (FP.pl, l1cPaint) n'y voit que du feu
function tqrEl() {
  let N = new Map(), bus = null, z = 0, p = 0, on = false;
  const cut = () => { N.forEach(n => { try { n.src.stop(); } catch (e) {} try { n.pn.disconnect(); } catch (e) {} }); N.clear(); if (bus) { try { bus.disconnect(); } catch (e) {} bus = null; } };
  const go = () => { cut(); const ac = audio(); ac.resume().catch(() => {}); bus = tqrLim(ac); bus.connect(OUT(ac)); const at = ac.currentTime + .04; z = at - p; TQR.T.forEach(t => { if (t.buf) N.set(t, tqrNode(ac, t, bus, at, p, TQR.len)); }); };
  const vid = () => { const v = TQR.vid; if (!v) return; v.muted = true; const w = p + (TQR.m.a || 0); if (Math.abs(v.currentTime - w) > .12) try { v.currentTime = w; } catch (e) {} on ? v.play().catch(() => {}) : v.pause(); };
  return {tqr: 1, playbackRate: 1, get duration() { return TQR.len; }, get paused() { return !on; },
    get currentTime() { return on ? Math.max(0, Math.min(TQR.len, audio().currentTime - z)) : p; }, set currentTime(v) { p = Math.max(0, Math.min(TQR.len, v)); if (on) go(); vid(); },
    play() { if (p >= TQR.len - .03) p = 0; on = true; go(); vid(); }, pause() { p = this.currentTime; on = false; cut(); vid(); },
    live(t) { const n = N.get(t); if (n) n.g.gain.setTargetAtTime(tqrGain(t), audio().currentTime, .02); }, redo() { if (on) { p = this.currentTime; go(); } }, removeAttribute() {}, load() {}, addEventListener() {}};
}
async function tqrRender() { const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(TQR.len * sr), sr), L = tqrLim(oc); L.connect(oc.destination); TQR.T.forEach(t => { if (t.buf && tqrGain(t)) tqrNode(oc, t, L, 0, 0, TQR.len); }); return tqrWav(await oc.startRendering()); }
function tqrWav(b) {
  const n = b.length, c = b.numberOfChannels, B = new DataView(new ArrayBuffer(44 + n * c * 2)), W = (p, s) => [...s].forEach((x, i) => B.setUint8(p + i, x.charCodeAt(0))), D = Array.from({length: c}, (_, i) => b.getChannelData(i));
  W(0, 'RIFF'); B.setUint32(4, 36 + n * c * 2, true); W(8, 'WAVEfmt '); B.setUint32(16, 16, true); B.setUint16(20, 1, true); B.setUint16(22, c, true); B.setUint32(24, b.sampleRate, true); B.setUint32(28, b.sampleRate * c * 2, true); B.setUint16(32, c * 2, true); B.setUint16(34, 16, true); W(36, 'data'); B.setUint32(40, n * c * 2, true);
  for (let i = 0, p = 44; i < n; i++) for (let q = 0; q < c; q++, p += 2) B.setInt16(p, Math.max(-1, Math.min(1, D[q][i])) * 32767, true); return new Blob([B], {type: 'audio/wav'});
}
// passe du lecteur simple (le fichier) au lecteur à plusieurs, sans que la bulle change
async function tqrSync(play) {
  const P = FP.pl; if (!P) return; const w = tqrQ('#l1c-w');
  if (!tqrMixOn()) { if (P.el.tqr) { const t = P.el.currentTime, on = !P.el.paused; P.el.pause(); const R = TQR.real; FP.pl = R.pl; if (TQR.vid) TQR.vid.muted = false; try { R.pl.el.currentTime = R.pl.a + Math.min(t, (R.pl.b || 1e9) - R.pl.a); } catch (e) {} if (on || play) fpToggle(); } }
  else { await Promise.all(TQR.T.map(tqrLoad)); if (!$('fp-pop') || !FP.pl) return; TQR.len = tqrLen();
    if (!P.el.tqr) { const on = !P.el.paused, t = Math.max(0, P.el.currentTime - P.a); P.el.pause(); TQR.real = {pl: P}; const el = tqrEl(); FP.pl = {el, a: 0, b: TQR.len, rate: 1, loop: true}; el.currentTime = t; if (on || play) fpToggle(); } else { P.b = TQR.len; P.el.redo(); if (play && P.el.paused) fpToggle(); } }
  tqrFit(); fpPlBtn(FP.pl && !FP.pl.el.paused); fpPlPaint();
}

/* ── les lignes, sous le lecteur ── */
function tqrWave(t, w) {
  const n = Math.max(4, Math.round(w / 5)), st = t.env.length / n; let d = '';
  for (let i = 0; i < n; i++) { let v = 0; for (let j = Math.floor(i * st); j < (i + 1) * st; j++) v = Math.max(v, t.env[j] || 0); const h = Math.max(1, v * 11); d += `M${(i * 5 + 2.5).toFixed(1)} ${(14 - h).toFixed(1)}v${(h * 2).toFixed(1)}`; }
  return `<svg viewBox="0 0 ${n * 5} 28" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
function tqrLines() {
  const h = tqrQ('.tqr-ls'); if (!h) return; const L = TQR.len, W = (h.clientWidth || 340) - 74, R = TQR.rec;
  h.innerHTML = TQR.T.slice(1).map((t, j) => { const i = j + 1, D = t.buf.duration, n = t.loop ? Math.ceil((L - t.off) / D) : 1, wv = tqrWave(t, D / L * W);
    return `<div class="tqr-l${t.lv === 3 ? ' mu' : ''}${TQR.op === i ? ' op' : ''}" data-i="${i}" style="--c:${t.col}"><div class="tqr-bx" role="slider" tabindex="0" aria-label="${esc(t.n)} : glisser pour caler" aria-valuenow="${t.off.toFixed(2)}"><span class="tqr-w">${Array.from({length: n}, (_, k) => `<span class="b" style="left:${(t.off + k * D) / L * 100}%;width:${D / L * 100}%"><i class="w0">${wv}</i><i class="w1">${wv}</i></span>`).join('')}</span><b>${esc(t.n)}</b><em>${t.lv === 1 ? '' : TQR_LV[t.lv][0].toLowerCase()}</em></div><button type="button" class="tqr-mu" onclick="tqrOpen(${i})" aria-expanded="${TQR.op === i}" aria-label="${esc(t.n)} : plus fort, moins fort, retirer">${tqrMus(t.k, t.col)}</button></div>`
      + (TQR.op === i ? `<div class="tqr-lv" role="group" aria-label="Volume">${TQR_LV.map(([l], q) => `<button type="button" class="${t.lv === q ? 'on' : ''}" aria-pressed="${t.lv === q}" onclick="tqrLv(${i},${q})">${l}</button>`).join('')}<button type="button" class="x" onclick="tqrDel(${i})" aria-label="Retirer">${l1cIc('trash')}</button></div>` : ''); }).join('')
    + (R ? `<div class="tqr-l rec ${R.st}" style="--c:${TQR_COL[R.k]}"><div class="tqr-bx"><span class="tqr-w"><svg viewBox="0 0 ${W} 28" preserveAspectRatio="none"><path/></svg></span><b>${R.n}</b><p>${R.st === 'pret' ? 'Touche, je compte 4 temps' : ''}</p></div><button type="button" class="tqr-rb" onclick="tqrRecTap()" aria-label="${R.st === 'pret' ? 'Enregistrer' : 'Arrêter'}">${FP_RECM}</button></div>` : '');
  tqrPaint(); fpPlace();
}
function tqrPaint() {
  const P = FP.pl; if (!P || !P.el.tqr) return; const p = P.el.currentTime, on = !P.el.paused;
  document.querySelectorAll('#fp-pop .tqr-l:not(.rec)').forEach(r => { const t = TQR.T[+r.dataset.i]; if (!t || !t.buf) return; const D = t.buf.duration; r.querySelectorAll('.b').forEach((b, k) => b.style.setProperty('--p', Math.max(0, Math.min(1, (p - t.off - k * D) / D)) * 100 + '%'));
    let q = p - t.off, v = 0; if (on && t.lv < 3 && q >= 0) { if (t.loop) q %= D; v = t.env[Math.floor(q * 40)] || 0; } r.classList.toggle('jo', v > .12); r.querySelector('.tqr-sv').style.transform = `translateY(${(-v * 4).toFixed(1)}px) rotate(${(Math.sin(p / tqrBt() * Math.PI) * v * 7).toFixed(1)}deg) scale(${(1 + v * .06).toFixed(3)},${(1 - v * .05).toFixed(3)})`; });
}
{ const _p = l1cPaint; l1cPaint = function () { const r = _p.apply(this, arguments); tqrPaint(); return r; }; }
function tqrOpen(i) { TQR.op = TQR.op === i ? -1 : i; tqrLines(); }
function tqrLv(i, q) { const t = TQR.T[i]; t.lv = q; TQR.dirty = true; if (FP.pl.el.live) FP.pl.el.live(t); if (q !== 3 && FP.pl.el.paused) fpToggle(); tqrLines(); tqrZone(''); }
async function tqrDel(i) { const [t] = TQR.T.splice(i, 1), d = TQR.dirty; TQR.op = -1; TQR.dirty = TQR.T.length > 1 || TQR.dose !== (TQR.m.emb || '') || !!TQR.m.mix; await tqrSync(); tqrLines(); tqrZone(''); toast(`${t.n} : retirée.`, false, async () => { if (!TQR.s) return; TQR.T.splice(i, 0, t); TQR.dirty = d; await tqrSync(); tqrLines(); tqrZone(''); }); }
// glisser une ligne = la caler ; elle s'accroche doucement aux temps
function tqrBind(h) {
  let g = null;
  h.addEventListener('pointerdown', e => { const b = e.target.closest('.tqr-l:not(.rec) .tqr-bx'); if (!b) return; const t = TQR.T[+b.parentNode.dataset.i]; g = {b, t, x: e.clientX, o: t.off, W: b.clientWidth - 20, k: 0}; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
  h.addEventListener('pointermove', e => { if (!g) return; const dx = e.clientX - g.x; if (!g.k) { if (Math.abs(dx) < 6) return; g.k = 1; g.b.parentNode.classList.add('dr'); }
    const L = TQR.len, bt = tqrBt(), D = g.t.buf.duration; let o = g.o + dx / g.W * L; const q = Math.round(o / bt) * bt, hit = Math.abs(o - q) < .07; if (hit) { if (!g.hit) vibre('cocher'); o = q; } g.hit = hit; g.t.off = Math.max(-D * .7, Math.min(L * .9, o)); g.b.querySelectorAll('.b').forEach((x, k) => { x.style.left = (g.t.off + k * D) / L * 100 + '%'; });
    g.b.querySelector('em').textContent = Math.abs(g.t.off) < .02 ? 'au début' : hit ? 'sur le temps' : (g.t.off > 0 ? '+ ' : '− ') + Math.abs(g.t.off).toFixed(1).replace('.', ',') + ' s'; });
  const up = async e => { if (!g) return; const q = g; g = null; if (q.k) { TQR.dirty = true; await tqrSync(); tqrLines(); tqrZone(''); } else if (e.type === 'pointerup') { const r = q.b.getBoundingClientRect(); FP.pl.el.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left - 10) / q.W)) * TQR.len; fpPlPaint(); } };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  h.addEventListener('keydown', async e => { const b = e.target.closest('.tqr-l:not(.rec) .tqr-bx'); if (!b || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const i = b.parentNode.dataset.i; TQR.T[+i].off += e.key === 'ArrowLeft' ? -.05 : .05; TQR.dirty = true; await tqrSync(); tqrLines(); tqrZone(''); const n = tqrQ(`.tqr-l[data-i="${i}"] .tqr-bx`); if (n) n.focus(); });
}

/* ── le bas de la bulle : deux mots, ou ce qu'on vient d'ouvrir ── */
const TQR_PL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.500v13M5.500 12h13"/></svg>', TQR_ET = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4.500l1.700 5 5 1.700-5 1.700-1.700 5-1.700-5-5-1.700 5-1.700zM18.500 15.500l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>';
function tqrZone(z) {
  const h = tqrQ('.tqr-z'); if (!h) return; TQR.z = z; const can = TQR.T.length < TQR_MAX;
  const bar = `<div class="tqr-a"><button type="button" class="${z === 'add' || z === 'pick' ? 'on' : ''}" onclick="tqrAdd()"${can ? '' : ' disabled'}>${TQR_PL}Jouer dessus</button><button type="button" class="${z === 'emb' ? 'on' : ''}" onclick="tqrZone(TQR.z==='emb'?'':'emb')">${TQR_ET}${TQR.dose && z !== 'emb' ? TQR_DO.find(d => d[0] === TQR.dose)[1] : 'Embellir'}</button>${TQR.dirty ? '<button type="button" class="k" onclick="tqrKeep()">Garder</button>' : ''}</div>`;
  if (z === 'rec') h.innerHTML = `<div class="tqr-h"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 15v-2.500a7.500 7.500 0 0115 0V15"/><rect x="3" y="13.500" width="4.500" height="7" rx="2.200"/><rect x="16.500" y="13.500" width="4.500" height="7" rx="2.200"/></svg><p>Mets tes écouteurs, sinon ta guitare repasse dans le micro.</p><button type="button" onclick="tqrRecX()">Annuler</button></div>`;
  else if (z === 'fin') h.innerHTML = `<div class="tqr-a"><button type="button" onclick="tqrAgain()">Refaire</button><button type="button" class="k" onclick="tqrKeep()">Garder</button></div>`;
  else if (z === 'add') h.innerHTML = bar + `<div class="tqr-c">${[['voix', 'Ta voix', "tqrRec('voix')"], ['riff', 'Une guitare', "tqrRec('riff')"], ['autre', 'Une prise', "tqrPick()"]].map(([k, n, f]) => `<button type="button" onclick="${f}">${tqrMus(k, TQR_COL[k])}<b>${n}</b></button>`).join('')}</div>`;
  else if (z === 'pick') { TQR.pk = cofAll().filter(o => o.m.id !== TQR.m.id && !o.m.mix && o.m.kind !== 'video'); h.innerHTML = bar + `<div class="tqr-p">${TQR.pk.map((o, i) => `<button type="button" onclick="tqrPut(${i})"><b>${esc(o.m.name || 'Mon audio')}</b><small>${fpDur(o.m.dur)}</small></button>`).join('') || '<p>Aucune autre prise pour l’instant.</p>'}</div>`; }
  else if (z === 'emb') h.innerHTML = `<div class="tqr-d" role="group" aria-label="Embellir le son" style="--k:${TQR_DO.findIndex(d => d[0] === TQR.dose)}"><i></i>${TQR_DO.map(([k, n]) => `<button type="button" class="${k === TQR.dose ? 'on' : ''}" aria-pressed="${k === TQR.dose}" onclick="tqrDose('${k}')">${n}</button>`).join('')}</div><p class="tqr-s">${TQR_DO.find(d => d[0] === TQR.dose)[2]}</p>` + bar;
  else h.innerHTML = bar;
  tqrFit(); fpPlace();
}
function tqrFit() { const p = $('fp-pop'); if (!p) return; p.classList.toggle('tqr-on', !!TQR.rec || TQR.T.length > 1 || !!TQR.z); const tp = p.querySelector('.l1c-tp'); if (tp) tp.hidden = !!TQR.rec || tqrMixOn();
  const v = p.querySelector('.l1c-vid'); if (v) { const y = p.style.maxHeight; p.style.maxHeight = ''; const rest = p.offsetHeight - v.offsetHeight; p.style.maxHeight = y; v.style.setProperty('--tqh', Math.round(Math.max(130, Math.min(innerHeight * .36, innerHeight - 26 - rest))) + 'px'); } }   // la vidéo prend la place qui reste : les boutons sont toujours à l'écran
function tqrAdd() { if (TQR.z === 'add' || TQR.z === 'pick') return tqrZone(''); if (TQR.T.length >= 2 && !tqrPlus()) return plsP2(); tqrZone('add'); }
function tqrPick() { tqrZone('pick'); }
const tqrTr = (k, n, mid, x) => Object.assign({k, n, col: TQR_COL[k], mid, off: 0, lv: 1}, x);
async function tqrPut(i) { const {m} = TQR.pk[i], t = tqrTr(TQR.T.some(x => x.k === 'riff') ? 'autre' : 'riff', m.name || 'Une prise', m.mediaId, {a: m.a || 0, b: m.b || 0}); await tqrLoad(t); if (t.buf.duration < TQR.T[0].buf.duration * .8) t.loop = true; TQR.T.push(t); TQR.dirty = true; await tqrSync(true); tqrLines(); tqrZone(''); }
async function tqrDose(k) { if (k === TQR.dose) return; const h = tqrQ('.tqr-d'); if (h) h.classList.add('at'); await Promise.all(TQR.T.map(t => tqrLoad(t).then(() => tqrWet(t, k)))); if (!TQR.s) return; TQR.dose = k; TQR.dirty = TQR.T.length > 1 || k !== (TQR.m.emb || ''); await tqrSync(true); if (tqrQ('.tqr-d')) { tqrQ('.tqr-d').classList.remove('at'); tqrZone('emb'); } }

/* ── s'enregistrer par-dessus, dans la ligne ── */
async function tqrMic(k) { throw new Error('micro'); }   // le vrai micro : à brancher sur l'enregistreur de l'appli
function tqrRec(k) { if (FP.pl && !FP.pl.el.paused) fpPlPause(); TQR.op = -1; TQR.rec = {k, n: k === 'voix' ? 'Ta voix' : 'Ta 2e guitare', st: 'pret'}; tqrLines(); tqrZone('rec'); }
async function tqrRecTap() {
  const R = TQR.rec; if (!R) return; if (R.st === 'rec') return tqrRecEnd(); if (R.st !== 'pret') return tqrRecX();
  R.st = 'compte'; const src = R.src = await tqrMic(R.k); await tqrLoad(TQR.T[0]); if (!FP.pl.el.tqr) { const P = FP.pl; TQR.real = {pl: P}; TQR.len = tqrLen(); FP.pl = {el: tqrEl(), a: 0, b: TQR.len, rate: 1, loop: false}; } if (TQR.rec !== R) return; FP.pl.el.currentTime = 0; fpPlPaint(); tqrLines();
  const ac = audio(), bt = tqrBt(), ph = tqrQ('.tqr-l.rec p'); await ac.resume().catch(() => {});
  for (let i = 1; i <= 4; i++) { if (TQR.rec !== R || R.st !== 'compte') return; click(ac.currentTime + .01, i === 1); ph.innerHTML = `<span class="n">${i}</span>`; await new Promise(r => setTimeout(r, bt * 1000)); }
  if (TQR.rec !== R || R.st !== 'compte') return; R.st = 'rec'; tqrLines(); const e = tqrEnv(src), W = (tqrQ('.tqr-l.rec .tqr-w').clientWidth) || 260, path = tqrQ('.tqr-l.rec path'), pts = []; tqrQ('.tqr-l.rec svg').setAttribute('viewBox', `0 0 ${W} 28`); FP.pl.loop = false; fpToggle();
  const it = () => { if (TQR.rec !== R || R.st !== 'rec') return; const q = FP.pl.el.currentTime; if (FP.pl.el.paused || q >= TQR.len - .05) return tqrRecEnd(TQR.len); const v = e[Math.floor(q * 40)] || 0, n = Math.floor(q / TQR.len * W / 5); while (pts.length <= n) pts.push(v); if (v > pts[n]) pts[n] = v; path.setAttribute('d', pts.map((x, i) => { const h = Math.max(1, x * 11); return `M${i * 5 + 2.5} ${14 - h}v${h * 2}`; }).join('')); requestAnimationFrame(it); }; it();
}
async function tqrRecEnd(d) {
  const R = TQR.rec; if (!R || R.st !== 'rec') return; d = Math.max(1, Math.min(d || FP.pl.el.currentTime, R.src.duration)); fpPlPause(); const sr = R.src.sampleRate, n = Math.floor(d * sr), b = audio().createBuffer(1, n, sr); b.copyToChannel(R.src.getChannelData(0).subarray(0, n), 0);
  const id = 'tqr' + uid(); recBuf[id] = b; await DB.put('media', {id, blob: tqrWav(b), type: 'audio/wav'}); const t = tqrTr(R.k === 'riff' && TQR.T.some(x => x.k === 'riff') ? 'autre' : R.k, R.n, id); await tqrLoad(t); TQR.rec = null; TQR.last = t; TQR.T.push(t); TQR.dirty = true; FP.pl.loop = true; FP.pl.el.currentTime = 0; await tqrSync(true); tqrLines(); tqrZone('fin');
}
async function tqrAgain() { fpPlPause(); const t = TQR.last; TQR.T = TQR.T.filter(x => x !== t); TQR.dirty = TQR.T.length > 1; tqrRec(t.k === 'autre' ? 'riff' : t.k); }
async function tqrRecX() { const R = TQR.rec; if (!R) return; if (FP.pl && !FP.pl.el.paused) fpPlPause(); TQR.rec = null; if (FP.pl) FP.pl.loop = true; await tqrSync(); tqrLines(); tqrZone(''); }

/* ── garder : une nouvelle prise, l'ancienne ne bouge pas ── */
async function tqrKeep() {
  if (TQR.busy) return; if ((TQR.dose || TQR.T.length > 2) && !tqrPlus()) return plsP2(); TQR.busy = 1; const k = tqrQ('.tqr-a .k'); if (k) { k.disabled = true; k.textContent = 'Un instant…'; } fpPlPause();
  const s = TQR.s, m0 = TQR.m, mix = TQR.T.length > 1, id = 'tqr' + uid(); await DB.put('media', {id, blob: await tqrRender(), type: 'audio/wav'}); let m = m0;
  if (mix || m0.mix) { const base = (m0.name || (m0.kind === 'video' ? 'Ma vidéo' : 'Mon audio')).replace(/, (avec voix|à \d guitares)$/, ''), n = TQR.T.length; if (!m0.mix) { m = {id: uid(), kind: m0.kind, at: Date.now(), a: m0.kind === 'video' ? m0.a : 0, b: m0.kind === 'video' ? m0.b : 0}; s.media.push(m); }
    Object.assign(m, {name: base + (TQR.T.some(t => t.k === 'voix') ? ', avec voix' : n > 1 ? `, à ${n} guitares` : ''), mediaId: m0.kind === 'video' ? m0.mediaId : id, snd: id, dur: TQR.len, emb: TQR.dose, mix: TQR.T.map(({k, n, col, mid, a, b, off, lv, loop}) => ({k, n, col, mid, a, b, off, lv, loop}))}); }
  else { m.emb = TQR.dose; m.snd = TQR.dose ? id : ''; }
  if (cofIsBox(s)) cofSave(); else { s.updatedAt = Date.now(); await DB.put('sheets', clone(s)); } TQR.dirty = false; TQR.busy = 0; const neuf = m !== m0; try { son('garde'); } catch (e) {}
  fpPopClose(); if ($('fp-perso')) fpPerso(); const el = document.querySelector(`#fp-perso [onclick*="${m.id}"]`); await fpMediaPop(m.id, el); toast(neuf ? 'C’est une nouvelle prise. L’originale n’a pas bougé.' : 'C’est gardé.');
}

/* ── la bulle ── */
{ const _o = fpMediaPop; fpMediaPop = async function (id, el) {
  const r = _o.apply(this, arguments), m = cur && (cur.media || []).find(x => x.id === id), p = $('fp-pop'); if (!m || !p || cur._ko || !p.querySelector('.l1c-pl')) return r;
  Object.assign(TQR, {s: cur, m, z: '', dose: m.emb || '', dirty: false, rec: null, op: -1, real: null, busy: 0, vid: null, T: m.mix ? m.mix.map(t => Object.assign({}, t)) : [tqrTr('gtr', 'Ta guitare', m.mediaId, {a: m.a || 0, b: m.b || 0})]});
  p.querySelector('.l1c-pl').insertAdjacentHTML('afterend', '<div class="tqr-ls"></div>'); p.insertAdjacentHTML('beforeend', '<div class="tqr-z"></div>'); tqrBind(p.querySelector('.tqr-ls')); new ResizeObserver(() => { if ($('fp-pop') === p) { tqrFit(); fpPlace(); } }).observe(p); if (tqrMixOn()) p.querySelector('.l1c-tp').hidden = true; tqrZone('');
  await r; if ($('fp-pop') !== p || !FP.pl) return; TQR.vid = m.kind === 'video' ? p.querySelector('video') : null; if (tqrMixOn()) { await tqrSync(); if ($('fp-pop') === p) tqrLines(); }
}; }
const tqrRisk = () => $('fp-pop') && $('fp-pop').querySelector('.tqr-z') && (TQR.dirty || (TQR.rec && TQR.rec.st === 'rec'));
function tqrAsk() { if (FP.pl && !FP.pl.el.paused && !TQR.rec) fpPlPause(); rqAsk(() => { TQR.dirty = false; TQR.rec = null; fpPopClose(); }); const b = document.querySelector('#rq-ask .bulle'); if (b) b.textContent = 'Tu fermes sans garder ? Ta prise d’origine reste, le reste s’en va.'; const k = document.querySelectorAll('#rq-ask .mp-btn'); if (k[1]) { k[0].textContent = 'Rester'; k[1].textContent = 'Fermer'; } }
{ const _d = fpDimTap; fpDimTap = function () { return tqrRisk() ? tqrAsk() : _d.apply(this, arguments); }; const _x = fpXClose; fpXClose = function () { return !rqOpen() && tqrRisk() ? tqrAsk() : _x.apply(this, arguments); };
  const _c = fpPopClose; fpPopClose = function () { TQR.rec = null; const r = _c.apply(this, arguments); if (!$('fp-pop')) { TQR.s = null; TQR.T = []; TQR.dirty = false; } return r; }; }
