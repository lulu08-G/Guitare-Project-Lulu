/* ═══════ EXPORT VIDÉO · EX2 (08/12, choix de Lucas) ═══════
   Maquette EX2 « les outils en bas, avec ta prise en bande (comme le montage des Reels) » : https://claude.ai/artifact/Vkp1f3V6ksnwPL3i3qxcfq
   Remplace l'écran de 39-9982 (6B) sans toucher aux points d'entrée (shvOpen, shvPick, shvRebuild, shvClose) ni au moteur
   d'enregistrement (shvMake : canvas + MediaRecorder, mp4 sinon webm, 90 s). L'écran prend tout le téléphone : la vidéo (ou la
   pochette et l'onde d'une prise audio) en grand, Médi = lancer l'aperçu, la prise en bande avec les accords posés au-dessus de
   la barre d'outils (Accords, Format, Son, Médi, Rogner, Partager).
   Accords : « Qui défilent » (accords calés : p.cal, posés sur la prise), « Un à la fois », « L'encadré », « Aucun » ; sans calage,
   « Qui défilent » est grisé et les deux autres suivent le tempo (une mesure par accord, comme 6B).
   Règle : la pochette reste nette, jamais recouverte ni floutée (les accords ne passent pas dessus). */
const EX2 = {acc: 'roll', snd: 'raw', open: null, s: 0, e: 0, drag: null};
const EX2_TOOLS = [['acc', 'Accords'], ['fmt', 'Format'], ['snd', 'Son'], ['me', 'Médi'], ['cut', 'Rogner']];
const EX2_IC = {
  acc: '<svg class="ex2-i" width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M5 8.5h14M9.7 3.5v17M14.3 3.5v17"/></svg>',
  fmt: '<svg class="ex2-i" width="22" height="22" viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/></svg>',
  snd: '<svg class="ex2-i" width="22" height="22" viewBox="0 0 24 24"><path d="M4 12h2M8 8v8M12 5v14M16 9v6M20 11v2"/></svg>',
  me: '<svg width="22" height="22" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path d="' + MEDI_BODY + '" fill="none" stroke="currentColor" stroke-width="16"/></g></svg>',
  cut: '<svg class="ex2-i" width="22" height="22" viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5L20 17M8 16.5L20 7"/></svg>'
};

/* ── les accords du moment : calés sur la prise (p.cal) sinon au tempo, une mesure par accord ── */
function ex2Prep(s, opt, A) {
  const part = opt.part != null ? s.parts[opt.part] : null, len = Math.max(.1, A.b - A.a);
  A.a0 = A.a; A.b0 = A.b; A.len0 = len;
  let cal = null;
  if (part && part.rec && part.rec.mediaId === opt.id && typeof pbCal === 'function') cal = pbCal(part, 'snd');
  let ev = [], total = 0;
  if (cal) { ev = cal.map(o => ({n: part.chords[o.c].name, t: Math.min(len, o.x * len), part: opt.part, ci: o.c})); total = len; }
  else {
    const cnt = {}; A.chords.forEach(c => { const k = cnt[c.part] = (cnt[c.part] || 0); cnt[c.part]++; ev.push({n: c.name, t: total, part: c.part, ci: k}); total += c.bar; });
  }
  A.ex = {cal: !!cal, ev, total: Math.max(.1, total), part};
  // la bande de découpe : on garde la zone déjà choisie dans la fiche, 90 s au plus
  EX2.s = 0; EX2.e = Math.min(len, SHV_MAX);
  if (!A.ex.cal && EX2.acc === 'roll') EX2.acc = 'one';
}
function ex2At(t) {
  const A = SHV.A, m = A && A.ex; if (!m || !m.ev.length) return null;
  const u = ((A.a - A.a0) + t) % m.total; let i = 0;
  m.ev.forEach((e, k) => { if (e.t <= u + 1e-6) i = k; });
  const nx = i + 1 < m.ev.length ? m.ev[i + 1].t : m.total, d = Math.max(1e-3, nx - m.ev[i].t);
  return {m, i, frac: Math.max(0, Math.min(1, (u - m.ev[i].t) / d))};
}
const ex2PartName = (s, i) => i == null ? '' : ((s.parts[i] && s.parts[i].name) || 'Partie ' + (i + 1));

