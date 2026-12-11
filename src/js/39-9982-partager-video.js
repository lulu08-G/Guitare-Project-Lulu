/* ═══════ PARTAGER · MA PRISE EN VIDÉO (6B, bêta) ═══════
   Maquette 6B : https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq. « Ma prise en vidéo » dans la feuille Partager (39-9981) :
   un écran avec l'aperçu 9:16 (ou 1:1) de la prise, les accords de la fiche qui défilent, Médi en signature.
   Tout est fabriqué dans le téléphone : canvas + captureStream + MediaRecorder, l'audio de la prise branché via Web Audio.
   Règle : la pochette reste nette (vignette), jamais floutée ni couverte de texte.
   Les accords changent « au bon moment » : une mesure par accord, au tempo de la fiche (comme le moteur de la grille,
   07-web-audio.js : un accord par mesure du rythme de la partie, 4 temps si la partie n'a pas de rythme). */
const SHV = {sel: 0, fmt: '9:16', chords: true, cells: false, medi: true, A: null, play: false, t0: 0, pt: 0, raf: 0, busy: false, tok: 0, opts: []};
const SHV_MAX = 90;   // secondes de vidéo au plus

/* ── les prises proposées : celles de la fiche, puis celles du rythme de chaque partie ── */
function shvOptions(s) {
  const o = shTakes(s).map(m => ({id: m.mediaId, name: m.name || (m.kind === 'video' ? 'Ma vidéo' : 'Mon audio'), a: m.a || 0, b: m.b || m.dur || 0, part: null}));
  (s.parts || []).forEach((p, i) => fpTakes(p).forEach(t => o.push({id: t.mediaId, name: (p.name || 'Partie ' + (i + 1)) + ' · ' + fpTakeName(p, t), a: t.start || 0, b: t.end || t.dur || 0, part: i, loop: true})));
  return o;
}
// la suite des accords : [{name, bar (durée d'une mesure en s), part}]
function shvChords(s, opt) {
  const bpm = +s.bpm || 90, idx = opt.part != null ? [opt.part] : (s.parts || []).map((p, i) => i), L = [];
  idx.forEach(i => { const p = s.parts[i]; if (!p) return;
    const beats = RH_BEATS[p.rhythm && p.rhythm.mes] || 4;
    (p.chords || []).forEach(c => L.push({name: c.name || '', bar: beats * 60 / bpm, part: i})); });
  return L;
}

/* ── chargement de la prise (vidéo ou audio) + pochette ── */
function shvCover(s) {
  return new Promise(ok => {
    // 10/12 : une pochette d'Apple ne va pas dans une vidéo (pas de badge possible) : la pochette de Médi la remplace ; ta photo reste
    let u = ''; try { const d = document.createElement('div'); d.innerHTML = faCover(s, 200, 36); const im = d.querySelector('img');
      u = im && !im.dataset.ap ? im.getAttribute('src') : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(moPochMedi(s.title, 200, 0).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); } catch (e) {}
    if (!u) return ok(null);
    const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = u;
  });
}
async function shvLoad(s, opt) {
  const rec = await DB.get('media', opt.id); if (!rec) throw new Error('prise absente');
  const A = {opt, chords: shvChords(s, opt), cover: await shvCover(s), peaks: null, video: null, buf: null, url: null};
  if (/^video/.test(rec.blob.type)) {
    A.url = URL.createObjectURL(rec.blob); const v = A.video = document.createElement('video');
    v.playsInline = true; v.muted = true; v.preload = 'auto'; v.src = A.url;
    await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(new Error('vidéo')); });
    A.dur = isFinite(v.duration) && v.duration > 0 ? v.duration : (opt.b || 10);
  } else {
    A.buf = await recBuffer(opt.id); if (!A.buf) throw new Error('audio');
    A.dur = A.buf.duration;
  }
  A.a = Math.max(0, Math.min(opt.a || 0, A.dur - .1));
  A.b = opt.b > A.a ? Math.min(opt.b, A.dur) : A.dur;
  A.D = Math.min(SHV_MAX, Math.max(.5, A.b - A.a));
  if (A.buf) {   // l'onde : 90 barres
    const d = A.buf.getChannelData(0), sr = A.buf.sampleRate, n = 90, i0 = Math.floor(A.a * sr), len = Math.floor(A.D * sr), P = [];
    for (let k = 0; k < n; k++) { let m = 0; const s0 = i0 + Math.floor(k * len / n), s1 = i0 + Math.floor((k + 1) * len / n), st = Math.max(1, Math.floor((s1 - s0) / 40)); for (let j = s0; j < s1 && j < d.length; j += st) m = Math.max(m, Math.abs(d[j])); P.push(m); }
    const mx = Math.max(.001, ...P); A.peaks = P.map(v => Math.pow(v / mx, .8));
  }
  return A;
}
function shvFree() { const A = SHV.A; if (!A) return; if (A.video) { A.video.pause(); A.video.removeAttribute('src'); A.video.load(); } if (A.url) URL.revokeObjectURL(A.url); SHV.A = null; }

