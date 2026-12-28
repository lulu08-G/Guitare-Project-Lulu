/* ═══════ LE STUDIO (maquette du 28/12, rien dans l'appli avant le oui de Lucas) ═══════
   Lucas : « un bouton à la même hauteur que ce qu'il y a déjà, il ouvre une sorte de studio, tu peux mettre plusieurs pistes,
   des audios ou des vidéos de la fiche, ou hors fiche ; mute ; un petit CapCut en plus mignon, surtout en plus léger ;
   le résultat fait une nouvelle prise, audio ou vidéo selon le montage ». Pas pour le rythme des parties. Préfixe tqs.
   Une piste = {k, n, col, mid, kind, buf, env, a, E, off, len, lv, mu} : on joue buf de a à E, à partir de off, pendant len
   (si len dépasse E - a, le son tourne en boucle : on tire le bout de la piste, comme dans GarageBand). */
const tqsGuit = (b, e) => `<g class="ins" transform="translate(84 160) rotate(66) scale(.68) translate(-100 -150)"><rect x="92" y="-60" width="16" height="150" rx="4" fill="#5a3a1e"/>${[-36, -12, 12, 36].map(y => `<path d="M92 ${y}h16" stroke="#d9d4dc" stroke-width="2"/>`).join('')}<path d="M86 -56L90 -86H110L114 -56Z" fill="#2a1a0e"/><path d="M100 66C64 66 50 92 56 118C60 134 44 144 42 170C40 214 70 238 100 238C130 238 160 214 158 170C156 144 140 134 144 118C150 92 136 66 100 66Z" fill="${b}" stroke="${e}" stroke-width="6"/><circle cx="100" cy="150" r="18" fill="#2a1a0e"/><rect x="80" y="196" width="40" height="9" rx="3" fill="#2a1a0e"/><path d="M94 -56V200M98 -56V200M102 -56V200M106 -56V200" stroke="#f6f1ea" stroke-opacity=".6" stroke-width="1.400"/></g>`;
const TQS_INS = {
  gtr: tqsGuit('#c9652a', '#7a3a16'), riff: tqsGuit('#f3e6cf', '#b98f5a'),
  voix: '<g class="ins"><path d="M150 172L118 226" stroke="#2a2730" stroke-width="15" stroke-linecap="round"/><path d="M143 184l-9 16" stroke="#ff8a2a" stroke-width="4" stroke-linecap="round"/><circle cx="156" cy="154" r="24" fill="#a19ca8"/><path d="M137 146h38M133 156h45M138 167h36" stroke="#5d5863" stroke-width="3"/></g>',
  autre: '<g class="ins"><rect x="58" y="128" width="96" height="30" rx="9" fill="#a19ca8"/><rect x="58" y="138" width="96" height="10" fill="#5d5863"/><path d="M74 138v10M90 138v10M106 138v10M122 138v10M138 138v10" stroke="#121014" stroke-width="4"/></g>'};
function tqsMus(k, col) {
  return `<svg class="tqs-sv" viewBox="-40 -14 290 250" aria-hidden="true"><g transform="rotate(-10 100 214)"><path class="bo" d="${MEDI_BODY}" fill="${col}"/><g class="yo"><rect x="66" y="60" width="21" height="44" rx="10.500" fill="#121014"/><rect x="118" y="60" width="21" height="44" rx="10.500" fill="#121014"/></g><g class="yf" fill="none" stroke="#121014" stroke-width="10" stroke-linecap="round"><path d="M64 90Q76 72 88 90"/><path d="M117 90Q129 72 141 90"/></g><g class="yz" fill="none" stroke="#121014" stroke-width="10" stroke-linecap="round"><path d="M64 80Q76 96 88 80"/><path d="M117 80Q129 96 141 80"/></g></g>${TQS_INS[k] || TQS_INS.autre}</svg>`;
}
const TQS_COL = ['#ff8a2a', '#b9a7ff', '#7fe0c0', '#ffd166'], TQS_K = ['gtr', 'riff', 'autre', 'autre'], TQS_MAX = 4;
const TQS_LV = [['Derrière', .36], ['Pareil', .62], ['Devant', .86]];
const TQS_DO = [['', 'Tel quel'], ['leger', 'Chambre'], ['reseaux', 'Net'], ['salle', 'Scène']];
const TQS = {s: null, T: [], sel: -1, vue: '', dose: '', nom: '', dirty: false, rec: null, pk: [], hors: false, len: 2, busy: 0, films: {}, out: null};
const tqsQ = s => { const o = $('tqs'); return o && o.querySelector(s); };
const tqsPlus = () => typeof plsOn !== 'function' || plsOn();
const tqsBt = () => 60 / (TQS.s && TQS.s.bpm || 90);
const tqsVids = () => TQS.T.filter(t => t.kind === 'video');
const tqsLenC = () => Math.max(2, ...TQS.T.map(t => t.off + t.len));
const tqsView = () => TQS.len * 1.04;   // un peu d'air au bout, pour tirer une piste

