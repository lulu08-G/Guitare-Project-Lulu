/* ═══════ Un arpège parmi les accords (bêta, 03/12, choix de Lucas : section 3 de la maquette 5gVq9otiSZZSuu1z7rMAsa) ═══════
   Dans une partie en accords, « + Accord » propose d'abord « Arpège » : un accord vide qui se pose comme les autres
   (où on veut dans la suite, plusieurs fois si besoin). Pointillés orange tant qu'il est vide ; une fois écrit, il garde
   son petit aperçu et peut être renommé (« Riff »). Le toucher ouvre ses notes : six cordes, case par case (pas de son
   de synthèse : Lucas les retire de l'appli).
   Rangé comme un accord : {name, rf: 1, arpN: [[{s, f}]…], frets: tout à -1} (s = corde, 0 = Mi grave ; f = case).
   - Sur une prise : il se cale comme un accord (39-9994), étiquette orange en pointillés.
   - Sur les flèches : absent par défaut ; s'il est glissé sur les flèches au calage, il devient une petite mesure en
     pause, à toucher (ou survoler) pour voir ses notes en infobulle.
   - PDF : un astérisque à sa place dans la ligne des accords, et ses notes en dessous (36-print.js).
   - Ni dans les doigtés de la fiche, ni dans la liste des accords du PDF, ni dans les mini-cours de Médi. */
const rfIs = c => !!(c && c.rf);
const rfHas = c => rfIs(c) && Array.isArray(c.arpN) && c.arpN.some(a => a && a.length);
const RF = {pi: 0, ci: 0, sel: null};
const RF_TAB = '<svg class="rf-ic" viewBox="0 0 46 34" aria-hidden="true"><g class="l"><path d="M2 3H44M2 8.6H44M2 14.2H44M2 19.8H44M2 25.4H44M2 31H44"/></g><g class="n"><circle cx="7" cy="31" r="2.8"/><circle cx="15" cy="19.8" r="2.8"/><circle cx="23" cy="14.2" r="2.8"/><circle cx="31" cy="8.6" r="2.8"/><circle cx="39" cy="14.2" r="2.8"/></g></svg>';
/* 03/12 (Lucas, avant / après n° 10) : la mesure de l'arpège (2/4, 3/4, 4/4, 6/8), autant de mesures qu'on veut, cases 0 à 24.
   c.mes (absent = 4/4) ; c.arpN = une case par croche. */
