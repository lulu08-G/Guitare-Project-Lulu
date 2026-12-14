/* ═══════ PLUSIEURS RYTHMES DANS UNE PARTIE (09/12, choix de Lucas : variante 1 + glisser) ═══════
   Maquette : https://claude.ai/artifact/9CRjKsLk9MueX21Gh35vGL. Flèches seulement (rythme à la main).
   Par défaut un seul rythme, comme avant ; « Plusieurs rythmes » (dans « Le rythme à la main ») en ajoute.
   Chaque rythme a ses accords : on glisse un accord dans un ou plusieurs rythmes, toucher un accord en bas le met
   ou le retire du rythme ouvert, toucher son nom (×) dans un rythme l'en retire ; sans rythme = pointillés.
   Fiche et Créer : les rythmes côte à côte, chacun avec ses accords au-dessus (2e ligne seulement s'il le faut). PDF aussi.
   Rangé dans la partie : p.rhythm = le rythme 1 (comme avant), p.rhs = [{ids}, {r, ids}, …] (rhs[0] = le rythme 1,
   ids = id des accords), p.rhK = les accords déjà vus (un accord ajouté ensuite va dans le rythme 1). */
let RM_OPEN = false;   // une ouverture de l'éditeur : l'état des rythmes se prépare au premier dessin
const rmOk = p => !!(p && Array.isArray(p.rhs) && p.rhs.length > 1);
const rmChs = p => (p.chords || []).filter(c => c && c.name && !(typeof rfIs === 'function' && rfIs(c)));
function rmSync(p) {   // un accord ajouté après coup rejoint le rythme 1 ; un accord supprimé disparaît des listes
  if (!rmOk(p)) return;
  rmChs(p).forEach(c => { if (!c.id) c.id = uid(); });
  const all = rmChs(p).map(c => c.id), K = p.rhK || (p.rhK = []);
  all.forEach(id => { if (!K.includes(id)) { K.push(id); if (!p.rhs[0].ids.includes(id)) p.rhs[0].ids.push(id); } });
  p.rhs.forEach(b => { b.ids = (b.ids || []).filter(id => all.includes(id)); });
}
const rmIn = (p, i) => rmChs(p).filter(c => p.rhs[i].ids.includes(c.id));
// 14/12 : au-dessus d'un rythme, chaque accord une seule fois (« Am · Em · G », plus « Am · Am · Em · Em… » qui débordait)
const rmUq = L => L.filter((c, k) => L.findIndex(d => d.name === c.name) === k);
const rmWhere = (p, id) => p.rhs.map((b, i) => b.ids.includes(id) ? i : -1).filter(i => i >= 0);
const rmRh = (p, i) => i === 0 ? p.rhythm : p.rhs[i].r;
const rmEmpty = r => Object.assign(JSON.parse(JSON.stringify(r)), {cells: r.cells.map(() => null)});
function rmMini(r) {   // la 1re mesure en petites flèches
  if (!r) return '';
  r = rhNorm(JSON.parse(JSON.stringify(r))); if (!r) return '';
  const per = rhPerBar(r.mes, r.res), cells = r.cells.slice(0, Math.min(per, 8));
  return `<span class="rm-mini">${cells.map(x => !x ? '<i class="z"></i>' : `<i>${x.d === 'X' ? R1_AR.X : (R1_AR[x.d] || R1_AR.D)}</i>`).join('')}</span>`;
}

