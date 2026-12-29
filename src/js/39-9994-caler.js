/* ═══════ LABO · CRÉER : caler les accords sur le rythme (« 6 », validé par Lucas le 03/12 : « nickel ») ═══════
   Maquette : https://claude.ai/artifact/QDf4PKsDfcwEWJEpnnjJy9 (6a sur ta prise, 6m sur les flèches).
   Le bandeau B1 « Cale tes accords sur le rythme » ouvre ce mode sur place (pas de nouvelle fenêtre) :
   les accords de la partie en haut, le lecteur de la partie dessous. On prend un accord et on le glisse sur le lecteur :
   - sur une prise : pendant que le doigt bouge, on entend la prise à cet endroit ; on lâche, l'accord se pose sur le cadre ;
   - sur les flèches (rythme saisi à la main) : l'accord se pose sur la flèche, chaque flèche sonne au passage.
   Toucher un accord posé le retire. Médi (▶) rejoue tout. Rangé dans la partie : p.cal = {k: 'snd'|'arw', pts: [{c, x, a}]}
   (c = numéro de l'accord dans la partie, x = position 0..1, a = numéro de la flèche).
   SEULEMENT dans la copie du Labo (draft._lab) : le vrai Créer n'est jamais touché. */
const CAL = {i: null, buf: null, play: null, snipT: 0, raf: 0};
const CAL_N = 44;
const calP = () => CAL.i != null && draft && draft.parts[CAL.i];
const calChs0 = p => (p.chords || []).map((c, k) => ({c, k})).filter(o => o.c && o.c.name);
// 14/12 (Lucas) : une partie en arpège = les accords que Médi reconnaît, mesure par mesure (sinon « 1re mesure », « 4e mesure »…)
const calMN = m => (m + 1) + (m ? 'e' : 're') + ' mesure';
function calMeas(p) {
  const a = p && p.arpm && typeof ap2C === 'function' && ap2C(p); if (!a || !rfHas(a)) return null;
  const k = p.chords.findIndex(rfIs), out = [], seen = {};
  rfaMeasures(a).forEach((M, m) => { if (!M.has) return; const n = M.n || calMN(m); if (seen[n]) return; seen[n] = 1; out.push({c: calVirt(p, k, m), k, m}); });
  return out;
}
function calVirt(p, k, m) {
  const a = ap2C(p) || p.chords[k], M = rfaMeasures(a)[m] || {}, n = M.n || calMN(m);
  let ch = null; try { ch = M.n ? newChord(M.n) : null; } catch (e) {}
  if (!ch || !(ch.frets || []).some(f => f >= 0)) { ch = newChord(''); ch.frets = ap2MFr(a, m); }
  ch.name = n; return ch;
}
const calChs = p => calMeas(p) || calChs0(p);
// un accord posé : le vrai accord, ou l'accord d'une mesure de l'arpège (o.m)
function calCh(p, o) { const c = p && p.chords[o.c]; if (!c) return null; return o.m != null && rfIs(c) ? calVirt(p, o.c, o.m) : c; }
function calPts(p) {
  const k = p.rec ? 'snd' : 'arw';
  if (!p.cal || p.cal.k !== k) p.cal = {k, pts: []};
  p.cal.pts = p.cal.pts.filter(o => calCh(p, o) && calCh(p, o).name);
  return p.cal.pts;
}
// un calage qui vient d'une autre personne (fiche partagée) : seulement des nombres, bornés
function calPropre(q) {
  if (!q || !['snd', 'arw'].includes(q.k) || !Array.isArray(q.pts)) return null;
  const n = (v, h) => Number.isInteger(v) && v >= 0 && v <= h, pts = q.pts.slice(0, 400).filter(o => o && n(o.c, 999) && Number.isFinite(o.x) && o.x >= 0 && o.x <= 1)
    .map(o => Object.assign({c: o.c, x: o.x}, n(o.a, 9999) ? {a: o.a} : {}, n(o.m, 9999) ? {m: o.m} : {}));
  return pts.length ? {k: q.k, pts} : null;
}
function calRh(p) { const r = rhNorm(JSON.parse(JSON.stringify(p.rhythm || null))); return r && r.cells.length ? r : null; }

function calOpen(i) {
  if (!lb3Lab()) return;
  calStop(); CAL.i = i; CAL.buf = null;
  const p = draft.parts[i]; if (!p) return;
  draft.parts.forEach((q, k) => { q.collapsed = k !== i; });
  renderParts();
  const card = document.querySelector(`#parts-ed .part-card[data-i="${i}"]`); if (card) card.scrollIntoView({behavior: 'smooth', block: 'start'});
}
function calClose() { calStop(); CAL.i = null; CAL.buf = null; renderParts(); }
function calClear() { const p = calP(); if (!p) return; calStop(); calPts(p).length = 0; calPins(); }