/* ── une image de la vidéo, au temps t, dans un repère de 1080 de large ── */
function ex2Fit(x, t, maxW) {   // texte raccourci avec « … » s'il dépasse
  if (x.measureText(t).width <= maxW) return t;
  while (t.length > 1 && x.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}
function ex2Render(x, H, t) {
  const A = SHV.A, s = cur, W = 1080, sq = H === 1080, vid = !!A.video, at = ex2At(t), m = A.ex;
  const ab = SHV.acc || EX2.acc, part = m.part, pn = ex2PartName(s, A.opt.part);
  const Ly = vid ? (sq ? {pill: 70, box: 150, one: 470, rib: 800, sig: 1030} : {pill: 110, box: 210, one: Math.round(H * .44), rib: 1500, sig: 1840})
                 : (sq ? {box: 440, one: 560, rib: 850, sig: 1030} : {box: 1130, one: 1290, rib: 1520, sig: 1840});
  x.fillStyle = SH_C.bg; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  if (vid) {
    const v = A.video;
    if (v.videoWidth) { const r = Math.max(W / v.videoWidth, H / v.videoHeight), dw = v.videoWidth * r, dh = v.videoHeight * r; x.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh); }
    else { x.fillStyle = SH_C.s1; x.fillRect(0, 0, W, H); }
    // le titre, en pastille sur la vidéo
    x.font = shFont(800, 44, 'd'); const tt = ex2Fit(x, (s.title || 'Ma fiche') + (pn && s.parts.length > 1 ? ' · ' + pn : ''), 560), tw = x.measureText(tt).width + 64;
    x.fillStyle = 'rgba(18,16,20,.62)'; x.beginPath(); x.roundRect((W - tw) / 2, Ly.pill - 50, tw, 84, 42); x.fill();
    x.fillStyle = SH_C.cream; x.textAlign = 'center'; x.fillText(tt, W / 2, Ly.pill + 8); x.textAlign = 'left';
  } else {
    // prise audio : la pochette nette, le titre, puis l'onde qui avance
    const cv = sq ? 300 : 600, cx0 = sq ? 72 : (W - 600) / 2, cy0 = sq ? 72 : 220;
    if (A.cover) { x.save(); x.beginPath(); x.roundRect(cx0, cy0, cv, cv, cv * .12); x.clip(); x.drawImage(A.cover, cx0, cy0, cv, cv); x.restore(); }
    else { x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(cx0, cy0, cv, cv, cv * .12); x.fill(); shMedi(x, cx0 + cv / 2, cy0 + cv / 2, cv * .5); }
    const meta = [s.artist, pn && s.parts.length > 1 ? pn : '', s.capo > 0 ? 'capo ' + s.capo : 'sans capo'].filter(Boolean).join(' · ');
    if (sq) {
      const tx = cx0 + cv + 40, tw = W - tx - 72; x.font = shFont(800, 60, 'd'); const tl = shWrap(x, s.title || 'Ma fiche', tw).slice(0, 2), by = cy0 + cv / 2 - (tl.length - 1) * 34;
      x.fillStyle = SH_C.cream; tl.forEach((l, i) => x.fillText(l, tx, by + i * 68));
      x.fillStyle = SH_C.brume; x.font = shFont(500, 32); x.fillText(ex2Fit(x, meta, tw), tx, by + tl.length * 68 - 8);
    } else {
      x.textAlign = 'center'; x.font = shFont(800, 72, 'd'); const tl = shWrap(x, s.title || 'Ma fiche', W - 144).slice(0, 2);
      x.fillStyle = SH_C.cream; tl.forEach((l, i) => x.fillText(l, W / 2, 940 + i * 80));
      x.fillStyle = SH_C.brume; x.font = shFont(500, 38); x.fillText(ex2Fit(x, meta, W - 144), W / 2, 940 + tl.length * 80 - 10); x.textAlign = 'left';
    }
    if (A.peaks) {
      const by = sq ? 420 : 1190, bh = sq ? 240 : 200, n = A.peaks.length, mw = W - 144, bw = mw / n, f = Math.min(1, t / A.D);
      A.peaks.forEach((p, i) => { const h = Math.max(10, p * bh); x.fillStyle = (i + .5) / n <= f ? SH_C.or : SH_C.line; x.beginPath(); x.roundRect(72 + i * bw + bw * .18, by + (bh - h) / 2, bw * .64, h, bw * .3); x.fill(); });
    }
  }
  // les accords
  if (at && ab !== 'none') {
    const ev = m.ev, n = ev.length, cur0 = ev[at.i];
    if (ab === 'roll' && m.cal) {
      const cw = 210, ch = 140, step = 240, cy = Ly.rib, base = at.i;
      for (let j = -3; j <= 4; j++) {
        const e = ev[((base + j) % n + n) % n], X = W / 2 + (j - at.frac) * step, a = Math.max(0, 1 - Math.pow(Math.abs(X - W / 2) / (W * .56), 2)); if (a <= .02) continue;
        x.globalAlpha = a; x.fillStyle = j === 0 ? SH_C.or : 'rgba(18,16,20,.78)'; x.beginPath(); x.roundRect(X - cw / 2, cy - ch / 2, cw, ch, 38); x.fill();
        x.fillStyle = j === 0 ? SH_C.ink : SH_C.cream; let fs = 70; x.font = shFont(800, fs, 'd'); while (fs > 36 && x.measureText(e.n).width > cw - 28) x.font = shFont(800, fs -= 4, 'd');
        x.textAlign = 'center'; x.fillText(ex2Fit(x, e.n, cw - 28), X, cy + fs * .36);
      }
      x.globalAlpha = 1; x.textAlign = 'left'; shMedi(x, W / 2, cy - ch / 2 - 40, 50);
    } else if (ab === 'one' || (ab === 'roll' && !m.cal)) {
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 36; x.shadowOffsetY = 4; x.textAlign = 'center';
      x.fillStyle = SH_C.cream; x.font = shFont(800, 230, 'd'); x.fillText(ex2Fit(x, cur0.n, W - 160), W / 2, Ly.one + 80); x.restore();
      x.textAlign = 'center'; x.fillStyle = SH_C.cream; x.font = shFont(700, 40); x.globalAlpha = .85; if (pn && s.parts.length > 1) x.fillText(pn, W / 2, Ly.one + 150); x.globalAlpha = 1; x.textAlign = 'left';
    } else if (ab === 'box') {
      const idx = part ? [A.opt.part] : (s.parts || []).map((p, i) => i).filter(i => (s.parts[i].chords || []).some(c => c.name));
      const lines = idx.slice(0, 4).map(i => ({i, lb: ex2PartName(s, i), ch: (s.parts[i].chords || []).filter(c => c.name).map(c => c.name)})).filter(l => l.ch.length);
      if (lines.length) {
        const fs = 40, lh = 62; let bw = 0;
        lines.forEach(l => { x.font = shFont(800, fs, 'd'); let w = x.measureText(l.lb + '  ').width; x.font = shFont(700, fs); l.ch.forEach(c => w += x.measureText(c + '  ').width); bw = Math.max(bw, w); });
        bw = Math.min(W - 144, bw + 44);
        x.fillStyle = 'rgba(18,16,20,.8)'; x.beginPath(); x.roundRect(72, Ly.box, bw, lines.length * lh + 36, 34); x.fill();
        lines.forEach((l, r) => {
          let X = 94; const Y = Ly.box + 26 + lh * r + 40;
          x.font = shFont(800, fs, 'd'); x.fillStyle = SH_C.cream; x.fillText(l.lb, X, Y); X += x.measureText(l.lb + '  ').width;
          x.font = shFont(700, fs);
          l.ch.forEach((c, k) => { const w = x.measureText(c + '  ').width; if (X + w > 72 + bw - 10) return; x.fillStyle = cur0.part === l.i && cur0.ci === k ? SH_C.or : SH_C.brume; x.fillText(c, X, Y); X += w; });
        });
      }
    }
  }
  if (SHV.medi) {
    const sg = Ly.sig;
    if (vid) { x.fillStyle = 'rgba(18,16,20,.62)'; x.beginPath(); x.roundRect(60, sg - 62, 470, 84, 42); x.fill(); }
    shMedi(x, 72 + 34, sg - 14, 70); x.fillStyle = SH_C.cream; x.font = shFont(800, 38, 'd'); x.fillText('Guitar Memory', 72 + 86, sg);
    if (!vid) { x.fillStyle = SH_C.brume; x.font = shFont(500, 28); x.textAlign = 'right'; x.fillText('ma prise', W - 72, sg); x.textAlign = 'left'; }
  }
}
shvRender = ex2Render;

