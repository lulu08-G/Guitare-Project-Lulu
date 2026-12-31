/* ═══ 09/12 (Lucas, maquette https://claude.ai/artifact/3qN8e7awmmLHpdbqnJZSh1) : les effets d'un accord, dessinés comme l'arpège sur un accord.
   Hammer, Pull, Glissé, Tiré, Vibrato et Arpège sont six tuiles du même niveau. Plus de « quand » (1 et 2…) : les effets se suivent dans un ordre
   (1er, 2e…), qu'on change en glissant les lignes « Dans l'ordre » de l'infobulle de l'accord.
   L'écran d'un effet : les six cordes ET le manche (de gauche à droite = les cases 0 à 12, la case de l'accord écrite à gauche et entourée de
   pointillés) ; on pose le doigt sur une corde et on glisse du départ à l'arrivée (vers la droite = hammer, vers la gauche = pull) ; un simple
   toucher : Médi propose un geste qui retombe sur la note de l'accord et le montre en glissant.
   ch.emb = [{t, s, a, b}] dans l'ordre (s : 1 = Mi aigu … 6 = Mi grave), l'arpège y a sa place {t:'a'} (son contenu reste ch.ea).
   Remplace l'infobulle agrandie (39-9979), le manche 18A (39-9999991) et « Quand » (39-99999). Pas de son de synthèse ; pas encore dans le PDF. ═══ */
const EG = {pi: 0, ci: 0, t: 'h', si: -1, a: 0, b: 0, i: -1};
const EGD = {k: null};
const EGT = ['h', 'p', 's', 'b', 'v', 'a'], EGN2 = Object.assign({}, CG_G, {a: 'Arpège'});
const EG_DU = {h: 'du hammer', p: 'du pull', s: 'du glissé', b: 'du tiré', v: 'du vibrato'};
const EGIC_A = '<circle cx="7" cy="22" r="2.4"/><circle cx="13" cy="15" r="2.4"/><circle cx="19" cy="10" r="2.4"/><circle cx="25" cy="15" r="2.4"/>';
const EG_GRIP = '<svg viewBox="0 0 12 18" width="12" height="18" aria-hidden="true"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>';
const egIc = k => k === 'a' ? `<svg viewBox="0 0 30 30" aria-hidden="true" class="fill">${EGIC_A}</svg>` : cgIc(k);
const egNth = n => n === 1 ? '1er' : n + 'e';
const egCh = () => draft && draft.parts[EG.pi] && draft.parts[EG.pi].chords[EG.ci];
const egOne = t => t === 'b' || t === 'v';   // un seul médiator : la note
function egDef(ch, t, si) {   // le geste proposé par Médi : il retombe sur la note de l'accord
  const c = Math.max(0, eaFr(ch)[si] || 0);
  if (t === 'h') return c > 0 ? [0, c] : [0, 2];
  if (t === 'p') return c > 0 ? [c, 0] : [2, 0];
  if (t === 's') return c >= 2 ? [c - 2, c] : [c, c + 2];
  return [c, c];
}
function egBad(e) { return !egOne(e.t) && (e.a === e.b || (e.t === 'h' && e.b < e.a) || (e.t === 'p' && e.b > e.a)); }
// l'ordre des effets : ch.emb, où l'arpège a sa place
function egList(ch) { const L = (ch.emb || []).filter(e => e.t !== 'a' || ch.ea); if (ch.ea && !L.some(e => e.t === 'a')) L.push({t: 'a'}); return L; }
function egSync(ch) { const L = egList(ch); if (L.length) ch.emb = L; else delete ch.emb; }
const egDesc = (ch, e) => e.t === 'a' ? (ch.ea && EA_PAT[ch.ea.pat] ? EA_PAT[ch.ea.pat].t : 'Ton arpège') : egOne(e.t) ? `corde ${ARB_SN[e.s]}, case ${e.a}` : `corde ${ARB_SN[e.s]}, ${e.a} → ${e.b}`;

