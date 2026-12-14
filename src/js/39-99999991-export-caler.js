/* ═══════ EXPORT VIDÉO : caler ses accords sur la prise (09/12, Lucas) ═══════
   « Il me met les accords alors que je ne les ai pas placés. » Les accords ne s'affichent plus au tempo :
   seulement ceux que tu as calés. « Accords » ouvre le calage sur place, comme dans Créer : tes accords en pastilles
   au-dessus du lecteur, on en glisse un sur le lecteur (l'image suit le doigt), on le lâche là où on le joue.
   Toucher un accord posé le retire, le glisser le déplace. « Terminé » ouvre ensuite le choix de l'affichage.
   Rangé dans la fiche : s.xcal[mediaId] = [{n, t}] (t = seconde dans le fichier, donc rogner ne décale rien).
   Une prise de partie déjà calée dans Créer (p.cal, 'snd') sert de départ. */
const XC = {on: false};
const xcPart = A => A && A.opt.part != null && cur.parts[A.opt.part];
function xcNames(A) {
  const ps = A.opt.part != null ? [cur.parts[A.opt.part]] : (cur.parts || []), L = [];
  ps.forEach(p => { const M = calMeas(p); if (M) { M.forEach(o => { if (!L.includes(o.c.name)) L.push(o.c.name); }); return; } ((p && p.chords) || []).forEach(c => { if (c && c.name && !c.rf && !L.includes(c.name)) L.push(c.name); }); });
  return L;
}
function xcPts(A) {
  const id = A.opt.id, X = cur.xcal && cur.xcal[id]; if (X) return X;
  const p = xcPart(A), cal = p && p.rec && p.rec.mediaId === id && typeof pbCal === 'function' ? pbCal(p, 'snd') : null;
  return cal ? cal.filter(o => calCh(p, o)).map(o => ({n: calCh(p, o).name, t: A.a0 + o.x * A.len0})) : [];
}
function xcSave(A, pts) {
  cur.xcal = Object.assign({}, cur.xcal, {[A.opt.id]: pts.slice().sort((a, b) => a.t - b.t)});
  const s0 = sheets.find(x => x.id === cur.id); if (s0 && s0 !== cur) s0.xcal = cur.xcal;
  cur.updatedAt = Date.now(); DB.put('sheets', clone(cur)).catch(() => {});
  xcEv(A); xcPins(); ex2Mark(SHV.pt || 0); if (!SHV.play) shvFrame(SHV.pt || 0);
}
function xcEv(A) {
  const p = xcPart(A), pts = xcPts(A).filter(o => o.t >= A.a0 - .01 && o.t <= A.b0 + .01).sort((a, b) => a.t - b.t);
  A.ex = {cal: pts.length > 0, ev: pts.map(o => ({n: o.n, t: o.t - A.a0, part: A.opt.part, ci: p ? p.chords.findIndex(c => c && c.name === o.n) : -1})), total: A.len0, part: A.ex ? A.ex.part : p || null};
}
{ const _p = ex2Prep; ex2Prep = function (s, opt, A) { _p.apply(this, arguments); xcEv(A); if (!A.ex.cal) EX2.acc = 'roll'; }; }
{ const _a = ex2At; ex2At = function (t) {   // rien avant le premier accord posé, rien sans accords calés
  const A = SHV.A, m = A && A.ex; if (!m || !m.cal) return null;
  if ((A.a - A.a0) + t < m.ev[0].t - 1e-6) return null;
  return _a.apply(this, arguments);
}; }