/* ── le chargement : accords prêts, image de départ, onde pour la bande ── */
const _ex2Load = shvLoad;
shvLoad = async function (s, opt) {
  const A = await _ex2Load(s, opt);
  ex2Prep(s, opt, A);
  if (A.video) await new Promise(ok => { A.video.onseeked = ok; try { A.video.currentTime = A.a; } catch (e) { ok(); } setTimeout(ok, 800); });
  return A;
};
// le son « Amélioré » : la chaîne « Réseaux » du Labo (39-996), au même volume ; sinon tel quel
SHV.sink = async (ac, dest) => {
  if (EX2.snd !== 'lab' || typeof lsnMeasure !== 'function') return dest;
  try {
    const A = SHV.A, M = await lsnMeasure({mid: A.opt.id, a: A.a0, b: A.b0}, 'reseaux'); if (!M || !M.ok) return dest;
    const C = lsnChain(ac, LSN_DOSE.reseaux, true); C.inp.gain.value = M.g0; C.mk.gain.value = M.mk; C.out.connect(dest); return C.inp;
  } catch (e) { return dest; }
};

/* ── l'écran ── */
const ex2Share = shIc('share');
const EX2_PP = '<svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
function shvHTML() {
  const o = SHV.opts, sq = SHV.fmt === '1:1';
  return `<div class="ex2-stage"><canvas id="shv-cv" width="540" height="${sq ? 540 : 960}" onclick="shvPlay()" aria-label="Aperçu de la vidéo"></canvas>
    <div class="ex2-top"><button type="button" class="ex2-rb" onclick="shvClose()" aria-label="Fermer"><svg class="ex2-i" width="20" height="20" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      ${o.length > 1 ? `<button type="button" class="ex2-take" onclick="ex2Tool('take')" aria-label="Choisir la prise">Prise ${SHV.sel + 1} / ${o.length}</button>` : ''}</div>
</div>
  <div class="flr-way has ex2-pl" id="ex2-w" data-m="snd" style="--dz:${(120 / ((cur && cur.bpm) || 90)).toFixed(3)}s">
    <div class="flr-stage"><div class="flr-snd" id="ex2-strip" role="slider" tabindex="0" aria-label="Position dans ta prise">
      <span class="flr-band"></span><span class="flr-cols">${flrCols(null)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span>
      <span class="ex2-dim l"></span><span class="ex2-dim r"></span><span class="ex2-keep"></span><span class="ex2-hd l" data-h="s" aria-label="Début"><i></i></span><span class="ex2-hd r" data-h="e" aria-label="Fin"><i></i></span>
      <span class="flr-tm">0:00</span></div>
    <button type="button" class="flr-go" id="shv-pl" onclick="shvPlay()" aria-label="Lancer l’aperçu"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd">${EX2_PP}</span></button></div></div>
  <div class="ex2-bar" role="toolbar" aria-label="Outils">${EX2_TOOLS.map(t => `<button type="button" data-k="${t[0]}" aria-pressed="false" onclick="ex2Tool('${t[0]}')">${EX2_IC[t[0]]}<span>${t[1]}</span></button>`).join('')}
    <button type="button" class="ex2-go" onclick="shvShare()"><span class="ex2-gi">${ex2Share}</span><span>Partager</span></button></div>
  <div class="ex2-sh" id="ex2-sh" role="group" aria-label="Réglage"><div class="ex2-gr"></div><h4></h4><div class="ex2-chips"></div><small></small></div>
  <div class="ex2-prog" id="ex2-prog" role="status" aria-live="polite"></div>`;
}
async function shvRebuild() {
  const tok = ++SHV.tok; shvStop(); shvFree(); SHV.pt = 0; EX2.open = null;
  $('shv').innerHTML = shvHTML();
  let A; try { A = await shvLoad(cur, SHV.opts[SHV.sel]); } catch (e) { if (tok === SHV.tok) toast('Je n’ai pas pu lire cette prise.', true); return; }
  if (tok !== SHV.tok) { SHV.A = A; shvFree(); return; }
  SHV.A = A; SHV.acc = EX2.acc;
  try { await document.fonts.ready; } catch (e) {}
  shvFrame(0); ex2Strip();
  if (!A.peaks && A.video) recBuffer(A.opt.id).then(b => { if (b && SHV.A === A) { A.wbuf = b; ex2Strip(); } }).catch(() => {});
}