function calHTML(p) {
  const snd = !!p.rec, rh = snd ? null : calRh(p);
  const chips = calChs(p).map(({c, k, m}) => `<button type="button" class="cal-ch" data-c="${k}"${m != null ? ` data-m="${m}"` : ''} aria-label="Glisser ${esc(c.name)} sur le rythme"><b>${esc(c.name)}</b>${chordSVG(c, {size: .42})}</button>`).join('');
  let inner = '';
  if (snd) inner = `<span class="cal-wv">${Array.from({length: CAL_N}, () => '<i style="--h:10"></i>').join('')}</span>`;
  else if (rh) {
    const per = rhPerBar(rh.mes, rh.res);
    inner = `<span class="cal-ar">${rh.cells.map((c, k) => (k && k % per === 0 ? '<i class="sep"></i>' : '') + `<span class="cell" data-a="${k}">${!c ? '<span class="rest"></span>' : c.d === 'X' ? '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>' : FLR_AR(c.d === 'U')}</span>`).join('')}</span>`;
  }
  return `<div class="cal" id="cal-w" data-k="${snd ? 'snd' : 'arw'}">
    <div class="cal-hd">${mediSVG('contente', {size: 34, anim: 'blink'})}<p>${snd ? 'Glisse un accord sur ta prise : tu entends l’endroit où est ton doigt.' : 'Glisse un accord sur une flèche : il se pose dessus.'}</p></div>
    <p class="cal-lb">Tes accords</p><div class="cal-chg">${chips}</div>
    <p class="cal-lb">Ton rythme</p>
    <div class="cal-fr"><span class="cal-pins"></span>${inner}<span class="cal-cur" hidden></span>
      <button type="button" class="cal-go" onclick="calToggle()" aria-label="Rejouer avec les accords">${mediSVG('contente', {size: 34, anim: 'still'})}<span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button></div>
    <p class="cal-hint">Touche un accord posé pour le retirer.</p>
    <div class="cal-ft"><button type="button" class="cal-cl" onclick="calClear()">Tout retirer</button><button type="button" class="cal-ok" onclick="calClose()">C’est calé</button></div>
  </div>`;
}
function calMount() {
  const p = calP(); if (!p) return;
  const card = document.querySelector(`#parts-ed .part-card[data-i="${CAL.i}"]`), rh = card && card.querySelector('.cr-rh');
  if (!rh) return;
  card.classList.add('cal-on'); rh.insertAdjacentHTML('beforeend', calHTML(p));
  const w = $('cal-w');
  w.querySelectorAll('.cal-ch').forEach(b => calDrag(b, +b.dataset.c, b.dataset.m != null ? +b.dataset.m : null));
  calPins();
  if (p.rec) recBuffer(p.rec.mediaId).then(buf => {
    if (!buf || !w.isConnected) return; CAL.buf = buf;
    const s = p.rec.start || 0, e = Math.min(p.rec.end || buf.duration, buf.duration), pk = fpPeaks(buf, s, e, CAL_N);
    w.querySelectorAll('.cal-wv i').forEach((c, k) => c.style.setProperty('--h', Math.round(6 + pk[k] * 34)));
  }).catch(() => {});
}
// les accords posés, sur le cadre
function calPins() {
  const p = calP(), w = $('cal-w'); if (!p || !w) return;
  const pts = calPts(p).sort((a, b) => a.x - b.x);
  w.querySelector('.cal-pins').innerHTML = pts.map((o, j) => `<button type="button" class="cal-pin" style="left:${(o.x * 100).toFixed(2)}%" data-j="${j}" aria-label="Retirer ${esc(calCh(p, o).name)}">${esc(calCh(p, o).name)}</button>`).join('');
  w.querySelectorAll('.cal-pin').forEach(b => b.onclick = () => { calPts(p).splice(+b.dataset.j, 1); calPins(); });
  const bd = w.querySelector('.cal-cl'); if (bd) bd.disabled = !pts.length;
}
// position sur le cadre (0..1) ; pour les flèches, la flèche sous le doigt
function calAt(e) {
  const w = $('cal-w'), fr = w && w.querySelector('.cal-fr'); if (!fr) return null;
  const r = fr.getBoundingClientRect();
  if (e.clientY < r.top - 36 || e.clientY > r.bottom + 36 || e.clientX < r.left - 10 || e.clientX > r.right + 10) return null;
  if (w.dataset.k === 'snd') {
    const wv = fr.querySelector('.cal-wv').getBoundingClientRect();
    return {x: Math.max(0, Math.min(1, (e.clientX - wv.left) / wv.width)), px: Math.max(wv.left, Math.min(wv.right, e.clientX)) - r.left};
  }
  const cells = [...fr.querySelectorAll('.cell')]; if (!cells.length) return null;
  let best = 0, bd = 1e9; cells.forEach((c, k) => { const q = c.getBoundingClientRect(), d = Math.abs(q.left + q.width / 2 - e.clientX); if (d < bd) { bd = d; best = k; } });
  const q = cells[best].getBoundingClientRect(), wr = fr.querySelector('.cal-ar').getBoundingClientRect();
  return {a: best, x: (q.left + q.width / 2 - wr.left) / wr.width, px: q.left + q.width / 2 - r.left};
}
// on entend la prise là où est le doigt (un petit bout, pas plus d'une fois tous les 160 ms)
function calSnip(x) {
  const p = calP(), buf = CAL.buf; if (!p || !buf) return;
  const now = performance.now(); if (now - CAL.snipT < 160) return; CAL.snipT = now;
  const ac = audio(); if (ac.state === 'suspended') ac.resume();
  const s = p.rec.start || 0, e = Math.min(p.rec.end || buf.duration, buf.duration), t = s + x * (e - s);
  const src = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime + .01;
  src.buffer = buf; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(1, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .24);
  src.connect(g); g.connect(OUT(ac)); src.start(t0, Math.max(0, Math.min(buf.duration - .05, t)), .26);
}
function calStrum(ch, cell) {
  if (!ch || !cell) return; const ac = audio(); if (ac.state === 'suspended') ac.resume();
  if (cell.d === 'X') { try { muteHit(ac.currentTime + .01, ch, draft.capo, 'D', 1); } catch (e) {} return; }
  strumChord(ch, draft.capo, cell.d === 'U' ? 'U' : 'D', ac.currentTime + .01, 1);
}
function calDrag(btn, ci, mi) {
  btn.addEventListener('dragstart', e => e.preventDefault());
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault(); calStop();
    const p = calP(), ch = p && (mi != null ? calVirt(p, ci, mi) : p.chords[ci]), w = $('cal-w'); if (!ch || !w) return;
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    const rh = w.dataset.k === 'arw' ? calRh(p) : null, fr = w.querySelector('.cal-fr'), cur = w.querySelector('.cal-cur');
    const gh = document.createElement('div'); gh.className = 'cal-gh'; gh.textContent = ch.name; document.body.appendChild(gh);
    btn.classList.add('drag'); w.classList.add('dragging');
    let at = null, lastA = -1, moved = false;
    const move = ev => {
      if (Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) > 4) moved = true;
      gh.style.transform = `translate(${ev.clientX - 26}px,${ev.clientY - 52}px)`;
      at = calAt(ev); fr.classList.toggle('over', !!at); cur.hidden = !at;
      fr.querySelectorAll('.cell.hit').forEach(c => c.classList.remove('hit'));
      if (!at) { lastA = -1; return; }
      cur.style.left = at.px + 'px';
      if (rh) { const c = fr.querySelectorAll('.cell')[at.a]; if (c) c.classList.add('hit'); if (at.a !== lastA) { lastA = at.a; calStrum(ch, rh.cells[at.a]); } }
      else calSnip(at.x);
    };
    const up = ev => {
      btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerup', up); btn.removeEventListener('pointercancel', up);
      gh.remove(); btn.classList.remove('drag'); w.classList.remove('dragging'); fr.classList.remove('over'); cur.hidden = true;
      fr.querySelectorAll('.cell.hit').forEach(c => c.classList.remove('hit'));
      if (ev.type === 'pointerup' && at) {
        const pts = calPts(p), near = rh ? pts.findIndex(o => o.a === at.a) : pts.findIndex(o => Math.abs(o.x - at.x) < .025);
        const o = {c: ci, x: +at.x.toFixed(4)}; if (rh) o.a = at.a; if (mi != null) o.m = mi;
        if (near >= 0) pts.splice(near, 1, o); else pts.push(o);
        calPins();
        const pin = [...w.querySelectorAll('.cal-pin')].find(b => Math.abs(parseFloat(b.style.left) - o.x * 100) < .01); if (pin) pin.classList.add('new');
      } else if (!moved) { try { playChord(ch, draft.capo); } catch (_) {} }   // un simple toucher : on entend l'accord
    };
    btn.addEventListener('pointermove', move); btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up);
    move(e);
  });
}
// Médi rejoue : la prise (ou les flèches avec les accords posés) ; l'accord en cours s'allume sur le cadre
function calToggle() { if (CAL.play) { calStop(); return; } calPlay(); }
function calPlay() {
  const p = calP(), w = $('cal-w'); if (!p || !w) return;
  stopPlay(); const ac = audio(); if (ac.state === 'suspended') ac.resume();
  const pts = calPts(p).slice().sort((a, b) => a.x - b.x), t0 = ac.currentTime + .06;
  let len, src = null, sched = null;
  if (p.rec) {
    const buf = CAL.buf; if (!buf) return;
    const s = p.rec.start || 0, e = Math.min(p.rec.end || buf.duration, buf.duration); len = e - s;
    src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = s; src.loopEnd = e; src.connect(OUT(ac)); src.start(t0, s);
  } else {
    const rh = calRh(p); if (!rh) return;
    const per = rhPerBar(rh.mes, rh.res), cd = 60 / ((draft.bpm || 90)) * RH_BEATS[rh.mes] / per, chs = calChs(p);
    len = rh.cells.length * cd;
    // les flèches sont jouées au fur et à mesure (un peu en avance), pour pouvoir s'arrêter net
    sched = {k: 0, run(now) {
      for (; t0 + this.k * cd < now + .12; this.k++) {   // en boucle
        const k = this.k % rh.cells.length, tk = t0 + this.k * cd, c = rh.cells[k]; if (!c) continue;
        const on = pts.filter(o => o.a <= k).pop(), ch = on ? p.chords[on.c] : (chs[0] && chs[0].c); if (!ch) continue;
        if (c.d === 'X') { try { muteHit(tk, ch, draft.capo, 'D', c.a); } catch (e) {} }
        else strumChord(ch, draft.capo, c.d === 'U' ? 'U' : 'D', tk, c.a);
      } }};
  }
  CAL.play = {src, t0, len, sched}; w.classList.add('on');
  const cur = w.querySelector('.cal-cur'), fr = w.querySelector('.cal-fr'), zone = fr.querySelector('.cal-wv,.cal-ar');
  const tick = () => {
    const P = CAL.play; if (!P || !w.isConnected) return;
    if (P.sched) P.sched.run(audio().currentTime);
    const r0 = (audio().currentTime - P.t0) / P.len, x = r0 < 0 ? r0 : r0 % 1;
    const r = fr.getBoundingClientRect(), z = zone.getBoundingClientRect();
    cur.hidden = x < 0; cur.style.left = (z.left - r.left + Math.max(0, x) * z.width) + 'px';
    const on = pts.filter(o => o.x <= x + .004).pop();
    w.querySelectorAll('.cal-pin').forEach(b => b.classList.toggle('on', !!on && Math.abs(parseFloat(b.style.left) - on.x * 100) < .01));
    CAL.raf = requestAnimationFrame(tick);
  };
  tick();
}
function calStop() {
  cancelAnimationFrame(CAL.raf);
  const P = CAL.play; CAL.play = null;
  if (P && P.src) try { P.src.stop(); P.src.disconnect(); } catch (e) {}
  const w = $('cal-w'); if (w) { w.classList.remove('on'); const c = w.querySelector('.cal-cur'); if (c) c.hidden = true; w.querySelectorAll('.cal-pin.on').forEach(b => b.classList.remove('on')); }
}

(function calInit() {
  const _rp = renderParts; renderParts = function () {
    const r = _rp.apply(this, arguments);
    try {
      if (!lb3Lab()) { CAL.i = null; return r; }
      document.querySelectorAll('#parts-ed .part-card').forEach(card => {
        const i = +card.dataset.i, p = draft.parts[i], b = card.querySelector('.lb3-cale'); if (!b || !p) return;
        b.onclick = () => calOpen(i);
        const n = p.cal && p.cal.k === (p.rec ? 'snd' : 'arw') ? p.cal.pts.filter(o => calCh(p, o) && calCh(p, o).name).length : 0;
        const sm = b.querySelector('.tx small'); if (sm && n) sm.textContent = n > 1 ? `${n} accords calés · touche pour changer` : '1 accord calé · touche pour changer';
      });
      if (CAL.i != null && draft.parts[CAL.i] && !draft.parts[CAL.i].collapsed) calMount(); else if (CAL.i != null) { calStop(); CAL.i = null; }
    } catch (e) {}
    return r;
  };
  // on quitte l'éditeur : le calage se referme
  const _go = go; go = function (v) { if (v !== 'ed' && CAL.i != null) { calStop(); CAL.i = null; } return _go.apply(this, arguments); };
})();
