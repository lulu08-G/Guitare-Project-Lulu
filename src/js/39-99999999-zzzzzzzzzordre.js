/* ═══════ Créer / Modifier : changer l'ordre des accords au doigt (demande de Lucas, 23/12) ═══════
   On garde le doigt sur un accord (0,2 s ; à la souris, glisser suffit), il se soulève, les autres se poussent, on le lâche où on veut.
   Un toucher court ouvre toujours l'infobulle. Le calage (p.cal, qui range des numéros d'accords) suit : un accord déplacé garde sa
   place sur la prise, un accord retiré n'y décale plus les autres. Les rythmes (p.rhs) rangent des id : rien à faire. */
const ORD = {vu: new WeakMap(), out: {}};
function ordCal(p) {   // le calage suit les accords, quelle que soit la façon dont l'ordre a changé
  const ids = (p.chords || []).map(c => c.id), v = ORD.vu.get(p);
  if (p.cal && Array.isArray(p.cal.pts)) {
    if (v && v.ids.join() !== ids.join()) p.cal.pts = p.cal.pts.filter(o => {
      const w = v.pts.get(o); if (!w || w.c !== o.c) return true;   // déjà remis à jour par celui qui a changé la liste
      const j = ids.indexOf(w.id); if (j >= 0) { o.c = j; return true; }
      if (ids.length >= v.ids.length) return true;   // remplacé sur place
      (ORD.out[w.id] = ORD.out[w.id] || []).push(o); return false;
    });
    ids.forEach((id, j) => { if (v && !v.ids.includes(id) && ORD.out[id]) { p.cal.pts.push(...ORD.out[id].map(o => (o.c = j, o))); delete ORD.out[id]; } });   // « Annuler »
  }
  ORD.vu.set(p, {ids, pts: new Map(((p.cal && p.cal.pts) || []).map(o => [o, {c: o.c, id: ids[o.c]}]))});
}
function ordMove(pi, a, b) {
  const cs = draft.parts[pi].chords; if (a === b || !cs[a] || b < 0 || b >= cs.length) return false;
  cs.splice(b, 0, cs.splice(a, 1)[0]); renderParts(); return true;
}
function ordStart(el, pi, e0) {
  const row = el.parentNode, tiles = () => [...row.querySelectorAll('.ed-ct[data-cid]')], a = tiles().indexOf(el), r = el.getBoundingClientRect();
  vibre([12]); try { fpPopClose(true); } catch (e) {}
  const gh = el.cloneNode(true); gh.removeAttribute('onclick'); gh.classList.add('ord-gh'); gh.style.width = r.width + 'px'; gh.style.height = r.height + 'px';
  const host = document.createElement('div'); host.className = 'part-card cpa ord-h'; host.appendChild(gh); $('v-ed').appendChild(host);   // mêmes styles que dans la partie
  el.classList.add('ord-src'); document.body.classList.add('ord-on');
  const dx = e0.clientX - r.left, dy = e0.clientY - r.top; let last = -1, y0 = scrollY;
  const pousse = f => {   // les autres glissent vers leur nouvelle place
    const L = [...row.children].map(t => [t, t.getBoundingClientRect()]); f(); if (mReduced()) return;
    L.forEach(([t, q]) => { if (t === el || !t.animate) return; const n = t.getBoundingClientRect(), X = q.left - n.left, Y = q.top - n.top; if (X || Y) t.animate([{transform: `translate(${X}px,${Y}px)`}, {transform: 'none'}], {duration: 200, easing: 'cubic-bezier(.3,1.2,.5,1)'}); });
  };
  const move = e => {
    host.style.transform = `translate(${e.clientX - dx}px,${e.clientY - dy - 8}px)`;
    const L = tiles(), x = e.clientX - dx + r.width / 2, y = e.clientY - dy + r.height / 2;
    let best = -1, d = 1e9; L.forEach((t, j) => { const h = t.offsetLeft, v = t.offsetTop, o = row.getBoundingClientRect(), q = Math.hypot(o.left + h - row.offsetLeft + t.offsetWidth / 2 - x, o.top + v - row.offsetTop + t.offsetHeight / 2 - y); if (q < d) { d = q; best = j; } });
    const c = L.indexOf(el); if (best < 0 || best === c || best === last && c === last) return; last = best;
    pousse(() => { if (best > c) L.slice(c + 1, best + 1).forEach(t => row.insertBefore(t, el)); else L.slice(best, c).reverse().forEach(t => row.insertBefore(t, el.nextSibling)); });   // on déplace les voisins, jamais celui qu'on tient (le doigt le perdrait)
  };
  move(e0);
  return {move, end(e) {
    const b = tiles().indexOf(el); host.remove(); document.body.classList.remove('ord-on'); el.classList.remove('ord-src');
    if (!e) { renderParts(); return; }
    if (ordMove(pi, a, b)) { son('epingle'); const t = document.querySelectorAll('#parts-ed .part-card')[pi], n = t && t.querySelectorAll('.ed-ct[data-cid]')[b]; if (n && n.animate && !mReduced()) n.animate([{transform: 'scale(1.08)'}, {transform: 'scale(.97)', offset: .6}, {transform: 'none'}], {duration: 260}); }
  }};
}
function ordBind(el, pi) {
  let t = 0, d = null, x = 0, y = 0, sou = false;
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('touchmove', e => { if (d) e.preventDefault(); }, {passive: false});
  const go = e => { clearTimeout(t); sou = false; try { el.setPointerCapture(e.pointerId); } catch (_) {} d = ordStart(el, pi, e); };
  el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('.ed-ctx')) return; x = e.clientX; y = e.clientY; sou = e.pointerType === 'mouse'; clearTimeout(t); t = setTimeout(() => go(e), sou ? 350 : 200); });
  el.addEventListener('pointermove', e => {
    if (d) { e.preventDefault(); d.move(e); return; }
    const q = Math.hypot(e.clientX - x, e.clientY - y);
    if (sou && e.buttons === 1 && q > 6) go(e); else if (q > 10) clearTimeout(t);
  });
  const fin = e => { clearTimeout(t); sou = false; if (!d) return; const o = d; d = null; ORD.fin = Date.now(); o.end(e); };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', () => fin(null));
  el.addEventListener('keydown', e => {   // au clavier : Alt + ← / →
    if (!e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; e.preventDefault();
    const L = [...el.parentNode.querySelectorAll('.ed-ct[data-cid]')], a = L.indexOf(el), b = a + (e.key === 'ArrowLeft' ? -1 : 1);
    if (ordMove(pi, a, b)) { const n = document.querySelectorAll(`#parts-ed .part-card`)[pi].querySelectorAll('.ed-ct[data-cid]')[b]; if (n) n.focus(); }
  });
}
document.addEventListener('click', e => { if (ORD.fin && Date.now() - ORD.fin < 80 && e.target.closest && e.target.closest('#parts-ed .ed-chs')) { e.preventDefault(); e.stopPropagation(); } }, true);   // lâcher n'ouvre pas l'infobulle
{ const _r = renderParts; renderParts = function () {
  if (draft) draft.parts.forEach(ordCal);
  const r = _r.apply(this, arguments);
  document.querySelectorAll('#parts-ed .part-card').forEach(card => { const L = card.querySelectorAll('.ed-ct[data-cid]'); if (L.length > 1) L.forEach(el => ordBind(el, +card.dataset.i)); });
  return r;
}; }