/* ── la prise en bande : l'onde, les accords posés, la zone gardée, la tête de lecture ── */
function ex2Peaks(A, n) {
  const b = A.buf || A.wbuf; if (!b) return null;
  const d = b.getChannelData(0), sr = b.sampleRate, i0 = Math.floor(A.a0 * sr), len = Math.floor(A.len0 * sr), P = [];
  for (let k = 0; k < n; k++) { let m = 0; const s0 = i0 + Math.floor(k * len / n), s1 = i0 + Math.floor((k + 1) * len / n), st = Math.max(1, Math.floor((s1 - s0) / 40)); for (let j = s0; j < s1 && j < d.length; j += st) m = Math.max(m, Math.abs(d[j])); P.push(m); }
  const mx = Math.max(.001, ...P); return P.map(v => Math.pow(v / mx, .8));
}
function ex2Strip() {   // 09/12 (Lucas) : le lecteur de la fiche (colonnes + bille-médiator), sans les accords
  const A = SHV.A, el = $('ex2-strip'); if (!A || !el) return;
  const pk = ex2Peaks(A, FLR_N); el.querySelector('.flr-cols').innerHTML = flrCols(pk);
  if (!el._ex2) {
    el._ex2 = 1;
    el.querySelectorAll('.ex2-hd').forEach(h => h.addEventListener('pointerdown', ev => ex2Drag(ev, h.dataset.h)));
    el.addEventListener('pointerdown', ev => {
      if (ev.target.closest('.ex2-hd') || !SHV.A) return;
      const {r, x0, w} = ex2Span(el), at = e => ex2Seek((Math.max(0, Math.min(1, (e.clientX - r.left - x0) / w)) * SHV.A.len0) - EX2.s);
      at(ev); try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      const mv = e => at(e), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  ex2Trim(); ex2Mark(SHV.pt || 0);
}
function ex2Span(el) {   // où sont les colonnes dans le cadre du lecteur (Médi ▶ est à droite, dans le cadre)
  const r = el.getBoundingClientRect(), c = [...el.querySelectorAll('.flr-cols i')]; if (!c.length || !r.width) return {r, x0: 0, w: r.width || 1};
  const a = c[0].getBoundingClientRect(), z = c[c.length - 1].getBoundingClientRect(); return {r, x0: a.left - r.left, w: Math.max(1, z.right - a.left)};
}
function ex2Trim() {   // zone gardée : les bords, le cadre orange et le grisé de ce qui est coupé, calés sur les colonnes
  const A = SHV.A, el = $('ex2-strip'); if (!A || !el) return; const L = A.len0, {r, x0, w} = ex2Span(el), X = v => x0 + v / L * w;
  el.querySelector('.ex2-dim.l').style.width = X(EX2.s) + 'px'; el.querySelector('.ex2-dim.r').style.left = X(EX2.e) + 'px'; el.querySelector('.ex2-dim.r').style.width = Math.max(0, x0 + w - X(EX2.e)) + 'px';
  el.querySelector('.ex2-hd.l').style.left = (X(EX2.s) - 6) + 'px'; el.querySelector('.ex2-hd.r').style.left = (X(EX2.e) + 6) + 'px';
  const k = el.querySelector('.ex2-keep'); k.style.left = (X(EX2.s) - 6) + 'px'; k.style.width = (X(EX2.e) - X(EX2.s) + 12) + 'px';
}
function ex2Mark(t) {   // la bille-médiator suit l'aperçu, saute à chaque temps (tempo de la fiche) ; les colonnes s'allument
  const A = SHV.A, w = $('ex2-w'), sn = $('ex2-strip'); if (!A || !w || !sn) return;
  const L = A.len0, u = Math.max(0, Math.min(L, (A.a - A.a0) + t)), on = !!SHV.play;
  w.classList.toggle('started', true);
  const tm = sn.querySelector('.flr-tm'); if (tm) tm.textContent = EX2.open === 'cut' ? `${fpDur(EX2.s)} → ${fpDur(EX2.e)} · ${Math.round(A.D)} s` : fpDur(t) + ' / ' + fpDur(A.D);
  const r = sn.getBoundingClientRect(); if (!r.width) return;
  const cols = [...sn.querySelectorAll('.flr-cols i')], n = cols.length; if (!n) return;
  const G = cols.map(e => { const q = e.getBoundingClientRect(); return {x: q.left - r.left + q.width / 2, y: q.top - r.top}; });
  const p = Math.min(1, u / L) * (n - 1), k = Math.min(n - 1, Math.floor(p)), f = p - k;
  cols.forEach((c, j) => c.classList.toggle('lit', j <= k && (t > 0 || on)));
  const a = G[k], b = G[Math.min(k + 1, n - 1)], x = a.x + (b.x - a.x) * f;
  let y = a.y + (b.y - a.y) * f, sx = 1, sy = 1, rot = 0;
  if (on) {
    const bt = 60 / ((cur && cur.bpm) || 90), nb = Math.floor(t / bt), vv = (t % bt) / bt;
    if (nb !== EX2.nb) { EX2.nb = nb; const c = cols[Math.round(p)]; if (c) { c.classList.remove('land'); void c.offsetWidth; c.classList.add('land'); }
      const ds = sn.querySelector('.flr-dust'); ds.style.transform = `translate(${x - 3}px,${y - 2}px)`; ds.classList.remove('go1'); void ds.offsetWidth; ds.classList.add('go1'); }
    y -= 14 * 4 * vv * (1 - vv);
    const q = vv < .12 ? 1 - (.12 - vv) * 2.2 : vv > .9 ? 1 - (vv - .9) * 1.2 : 1 + .08 * Math.sin(vv * Math.PI);
    sx = 2 - q; sy = q; rot = (vv - .5) * 22;
  }
  const ball = sn.querySelector('.flr-ball'); ball.style.transform = `translate(${x - 6}px,${y - 12}px)`; ball.firstElementChild.style.transform = `rotate(${rot}deg) scale(${sx},${sy})`;
}
function ex2Apply(redraw) {   // la zone gardée change : début et durée de la vidéo
  const A = SHV.A; if (!A) return;
  A.a = A.a0 + EX2.s; A.D = Math.min(SHV_MAX, Math.max(.5, EX2.e - EX2.s)); SHV.pt = 0; ex2Trim();
  if (A.video) { try { A.video.currentTime = A.a; } catch (e) {} }
  if (redraw && !SHV.play) { shvFrame(0); ex2Mark(0); }
}
function ex2Drag(ev, w) {
  const A = SHV.A, el = $('ex2-strip'); if (!A || !el || SHV.busy) return; ev.preventDefault(); ev.stopPropagation(); shvStop();
  const L = A.len0, {r, x0, w: sw} = ex2Span(el), MIN = Math.min(1, L / 2), h = ev.currentTarget;
  try { h.setPointerCapture(ev.pointerId); } catch (e) {}
  const mv = e => { const u = Math.max(0, Math.min(L, (e.clientX - r.left - x0) / sw * L)); if (w === 's') EX2.s = Math.min(u, EX2.e - MIN); else EX2.e = Math.max(u, EX2.s + MIN); ex2Apply(true); };
  const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); };
  h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
}
function ex2Seek(t) {   // un toucher sur la bande : l'image à cet endroit
  const A = SHV.A; if (!A || SHV.busy) return; t = Math.max(0, Math.min(A.D, t));
  shvStop(); SHV.pt = t; if (A.video) { A.video.onseeked = () => { shvFrame(t); }; try { A.video.currentTime = A.a + t; } catch (e) {} }
  shvFrame(t); ex2Mark(t);
}

/* ── les outils : une feuille monte avec les choix ── */
function ex2Opts(k) {
  const A = SHV.A, cal = !!(A && A.ex && A.ex.cal), o = SHV.opts;
  if (k === 'acc') return {t: 'Les accords', o: [['roll', 'Qui défilent', cal], ['one', 'Un à la fois', true], ['box', 'L’encadré', true], ['none', 'Aucun', true]], v: EX2.acc,
    h: cal ? '« Qui défilent » suit tes accords calés sur la prise.' : 'Cale tes accords d’abord : « Qui défilent » les suit alors sur la prise. Les deux autres marchent au tempo.'};
  if (k === 'fmt') return {t: 'Format', o: [['9:16', '9:16', true], ['1:1', '1:1', true]], v: SHV.fmt, h: '9:16 pour les stories, Reels, TikTok.'};
  if (k === 'snd') return {t: 'Le son', o: [['raw', 'Tel quel', true], ['lab', 'Amélioré', true]], v: EX2.snd, h: '« Amélioré » = le réglage « Réseaux » du Labo, même volume.'};
  if (k === 'me') return {t: 'Médi', o: [['on', 'En signature', true], ['off', 'Sans', true]], v: SHV.medi ? 'on' : 'off', h: 'Petit, en bas à gauche, avec le nom de l’appli.'};
  return {t: 'La prise', o: o.map((x, i) => [String(i), x.name, true]), v: String(SHV.sel), h: 'Choisis la prise à mettre en vidéo.'};
}
function ex2Tool(k) {
  if (SHV.busy || !SHV.A) return;
  const sh = $('ex2-sh'), bar = document.querySelector('#shv .ex2-bar');
  if (EX2.open === k) { ex2Close(); return; }
  if (k === 'cut') {   // 09/12 (Lucas) : pas de fenêtre, les bords de la prise ressortent et se glissent
    ex2Close(); EX2.open = 'cut'; $('shv').classList.add('ex2-cutting');
    bar.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); ex2Mark(SHV.pt || 0); return;
  }
  EX2.open = k; const o = ex2Opts(k);
  sh.querySelector('h4').textContent = o.t; sh.querySelector('small').textContent = o.h;
  sh.querySelector('.ex2-chips').innerHTML = o.o.map(x => `<button type="button" class="ex2-ch" data-o="${esc(x[0])}" aria-pressed="${o.v === x[0]}"${x[2] ? '' : ' disabled aria-disabled="true"'} onclick="ex2Opt('${k}',this.dataset.o)">${esc(x[1])}</button>`).join('')
    + `<span class="ex2-sb"><button type="button" class="ex2-sp${SHV.play ? ' on' : ''}" onclick="shvPlay()" aria-label="${SHV.play ? 'Mettre en pause' : 'Lancer l’aperçu'}">${EX2_PP}</button><button type="button" class="ex2-ok" onclick="ex2Close()">Terminé</button></span>`;
  sh.classList.add('op'); $('shv').classList.toggle('ex2-cutting', k === 'cut');
  bar.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
}
function ex2Close() {
  EX2.open = null; const sh = $('ex2-sh'); if (sh) sh.classList.remove('op'); const m = $('shv'); if (m) m.classList.remove('ex2-cutting');
  document.querySelectorAll('#shv .ex2-bar [data-k]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (SHV.A) ex2Mark(SHV.pt || 0);
}
NAVX_SW.push(['#ex2-sh', () => ex2Close()]);
function ex2Opt(k, v) {
  if (SHV.busy) return;
  if (k === 'take') { const i = +v; if (i !== SHV.sel) { SHV.sel = i; shvRebuild(); } return; }
  if (k === 'acc') { EX2.acc = SHV.acc = v; }
  else if (k === 'fmt') { shvFmt(v); }
  else if (k === 'snd') EX2.snd = v;
  else if (k === 'me') SHV.medi = v === 'on';
  document.querySelectorAll('#ex2-sh .ex2-ch').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === v));
  if (!SHV.play) shvFrame(SHV.pt);
}
function shvFmt(f) {   // plus de rechargement : seul le cadre change
  if (SHV.busy) return; SHV.fmt = f; const c = $('shv-cv'); if (!c) return;
  c.width = 540; c.height = f === '1:1' ? 540 : 960; if (SHV.A) shvFrame(SHV.pt);
}
function shvToggle() {}