const RF_SIG = {'2/4': 4, '3/4': 6, '4/4': 8, '6/8': 6}, RF_SIGS = ['2/4', '3/4', '4/4', '6/8'];
function rfSpm(c) { return RF_SIG[c && c.mes] || 8; }
function rfLab(c, k) { const i = k % rfSpm(c); return c && c.mes === '6/8' ? String(i + 1) : i % 2 ? 'et' : String(i / 2 + 1); }
function rfWeak(c, k) { const i = k % rfSpm(c); return c && c.mes === '6/8' ? i % 3 !== 0 : i % 2 === 1; }
function rfSig(m) {
  const c = rfC(); if (!c || !RF_SIG[m] || (c.mes || '4/4') === m) return;
  const o = rfSpm(c), n = RF_SIG[m], M = Math.max(1, Math.ceil(c.arpN.length / o)), old = c.arpN.map(st => (st || []).map(x => ({...x}))), om = c.mes;
  const out = []; let lost = false;
  for (let j = 0; j < M; j++) for (let k = 0; k < n; k++) out.push(k < o ? (c.arpN[j * o + k] || []) : []);
  for (let j = 0; j < M; j++) for (let k = n; k < o; k++) if ((c.arpN[j * o + k] || []).length) lost = true;
  c.arpN = out; if (m === '4/4') delete c.mes; else c.mes = m; RF.sel = null; rfRender();
  if (lost) toast('En ' + m + ', les dernières notes de chaque mesure sont parties.', false, () => { c.arpN = old; if (om) c.mes = om; else delete c.mes; rfRender(); });
}
function rfNew() {
  const c = newChord(''); c.name = 'Arpège'; c.rf = 1; c.arpN = Array.from({length: 8}, () => []); return c;
}
// les notes, en tablature : corde 1 (Mi aigu) en haut ; num = les cases écrites, sinon des points
function rfTabSVG(c, o = {}) {
  const N = (c && c.arpN) || [], n = Math.max(1, N.length), gx = o.gx || 16, gy = o.gy || 7, ox = 3, oy = o.num ? 6 : 4, W = ox * 2 + n * gx, H = oy * 2 + 5 * gy;
  let s = `<svg class="rft${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${W} ${H}" width="${o.w || W}" aria-hidden="true"><g class="l">`;
  for (let r = 0; r < 6; r++) s += `<path d="M${ox} ${oy + r * gy}H${W - ox}"/>`;
  s += '</g>';
  // 14/12 : cases serrées (deux notes dans une case), liens h / p / glissé, tenues en zigzag, notes étouffées (×)
  const sp = k => !!(c && c.sp && c.sp.includes(k)), X = (k, h) => ox + (k + (sp(k) ? (h ? .75 : .25) : .5)) * gx, Y = si => oy + (5 - si) * gy;
  if (typeof ap2Seq === 'function') for (let si = 0; si < 6; si++) { const q = ap2Seq(c, si); q.forEach((a, i) => {
    const b = q[i + 1], x1 = X(a.k, a.x.h), y = Y(si);
    if (a.x.t) s += `<path class="tn" d="${ap2Zig(x1 + gy * .7, b ? X(b.k, b.x.h) - gy * .7 : W - ox, y)}"/>`;
    if (a.x.l && b) { const x2 = X(b.k, b.x.h), mx = (x1 + x2) / 2;
      s += a.x.l === 'g' ? `<path class="lk" d="M${x1 + gy * .65} ${y + gy * .35}L${x2 - gy * .65} ${y - gy * .35}"/>` : `<path class="lk" d="M${x1 + 1} ${y - gy * .65}Q${mx} ${y - gy * 1.4} ${x2 - 1} ${y - gy * .65}"/><text class="lt" x="${mx}" y="${y - gy * 1.05}" font-size="${gy * .8}">${a.x.l}</text>`; }
  }); }
  N.forEach((st, k) => (st || []).forEach(x => {
    const cx = X(k, x.h), cy = Y(x.s), z = sp(k) ? .85 : 1, f = x.f === 'x' ? '×' : x.f;
    s += o.num ? `<rect class="n${x.f === 'x' ? ' mx' : ''}" x="${cx - gy * .62 * z}" y="${cy - gy * .62 * z}" width="${gy * 1.24 * z}" height="${gy * 1.24 * z}" rx="${gy * .3}"/><text class="t" x="${cx}" y="${cy + gy * .36 * z}" font-size="${gy * z}">${f}</text>`
      : `<circle class="n" cx="${cx}" cy="${cy}" r="${Math.min(gx, gy) * .36 * z}"/>`;
  }));
  return s + '</svg>';
}

/* ── 1. « + Accord » : la tuile « Arpège » en tête des plus joués (parties en accords seulement) ── */
{ const _s = edCpSheet; edCpSheet = function () {
  _s.apply(this, arguments);
  if (!(typeof cpaOn === 'function' && cpaOn()) || cp.tab === 'mine') return;
  const g = document.querySelector('#cp-sheet .cpa-g.top'), p = draft && draft.parts[cp.pi]; if (!g || !p || crArp(p) || g.querySelector('.rf')) return;
  g.insertAdjacentHTML('afterbegin', `<button type="button" class="cp-cell rf" onclick="rfAdd()" aria-label="Ajouter un arpège parmi les accords">${RF_TAB}<b>Arpège</b></button>`);
  const last = g.lastElementChild; if (last && g.children.length > 8) last.remove();   // toujours deux rangées
}; }
function rfAdd() {
  const pi = Math.min(cp.pi, draft.parts.length - 1), p = draft.parts[pi]; if (!p) return;
  const c = rfNew(); p.chords.push(c); cp.ed = false;
  renderParts(); setTimeout(() => rfOpen(pi, p.chords.length - 1), 60);
}