/* ── les six tuiles (en haut de l'écran d'un effet et de l'arpège) ── */
function egTilesHTML(cur, pi, ci) {
  return `<div class="eg-gs" role="radiogroup" aria-label="L’effet">${EGT.map(k => `<button type="button" role="radio" aria-checked="${cur === k}" class="${cur === k ? 'on' : ''}" onclick="egSwitch(${pi},${ci},'${k}')">${egIc(k)}<span>${EGN2[k]}</span></button>`).join('')}</div>`;
}
function egDrop(id) { const h = $(id + '-sh'), b = $(id + '-bg'); if (h) h.remove(); if (b) b.remove(); }
function egSwitch(pi, ci, k) {
  const inEa = !!$('ea-sh');
  if (k === 'a') { if (inEa) return; egDrop('eg'); return eaOpen(pi, ci); }
  if (inEa) { const ch = draft.parts[pi].chords[ci]; if (ch.ea && !ch.ea.st.some(x => x.length)) delete ch.ea; egDrop('ea'); return egOpen(pi, ci, k, -1); }
  egSetT(k);
}
function egSetT(t) {
  const ch = egCh(); EG.t = t;
  if (EG.si >= 0) { const [a, b] = egDef(ch, t, EG.si); EG.a = a; EG.b = b; }
  egRender();
}