/* ── dans l'éditeur : le rythme ouvert est toujours p.rhythm ; le rythme 1 attend dans we.r0 ── */
function rmStash() {   // range le rythme ouvert à sa place
  const p = wePart(); if (!p || !rmOk(p) || we.ra == null) return;
  if (we.ra === 0) we.r0 = p.rhythm; else p.rhs[we.ra].r = p.rhythm;
}
function rmSel(i) { const p = wePart(); if (!rmOk(p)) return; rmStash(); we.ra = i; p.rhythm = i === 0 ? we.r0 : p.rhs[i].r; weChanged(); weRender(); }
function rmStart() {
  const p = wePart(); if (!p) return; p.rhythm = rhNorm(p.rhythm) || rbEmpty();
  rmChs(p).forEach(c => { if (!c.id) c.id = uid(); });
  p.rhs = [{ids: rmChs(p).map(c => c.id)}]; p.rhK = rmChs(p).map(c => c.id);
  we.ra = 0; we.r0 = p.rhythm; rmAdd(true);
}
function rmAdd(first) {
  const p = wePart(); rmStash();
  p.rhs.push({r: rmEmpty(rhNorm(p.rhythm)), ids: []});
  rmSel(p.rhs.length - 1);
  if (!first) toast('Un rythme de plus : pose ses flèches, puis glisse-lui ses accords.');
}
function rmDel(i) {
  const p = wePart(); if (!rmOk(p)) return; rmStash();
  const R = p.rhs.map((b, k) => ({r: k === 0 ? we.r0 : b.r, ids: b.ids})); R.splice(i, 1);
  we.ra = null; we.r0 = R[0].r;
  if (R.length < 2) { p.rhythm = R[0].r; delete p.rhs; delete p.rhK; we.r0 = null; weChanged(); weRender(); return; }
  p.rhs = R.map((o, k) => k === 0 ? {ids: o.ids} : {r: o.r, ids: o.ids});
  rmSel(Math.min(i, R.length - 1));
}
function rmOff() {
  const p = wePart(); if (!p) return; rmStash();
  p.rhythm = we.r0 || p.rhythm; delete p.rhs; delete p.rhK; we.ra = null; we.r0 = null; weChanged(); weRender();
}
function rmRem(i, id) { const p = wePart(), b = p.rhs[i]; b.ids = b.ids.filter(x => x !== id); weChanged(); weRender(); }
function rmPut(id, i) {
  const p = wePart(), b = p.rhs[i]; if (!b.ids.includes(id)) b.ids.push(id); weChanged(); weRender();
  const e = document.querySelector(`.rm-b[data-i="${i}"]`); if (e) mAnim(e, [{transform: 'scale(1.08)'}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)'});
}
function rmTog(id) { const p = wePart(); if (p.rhs[we.ra].ids.includes(id)) rmRem(we.ra, id); else rmPut(id, we.ra); }

{ const _o = weOpen; weOpen = function (ctx, i) {
  const p = rbPart(ctx, i), snap = p && p.rhs ? clone({rhs: p.rhs, rhK: p.rhK}) : null;
  RM_OPEN = true; const x = _o.apply(this, arguments);
  if (we) we.rmSnap = snap;
  return x;
}; }
{ const _c = weClose; weClose = function (ok) {
  if (we) { const p = wePart();
    if (p && we.ra != null) { rmStash(); p.rhythm = we.r0; }
    if (p && !ok) { if (we.rmSnap) { p.rhs = we.rmSnap.rhs; p.rhK = we.rmSnap.rhK; } else { delete p.rhs; delete p.rhK; } }
    if (p && ok && p.rhs && p.rhs.length < 2) { delete p.rhs; delete p.rhK; } }
  return _c.apply(this, arguments);
}; }

/* ── l'écran « Le rythme à la main » ── */
const RM_IC = '<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="2" y="2" width="24" height="8" rx="3"/><rect x="2" y="14" width="24" height="8" rx="3"/><path d="M8 4.5v3M14 4.5v3M20 4.5v3M8 16.5v3M17 16.5v3"/></svg>';
function rmTop(p) {
  return `<div class="rm-suite">${p.rhs.map((b, i) => { const L = rmIn(p, i), r = i === we.ra ? p.rhythm : i === 0 ? we.r0 : b.r;
    return `<button type="button" class="rm-b${i === we.ra ? ' on' : ''}" data-i="${i}" onclick="rmSel(${i})" aria-pressed="${i === we.ra}"><small class="rm-n">Rythme ${i + 1}</small>${L.length ? `<span class="rm-cs">${L.map(c => `<span class="rm-cc" role="button" aria-label="Retirer ${esc(c.name)} de ce rythme" onclick="event.stopPropagation();rmRem(${i},'${c.id}')">${esc(c.name)}<i>×</i></span>`).join('')}</span>` : '<b class="rm-c q">Glisse un accord</b>'}${rmMini(r)}${i === we.ra ? `<span class="rm-x" role="button" aria-label="Retirer ce rythme" onclick="event.stopPropagation();rmDel(${i})">×</span>` : ''}</button>`;
  }).join('')}<button type="button" class="rm-b add" onclick="rmAdd()" aria-label="Un rythme de plus"><span>+</span><small>Rythme</small></button></div>`;
}
function rmBottom(p) {
  return `<div class="rm-sec"><span class="rm-h">Glisse un accord dans un ou plusieurs rythmes. Touche-le pour le mettre ou le retirer du rythme ${we.ra + 1}.</span><div class="rm-pcs">${rmChs(p).map(c => { const w = rmWhere(p, c.id);
    return `<span class="rm-pc${w.includes(we.ra) ? ' on' : ''}${w.length ? '' : ' none'}" role="button" tabindex="0" onpointerdown="rmDown(event,'${c.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rmTog('${c.id}')}">${esc(c.name)}${w.length ? `<span class="rm-bd">${w.map(i => i + 1).join(' ')}</span>` : ''}</span>`; }).join('')}</div></div>`;
}
{ const _h = r1HTML; r1HTML = function () {
  let h = _h.apply(this, arguments); const p = wePart(); if (!p || !we || we.kind !== 'rh') return h;
  if (RM_OPEN || we.ra === undefined) { RM_OPEN = false; we.ra = null; we.r0 = null; if (rmOk(p)) { rmSync(p); we.ra = 0; we.r0 = p.rhythm; } }
  const brush = '<button type="button" class="r1-brush"';
  if (!rmOk(p)) return h.replace(brush, `<button type="button" class="rm-on" onclick="rmStart()"><span class="rm-oi">${RM_IC}</span><span class="tx"><b>Plusieurs rythmes</b><small>un rythme différent pour certains accords</small></span><span class="pl">+</span></button>` + brush);
  h = h.replace('Touche une case pour poser un coup. Touche-moi pour changer d’outil.', 'Un accord peut aller dans plusieurs rythmes. Touche son nom dans un rythme pour l’en retirer.');
  h = h.replace('<div class="r1-pt', rmTop(p) + '<div class="r1-pt');
  return h.replace(brush, rmBottom(p) + `<button type="button" class="rm-off" onclick="rmOff()">Revenir à un seul rythme</button>` + brush);
}; }
function rmDown(e, id) {
  e.preventDefault(); const src = e.currentTarget, g = src.cloneNode(true), x0 = e.clientX, y0 = e.clientY; let moved = false;
  g.classList.add('rm-ghost'); g.style.opacity = 0; document.body.appendChild(g);
  const hit = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY); return el && el.closest('.rm-b[data-i]'); };
  const mv = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { moved = true; g.style.opacity = 1; }
    g.style.transform = `translate(${ev.clientX - 24}px,${ev.clientY - 40}px)`;
    document.querySelectorAll('.rm-b.rm-over').forEach(c => c.classList.remove('rm-over')); const c = hit(ev); if (c && moved) c.classList.add('rm-over'); };
  const up = ev => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); g.remove();
    document.querySelectorAll('.rm-over').forEach(x => x.classList.remove('rm-over'));
    if (ev.type !== 'pointerup') return;
    if (!moved) { rmTog(id); return; }
    const c = hit(ev); if (c) rmPut(id, +c.dataset.i); };
  mv(e); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
{ const _r = weRender; weRender = function () { const x = _r.apply(this, arguments); const w = $('we'), p = wePart(); if (w) w.classList.toggle('rm-multi', !!(we && we.kind === 'rh' && rmOk(p))); return x; }; }
{ const _f = weRibRefresh; weRibRefresh = function () { const x = _f.apply(this, arguments); const p = wePart(); if (we && rmOk(p)) { const m = document.querySelector('.rm-b.on .rm-mini'); if (m) m.outerHTML = rmMini(p.rhythm); } return x; }; }