/* ── 2. dans la partie : la tuile (pointillés orange vide, aperçu une fois écrite) ── */
function rfDecorate() {
  if (!(typeof cpaOn === 'function' && cpaOn())) return;
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const p = draft.parts[+card.dataset.i]; if (!p || !p.chords.some(rfIs)) return;
    card.querySelectorAll('.ed-chs .ed-ct:not(.add)').forEach((el, ci) => {
      const c = p.chords[ci]; if (!rfIs(c)) return;
      const x = el.querySelector('.ed-ctx'), full = rfHas(c);
      el.classList.add('rf'); el.classList.toggle('full', full); el.classList.remove('todo');
      el.title = 'Écrire les notes';
      el.innerHTML = `<b>${esc(c.name || 'Arpège')}</b>${full ? rfTabSVG(c, {gx: 7, gy: 5, w: 52}) : RF_TAB}${full ? '' : '<em>à écrire</em>'}`;
      if (x) el.prepend(x);
    });
  });
}
{ const _pop = crChordPop; crChordPop = function (pi, ci) {
  const c = draft && draft.parts[pi] && draft.parts[pi].chords[ci];
  if (rfIs(c)) { rfOpen(pi, ci); return; }
  return _pop.apply(this, arguments);
}; }

/* ── 3. ses notes : six cordes, case par case ── */
function rfC() { const p = draft && draft.parts[RF.pi]; return p && p.chords[RF.ci]; }
function rfOpen(pi, ci) {
  RF.pi = pi; RF.ci = ci; RF.sel = null;
  const c = rfC(); if (!rfIs(c)) return;
  if (!Array.isArray(c.arpN) || !c.arpN.length) c.arpN = Array.from({length: 8}, () => []);
  let h = $('rf-sh');
  if (!h) { document.body.insertAdjacentHTML('beforeend', '<div class="rf-bg" id="rf-bg" onclick="rfClose()"></div><div class="rf-sh" id="rf-sh" role="dialog" aria-modal="true" aria-label="Les notes de l’arpège"></div>'); h = $('rf-sh'); }
  rfRender();
  requestAnimationFrame(() => { $('rf-bg').classList.add('on'); h.classList.add('on'); });
}
function rfClose() {
  const h = $('rf-sh'), b = $('rf-bg'); if (!h) return;
  const c = rfC(); if (c) { const nm = h.querySelector('.rf-nm'); if (nm) c.name = (nm.value.trim() || 'Arpège').slice(0, 12); }
  h.classList.remove('on'); b.classList.remove('on');
  setTimeout(() => { h.remove(); b.remove(); }, 220);
  renderParts();
}
function rfGrid(c) {
  const N = c.arpN, n = N.length, gx = 38, gy = 30, ox = 22, oy = 18, W = ox + n * gx + 6, H = oy + 5 * gy + 30, sel = RF.sel;
  let s = `<svg class="rf-grid" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" onclick="rfTap(event)" role="img" aria-label="Six cordes : touche une corde au bon moment">`;
  for (let k = 0; k < n; k++) s += `<rect x="${ox + k * gx + 2}" y="4" width="${gx - 4}" height="${5 * gy + 28}" rx="9" class="col${rfWeak(c, k) ? ' et' : ''}${sel && sel.k === k ? ' on' : ''}"/>`;
  for (let r = 0; r < 6; r++) { const y = oy + r * gy; s += `<line x1="${ox}" y1="${y}" x2="${W - 4}" y2="${y}" class="str" stroke-width="${(1 + r * .3).toFixed(2)}"/><text x="${ox - 12}" y="${y + 4}" class="sn">${r + 1}</text>`; }
  for (let k = 0; k < n; k++) {
    (N[k] || []).forEach(o => { const x = ox + (k + .5) * gx, y = oy + (5 - o.s) * gy; s += `<rect x="${x - 13}" y="${y - 12}" width="26" height="24" rx="8" class="nt"/><text x="${x}" y="${y + 5}" class="nf">${o.f}</text>`; });
    for (let r = 0; r < 6; r++) s += `<rect class="hit" data-k="${k}" data-n="${r + 1}" x="${ox + k * gx}" y="${oy + r * gy - gy / 2}" width="${gx}" height="${gy}" fill="transparent"/>`;
    s += `<text x="${ox + (k + .5) * gx}" y="${H - 6}" class="ct${rfWeak(c, k) ? ' et' : ''}">${rfLab(c, k)}</text>`;
    if (k && k % rfSpm(c) === 0) s += `<line x1="${ox + k * gx}" y1="2" x2="${ox + k * gx}" y2="${5 * gy + 34}" class="rf-bar"/>`;
  }
  if (sel) s += `<circle cx="${ox + (sel.k + .5) * gx}" cy="${oy + (sel.n - 1) * gy}" r="14" class="selc"/>`;
  return s + '</svg>';
}
function rfRender() {
  const h = $('rf-sh'), c = rfC(); if (!h || !c) return;
  const p = draft.parts[RF.pi], n = p.chords.length, sel = RF.sel;
  const at = sel ? ((c.arpN[sel.k] || []).find(o => o.s === 6 - sel.n) || {}).f : null;
  const pick = sel ? `<div class="rf-pick"><p>Corde ${sel.n}, sur le ${rfLab(c, sel.k) === 'et' ? rfLab(c, sel.k - 1) + ' et' : rfLab(c, sel.k)} : quelle case ?</p><div class="rf-pb">${['x'].concat(Array.from({length: 25}, (_, i) => i)).map(v => `<button type="button" class="${v === 'x' ? 'x' : ''}${at === v ? ' on' : ''}" onclick="rfSet(${v === 'x' ? "'x'" : v})" aria-label="${v === 'x' ? 'Pas de note' : 'Case ' + v}">${v === 'x' ? '×' : v}</button>`).join('')}</div></div>` : '';
  const acts = [];
  if (RF.ci > 0) acts.push(['lt', 'Le mettre avant', 'rfMove(-1)']);
  if (RF.ci < n - 1) acts.push(['rt', 'Le mettre après', 'rfMove(1)']);
  acts.push(['trash', 'Retirer', 'rfDel()']);
  const nm = h.querySelector('.rf-nm'), name = nm ? nm.value : c.name;
  const sc = h.querySelector('.rf-gw'), left = sc ? sc.scrollLeft : 0;
  h.innerHTML = `<span class="rf-grab" aria-hidden="true"></span>
    ${mediBulle('contente', 'Touche une corde au bon moment, puis choisis la case.', {size: 32, anim: 'blink', cls: 'rf-say'})}
    <div class="rf-hd"><input class="rf-nm" value="${esc(name || 'Arpège')}" maxlength="12" aria-label="Le nom de l’arpège" onfocus="this.select()">${fpActs(acts)}</div>
    <div class="rf-sig" role="radiogroup" aria-label="La mesure">${RF_SIGS.map(m => `<button type="button" role="radio" aria-checked="${(c.mes || '4/4') === m}" class="${(c.mes || '4/4') === m ? 'on' : ''}" onclick="rfSig('${m}')">${m}</button>`).join('')}</div>
    <div class="rf-gw">${rfGrid(c)}</div>${pick}
    <div class="rf-ft"><button type="button" class="rf-b" onclick="rfClear()"${rfHas(c) ? '' : ' disabled'}>Effacer</button><button type="button" class="rf-b" onclick="rfMore()">+ une mesure</button><button type="button" class="rf-ok" onclick="rfClose()">Terminé</button></div>`;
  const g2 = h.querySelector('.rf-gw'); if (g2) g2.scrollLeft = left;
}
function rfTap(e) {
  const hit = e.target.closest('.hit'); if (!hit) return;
  const k = +hit.dataset.k, n = +hit.dataset.n, s = RF.sel;
  RF.sel = s && s.k === k && s.n === n ? null : {k, n};
  rfRender();
  const pk = document.querySelector('#rf-sh .rf-pick'); if (pk) pk.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function rfSet(v) {
  const c = rfC(), s = RF.sel; if (!c || !s) return;
  const si = 6 - s.n, st = (c.arpN[s.k] || []).filter(o => o.s !== si);
  if (v !== 'x') st.push({s: si, f: v});
  c.arpN[s.k] = st; RF.sel = null; rfRender();
}
function rfClear() { const c = rfC(); if (!c) return; c.arpN = c.arpN.map(() => []); RF.sel = null; rfRender(); }
function rfMore() { const c = rfC(); if (!c || c.arpN.length >= 512) return; for (let k = 0, n = rfSpm(c); k < n; k++) c.arpN.push([]); rfRender(); const g = document.querySelector('#rf-sh .rf-gw'); if (g) g.scrollLeft = g.scrollWidth; }
function rfMove(d) {
  const cs = draft.parts[RF.pi].chords, j = RF.ci + d; if (j < 0 || j >= cs.length) return;
  const nm = document.querySelector('#rf-sh .rf-nm'); if (nm) cs[RF.ci].name = (nm.value.trim() || 'Arpège').slice(0, 12);
  [cs[RF.ci], cs[j]] = [cs[j], cs[RF.ci]]; RF.ci = j; rfRender(); renderParts();
}
function rfDel() {
  const pi = RF.pi, ci = RF.ci, cs = draft.parts[pi].chords, c = cs.splice(ci, 1)[0];
  const h = $('rf-sh'), b = $('rf-bg'); if (h) { h.classList.remove('on'); b.classList.remove('on'); setTimeout(() => { h.remove(); b.remove(); }, 220); }
  renderParts();
  toast((c.name || 'Arpège') + ' retiré', false, () => { draft.parts[pi].chords.splice(ci, 0, c); renderParts(); });
}

/* ── 4. caler : sur la prise comme un accord ; sur les flèches, il devient une mesure en pause ── */
{ const _cp = calPins; calPins = function () {
  const r = _cp.apply(this, arguments);
  try { const p = calP(), w = $('cal-w'); if (p && w) w.querySelectorAll('.cal-pin').forEach((b, j) => { const o = calPts(p)[j]; if (o && o.m == null && rfIs(p.chords[o.c])) b.classList.add('rf'); }); } catch (e) {}
  return r;
}; }
function rfCalDress() {
  const p = typeof calP === 'function' && calP(), w = $('cal-w'); if (!p || !w) return;
  w.querySelectorAll('.cal-ch').forEach(b => { const c = p.chords[+b.dataset.c]; if (!rfIs(c) || b.classList.contains('rf')) return;
    b.classList.add('rf'); const sv = b.querySelector('svg'); if (sv) sv.outerHTML = rfHas(c) ? rfTabSVG(c, {gx: 6, gy: 4.4, w: 42}) : RF_TAB; });
}
// sur les flèches : l'arpège n'y est que s'il a été glissé dessus
const rfInArw = (p, k) => !!(p.cal && p.cal.k === 'arw' && (p.cal.pts || []).some(o => o.c === k));
{ const _a = flrAltHTML; flrAltHTML = function (p) {
  if (!p || pWay(p) === 'arp' || !(p.chords || []).some(rfIs)) return _a.apply(this, arguments);
  let out = '', seg = [];
  const flush = () => { if (seg.length) out += _a.call(this, Object.assign({}, p, {chords: seg})); seg = []; };
  p.chords.forEach((c, k) => {
    if (!rfIs(c)) { seg.push(c); return; }
    if (!rfInArw(p, k)) return;
    flush();
    out += `<div class="flr-ab rf"><span class="cl">${esc(c.name || 'Arpège')}</span><button type="button" class="rf-ps" onclick="rfTip(this,event)" onpointerenter="if(event.pointerType==='mouse')rfTip(this,event,1)" onpointerleave="if(event.pointerType==='mouse')rfTipOff()" data-pi="${esc(c.id || '')}" aria-label="Voir les notes de ${esc(c.name || 'l’arpège')}">${RF_TAB}</button></div>`;
  });
  flush();
  return out || _a.call(this, Object.assign({}, p, {chords: p.chords.filter(c => !rfIs(c))}));
}; }
function rfFind(id) {
  const ss = [typeof draft !== 'undefined' && draft, typeof cur !== 'undefined' && cur].filter(Boolean);
  for (const s of ss) for (const p of s.parts || []) for (const c of p.chords || []) if (c.id === id) return c;
  return null;
}
function rfTip(b, e, hover) {
  if (e) e.stopPropagation();
  const t0 = $('rf-tip'); if (t0 && t0._b === b && !hover) { rfTipOff(); return; }
  rfTipOff();
  const c = rfFind(b.dataset.pi); if (!c) return;
  document.body.insertAdjacentHTML('beforeend', `<div class="rf-tip" id="rf-tip" role="tooltip"><b>${esc(c.name || 'Arpège')}</b>${rfHas(c) ? rfTabSVG(c, {num: 1, gx: 20, gy: 11}) : '<em>Pas encore de notes</em>'}</div>`);
  const t = $('rf-tip'), r = b.getBoundingClientRect(), tw = t.offsetWidth, th = t.offsetHeight;
  t._b = b;
  t.style.left = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2)) + 'px';
  t.style.top = (r.top - th - 10 < 8 ? r.bottom + 10 : r.top - th - 10) + 'px';
  setTimeout(() => document.addEventListener('pointerdown', rfTipOut, {once: true}), 0);
}
function rfTipOut(e) { if (!(e.target.closest && e.target.closest('.rf-ps'))) rfTipOff(); }
function rfTipOff() { const t = $('rf-tip'); if (t) t.remove(); }