/* ── les six cordes = le manche ── */
const EG6 = {W: 358, ox: 38, gy: 34, oy: 22, n: 13};
const eg6fw = () => (EG6.W - EG6.ox - 4) / EG6.n, eg6X = f => EG6.ox + (f + .5) * eg6fw(), eg6Y = si => EG6.oy + (5 - si) * EG6.gy, eg6H = () => EG6.oy + 5 * EG6.gy + 30;
function egPk(x, y, lab, cls) {
  return `<g class="eg-pk${cls}"><path transform="translate(${x} ${y}) scale(1.62) rotate(-14)" d="${EA_PK}"/>${lab !== '' ? `<text x="${x - .6}" y="${y + 2.4}">${lab}</text>` : ''}</g>`;
}
function eg6Draw(e, c) {
  const y = eg6Y(e.si), xa = eg6X(e.a), xb = eg6X(e.b), one = egOne(e.t), up = e.si === 5 ? 1 : -1; let s = '';
  if (!one && e.a !== e.b) s += e.t === 's' ? `<path class="eg-ln${c}" d="M${xa + (xb > xa ? 11 : -11)} ${y}H${xb + (xb > xa ? -12 : 12)}"/>`
    : `<path class="eg-ln${c}" d="M${xa} ${y + up * 12}C${xa} ${y + up * 30} ${xb} ${y + up * 30} ${xb} ${y + up * 12}"/><text class="eg-l${c}" x="${(xa + xb) / 2}" y="${y + up * 27 + (up > 0 ? 9 : -1)}">${e.t}</text>`;
  if (e.t === 'b') s += `<path class="eg-ln${c}" d="M${xa + 9} ${y - 6}Q${xa + 22} ${y - 8} ${xa + 22} ${y - 22}m-5 5l5-5l5 5"/>`;
  if (e.t === 'v') s += `<path class="eg-ln${c}" d="M${xa + 12} ${y}q3.2-6 6.4 0t6.4 0t6.4 0"/>`;
  return s + egPk(xa, y, e.a, c + (EGD.k === 'a' && !c ? ' sel' : '')) + (one ? '' : egPk(xb, y, e.b, c + (EGD.k === 'b' && !c ? ' sel' : '')));
}
function egGrid(ch) {
  const f = eaFr(ch), fw = eg6fw(), H = eg6H(), W = EG6.W;
  let s = `<svg class="rf-grid ap2g ea-g eg-g eg6" viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true">`;
  s += `<path d="M${EG6.ox + fw} ${EG6.oy - 12}V${eg6Y(0) + 12}" class="nut"/>`;
  for (let k = 2; k <= EG6.n; k++) s += `<path d="M${EG6.ox + k * fw} ${EG6.oy - 12}V${eg6Y(0) + 12}" class="fw"/>`;
  [3, 5, 7, 9].forEach(k => s += `<circle cx="${eg6X(k)}" cy="${EG6.oy + 2.5 * EG6.gy}" r="3.2" class="in"/>`);
  s += `<circle cx="${eg6X(12)}" cy="${EG6.oy + 1.5 * EG6.gy}" r="3.2" class="in"/><circle cx="${eg6X(12)}" cy="${EG6.oy + 3.5 * EG6.gy}" r="3.2" class="in"/>`;
  for (let r = 0; r < 6; r++) {
    const si = 5 - r, y = eg6Y(si), mu = f[si] < 0, on = EG.si === si, dim = EG.si >= 0 && !on ? ' dim' : '';
    s += `<path class="str${mu ? ' mu' : ''}${dim}" stroke-width="${(.9 + r * .42).toFixed(2)}" d="M${EG6.ox - 4} ${y}H${W - 4}"/>`;
    s += `<rect class="fb${on ? ' on' : ''}" x="4" y="${y - 11}" width="26" height="22" rx="8"/><text class="fbt${mu ? ' mu' : ''}" x="17" y="${y + 4.5}">${mu ? '×' : f[si]}</text>`;
    if (!mu) s += `<rect x="${eg6X(f[si]) - 11}" y="${y - 12}" width="22" height="24" rx="8" class="cn${dim}"/>`;
  }
  egList(ch).forEach((x, i) => { if (i !== EG.i && x.t !== 'a') s += eg6Draw({t: x.t, si: 6 - x.s, a: x.a, b: x.b}, ' pale'); });
  if (EG.si >= 0) s += eg6Draw(EG, '');
  for (let k = 0; k < EG6.n; k++) s += `<text x="${eg6X(k)}" y="${H - 6}" class="ct${EG.si >= 0 && (k === EG.a || (!egOne(EG.t) && k === EG.b)) ? ' on' : ''}">${k}</text>`;
  return s + '</svg>';
}
function eg6At(ev) {
  const w = document.querySelector('#eg-sh .eg-gw6'), r = w.getBoundingClientRect(), k = EG6.W / r.width, x = (ev.clientX - r.left) * k, y = (ev.clientY - r.top) * k;
  return {f: Math.max(0, Math.min(12, Math.floor((x - EG6.ox) / eg6fw()))), si: Math.max(0, Math.min(5, 5 - Math.round((y - EG6.oy) / EG6.gy)))};
}
function egPaint() {   // pendant le glisser : la grille et la bulle seulement (le doigt garde la main)
  const h = $('eg-sh'), ch = egCh(); if (!h || !ch) return;
  const g = h.querySelector('.eg-gw6 > svg.eg6'); if (g) g.outerHTML = egGrid(ch);
  const b = h.querySelector('.rf-say .bulle'); if (b) b.textContent = egMsg(ch)[0];
  h.querySelectorAll('.eg-gs button').forEach(x => { const on = x.getAttribute('onclick').includes(`'${EG.t}'`); x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
}
function eg6Down(ev) {
  const ch = egCh(); if (!ch) return;
  const {f, si} = eg6At(ev), one = egOne(EG.t), w = ev.currentTarget;
  if (eaFr(ch)[si] < 0) return;   // corde non jouée dans l'accord
  ev.preventDefault();
  let moved = false; const fresh = si !== EG.si;
  if (fresh) { EG.si = si; EG.a = f; EG.b = f; EGD.k = one ? 'a' : 'b'; }
  else if (one) EGD.k = 'a';
  else if (f === EG.b) EGD.k = 'b'; else if (f === EG.a) EGD.k = 'a'; else { EG.a = f; EG.b = f; EGD.k = 'b'; }
  w.setPointerCapture(ev.pointerId);
  const mv = e => { const g = eg6At(e).f; if (g === EG[EGD.k]) return; moved = true; EG[EGD.k] = g; if (one) EG.b = g;
    if (!one && (EG.t === 'h' || EG.t === 'p') && EG.a !== EG.b) EG.t = EG.b > EG.a ? 'h' : 'p';   // vers la droite = hammer, vers la gauche = pull
    egPaint(); };
  const up = () => { w.removeEventListener('pointermove', mv); w.removeEventListener('pointerup', up); w.removeEventListener('pointercancel', up); EGD.k = null;
    if (fresh && !moved) { const [a, b] = egDef(ch, EG.t, si); EG.a = a; EG.b = b; egRender(); setTimeout(egDemo, 200); return; }   // un simple toucher : Médi propose
    egRender(); };
  w.addEventListener('pointermove', mv); w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
  EG[EGD.k] = f; if (one) EG.b = f; egPaint();
}
// Médi montre le geste : il glisse une fois du départ à l'arrivée
function egDemo() {
  const h = document.querySelector('#eg-sh .eg-fing'); if (!h || EG.si < 0) return;
  const W = EG6.W, H = eg6H(), y = (eg6Y(EG.si) - 20) / H * 100, pa = eg6X(EG.a) / W * 100, pb = eg6X(egOne(EG.t) ? EG.a : EG.b) / W * 100;
  h.style.transition = 'none'; h.style.top = y + '%'; h.style.left = pa + '%'; h.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => { h.style.transition = ''; h.style.left = pb + '%'; }));
  setTimeout(() => h.classList.remove('on'), 1300);
}
function egMsg(ch) {
  if (EG.si < 0) return [egOne(EG.t) ? `Glisse sur une corde jusqu’à la case ${EG_DU[EG.t]}.` : 'Pose le doigt sur une corde et glisse du départ à l’arrivée. Un simple toucher : je te propose.', 0];
  if (egBad(EG)) return [EG.t === 'h' ? 'Un hammer monte : glisse vers la droite.' : EG.t === 'p' ? 'Un pull descend : glisse vers la gauche.' : 'Glisse jusqu’à une autre case.', 0];
  return [egOne(EG.t) ? `${CG_G[EG.t]} sur la corde ${ARB_SN[6 - EG.si]}, case ${EG.a}.` : `${CG_G[EG.t]} sur la corde ${ARB_SN[6 - EG.si]} : de la case ${EG.a} à la case ${EG.b}.`, 1];
}
function egKey(ev) {   // au clavier : ↑ ↓ la corde, ← → l'arrivée
  const ch = egCh(); if (!ch) return; const fr = eaFr(ch), d = {ArrowLeft: -1, ArrowRight: 1}[ev.key], v = {ArrowUp: 1, ArrowDown: -1}[ev.key];
  if (!d && !v) return; ev.preventDefault();
  if (v) { let si = EG.si < 0 ? 2 : EG.si + v; while (si >= 0 && si <= 5 && fr[si] < 0) si += v; if (si < 0 || si > 5) return; EG.si = si; [EG.a, EG.b] = egDef(ch, EG.t, si); }
  else if (EG.si >= 0) { const k = egOne(EG.t) ? 'a' : 'b'; EG[k] = Math.max(0, Math.min(12, EG[k] + d)); if (egOne(EG.t)) EG.b = EG.a; }
  egRender(); const w = document.querySelector('#eg-sh .eg-gw6'); if (w) w.focus();
}
function egRender() {
  const h = $('eg-sh'), ch = egCh(); if (!h || !ch) return;
  const [m, ok] = egMsg(ch), L = egList(ch), nth = EG.i >= 0 ? EG.i + 1 : L.length + 1;
  h.innerHTML = `<span class="rf-grab" aria-hidden="true"></span>
    ${mediBulle('contente', esc(m), {size: 32, anim: 'blink', cls: 'rf-say'})}
    <div class="rf-hd ea-hd eg-hd"><b class="ap2-hn">${esc(ch.name)}</b><span class="eg-nth">${egNth(nth)} effet</span></div>
    ${egTilesHTML(EG.t, EG.pi, EG.ci)}
    <div class="eg-gw6" tabindex="0" role="application" aria-label="Les six cordes et le manche : glisse ton doigt sur une corde, du départ à l’arrivée" onpointerdown="eg6Down(event)" onkeydown="egKey(event)">${egGrid(ch)}<span class="eg-fing" aria-hidden="true">${mediSVG('contente', {size: 26, anim: 'still'})}</span></div>
    <div class="rf-ft"><button type="button" class="rf-b" onclick="egDel()"${EG.i < 0 ? ' disabled' : ''}>Retirer</button><button type="button" class="rf-ok" onclick="egKeep()"${ok ? '' : ' disabled'}>Garder</button></div>`;
}
function egOpen(pi, ci, t, i = -1) {
  Object.assign(EG, {pi, ci, t, i, si: -1, a: 0, b: 0});
  const ch = egCh(); if (!ch) return; egSync(ch);
  if (i >= 0 && ch.emb && ch.emb[i] && ch.emb[i].t !== 'a') { const e = ch.emb[i]; Object.assign(EG, {t: e.t, si: 6 - e.s, a: e.a, b: e.b}); }
  if ($('fp-pop')) fpPopClose(true);
  if (!$('eg-sh')) {
    document.body.insertAdjacentHTML('beforeend', '<div class="rf-bg" id="eg-bg" onclick="egClose()"></div><div class="rf-sh ea-sh eg-sh" id="eg-sh" role="dialog" aria-modal="true" aria-label="Un effet sur l’accord"></div>');
    requestAnimationFrame(() => { $('eg-bg').classList.add('on'); $('eg-sh').classList.add('on'); });
  }
  egRender(); document.documentElement.classList.add('ap2-lock');
}
function egKeep() {
  const ch = egCh(); if (!ch || EG.si < 0 || egBad(EG)) return;
  const e = {t: EG.t, s: 6 - EG.si, a: EG.a, b: egOne(EG.t) ? EG.a : EG.b};
  egSync(ch); ch.emb = ch.emb || []; if (EG.i >= 0) ch.emb[EG.i] = e; else ch.emb.push(e);
  egClose(); toast(`${CG_G[EG.t]} gardé sur le ${ch.name}.`);
}
function egDel() { const ch = egCh(); if (ch && ch.emb && EG.i >= 0) { ch.emb.splice(EG.i, 1); egSync(ch); } egClose(); }
function egClose() {
  const h = $('eg-sh'), b = $('eg-bg');
  document.documentElement.classList.remove('ap2-lock');
  if (h) { h.classList.remove('on'); b.classList.remove('on'); setTimeout(() => { h.remove(); b.remove(); }, 220); }
  renderParts();
}
cgPick = (pi, ci, t) => egOpen(pi, ci, t, -1);
NAVX.unshift(['#eg-sh', () => egClose()]);