/* ── le dessin d'une image de la vidéo, au temps t (en secondes) : toujours dans un repère de 1080 de large ── */
function shvIdx(t) {   // l'accord du moment : une mesure par accord, la suite boucle
  const L = SHV.A.chords; if (!L.length) return 0;
  let tot = 0; L.forEach(c => tot += c.bar); let u = tot ? t % tot : 0;
  for (let i = 0; i < L.length; i++) { if (u < L[i].bar - 1e-6) return i; u -= L[i].bar; }
  return L.length - 1;
}
function shvRender(x, H, t) {
  const A = SHV.A, s = cur, sq = H === 1080, W = 1080;
  const Lh = sq ? {cov: 120, hy: 56, midY: 214, midH: 380, cellY: 626, chY: 720, chH: 190, sig: 1020}
                : {cov: 200, hy: 76, midY: 340, midH: 1020, cellY: 1410, chY: 1560, chH: 200, sig: 1850};
  x.fillStyle = SH_C.bg; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  // en-tête : la pochette en vignette nette, le texte à côté
  const cv = Lh.cov, cx0 = 72;
  if (A.cover) { x.save(); x.beginPath(); x.roundRect(cx0, Lh.hy, cv, cv, cv * .18); x.clip(); x.drawImage(A.cover, cx0, Lh.hy, cv, cv); x.restore(); }
  else { x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(cx0, Lh.hy, cv, cv, cv * .18); x.fill(); shMedi(x, cx0 + cv / 2, Lh.hy + cv / 2, cv * .55); }
  const tx = cx0 + cv + 36, tw = W - tx - 72, ts = sq ? 52 : 64;
  x.font = shFont(800, ts, 'd'); const tl = shWrap(x, s.title || 'Ma fiche', tw).slice(0, 2);
  const meta = [s.artist, 'ma version', s.capo > 0 ? 'capo ' + s.capo : 'sans capo'].filter(Boolean).join(' · ');
  const bh = tl.length * (ts + 8) + 44, by = Lh.hy + (cv - bh) / 2 + ts;
  x.fillStyle = SH_C.cream; tl.forEach((l, i) => x.fillText(l, tx, by + i * (ts + 8)));
  x.fillStyle = SH_C.brume; x.font = shFont(500, sq ? 28 : 32); x.save(); x.beginPath(); x.rect(tx, 0, tw, H); x.clip(); x.fillText(meta, tx, by + tl.length * (ts + 8) - 4); x.restore();
  // le milieu : la vidéo de la prise, ou l'onde qui avance
  const mx = 72, mw = W - 144, my = Lh.midY, mh = Lh.midH;
  x.save(); x.beginPath(); x.roundRect(mx, my, mw, mh, 44); x.clip(); x.fillStyle = SH_C.s1; x.fillRect(mx, my, mw, mh);
  if (A.video) {
    const v = A.video;
    if (v.videoWidth) { const r = Math.max(mw / v.videoWidth, mh / v.videoHeight), dw = v.videoWidth * r, dh = v.videoHeight * r; x.drawImage(v, mx + (mw - dw) / 2, my + (mh - dh) / 2, dw, dh); }
  } else if (A.peaks) {
    const n = A.peaks.length, bw = mw / n, f = Math.min(1, t / A.D);
    A.peaks.forEach((p, i) => { const h = Math.max(10, p * (mh - 120)); x.fillStyle = (i + .5) / n <= f ? SH_C.or : SH_C.line; x.beginPath(); x.roundRect(mx + i * bw + bw * .18, my + (mh - h) / 2, bw * .64, h, bw * .3); x.fill(); });
  }
  x.restore();
  const ci = shvIdx(t), cc = A.chords[ci];
  // le rythme en cases (la partie en cours)
  if (SHV.cells && cc && s.parts[cc.part] && rhHas(s.parts[cc.part].rhythm)) {
    const rh = s.parts[cc.part].rhythm, per = rhPerBar(rh.mes, rh.res), nb = Math.max(1, rh.bars || 1);
    const pos = Math.min(per - 1, Math.floor((t / cc.bar % 1) * per)), bar = ci % nb, w = (W - 144) / per;
    for (let k = 0; k < per; k++) {
      const c = rh.cells[(bar * per + k) % rh.cells.length], X = 72 + k * w, on = k === pos;
      x.fillStyle = on ? SH_C.or : c ? SH_C.s2 : SH_C.s1; x.beginPath(); x.roundRect(X + 3, Lh.cellY, w - 6, 84, 14); x.fill();
      if (c) { x.fillStyle = on ? SH_C.ink : SH_C.cream; x.font = shFont(800, 32, 'd'); x.textAlign = 'center'; x.fillText(c.d === 'U' ? '↑' : '↓', X + w / 2, Lh.cellY + 54); }
    }
    x.textAlign = 'left';
  }
  // les accords de la partie, l'accord en cours en orange
  if (SHV.chords && cc) {
    const mine = A.chords.map((c, i) => ({c, i})).filter(o => o.c.part === cc.part), pos = mine.findIndex(o => o.i === ci), N = Math.min(4, mine.length);
    const st = Math.max(0, Math.min(pos - 1, mine.length - N)), cw = (W - 144) / N;
    for (let k = 0; k < N; k++) {
      const o = mine[st + k], on = o.i === ci, X = 72 + k * cw;
      if (on) { x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(X + 6, Lh.chY, cw - 12, Lh.chH, 36); x.fill();
        const f = Math.min(1, (t % cc.bar) / cc.bar); x.fillStyle = SH_C.or; x.beginPath(); x.roundRect(X + 40, Lh.chY + Lh.chH - 30, Math.max(8, (cw - 80) * f), 8, 4); x.fill(); }
      x.fillStyle = on ? SH_C.or : SH_C.brume; x.font = shFont(800, on ? 88 : 64, 'd'); x.textAlign = 'center'; x.fillText(o.c.name, X + cw / 2, Lh.chY + Lh.chH / 2 + (on ? 18 : 6));
    }
    x.textAlign = 'left';
  }
  if (SHV.medi) {
    tmSig(x, 72 + 30, Lh.sig - 12, 70); x.fillStyle = SH_C.cream; x.font = shFont(800, 38, 'd'); x.fillText('Médi : carnet de guitare', 72 + 82, Lh.sig);
    x.fillStyle = SH_C.brume; x.font = shFont(500, 28); x.textAlign = 'right'; x.fillText('ma prise', W - 72, Lh.sig); x.textAlign = 'left';
  }
}
const shvH = () => SHV.fmt === '1:1' ? 1080 : 1920;