/* ── les pistes ── */
async function tqsTrack(m) {
  const buf = await recBuffer(m.mediaId); if (!buf) return null; const i = TQS.T.length, a = Math.min(m.a || 0, buf.duration - .2), E = Math.min(m.b || buf.duration, buf.duration);
  const t = {k: m.k || TQS_K[i], n: m.name || (m.kind === 'video' ? 'Ma vidéo' : 'Mon audio'), col: TQS_COL.find(c => !TQS.T.some(x => x.col === c)) || TQS_COL[i % 4], mid: m.mediaId, kind: m.kind || 'audio', buf, a, E, off: 0, len: E - a, lv: 1, mu: false};
  t.env = tqsEnv(buf); if (t.kind === 'video') await tqsVid(t); if (TQS.dose) await tqsWet(t, TQS.dose); return t;
}
async function tqsVid(t) {   // l'image : une vidéo muette qui suit le lecteur, et quelques vignettes pour la piste
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.src = await mediaURL(t.mid); t.vid = v;
  await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 4000); }); t.r = (v.videoWidth || 9) / (v.videoHeight || 16);
  if (!TQS.films[t.mid]) { const f = [], c = document.createElement('canvas'), h = 88; c.height = h; c.width = Math.round(h * Math.min(1, t.r)); const x = c.getContext('2d'), n = 8;
    for (let i = 0; i < n; i++) { await new Promise(r => { let z = 0; const ok = () => { if (!z) { z = 1; r(); } }; v.onseeked = ok; setTimeout(ok, 700); v.currentTime = (i + .5) / n * t.buf.duration; }); try { const k = Math.max(c.width / v.videoWidth, h / v.videoHeight), w = v.videoWidth * k, q = v.videoHeight * k; x.drawImage(v, (c.width - w) / 2, (h - q) / 2, w, q); f.push(c.toDataURL('image/jpeg', .7)); } catch (e) {} }
    v.onseeked = null; TQS.films[t.mid] = f; }
  t.film = TQS.films[t.mid];
}
async function tqsWet(t, k) {   // le traitement déjà écrit (lsnChain), au même volume que l'original
  t.wet = t.wet || {}; if (!k || t.wet[k]) return; const M = await lsnMeasure({mid: t.mid, a: 0, b: t.buf.duration}, k); t.wet[k] = M.ok ? {b: M.wet, g: M.mk / M.dry} : {b: t.buf, g: 1};
}
const tqsPan = t => { const g = TQS.T.filter(x => x.kind !== 'video' && x.k !== 'voix'), i = g.indexOf(t); return i < 0 || g.length < 2 ? 0 : i === 0 ? -.35 : i === 1 ? .45 : .1; };   // deux guitares : une dans chaque oreille
const tqsGain = t => t.mu ? 0 : Math.pow(TQS_LV[t.lv][1] / .62, 1.7);
function tqsNode(ac, t, out, at, p) {
  const w = TQS.dose && t.wet && t.wet[TQS.dose], R = t.E - t.a, s = t.off - p, q = Math.max(0, -s), end = at + s + t.len; if (s + t.len <= .01) return null;
  const src = ac.createBufferSource(), f = ac.createGain(), g0 = ac.createGain(), g = ac.createGain(), pn = ac.createStereoPanner(), st = at + Math.max(0, s);
  src.buffer = w ? w.b : t.buf; g0.gain.value = (w ? w.g : 1) * (src.buffer.numberOfChannels > 1 ? 1 : 1.414); g.gain.value = tqsGain(t); pn.pan.value = tqsPan(t);
  f.gain.setValueAtTime(0, st); f.gain.linearRampToValueAtTime(1, st + .008); f.gain.setValueAtTime(1, Math.max(st + .009, end - .03)); f.gain.linearRampToValueAtTime(0, Math.max(st + .01, end));
  src.connect(f); f.connect(g0); g0.connect(g); g.connect(pn); pn.connect(out); if (t.len > R + .02) { src.loop = true; src.loopStart = t.a; src.loopEnd = t.E; }
  src.start(st, t.a + q % R); src.stop(Math.max(st + .02, end)); return {src, g, pn};
}
/* le lecteur du montage */
const TQP = {on: false, p: 0, z: 0, N: new Map(), bus: null,
  get t() { return TQP.on ? Math.max(0, Math.min(TQS.len, audio().currentTime - TQP.z)) : TQP.p; },
  cut() { TQP.N.forEach(n => { try { n.src.stop(); } catch (e) {} try { n.pn.disconnect(); } catch (e) {} }); TQP.N.clear(); if (TQP.bus) { try { TQP.bus.disconnect(); } catch (e) {} TQP.bus = null; } },
  go() { TQP.cut(); const ac = audio(); ac.resume().catch(() => {}); TQP.bus = tqsLim(ac); TQP.bus.connect(TQS.out || OUT(ac)); const at = ac.currentTime + .04; TQP.z = at - TQP.p; TQS.T.forEach(t => { const n = tqsNode(ac, t, TQP.bus, at, TQP.p); if (n) TQP.N.set(t, n); }); },
  play() { if (!TQS.T.length) return; if (TQP.p >= TQS.len - .03) TQP.p = 0; TQP.on = true; TQP.go(); tqsVidSync(1); tqsTick(); }, pause() { TQP.p = TQP.t; TQP.on = false; TQP.cut(); tqsVidSync(1); tqsPaint(); },
  seek(p) { TQP.p = Math.max(0, Math.min(TQS.len, p)); if (TQP.on) TQP.go(); tqsVidSync(1); tqsPaint(); }, redo() { if (TQP.on) { TQP.p = Math.min(TQP.t, TQS.len - .05); TQP.go(); tqsVidSync(1); } else { TQP.p = Math.min(TQP.p, TQS.len); tqsVidSync(1); } }};
function tqsVidSync(force) {
  const p = TQP.t; tqsVids().forEach(t => { const v = t.vid; if (!v) return; const q = p - t.off, R = t.E - t.a, in_ = q >= 0 && q < t.len; v.classList.toggle('no', !in_); const w = t.a + Math.max(0, Math.min(t.len, q)) % R;
    if (force || Math.abs(v.currentTime - w) > .14) if (Math.abs(v.currentTime - w) > .03) try { v.currentTime = w; } catch (e) {}
    if (TQP.on && in_) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }); }
function tqsTick() {
  if (!TQP.on || !TQS.s) return; if (TQP.t >= TQS.len - .02 && !TQS.rec && !TQS.busy) { TQP.p = 0; TQP.go(); tqsVidSync(1); }   // en boucle, comme le lecteur d'une prise
  tqsVidSync(); tqsPaint(); requestAnimationFrame(tqsTick);
}