/* ── 5. la fiche : à la place du doigté, ses notes ── */
function rfSheetDress() {
  const s = typeof cur !== 'undefined' && cur; if (!s) return;
  (s.parts || []).forEach((p, i) => {
    if (!(p.chords || []).some(rfIs)) return;
    const b = $('pvb-' + i), row = b && b.querySelector('.chords-row'); if (!row) return;
    row.querySelectorAll('.chord-cell').forEach((el, j) => { const c = p.chords[j]; if (!rfIs(c) || el.classList.contains('rf')) return;
      el.classList.add('rf'); el.innerHTML = `${rfHas(c) ? rfTabSVG(c, {num: 1, gx: 14, gy: 8, cls: 'big'}) : RF_TAB}<div class="cn">${esc(c.name || 'Arpège')}</div>`; });
  });
}

(function rfInit() {
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { rfDecorate(); rfCalDress(); } catch (e) {} return r; };
  const _vs = viewSheet; viewSheet = async function () { const r = await _vs.apply(this, arguments); try { rfSheetDress(); } catch (e) {} return r; };
  // Médi ne fait pas de mini-cours sur un arpège (ce n'est pas un doigté)
  { const _m = mcrScan; mcrScan = function (s) { return _m.call(this, s && Object.assign({}, s, {parts: (s.parts || []).map(p => Object.assign({}, p, {chords: (p.chords || []).filter(c => !rfIs(c))}))})); }; }
  addEventListener('scroll', rfTipOff, {passive: true, capture: true});
})();