/* ── l'écran ── */
function shvScreen() {
  let m = $('shv'); if (m) return m;
  m = document.createElement('div'); m.id = 'shv'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Ma prise en vidéo');
  document.body.appendChild(m); document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && m.classList.contains('on') && !SHV.busy) shvClose(); });
  return m;
}
const shvSw = (k, label, on) => `<button type="button" class="shv-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-k="${k}" onclick="shvToggle('${k}')"><span>${label}</span><i aria-hidden="true"></i></button>`;
const SHV_GO = '<button type="button" class="shv-btn" id="shv-btn" onclick="shvShare()">Partager</button><small>La vidéo est fabriquée dans ton téléphone.</small>';
function shvHTML() {
  const o = SHV.opts, sq = SHV.fmt === '1:1';
  const pick = o.length > 1 ? `<div class="shv-takes" role="radiogroup" aria-label="Quelle prise">${o.map((t, i) => `<button type="button" role="radio" aria-checked="${i === SHV.sel}" class="shv-chip${i === SHV.sel ? ' on' : ''}" onclick="shvPick(${i})">${esc(t.name)}</button>`).join('')}</div>` : '';
  return `<div class="shv-top"><button type="button" class="btn-icon" onclick="shvClose()" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h2>Ma prise en vidéo</h2></div>
  <div class="shv-body">${pick}
    <div class="shv-pv ${sq ? 'fsq' : 'fv'}"><canvas id="shv-cv" width="${sq ? 540 : 405}" height="${sq ? 540 : 720}" onclick="shvPlay()" aria-label="Aperçu de la vidéo"></canvas><button type="button" class="shv-pl" id="shv-pl" onclick="shvPlay()" aria-label="Voir l’aperçu"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></button></div>
    <div class="shv-fm" role="radiogroup" aria-label="Format">${[['9:16', '9:16 · TikTok, Reels'], ['1:1', '1:1']].map(([k, l]) => `<button type="button" role="radio" aria-checked="${SHV.fmt === k}" class="shv-chip${SHV.fmt === k ? ' on' : ''}" onclick="shvFmt('${k}')">${l}</button>`).join('')}</div>
    <div class="shv-sws">${shvSw('chords', 'Les accords à l’écran', SHV.chords)}${shvSw('cells', 'Le rythme en cases', SHV.cells)}${shvSw('medi', 'Médi en signature', SHV.medi)}</div>
    <div class="shv-go" id="shv-go">${SHV_GO}</div>
  </div>`;
}
async function shvOpen() {
  if (!cur) return; try { stopPlay(); } catch (e) {}
  SHV.opts = shvOptions(cur); if (!SHV.opts.length) { toast('Enregistre d’abord une prise dans la fiche.'); return; }
  SHV.sel = 0; SHV.pt = 0; const m = shvScreen(); m.classList.add('on'); document.body.classList.add('shv-open');
  await shvRebuild();
}
async function shvRebuild() {
  const tok = ++SHV.tok; shvStop(); shvFree(); SHV.pt = 0;
  $('shv').innerHTML = shvHTML();
  let A; try { A = await shvLoad(cur, SHV.opts[SHV.sel]); } catch (e) { if (tok === SHV.tok) toast('Je n’ai pas pu lire cette prise.', true); return; }
  if (tok !== SHV.tok) { SHV.A = A; shvFree(); return; }
  SHV.A = A;
  try { await document.fonts.ready; } catch (e) {}
  shvFrame(0);
}
function shvFrame(t) {
  const c = $('shv-cv'); if (!c || !SHV.A) return;
  const x = c.getContext('2d'), H = shvH(), k = c.width / 1080;
  x.setTransform(k, 0, 0, k, 0, 0); shvRender(x, H, t); x.setTransform(1, 0, 0, 1, 0, 0);
}
function shvPick(i) { if (SHV.busy) return; SHV.sel = i; shvRebuild(); }
function shvFmt(f) { if (SHV.busy) return; SHV.fmt = f; shvRebuild(); }
function shvToggle(k) {
  if (SHV.busy) return; SHV[k] = !SHV[k];
  const b = document.querySelector(`#shv .shv-sw[data-k="${k}"]`); if (b) { b.classList.toggle('on', SHV[k]); b.setAttribute('aria-checked', SHV[k]); }
  if (!SHV.play) shvFrame(SHV.pt);
}
function shvStop() { SHV.play = false; cancelAnimationFrame(SHV.raf); const A = SHV.A; if (A && A.video) A.video.pause(); const p = $('shv-pl'); if (p) p.classList.remove('hid'); }
function shvClose() { if (SHV.busy) return; SHV.tok++; shvStop(); shvFree(); const m = $('shv'); if (m) { m.classList.remove('on'); m.innerHTML = ''; } document.body.classList.remove('shv-open'); }
// l'aperçu : les images défilent (la vidéo sans son), un toucher l'arrête
function shvPlay() {
  const A = SHV.A; if (!A || SHV.busy) return;
  if (SHV.play) { shvStop(); return; }
  SHV.play = true; $('shv-pl').classList.add('hid'); SHV.t0 = performance.now() / 1000;
  if (A.video) { A.video.currentTime = A.a; A.video.play().catch(() => {}); }
  const tick = () => { if (!SHV.play) return; const t = performance.now() / 1000 - SHV.t0; if (t >= A.D) { shvStop(); SHV.pt = 0; shvFrame(0); return; } SHV.pt = t; shvFrame(t); SHV.raf = requestAnimationFrame(tick); };
  tick();
}