/* ── les accords posés, sur le lecteur ── */
function xcPins() {
  const A = SHV.A, el = $('ex2-strip'); if (!A || !el) return;
  let box = el.querySelector('.xc-pins'); if (!box) { el.insertAdjacentHTML('beforeend', '<span class="xc-pins"></span>'); box = el.querySelector('.xc-pins'); }
  const {x0, w} = ex2Span(el), pts = xcPts(A);
  box.innerHTML = pts.map((o, k) => `<b data-k="${k}" style="left:${(x0 + (o.t - A.a0) / A.len0 * w).toFixed(1)}px" onpointerdown="xcPinDown(event,${k})">${esc(o.n)}</b>`).join('');
}
{ const _s = ex2Strip; ex2Strip = function () { const x = _s.apply(this, arguments); xcPins(); return x; }; }
function xcAt(el, cx) { const {r, x0, w} = ex2Span(el); return Math.max(0, Math.min(1, (cx - r.left - x0) / w)) * SHV.A.len0; }
function xcPeek(tRel) { ex2Seek(Math.max(0, tRel - EX2.s)); }
function xcPinDown(ev, k) {
  ev.stopPropagation(); ev.preventDefault(); if (!XC.on) return;
  const A = SHV.A, el = $('ex2-strip'), pts = xcPts(A).slice(), b = ev.currentTarget, x0 = ev.clientX; let moved = false;
  try { b.setPointerCapture(ev.pointerId); } catch (e) {}
  const mv = e => { if (Math.abs(e.clientX - x0) > 6) moved = true; if (!moved) return; const t = xcAt(el, e.clientX), {x0: c0, w} = ex2Span(el); b.style.left = (c0 + t / A.len0 * w) + 'px'; b.classList.add('mv'); xcPeek(t); };
  const up = e => { b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
    if (moved) pts[k] = {n: pts[k].n, t: A.a0 + xcAt(el, e.clientX)}; else pts.splice(k, 1);
    xcSave(A, pts); };
  b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
}
function xcDown(ev, n) {
  ev.preventDefault(); const A = SHV.A, el = $('ex2-strip'); if (!A || !el) return;
  const g = ev.currentTarget.cloneNode(true); g.classList.add('xc-ghost'); document.body.appendChild(g);
  const over = e => { const r = el.getBoundingClientRect(); return e.clientY > r.top - 50 && e.clientY < r.bottom + 30; };
  const mv = e => { g.style.transform = `translate(${e.clientX - 22}px,${e.clientY - 46}px)`; const o = over(e); el.classList.toggle('xc-over', o); if (o) xcPeek(xcAt(el, e.clientX)); };
  const up = e => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); g.remove(); el.classList.remove('xc-over');
    if (e.type === 'pointerup' && over(e)) { const pts = xcPts(A).slice(); pts.push({n, t: A.a0 + xcAt(el, e.clientX)}); xcSave(A, pts);
      const k = xcPts(A).findIndex(o => Math.abs(o.t - (A.a0 + xcAt(el, e.clientX))) < 1e-3), p = el.querySelector(`.xc-pins b[data-k="${k}"]`);
      if (p) mAnim(p, [{transform: 'translate(-7px,-14px) scale(1.4)'}, {transform: 'translate(-7px,0) scale(1)'}], {duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)'}); } };
  mv(ev); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}

/* ── le mode « caler » : les pastilles au-dessus du lecteur, sans fenêtre ── */
{ const _h = shvHTML; shvHTML = function () {
  return _h.apply(this, arguments).replace('<div class="flr-way has ex2-pl"', `<div class="xc-bar" id="xc-bar" role="group" aria-label="Caler tes accords"><p class="xc-say">Glisse chaque accord sur le lecteur, là où tu le joues. Touche-le pour le retirer.</p><div class="xc-row"><div class="xc-pcs"></div><button type="button" class="xc-ok" onclick="xcMode(false,1)">Terminé</button></div></div><div class="flr-way has ex2-pl"`);
}; }
function xcMode(on, next) {
  const m = $('shv'), A = SHV.A; if (!m || !A) return;
  if (on) {
    ex2Close(); XC.on = true; EX2.open = 'xc'; m.classList.add('xc-on');
    $('xc-bar').querySelector('.xc-pcs').innerHTML = xcNames(A).map(n => `<span class="xc-pc" role="button" tabindex="0" data-n="${esc(n)}" onpointerdown="xcDown(event,this.dataset.n)">${esc(n)}</span>`).join('') || '<small>Ta fiche n’a pas encore d’accords.</small>';
    document.querySelectorAll('#shv .ex2-bar [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === 'acc'));
    return;
  }
  XC.on = false; m.classList.remove('xc-on'); if (EX2.open === 'xc') EX2.open = null;
  document.querySelectorAll('#shv .ex2-bar [data-k]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (next && A.ex.cal) { if (EX2.acc === 'none') EX2.acc = SHV.acc = 'roll'; ex2Tool('acc'); }
}
{ const _t = ex2Tool; ex2Tool = function (k) {
  if (k === 'acc' && SHV.A && !SHV.busy) {
    if (EX2.open === 'xc') { xcMode(false); return; }
    if (!SHV.A.ex.cal) { xcMode(true); return; }
  }
  if (XC.on) xcMode(false);
  const x = _t.apply(this, arguments);
  if (k === 'acc' && EX2.open === 'acc') { const c = document.querySelector('#ex2-sh .ex2-chips'); if (c) c.insertAdjacentHTML('afterbegin', '<button type="button" class="ex2-ch xc-re" onclick="xcMode(true)">Caler mes accords</button>'); }
  return x;
}; }
{ const _o = ex2Opts; ex2Opts = function (k) {
  const o = _o.apply(this, arguments); if (k !== 'acc') return o;
  o.o = o.o.map(x => [x[0], x[1], true]);
  o.h = {roll: 'Tes accords défilent, calés sur ta prise.', one: 'Médi retourne la carte à chaque accord.', box: 'Tes doigtés défilent, Médi danse dessus.', none: 'Pas d’accords sur la vidéo.'}[EX2.acc] || '';
  return o;
}; }
{ const _c = ex2Close; ex2Close = function () { if (XC.on) xcMode(false); return _c.apply(this, arguments); }; }
NAVX.unshift(['#shv.xc-on', () => xcMode(false)]);