/* ── la fiche et Créer : les rythmes côte à côte ── */
const rmNm = c => esc((typeof FB !== 'undefined' && FB.simp ? fsSimp(c) : c).name);
{ const _a = flrAltHTML; flrAltHTML = function (p) {
  if (!rmOk(p) || pWay(p) !== 'rh') return _a.apply(this, arguments);
  rmSync(p);
  return `<div class="rmf">${p.rhs.map((b, i) => { const L = rmIn(p, i), r = rmRh(p, i), n = (rhNorm(JSON.parse(JSON.stringify(r))) || {cells: []}).cells.length || 8;
    return `<div class="flr-ab rmf-g" style="flex:${n} 1 ${n * 12}px"><span class="cl">${L.length ? rmUq(L).map(rmNm).join(' · ') : 'Rythme ' + (i + 1)}</span><span class="band">${flrCells(r)}</span></div>`; }).join('')}</div>`;
}; }
// le PDF : les rythmes côte à côte, chacun avec ses accords
{ const _p = pPrintWay; pPrintWay = function (p, h, mini) {
  if (!rmOk(p) || pWay(p) !== 'rh') return _p.apply(this, arguments);
  rmSync(p);
  return `<div style="display:flex;flex-wrap:wrap;gap:6px 16px;align-items:flex-end">${p.rhs.map((b, i) => { const L = rmIn(p, i);
    return `<div style="display:flex;flex-direction:column;gap:2px;max-width:100%"><b style="font-size:.85em">${L.length ? rmUq(L).map(c => esc(c.name)).join(' · ') : 'Rythme ' + (i + 1)}</b>${pRhBlocks(rmRh(p, i), true, true)}</div>`; }).join('')}</div>`;
}; }