// l'arpège : les mêmes tuiles en haut de son écran, et sa place dans l'ordre
{ const _r = eaRender; eaRender = function () { const r = _r.apply(this, arguments);
  try { const h = $('ea-sh'), ch = eaCh(); if (!h || !ch) return r;
    const hd = h.querySelector('.rf-hd'), L = egList(ch), k = L.findIndex(e => e.t === 'a');
    if (hd) { hd.innerHTML = `<b class="ap2-hn">${esc(ch.name)}</b><span class="eg-nth">${egNth(k < 0 ? L.length + 1 : k + 1)} effet</span>`; hd.classList.add('eg-hd'); hd.insertAdjacentHTML('afterend', egTilesHTML('a', EA.pi, EA.ci)); }
  } catch (e) { console.error(e); }
  return r; }; }

/* ── l'infobulle de l'accord : « Dans l'ordre », une ligne par effet, qu'on glisse pour changer l'ordre ── */
function egRm(pi, ci, k) { const ch = draft.parts[pi].chords[ci]; egSync(ch); const e = ch.emb[k]; if (e.t === 'a') delete ch.ea; ch.emb.splice(k, 1); egSync(ch); renderParts(); setTimeout(() => crChordPop(pi, ci), 40); }
function egMove(pi, ci, k, to) { const ch = draft.parts[pi].chords[ci]; egSync(ch); const [e] = ch.emb.splice(k, 1); ch.emb.splice(to, 0, e); renderParts(); setTimeout(() => crChordPop(pi, ci), 40); }
function egDrag(ev, pi, ci, k) {
  ev.preventDefault(); ev.stopPropagation();
  const g = ev.currentTarget, row = g.closest('.eg-or'), rows = [...row.parentElement.querySelectorAll('.eg-or')], h = row.offsetHeight + 6, y0 = ev.clientY; let to = k;
  row.classList.add('drag'); g.setPointerCapture(ev.pointerId);
  const mv = e => { const dy = Math.max(-k * h, Math.min((rows.length - 1 - k) * h, e.clientY - y0)); row.style.transform = `translateY(${dy}px)`;
    to = Math.max(0, Math.min(rows.length - 1, k + Math.round(dy / h)));
    rows.forEach((r, i) => { if (i === k) return; const s = i > k && i <= to ? -h : i < k && i >= to ? h : 0; r.style.transform = s ? `translateY(${s}px)` : ''; }); };
  const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up);
    if (to !== k) egMove(pi, ci, k, to); else { row.classList.remove('drag'); row.style.transform = ''; } };
  g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
}
function egGripKey(ev, pi, ci, k, n) { const d = {ArrowUp: -1, ArrowDown: 1}[ev.key]; if (!d || k + d < 0 || k + d >= n) return; ev.preventDefault(); egMove(pi, ci, k, k + d); }
{ const _p = crChordPop; crChordPop = function (pi, ci) {
  const r = _p.apply(this, arguments);
  try { const ch = draft.parts[pi].chords[ci], pop = $('fp-pop'); if (!pop) return r; egSync(ch);
    const hv = pop.querySelector('.cg-have'); if (hv) hv.remove();
    const L = egList(ch), row = pop.querySelector('.cg-row');
    if (L.length && row) row.insertAdjacentHTML('beforeend', `<div class="eg-ord"><span class="cg-l">Dans l’ordre</span>${L.map((e, k) => `<div class="eg-or">
      ${L.length > 1 ? `<span class="eg-gr" role="button" tabindex="0" aria-label="Déplacer : ${EGN2[e.t]} (flèches haut et bas)" onpointerdown="egDrag(event,${pi},${ci},${k})" onkeydown="egGripKey(event,${pi},${ci},${k},${L.length})">${EG_GRIP}</span>` : ''}
      <button type="button" class="eg-ob" onclick="${e.t === 'a' ? `eaOpen(${pi},${ci})` : `egOpen(${pi},${ci},'${e.t}',${k})`}"><b>${k + 1}</b><span class="eg-oi">${egIc(e.t)}</span><span class="eg-ot"><span>${EGN2[e.t]}</span><small>${esc(egDesc(ch, e))}</small></span></button>
      <button type="button" class="eg-ox" onclick="egRm(${pi},${ci},${k})" aria-label="Retirer : ${EGN2[e.t]}">×</button></div>`).join('')}</div>`);
    if (typeof fpPlace === 'function') fpPlace();
  } catch (e) { console.error(e); }
  return r;
}; }