/* ── l'aperçu : Médi danse, la prise défile, les accords suivent ── */
function ex2Dance(on) {   // Médi du lecteur danse ; le ▶/⏸ des feuilles suit
  const w = $('ex2-w'); if (w) w.classList.toggle('on', on); const g = $('shv-pl'); if (g) g.setAttribute('aria-label', on ? 'Mettre en pause' : 'Lancer l’aperçu');
  const b = document.querySelector('#ex2-sh .ex2-sp'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Mettre en pause' : 'Lancer l’aperçu'); }
  EX2.nb = -1;
}
function shvStop() { SHV.play = false; cancelAnimationFrame(SHV.raf); const A = SHV.A; if (A && A.video) A.video.pause(); ex2Dance(false); }
function shvPlay() {
  const A = SHV.A; if (!A || SHV.busy) return;
  if (SHV.play) { shvStop(); return; }
  if (EX2.open === 'cut') ex2Close(); SHV.play = true; ex2Dance(true); SHV.t0 = performance.now() / 1000 - (SHV.pt || 0);
  if (A.video) { A.video.currentTime = A.a + (SHV.pt || 0); A.video.play().catch(() => {}); }
  const tick = () => { if (!SHV.play) return; const t = performance.now() / 1000 - SHV.t0; if (t >= A.D) { shvStop(); SHV.pt = 0; ex2Dance(false); if (A.video) try { A.video.currentTime = A.a; } catch (e) {} shvFrame(0); ex2Mark(0); return; } SHV.pt = t; shvFrame(t); ex2Mark(t); SHV.raf = requestAnimationFrame(tick); };
  tick();
}

/* ── fabriquer la vidéo dans le téléphone (moteur de 6B), puis le menu Partager ── */
async function shvShare() {
  if (SHV.busy || !SHV.A) return;
  if (shvMime() === null) { toast('Ce navigateur ne sait pas fabriquer la vidéo.', true); return; }
  shvStop(); ex2Close(); SHV.busy = true; const pg = $('ex2-prog');
  pg.innerHTML = `${mediSVG('concentree', {size: 56, anim: 'breathe'})}<div><b>Je fabrique ta vidéo…</b><div class="ex2-pb"><i id="shv-bi"></i></div><small>Elle est fabriquée dans ton téléphone.</small></div>`; pg.classList.add('on');
  let blob = null;
  try { blob = await shvMake(p => { const b = $('shv-bi'); if (b) b.style.width = Math.round(p * 100) + '%'; }); }
  catch (e) { console.warn('vidéo', e); }
  SHV.busy = false; const p2 = $('ex2-prog'); if (p2) { p2.classList.remove('on'); p2.innerHTML = ''; }
  if (!blob || !blob.size) { toast('Je n’ai pas réussi à faire la vidéo.', true); return; }
  window.shvLast = blob;
  const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm';
  if (await shSend(blob, shFile(cur, ext), cur.title || 'Ma prise')) toast('La vidéo est prête.');
  if (SHV.A) { shvFrame(0); ex2Mark(0); }
}