/* ── fabriquer la vidéo dans le téléphone, puis le menu Partager ── */
const shvMime = () => {
  if (typeof MediaRecorder === 'undefined') return null;
  const L = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return L.find(m => MediaRecorder.isTypeSupported(m)) || '';
};
async function shvMake(onProg) {
  const A = SHV.A, H = shvH(), mime = shvMime();
  if (mime === null) throw new Error('MediaRecorder absent');
  const c = document.createElement('canvas'); c.width = 1080; c.height = H; const x = c.getContext('2d');
  const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), dest = ac.createMediaStreamDestination();
  await ac.resume().catch(() => {});
  const sink = SHV.sink ? await SHV.sink(ac, dest) : dest;   // 08/12 (EX2) : le son « Amélioré » passe par la chaîne du Labo
  const stream = c.captureStream(30); dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  let src = null, vid = null;
  if (A.video) {
    vid = document.createElement('video'); vid.playsInline = true; vid.preload = 'auto'; vid.src = A.url;
    await new Promise(ok => { vid.onloadeddata = ok; vid.onerror = ok; });
    ac.createMediaElementSource(vid).connect(sink);
    await new Promise(ok => { vid.onseeked = ok; vid.currentTime = A.a; setTimeout(ok, 800); });
  } else { src = ac.createBufferSource(); src.buffer = A.buf; src.connect(sink); if (A.opt.loop) { src.loop = true; src.loopStart = A.a; src.loopEnd = A.b; } }
  const prev = A.video; A.video = vid;   // le dessin lit cette vidéo-ci le temps de la fabrication
  try {
    const rec = new MediaRecorder(stream, Object.assign(mime ? {mimeType: mime} : {}, {videoBitsPerSecond: 5e6})), chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(ok => rec.onstop = ok);
    shvRender(x, H, 0); rec.start(200);
    if (vid) await vid.play().catch(() => {});
    if (src) src.start(0, A.a);
    const t0 = performance.now() / 1000;
    await new Promise(ok => { const tick = () => { const t = performance.now() / 1000 - t0; shvRender(x, H, Math.min(t, A.D)); onProg(Math.min(1, t / A.D)); if (t >= A.D) ok(); else requestAnimationFrame(tick); }; tick(); });
    await new Promise(r => setTimeout(r, 150)); rec.stop(); await done;
    return new Blob(chunks, {type: (rec.mimeType || mime || 'video/webm').split(';')[0]});
  } finally {
    if (vid) vid.pause(); if (src) { try { src.stop(); } catch (e) {} }
    stream.getTracks().forEach(t => t.stop()); ac.close().catch(() => {}); A.video = prev;
  }
}
async function shvShare() {
  if (SHV.busy || !SHV.A) return;
  if (shvMime() === null) { toast('Ce navigateur ne sait pas fabriquer la vidéo.', true); return; }
  shvStop(); SHV.busy = true; const go = $('shv-go');
  go.innerHTML = `<div class="shv-prog" role="status" aria-live="polite">${mediSVG('concentree', {size: 56, anim: 'breathe'})}<div><b>Je fabrique ta vidéo…</b><div class="shv-bar"><i id="shv-bi"></i></div></div></div>`;
  let blob = null;
  try { blob = await shvMake(p => { const b = $('shv-bi'); if (b) b.style.width = Math.round(p * 100) + '%'; }); }
  catch (e) { console.warn('vidéo', e); }
  SHV.busy = false;
  const g2 = $('shv-go'); if (g2) g2.innerHTML = SHV_GO;
  if (!blob || !blob.size) { toast('Je n’ai pas réussi à faire la vidéo.', true); return; }
  window.shvLast = blob;
  const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm';
  if (await shSend(blob, shFile(cur, ext), cur.title || 'Ma prise')) toast('La vidéo est prête.');
}