/* ── le petit dessin sous l'accord : les effets dans l'ordre, de gauche à droite ── */
eaMini = function (ch, w = 64) {
  const gy = 3.6, top = 4, Y = si => top + (5 - si) * gy, all = egList(ch), seg = w / (all.length || 1);
  let s = `<svg class="ea-mini" viewBox="0 0 ${w} 26" width="${w}" height="26" aria-hidden="true">`;
  for (let r = 0; r < 6; r++) s += `<path d="M0 ${top + r * gy}H${w}" stroke-width="${(.4 + r * .12).toFixed(2)}"/>`;
  all.forEach((e, i) => { const x0 = i * seg;
    if (e.t === 'a') { const st = ch.ea.st, gx = seg / st.length; st.forEach((ss, k) => ss.forEach(si => { s += `<circle cx="${(x0 + (k + .5) * gx).toFixed(1)}" cy="${Y(si)}" r="1.6"/>`; })); return; }
    const y = Y(6 - e.s), x1 = x0 + seg * .25, x2 = x0 + seg * .75;
    if (!egOne(e.t)) s += `<path class="g" d="M${x1.toFixed(1)} ${y}${e.t === 's' ? 'H' + x2.toFixed(1) : `Q${((x1 + x2) / 2).toFixed(1)} ${y - 6} ${x2.toFixed(1)} ${y}`}"/>`;
    else s += `<path class="g" d="${e.t === 'b' ? `M${x1 + 2} ${y}q4 0 4-5` : `M${x1 + 2} ${y}q1.5-2.5 3 0t3 0t3 0`}"/>`;
    s += `<circle class="w" cx="${x1.toFixed(1)}" cy="${y}" r="1.9"/>` + (egOne(e.t) ? '' : `<circle class="w" cx="${x2.toFixed(1)}" cy="${y}" r="1.9"/>`); });
  return s + '</svg>';
};
// sous l'accord dans Créer / Modifier, et dans la fiche, aussi quand il n'y a que des effets (sans arpège)
{ const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments);
  try { document.querySelectorAll('#parts-ed .part-card').forEach(card => { const pi = +card.dataset.i, p = draft.parts[pi]; if (!p) return;
    p.chords.forEach((c, ci) => { const el = crChEl(pi, ci); if (!el) return; el.querySelectorAll('.cg-dot').forEach(d => d.remove());
      if (c.emb && c.emb.length && !c.ea && !el.querySelector('.ea-mk')) el.insertAdjacentHTML('beforeend', `<span class="ea-mk">${eaMini(c, 52)}</span>`); }); }); } catch (e) { console.error(e); }
  return r; }; }
{ const _v = viewSheet; viewSheet = async function () { const r = await _v.apply(this, arguments);
  try { (cur.parts || []).forEach((p, i) => document.querySelectorAll(`#pvb-${i} .chords-row .chord-cell`).forEach((el, j) => { const c = p.chords[j];
    if (c && c.emb && c.emb.length && !c.ea && !el.querySelector('.ea-mini')) el.insertAdjacentHTML('beforeend', eaMini(c, 60));
    if (c && egList(c).length && el.querySelector('.ea-mini')) { el.dataset.fx = i + ',' + j; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', `${c.name || 'Accord'} : voir ${c.ea ? 'l’arpège' : 'les effets'} en grand`); } })); } catch (e) {}
  return r; }; }
/* 31/12 (Lucas : « quand on clique pour voir l'arpège ») : dans la fiche, toucher un accord qui a un petit dessin l'ouvre en grand,
   avec le même arpège que partout (cordes, médiators numérotés, compte), une mesure par ligne ; les autres effets sont écrits dans l'ordre */
function egBig(el) {
  const [i, j] = el.dataset.fx.split(',').map(Number), ch = cur && cur.parts[i] && cur.parts[i].chords[j]; if (!ch) return;
  const L = egList(ch), fr = eaFr(ch), e = ch.ea, W = Math.min(innerWidth - 24, 400) - 28 - AP2_G; let arp = '';
  if (e) for (let k = 0, n = eaSpm(e); k < e.st.length; k += n)
    arp += `<div class="ap2-row">${ap2SVG({mes: e.mes, arpN: e.st.slice(k, k + n).map(s => s.map(si => ({s: si, f: Math.max(0, fr[si])})))}, W, {gy: 17, pk: 1.25, lt: true, ct: true, names: false})}</div>`;
  const many = L.length > 1 || !e;
  fpPopOpen(el, `<div class="egb-h"><b>${esc(ch.name || '?')}</b><small>${e && !many ? egDesc(ch, {t: 'a'}) : 'Dans l’ordre'}</small></div>
    ${many ? `<div class="egb-l">${L.map(x => `<span>${egIc(x.t)}<b>${EGN2[x.t]}</b><small>${egDesc(ch, x)}</small></span>`).join('')}</div>` : ''}${arp}`, 'egb');
}
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('#v-sheet .chord-cell[data-fx]'); if (c) egBig(c); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('#v-sheet .chord-cell[data-fx]')) { e.preventDefault(); egBig(e.target); } });
// 09/12 (Lucas) : les feuilles des effets, de l'arpège sur un accord et de l'arpège d'une partie se baissent au doigt
NAVX_SW.push(['#eg-sh', () => egClose()], ['#ea-sh', () => eaClose()], ['#rf-sh', () => rfClose()]);