/* ── le dessin ── */
const TQS_SP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fi" d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="so" d="M15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11"/><path class="si" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>';
const TQS_IC = '<path stroke-width="3.400" d="M4 7h7.500M9.500 12.500H20M4 18h9"/>' + '<path class="md" transform="translate(14.700 2.200) rotate(14 2.900 3.200) scale(.031)" d="M100 214C88 214 20 128 15 78C10 32 48 8 100 8C152 8 190 32 185 78C180 128 112 214 100 214Z"/>';
const tqsIc = () => `<svg class="tqs-ic" viewBox="0 0 24 24" aria-hidden="true">${TQS_IC}</svg>`;
function tqsWave(t, w, H) {
  const n = Math.max(2, Math.round(w / 5)), R = t.E - t.a, h2 = H / 2; let d = '';
  for (let i = 0; i < n; i++) { let v = 0; for (let z = 0; z < 4; z++) v = Math.max(v, t.env[Math.floor((t.a + ((i + z / 4) / n * t.len) % R) * 40)] || 0); const h = Math.max(1, v * (h2 - 2)); d += `M${i * 5 + 2.5} ${(h2 - h).toFixed(1)}v${(h * 2).toFixed(1)}`; }
  return `<svg viewBox="0 0 ${n * 5} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
function tqsClip(t) {   // l'intérieur d'un morceau de piste
  const L = tqsView(), W = tqsW(), w = t.len / L * W, R = t.E - t.a, wv = tqsWave(t, w, t.film ? 16 : 28), nb = Math.floor((t.len - .02) / R);
  return (t.film && t.film.length ? `<span class="tqs-f">${Array.from({length: Math.max(1, Math.round(w / 38))}, (_, i, z = Math.max(1, Math.round(w / 38))) => `<i style="background-image:url(${t.film[Math.min(t.film.length - 1, Math.floor((t.a + ((i + .5) / z * t.len) % R) / t.buf.duration * t.film.length))]})"></i>`).join('')}</span>` : '')
    + `<span class="tqs-w"><i class="w0">${wv}</i><i class="w1">${wv}</i></span>` + Array.from({length: nb}, (_, i) => `<i class="tqs-r" style="left:${(i + 1) * R / t.len * 100}%"></i>`).join('') + `<b>${esc(t.n)}</b><i class="tqs-h l"></i><i class="tqs-h r"></i>`;
}
const tqsW = () => { const r = tqsQ('.tqs-ru'); return r && r.clientWidth || 300; };
const tqsSay = () => tqsVids().length ? `${fpI('cam')}Ça donnera une prise vidéo` : `${fpI('mic')}Ça donnera une prise audio`;
function tqsOpen(ms) {   // ms : les prises déjà posées (depuis la bulle d'une prise), sinon on commence par choisir
  if (!cur || cur._ko) return; if ($('fp-pop')) fpPopClose(); stopPlay(); Object.assign(TQS, {s: cur, T: [], sel: -1, vue: '', dose: '', nom: 'Mon montage', dirty: false, rec: null, pk: [], hors: false, len: 2, busy: 0}); TQP.p = 0; TQP.on = false;
  const o = document.createElement('div'); o.id = 'tqs'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Studio'); o.innerHTML = '<div class="tqs-dim" onclick="tqsX()"></div><div class="tqs-box"></div>'; document.body.appendChild(o); document.body.classList.add('dp-lock'); requestAnimationFrame(() => o.classList.add('on')); mes('studio', ms ? 'prise' : 'fiche');
  if (ms) { tqsQ('.tqs-box').innerHTML = '<i class="tqs-gr"></i><p class="tqs-at">Un instant…</p>'; tqsAdd(ms); } else tqsPick();
}
function tqsClose() { TQS.rec = null; TQP.on = false; TQP.cut(); TQS.T.forEach(t => { if (t.vid) { t.vid.pause(); t.vid.removeAttribute('src'); } }); TQS.T = []; TQS.s = null; const o = $('tqs'); if (!o) return; o.classList.remove('on'); o.id = 'tqs-out'; document.body.classList.remove('dp-lock'); setTimeout(() => o.remove(), 260); }
function tqsX() {
  if (TQS.busy) return; if (TQS.vue === 'pick' && TQS.T.length) return tqsMain(); if (TQS.rec) return tqsRecX(); if (!TQS.dirty) return tqsClose();
  if (TQP.on) TQP.pause(); rqAsk(tqsClose); const b = document.querySelector('#rq-ask .bulle'), k = document.querySelectorAll('#rq-ask .mp-btn'); if (b) b.textContent = 'Tu quittes sans garder ton montage ? Tes prises, elles, ne bougent pas.'; if (k[1]) { k[0].textContent = 'Rester'; k[1].textContent = 'Quitter'; }
}
const TQS_XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function tqsMain() {
  TQS.vue = ''; TQS.len = tqsLenC(); const b = tqsQ('.tqs-box'); if (!b) return; const vs = tqsVids();
  b.innerHTML = `<i class="tqs-gr"></i><div class="tqs-hd"><button type="button" class="tqs-x" onclick="tqsX()" aria-label="Fermer">${TQS_XI}</button><div><input id="tqs-n" value="${esc(TQS.nom)}" maxlength="60" aria-label="Le nom du montage" oninput="TQS.nom=this.value" onkeydown="if(event.key==='Enter')this.blur()"><small>${tqsSay()}</small></div><button type="button" class="tqs-ok" onclick="tqsKeep()">Garder</button></div>
    ${vs.length ? `<div class="tqs-v n${Math.min(2, vs.length)}"></div>` : ''}
    <div class="tqs-tl"><div class="tqs-ru" role="slider" tabindex="0" aria-label="Position dans le montage"></div><div class="tqs-ts"></div><div class="tqs-ph"><span class="ln"></span><span class="ba"><svg viewBox="0 0 200 220" aria-hidden="true"><path d="${MEDI_BODY}"/></svg></span></div></div>
    <div class="tqs-bt"><div class="tqs-sg"></div><div class="flr-way has tqs-pl" style="--dz:${(tqsBt() * 2).toFixed(3)}s"><button type="button" class="flr-go" onclick="tqsGo()" aria-label="Lire le montage"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(38, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button></div></div>`;
  const V = tqsQ('.tqs-v'); if (V) vs.slice(0, 2).forEach(t => { V.appendChild(t.vid); if (vs.length === 1) t.vid.style.aspectRatio = t.r; else t.vid.style.aspectRatio = ''; });
  tqsBind(tqsQ('.tqs-tl')); tqsDraw(); tqsVidSync(1);
}
function tqsDraw() {   // la règle, les pistes, le bas
  const h = tqsQ('.tqs-ts'); if (!h) return; TQS.len = TQS.rec ? TQS.len : tqsLenC(); const L = tqsView(), st = L < 14 ? 2 : L < 45 ? 5 : L < 100 ? 10 : 30, R = TQS.rec;
  tqsQ('.tqs-ru').innerHTML = Array.from({length: Math.floor(TQS.len / st) + 1}, (_, i) => `<i style="left:${i * st / L * 100}%"${i * st / L > .93 ? ' class="z"' : ''}>${fpDur(i * st)}</i>`).join('');
  h.innerHTML = TQS.T.map((t, i) => `<div class="tqs-t${t.mu ? ' mu' : ''}${TQS.sel === i ? ' sel' : ''}" data-i="${i}" style="--c:${t.col}"><button type="button" class="tqs-m" onclick="tqsMute(${i})" aria-pressed="${t.mu}" aria-label="${t.mu ? 'Remettre le son de' : 'Couper le son de'} ${esc(t.n)}">${tqsMus(t.k, t.col)}<span>${TQS_SP}</span></button><div class="tqs-ln"><div class="tqs-c${t.film ? ' v' : ''}" role="button" tabindex="0" aria-pressed="${TQS.sel === i}" aria-label="${esc(t.n)}" style="left:${t.off / L * 100}%;width:${t.len / L * 100}%">${tqsClip(t)}</div></div></div>`).join('')
    + (R ? `<div class="tqs-t rec ${R.st}" style="--c:${TQS_COL[1]}"><span class="tqs-m">${tqsMus('voix', TQS_COL.find(c => !TQS.T.some(x => x.col === c)) || TQS_COL[1])}</span><div class="tqs-ln"><svg preserveAspectRatio="none"><path/></svg><p>${R.st === 'pret' ? 'Touche le rond, je compte 4 temps' : ''}</p></div></div>` : TQS.T.length < TQS_MAX ? '<button type="button" class="tqs-ad" onclick="tqsMore()"><i aria-hidden="true">+</i>Ajouter une piste</button>' : '');
  tqsBar(); tqsPaint();
}
function tqsBar() {
  const h = tqsQ('.tqs-sg'), t = TQS.T[TQS.sel], w = tqsQ('.tqs-pl'); if (!h) return; const R = TQS.rec, tm = '<em class="tqs-tm"></em>'; w.classList.toggle('rec', !!R);
  if (R) { h.innerHTML = `<p class="cp">Mets tes écouteurs, sinon tes prises repassent dans le micro.</p><button type="button" class="an" onclick="tqsRecX()">Annuler</button>`; if (!w.querySelector('.tqs-rb')) w.insertAdjacentHTML('beforeend', `<button type="button" class="tqs-rb" onclick="tqsRecTap()" aria-label="Enregistrer">${FP_RECM}</button>`); return; }
  const rb = w.querySelector('.tqs-rb'); if (rb) rb.remove(); const k = t ? t.lv : TQS_DO.findIndex(d => d[0] === TQS.dose), l = t ? TQS_LV : TQS_DO;
  h.innerHTML = `<p class="cp"><span>${t ? esc(t.n) : 'Le son de l’ensemble'}</span>${tm}</p><div class="rw"><div class="tqs-s" role="group" aria-label="${t ? 'Le volume de cette piste' : 'Où ça joue'}" style="--n:${l.length};--k:${k}"><i></i>${l.map((x, i) => `<button type="button" class="${i === k ? 'on' : ''}" aria-pressed="${i === k}" onclick="${t ? `tqsLv(${i})` : `tqsDose('${x[0]}')`}">${t ? x[0] : x[1]}</button>`).join('')}</div>${t ? `<button type="button" class="dl" onclick="tqsDel()" aria-label="Retirer cette piste">${l1cIc('trash')}</button>` : ''}</div>`;
}
let TQS_NB = -1;
function tqsPaint() {
  const P = tqsQ('.tqs-ph'); if (!P) return; const p = TQP.t, W = tqsW(), x = p / tqsView() * W, on = TQP.on, bt = tqsBt(), v = p % bt / bt; P.style.transform = `translateX(${x.toFixed(1)}px)`;
  const tm = tqsQ('.tqs-tm'); if (tm) tm.textContent = fpDur(p) + ' / ' + fpDur(TQS.len); const w = tqsQ('.tqs-pl'); w.classList.toggle('on', on); w.querySelector('.flr-go').setAttribute('aria-label', on ? 'Mettre en pause' : 'Lire le montage');
  const y = on ? -11 * 4 * v * (1 - v) : 0, q = !on ? 1 : v < .12 ? 1 - (.12 - v) * 2.2 : v > .9 ? 1 - (v - .9) * 1.2 : 1 + .08 * Math.sin(v * Math.PI); P.querySelector('.ba svg').style.transform = `translateY(${y.toFixed(1)}px) rotate(${on ? ((v - .5) * 22).toFixed(1) : -14}deg) scale(${(2 - q).toFixed(3)},${q.toFixed(3)})`;
  document.querySelectorAll('#tqs .tqs-t:not(.rec)').forEach(r => { const t = TQS.T[+r.dataset.i]; if (!t) return; const q = p - t.off; r.querySelector('.tqs-c').style.setProperty('--p', Math.max(0, Math.min(1, q / t.len)) * 100 + '%');
    let e = 0; if (on && !t.mu && q >= 0 && q < t.len) e = t.env[Math.floor((t.a + q % (t.E - t.a)) * 40)] || 0; r.classList.toggle('jo', e > .12); r.querySelector('.tqs-sv').style.transform = t.mu ? '' : `translateY(${(-e * 4).toFixed(1)}px) rotate(${(Math.sin(p / bt * Math.PI) * e * 7).toFixed(1)}deg) scale(${(1 + e * .06).toFixed(3)},${(1 - e * .05).toFixed(3)})`; });
}
function tqsGo() { TQP.on ? TQP.pause() : TQP.play(); }
async function tqsCh(play) { TQS.dirty = true; TQS.len = tqsLenC(); TQP.redo(); tqsDraw(); if (play && !TQP.on) TQP.play(); }
function tqsLive(t) { const n = TQP.N.get(t); if (n) n.g.gain.setTargetAtTime(tqsGain(t), audio().currentTime, .02); }
function tqsMute(i) { const t = TQS.T[i]; t.mu = !t.mu; TQS.dirty = true; tqsLive(t); vibre('cocher'); const r = tqsQ(`.tqs-t[data-i="${i}"]`); r.classList.toggle('mu', t.mu); const b = r.querySelector('.tqs-m'); b.setAttribute('aria-pressed', t.mu); b.setAttribute('aria-label', (t.mu ? 'Remettre le son de ' : 'Couper le son de ') + t.n); tqsPaint(); }
function tqsLv(q) { const t = TQS.T[TQS.sel]; t.lv = q; TQS.dirty = true; tqsLive(t); tqsQ('.tqs-s').style.setProperty('--k', q); tqsQ('.tqs-s').querySelectorAll('button').forEach((b, i) => { b.classList.toggle('on', i === q); b.setAttribute('aria-pressed', i === q); }); if (t.mu) tqsMute(TQS.sel); if (!TQP.on) TQP.play(); }
async function tqsDose(k) { if (k === TQS.dose) return; const h = tqsQ('.tqs-s'), i = TQS_DO.findIndex(d => d[0] === k); h.classList.add('at'); h.style.setProperty('--k', i); h.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i)); await Promise.all(TQS.T.map(t => tqsWet(t, k))); if (!TQS.s) return; TQS.dose = k; TQS.dirty = true; TQP.redo(); tqsBar(); tqsPaint(); if (!TQP.on) TQP.play(); }
function tqsSel(i) { TQS.sel = i; document.querySelectorAll('#tqs .tqs-t').forEach(r => { const on = +r.dataset.i === i; r.classList.toggle('sel', on); const c = r.querySelector('.tqs-c'); if (c) c.setAttribute('aria-pressed', on); }); tqsBar(); tqsPaint(); }
function tqsDel() { const i = TQS.sel, [t] = TQS.T.splice(i, 1), d = TQS.dirty; TQS.sel = -1; if (!TQS.T.length) { TQP.pause(); TQS.dirty = false; return tqsPick(); } TQS.dirty = true; TQP.redo(); tqsMain(); toast(`« ${t.n} » n’est plus dans le montage.`, false, () => { if (!TQS.s) return; TQS.T.splice(i, 0, t); TQS.dirty = d; TQP.redo(); tqsMain(); }); }
// glisser le milieu = déplacer ; glisser un bout = couper, ou répéter en tirant plus loin ; toucher = choisir la piste ; la règle = aller à
function tqsBind(h) {
  let g = null; const at = e => { const r = tqsQ('.tqs-ru').getBoundingClientRect(); return (e.clientX - r.left) / r.width * tqsView(); };
  const near = (x, t) => { const bt = tqsBt(), c = [Math.round(x / bt) * bt, 0]; TQS.T.forEach(o => { if (o !== t) c.push(o.off, o.off + o.len); }); let b = null; c.forEach(q => { if (Math.abs(q - x) < tqsView() * .012 && (b == null || Math.abs(q - x) < Math.abs(b - x))) b = q; }); return b; };
  h.addEventListener('pointerdown', e => { if (TQS.rec || TQS.busy) return; const c = e.target.closest('.tqs-c'), ru = e.target.closest('.tqs-ru,.tqs-ln'); if (!c && !ru) return; if (c) { const i = +c.closest('.tqs-t').dataset.i, t = TQS.T[i]; g = {c, i, t, m: e.target.classList.contains("tqs-h") ? (e.target.classList.contains('l') ? 'l' : 'r') : 'b', x: e.clientX, o: t.off, n: t.len, a: t.a, k: 0}; } else { g = {m: 's'}; tqsSel(-1); TQP.seek(at(e)); } try { h.setPointerCapture(e.pointerId); } catch (_) {} });
  h.addEventListener('pointermove', e => { if (!g) return; if (g.m === 's') return TQP.seek(at(e)); const dx = e.clientX - g.x; if (!g.k) { if (Math.abs(dx) < 5) return; g.k = 1; if (TQS.sel !== g.i) tqsSel(g.i); g.c.parentNode.parentNode.classList.add('dr'); }
    const t = g.t, L = tqsView(), d = dx / tqsW() * L; let s = null;
    if (g.m === 'b') { let o = g.o + d; s = near(o, t); if (s == null) { const r = near(o + t.len, t); if (r != null) s = r - t.len; } t.off = Math.max(0, s == null ? o : s); }
    else if (g.m === 'l') { let o = Math.max(g.o - g.a, Math.min(g.o + Math.min(g.n, t.E - g.a) - .5, g.o + d)); o = Math.max(0, o); s = near(o, t); if (s != null && s >= g.o - g.a && s < g.o + g.n - .5) o = s; t.a = Math.max(0, g.a + o - g.o); t.off = o; t.len = g.n - (o - g.o); }
    else { let n = Math.max(.5, g.n + d); s = near(t.off + n, t); if (s != null && s - t.off > .5) n = s - t.off; if (t.kind === 'video') n = Math.min(n, t.E - t.a); t.len = n; }
    if (s != null && !g.hit) vibre('cocher'); g.hit = s != null; g.c.style.left = t.off / L * 100 + '%'; if (g.m !== 'b') { g.c.style.width = t.len / L * 100 + '%'; g.c.innerHTML = tqsClip(t); } });
  const up = e => { if (!g) return; const q = g; g = null; if (q.m === 's') return; if (q.k) { TQS.dirty = true; tqsCh(); } else if (e.type === 'pointerup') tqsSel(TQS.sel === q.i ? -1 : q.i); };
  h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  h.addEventListener('keydown', e => { const c = e.target.closest('.tqs-c'), k = e.key; if (e.target.classList.contains('tqs-ru') && /^Arrow(Left|Right)$/.test(k)) { e.preventDefault(); return TQP.seek(TQP.t + (k === 'ArrowLeft' ? -1 : 1)); } if (!c) return; const i = +c.closest('.tqs-t').dataset.i; if (k === 'Enter' || k === ' ') { e.preventDefault(); tqsSel(TQS.sel === i ? -1 : i); } if (/^Arrow(Left|Right)$/.test(k)) { e.preventDefault(); TQS.T[i].off = Math.max(0, TQS.T[i].off + (k === 'ArrowLeft' ? -.05 : .05)); tqsCh(); const n = tqsQ(`.tqs-t[data-i="${i}"] .tqs-c`); if (n) n.focus(); } });
}

/* ── choisir : les prises de la fiche ; « Hors de cette fiche » ouvre le reste ── */
function tqsMore() { if (TQS.T.length >= 2 && !tqsPlus()) return plsP2(); if (TQP.on) TQP.pause(); tqsPick(); }
const tqsPo = (o, id) => { const m = o.m, v = m.kind === 'video', k = TQS.pk.indexOf(m.id); return `<button type="button" class="tqs-po${k >= 0 ? ' on' : ''}" aria-pressed="${k >= 0}" data-m="${m.id}" onclick="tqsTog('${m.id}')"><span class="fp-th${v ? '' : ' au poch c' + fpPochC(m)}" data-mid="${m.mediaId}" data-k="${m.kind}">${v ? `<video muted playsinline preload="metadata"></video><span class="fp-cam">${fpI('cam')}</span>` : fpPochSVG(m)}<span class="fp-du">${m.dur ? fpDur(m.dur) : ''}</span><i class="ck">${k >= 0 ? k + 1 : ''}</i></span><b>${esc(m.name || (v ? 'Ma vidéo' : 'Mon audio'))}</b>${id ? `<small>${esc(id)}</small>` : ''}</button>`; };
function tqsPick() {
  TQS.vue = 'pick'; TQS.pk = []; TQS.hors = false; const b = tqsQ('.tqs-box'); if (!b) return; const l = TQS.s.media.filter(m => m.kind === 'video' || m.kind === 'audio').sort((a, c) => (c.at || 0) - (a.at || 0)), first = !TQS.T.length;
  b.innerHTML = `<i class="tqs-gr"></i><div class="tqs-hd p"><button type="button" class="tqs-x" onclick="tqsX()" aria-label="${first ? 'Fermer' : 'Revenir au montage'}">${first ? TQS_XI : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'}</button><h2>${first ? 'Studio' : 'Ajouter une piste'}</h2><button type="button" class="tqs-ok" onclick="tqsPut()" disabled>${first ? 'Commencer' : 'Ajouter'}</button></div>
    <div class="tqs-sc">${first ? `<div class="tqs-say">${mediSVG('contente', {size: 40, anim: 'still'})}<p>Choisis ce que tu veux mettre ensemble. Chaque prise aura sa piste.</p></div>` : ''}<div class="tqs-g">${l.map(m => tqsPo({m})).join('')}</div><button type="button" class="tqs-ho" onclick="tqsHors(this)" aria-expanded="false">Hors de cette fiche<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.500l6 6 6-6"/></svg></button><div class="tqs-hh"></div></div>`; fpHydrate(b);
}
function tqsHors(b) {
  const on = TQS.hors = !TQS.hors, h = tqsQ('.tqs-hh'); b.setAttribute('aria-expanded', on); if (!on) { h.innerHTML = ''; return; } const l = cofAll().filter(o => o.s !== TQS.s);
  h.innerHTML = `<div class="tqs-h2"><button type="button" onclick="tqsRecNew()">${fpI('mic')}<span><b>M’enregistrer</b><small>par-dessus</small></span></button><button type="button" onclick="tqsImp()"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.500" y="3" width="11" height="18" rx="2.600"/><path d="M12 8v7M9 12l3 3 3-3"/></svg><span><b>Importer</b><small>de mon téléphone</small></span></button></div>${l.length ? `<div class="tqs-g">${l.map(o => tqsPo(o, cofIsBox(o.s) ? 'dans le Hub' : o.s.title)).join('')}</div>` : ''}`; fpHydrate(h); requestAnimationFrame(() => tqsQ('.tqs-sc').scrollTo({top: 9999, behavior: 'smooth'}));
}
function tqsTog(id) { const i = TQS.pk.indexOf(id); if (i >= 0) TQS.pk.splice(i, 1); else { if (TQS.T.length + TQS.pk.length >= TQS_MAX) return toast('Quatre pistes, c’est le maximum.', true); if (TQS.T.length + TQS.pk.length >= 2 && !tqsPlus()) return plsP2(); TQS.pk.push(id); } vibre('cocher');
  document.querySelectorAll('#tqs .tqs-po').forEach(b => { const k = TQS.pk.indexOf(b.dataset.m); b.classList.toggle('on', k >= 0); b.setAttribute('aria-pressed', k >= 0); b.querySelector('.ck').textContent = k >= 0 ? k + 1 : ''; }); tqsQ('.tqs-ok').disabled = !TQS.pk.length; }
function tqsPut() { const all = cofAll().map(o => o.m).concat(TQS.s.media), ms = TQS.pk.map(id => all.find(m => m.id === id)).filter(Boolean); const b = tqsQ('.tqs-ok'); b.disabled = true; b.textContent = 'Un instant…'; tqsAdd(ms); }
async function tqsAdd(ms) {
  const s = TQS.s, had = TQS.T.length; for (const m of ms) { const src = m.mix && ms.length === 1 && !had ? m.mix : [m]; for (const q of src) { const t = await tqsTrack(q); if (TQS.s !== s) return; if (!t) continue; if (q !== m) Object.assign(t, {k: q.k, n: q.n, off: q.off, len: q.len, a: q.a, E: q.E, lv: q.lv, mu: q.mu}); TQS.T.push(t); } if (src !== undefined && m.mix && !had && ms.length === 1) { TQS.dose = m.emb || ''; TQS.nom = m.name; if (TQS.dose) await Promise.all(TQS.T.map(t => tqsWet(t, TQS.dose))); } }
  if (!TQS.T.length) { toast('Je n’arrive pas à lire cette prise.', true); return tqsClose(); } if (had || ms.length > 1) TQS.dirty = true; TQS.sel = -1; TQP.redo(); tqsMain(); if (ms.length > 1 || had) TQP.play();
}
function tqsImp() {
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'audio/*,video/*'; f.onchange = async () => { const x = f.files[0]; if (!x) return; const v = x.type.startsWith('video'), id = 'tqs' + uid(); toast('Je l’ajoute…'); if (!await mediaPut({id, blob: x, type: x.type})) return; tqsAdd([{mediaId: id, kind: v ? 'video' : 'audio', name: x.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Importée'}]); }; f.click();
}

/* ── s'enregistrer par-dessus : dans une piste, en entendant les autres ── */
async function tqsMic() { throw new Error('micro'); }   // le vrai micro : à brancher sur l'enregistreur de l'appli
function tqsRecNew() { if (TQS.T.length >= TQS_MAX) return; TQS.rec = {st: 'pret'}; if (!TQS.T.length) TQS.len = 20; TQS.sel = -1; TQP.p = 0; tqsVue(); }
function tqsVue() { const l = TQS.len; tqsMain(); if (!TQS.T.length) TQS.len = l; tqsDraw(); }
async function tqsRecTap() {
  const R = TQS.rec; if (!R) return; if (R.st === 'rec') return tqsRecEnd(); if (R.st !== 'pret') return tqsRecX();
  R.st = 'compte'; const src = R.src = await tqsMic(); if (TQS.rec !== R) return; TQP.p = 0; tqsVidSync(1); tqsDraw(); const ac = audio(), bt = tqsBt(), ph = tqsQ('.tqs-t.rec p'); await ac.resume().catch(() => {});
  for (let i = 1; i <= 4; i++) { if (TQS.rec !== R || R.st !== 'compte') return; click(ac.currentTime + .01, i === 1); ph.innerHTML = `<span class="n">${i}</span>`; await new Promise(r => setTimeout(r, bt * 1000)); }
  if (TQS.rec !== R || R.st !== 'compte') return; R.st = 'rec'; tqsDraw(); const e = tqsEnv(src), W = tqsW(), sv = tqsQ('.tqs-t.rec .tqs-ln svg'), pa = sv.querySelector('path'), pts = []; sv.setAttribute('viewBox', `0 0 ${W} 52`);
  if (TQS.T.length) TQP.play(); else { TQP.on = true; TQP.p = 0; TQP.z = ac.currentTime; tqsTick(); }
  const it = () => { if (TQS.rec !== R || R.st !== 'rec') return; const q = TQP.t; if (!TQP.on || q >= Math.min(src.duration, TQS.len) - .05) return tqsRecEnd(); const v = e[Math.floor(q * 40)] || 0, n = Math.floor(q / tqsView() * W / 5); while (pts.length <= n) pts.push(v); if (v > pts[n]) pts[n] = v; pa.setAttribute('d', pts.map((x, i) => { const h = Math.max(1, x * 12); return `M${i * 5 + 2.5} ${32 - h}v${h * 2}`; }).join('')); requestAnimationFrame(it); }; it();
}
async function tqsRecEnd() {
  const R = TQS.rec; if (!R || R.st !== 'rec') return; R.st = 'fin'; const d = Math.max(1, Math.min(TQP.t, R.src.duration)); TQP.pause(); const sr = R.src.sampleRate, n = Math.floor(d * sr), b = audio().createBuffer(1, n, sr); b.copyToChannel(R.src.getChannelData(0).subarray(0, n), 0); const id = 'tqs' + uid(); recBuf[id] = b; if (!await mediaPut({id, blob: tqsWav(b), type: 'audio/wav'})) return tqsRecX();
  const t = await tqsTrack({mediaId: id, kind: 'audio', name: 'Par-dessus', k: 'voix'}); TQS.rec = null; TQS.T.push(t); TQS.dirty = true; TQP.p = 0; tqsMain(); tqsSel(TQS.T.length - 1); TQP.play();
}
function tqsRecX() { if (!TQS.rec) return; TQS.rec = null; if (TQP.on) TQP.pause(); TQP.p = 0; TQS.T.length ? tqsMain() : tqsPick(); }

/* ── garder : une nouvelle prise, audio ou vidéo selon ce qu'il y a dans le montage ── */
async function tqsSon() { const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(TQS.len * sr), sr), L = tqsLim(oc); L.connect(oc.destination); TQS.T.forEach(t => { if (tqsGain(t)) tqsNode(oc, t, L, 0, 0); }); return tqsWav(await oc.startRendering()); }
async function tqsFilm(prog) {   // le vrai film : l'image des vidéos sur un canevas, le son du montage, fabriqué dans le téléphone pendant qu'il se joue
  const vs = tqsVids().slice(0, 2), mime = shvMime(); if (mime === null) throw new Error('MediaRecorder absent'); const c = document.createElement('canvas'), ev = x => Math.round(x / 2) * 2;
  if (vs.length === 1) { const k = Math.min(1, 1280 / Math.max(vs[0].vid.videoWidth, vs[0].vid.videoHeight)); c.width = ev(vs[0].vid.videoWidth * k); c.height = ev(vs[0].vid.videoHeight * k); } else { c.width = 1080; c.height = 720; }
  const x = c.getContext('2d'), w = c.width / vs.length, ac = audio(), ds = ac.createMediaStreamDestination(), dr = () => { x.fillStyle = '#121014'; x.fillRect(0, 0, c.width, c.height); vs.forEach((t, i) => { if (t.vid.classList.contains('no')) return; const v = t.vid, k = Math.max(w / v.videoWidth, c.height / v.videoHeight), a = v.videoWidth * k, b = v.videoHeight * k; x.save(); x.beginPath(); x.rect(i * w, 0, w, c.height); x.clip(); x.drawImage(v, i * w + (w - a) / 2, (c.height - b) / 2, a, b); x.restore(); }); };
  const st = c.captureStream(30); ds.stream.getAudioTracks().forEach(t => st.addTrack(t)); const rec = new MediaRecorder(st, Object.assign(mime ? {mimeType: mime} : {}, {videoBitsPerSecond: 4e6})), ch = []; rec.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); }; const fin = new Promise(r => rec.onstop = r);
  TQS.out = ds; TQP.p = 0; tqsVidSync(1); await new Promise(r => setTimeout(r, 250)); dr(); rec.start(500); TQP.play();
  try { await new Promise((ok, no) => { const it = () => { if (!TQS.busy) return no(new Error('annulé')); dr(); prog(TQP.t / TQS.len); if (TQP.t >= TQS.len - .02) ok(); else requestAnimationFrame(it); }; it(); }); await new Promise(r => setTimeout(r, 120)); } finally { rec.stop(); await fin; TQP.pause(); TQS.out = null; st.getTracks().forEach(t => t.stop()); }
  return new Blob(ch, {type: (rec.mimeType || mime || 'video/webm').split(';')[0]});
}
async function tqsKeep() {
  if (TQS.busy || !TQS.T.length || TQS.rec) return; if ((TQS.dose || TQS.T.length > 2) && !tqsPlus()) return plsP2(); if (TQP.on) TQP.pause(); tqsSel(-1); TQS.busy = 1; const v = tqsVids().length > 0, s = TQS.s, box = tqsQ('.tqs-box'); box.classList.add('fab');
  tqsQ('.tqs-sg').innerHTML = `<p class="cp" role="status">${v ? 'Je monte ta vidéo, on la regarde ensemble…' : 'Je rassemble tes pistes…'}</p><div class="tqs-g2"><i></i></div>`; const pg = tqsQ('.tqs-g2 i'); let blob;
  try { blob = v ? await tqsFilm(p => { pg.style.width = p * 100 + '%'; }) : await tqsSon(); } catch (e) { console.warn('studio', e); TQS.busy = 0; if (!$('tqs')) return; box.classList.remove('fab'); tqsDraw(); toast('Je n’ai pas réussi à le monter. Réessaie.', true); return; }
  const id = 'tqs' + uid(); if (!await mediaPut({id, blob, type: blob.type})) { TQS.busy = 0; box.classList.remove('fab'); tqsDraw(); return; }
  const m = {id: uid(), kind: v ? 'video' : 'audio', name: TQS.nom.trim() || 'Mon montage', mediaId: id, at: Date.now(), a: 0, b: TQS.len, dur: TQS.len, emb: TQS.dose, mix: TQS.T.map(({k, n, mid, kind, a, E, off, len, lv, mu}) => ({k, n, mediaId: mid, kind, a, E, off, len, lv, mu}))}; s.media.push(m);
  if (cofIsBox(s)) cofSave(); else { s.updatedAt = Date.now(); await DB.put('sheets', clone(s)); } mes('studio_garde', m.kind, TQS.T.length); TQS.busy = 0; TQS.dirty = false; tqsClose(); FP.f = 'all'; if ($('fp-perso')) fpPerso(); try { son('garde'); } catch (e) {}
  const c = document.querySelector(`#fp-perso [onclick*="${m.id}"]`); if (c) { c.classList.add('tqs-new'); c.scrollIntoView({block: 'center', behavior: 'smooth'}); } toast(`Ta nouvelle prise ${v ? 'vidéo' : 'audio'} est là. Les autres n’ont pas bougé.`);
}

/* ── les deux portes, sans prendre de place : la ligne « Mes prises » et les outils d'une prise ── */
{ const _p = fpPerso; fpPerso = function () { const r = _p.apply(this, arguments), h = document.querySelector('#fp-perso .fp-sh'); if (h && cur && !cur._ko && (cur.media || []).some(m => m.kind === 'video' || m.kind === 'audio') && !h.querySelector('.tqs-b')) h.insertAdjacentHTML('beforeend', `<button type="button" class="tqs-b" onclick="tqsOpen()">${tqsIc()}Studio</button>`); return r; }; }
{ const _o = fpMediaPop; fpMediaPop = function (id) { const r = _o.apply(this, arguments), b = cur && !cur._ko && document.querySelector('#fp-pop .l1c-bb'); if (b && !b.querySelector('.tqs-l')) b.children[0].insertAdjacentHTML('afterend', `<button type="button" class="l1c-t tqs-l" onclick="tqsOpen([cur.media.find(m=>m.id==='${id}')])" aria-label="L’ouvrir dans le studio" title="Studio">${tqsIc()}</button>`); return r; }; }
NAVX.unshift(['#tqs', tqsX]); NAVX_SW.push(['#tqs .tqs-gr', () => tqsX()]);
function tqsEnv(b) {   // combien ça sonne, 40 fois par seconde : le musicien bouge avec son vrai son
  const d = b.getChannelData(0), st = Math.floor(b.sampleRate / 40), n = Math.ceil(d.length / st), e = new Float32Array(n); let mx = .001;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * st, z = Math.min(d.length, j + st); j < z; j += 3) s += Math.abs(d[j]); e[i] = s / (st / 3); mx = Math.max(mx, e[i]); }
  for (let i = 0, y = 0; i < n; i++) { const x = e[i] / mx; y = x > y ? x : y * .86; e[i] = y; } return e;
}
const tqsLim = ac => { const L = ac.createDynamicsCompressor(); L.threshold.value = -3; L.knee.value = 2; L.ratio.value = 14; L.attack.value = .003; L.release.value = .12; return L; };
function tqsWav(b) {
  const n = b.length, c = b.numberOfChannels, B = new DataView(new ArrayBuffer(44 + n * c * 2)), W = (p, s) => [...s].forEach((x, i) => B.setUint8(p + i, x.charCodeAt(0))), D = Array.from({length: c}, (_, i) => b.getChannelData(i));
  W(0, 'RIFF'); B.setUint32(4, 36 + n * c * 2, true); W(8, 'WAVEfmt '); B.setUint32(16, 16, true); B.setUint16(20, 1, true); B.setUint16(22, c, true); B.setUint32(24, b.sampleRate, true); B.setUint32(28, b.sampleRate * c * 2, true); B.setUint16(32, c * 2, true); B.setUint16(34, 16, true); W(36, 'data'); B.setUint32(40, n * c * 2, true);
  for (let i = 0, p = 44; i < n; i++) for (let q = 0; q < c; q++, p += 2) B.setInt16(p, Math.max(-1, Math.min(1, D[q][i])) * 32767, true); return new Blob([B], {type: 'audio/wav'});
}
