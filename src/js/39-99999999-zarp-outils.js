/* ═══ 14/12 (Lucas : « Le créateur, ce qui manque : maquette réelle avec Serrer, Lier, Tenir, Étouffer »,
   maquette https://claude.ai/artifact — copie maquettes/2026-12-14-createur.html).
   Dans l'écran des notes de l'arpège, Médi porte l'outil en chapeau (le toucher passe au suivant, ou la rangée en dessous) :
   Note (comme avant), Serrer (la case se coupe en deux : deux notes rapides ; toucher encore la remet entière),
   Lier (toucher une note : elle se lie à la suivante sur sa corde, h si on monte, p si on descend ; toucher encore = glissé, puis rien),
   Tenir (la note sonne jusqu'à la suivante sur sa corde), Étouffer (un × sur la corde), Gomme.
   Données : c.sp = [cases serrées], note {s, f, h:1 (2e moitié), l:'h'|'p'|'g', t:1}, f = 'x' pour une note étouffée. Pas de son. ═══ */
const RX_T = [
  ['note', 'Note', 'touche une corde, puis choisis la case', '<g transform="translate(10 10) scale(.95)"><path d="M0 8.6C-1.2 8.6-7.6 1.2-7.6-2.8-7.6-6.6-4.2-8.6 0-8.6S7.6-6.6 7.6-2.8C7.6 1.2 1.2 8.6 0 8.6z" transform="rotate(-14)" fill="currentColor"/></g>'],
  ['serrer', 'Serrer', 'deux notes rapides dans une case', '<rect x="1.5" y="3.5" width="17" height="13" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 6v8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 2"/><circle cx="6" cy="10" r="2" fill="currentColor"/><circle cx="14" cy="10" r="2" fill="currentColor"/>'],
  ['lier', 'Lier', 'une note, puis la suivante sur sa corde', '<circle cx="4.5" cy="14" r="2.4" fill="currentColor"/><circle cx="15.5" cy="14" r="2.4" fill="currentColor"/><path d="M5 9.5Q10 2.5 15 9.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'],
  ['tenir', 'Tenir', 'la note sonne jusqu’à la suivante', '<circle cx="4.5" cy="10" r="2.6" fill="currentColor"/><path d="M7 10h11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'],
  ['x', 'Étouffer', 'un × sur la corde', '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'],
  ['gomme', 'Gomme', 'retirer une note', '<path d="M3.5 13.5l7-7a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8l-5 5H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9l4 4M6 16.5h11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>']
];
RF.tool = 'note';
const rxT = () => RX_T.find(t => t[0] === RF.tool) || RX_T[0];
const rxIc = (t, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 20 20" aria-hidden="true">${t[3]}</svg>`;

// l'écran des notes : le même dessin, avec les cases serrées, liens, tenues, ×
rfGrid = function (c) {
  const N = c.arpN, n = N.length, gx = 40, gy = 30, ox = 6, oy = 20, W = ox + n * gx + 6, H = oy + 5 * gy + 30, sel = RF.sel, spm = rfSpm(c);
  const X = (k, h) => ox + (k + (ap2Sp(c, k) ? (h ? .75 : .25) : .5)) * gx, Y = si => oy + (5 - si) * gy;
  let s = `<svg class="rf-grid ap2g rx-g" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" onclick="rfTap(event)" role="img" aria-label="Six cordes : touche une corde au bon moment">`;
  if (sel) { const sp = ap2Sp(c, sel.k); s += `<rect x="${ox + (sel.k + (sp && sel.h ? .5 : 0)) * gx + 3}" y="4" width="${(sp ? gx / 2 : gx) - 6}" height="${5 * gy + 30}" rx="10" class="selcol"/>`; }
  for (let k = 0; k < n; k++) if (ap2Sp(c, k)) s += `<rect x="${ox + k * gx + 2}" y="6" width="${gx - 4}" height="${5 * gy + 26}" rx="10" class="rx-sp"/><path class="rx-spl" d="M${ox + (k + .5) * gx} 10V${oy + 5 * gy + 6}"/>`;
  for (let r = 0; r < 6; r++) s += `<path class="str" stroke-width="${(.9 + r * .42).toFixed(2)}" d="M${ox} ${oy + r * gy}H${W - 4}"/>`;
  s += ap2Deco(c, X, Y, W - 4);
  for (let k = 0; k < n; k++) {
    if (k && k % spm === 0) s += `<path class="bar" d="M${ox + k * gx} ${oy - 4}V${oy + 5 * gy + 4}"/>`;
    const sp = ap2Sp(c, k);
    (N[k] || []).forEach(o => {
      s += `<g class="nt-pk${o.f === 'x' ? ' mx' : ''}" transform="translate(${X(k, o.h)} ${Y(o.s)}) scale(${sp ? 1.2 : 1.5})"><path d="${AP2_PK}" transform="rotate(-14)"/><text y="3.6">${o.f === 'x' ? '×' : o.f}</text></g>`;
    });
    for (let r = 0; r < 6; r++) for (let h = 0; h < (sp ? 2 : 1); h++)
      s += `<rect class="hit" data-k="${k}" data-n="${r + 1}" data-h="${h}" x="${ox + k * gx + (sp ? h * gx / 2 : 0)}" y="${oy + r * gy - gy / 2}" width="${sp ? gx / 2 : gx}" height="${gy}" fill="transparent"/>`;
    s += `<text x="${ox + (k + .5) * gx}" y="${H - 6}" class="ct${rfWeak(c, k) ? ' et' : ''}">${rfLab(c, k)}</text>`;
  }
  if (sel) s += `<g transform="translate(${X(sel.k, sel.h)} ${oy + (sel.n - 1) * gy}) scale(1.75)"><path class="selpk" d="${AP2_PK}" transform="rotate(-14)"/></g>`;
  return s + '</svg>';
};

function rxSay(t) { RF.msg = t; }   // Médi le dit à la place de la description de l'outil (au prochain dessin)
function rxAt(c, k, si, h) { return (c.arpN[k] || []).find(o => o.s === si && !!o.h === !!h); }
rfTap = function (e) {
  const hit = e.target.closest('.hit'); if (!hit) return;
  const c = rfC(); if (!c) return;
  const k = +hit.dataset.k, n = +hit.dataset.n, h = ap2Sp(c, k) ? +hit.dataset.h : 0, si = 6 - n, at = rxAt(c, k, si, h), T = RF.tool;
  if (T === 'note') {
    const s = RF.sel; RF.sel = s && s.k === k && s.n === n && (s.h || 0) === h ? null : {k, n, h};
    rfRender(); const pk = document.querySelector('#rf-sh .rf-pick'); if (pk) pk.scrollIntoView({block: 'nearest', behavior: 'smooth'}); return;
  }
  RF.sel = null;
  if (T === 'serrer') {
    c.sp = c.sp || [];
    if (ap2Sp(c, k)) {   // remettre entière : on garde la 1re moitié, la 2de prend sa place si la corde est libre
      c.sp = c.sp.filter(x => x !== k); const st = c.arpN[k] || [], one = st.filter(o => !o.h);
      st.filter(o => o.h).forEach(o => { if (!one.some(p => p.s === o.s)) { delete o.h; one.push(o); } });
      c.arpN[k] = one; rxSay('Case remise entière.');
    } else { c.sp.push(k); rxSay('Case serrée : deux notes rapides. Touche chaque moitié avec Note.'); }
  } else if (T === 'lier') {
    if (!at || at.f === 'x') { rxSay('Touche une note : elle se lie à la suivante sur sa corde.'); rfRender(); return; }
    const q = ap2Seq(c, si), i = q.findIndex(z => z.x === at), nx = q[i + 1];
    if (!nx || nx.x.f === 'x') { rxSay('Il n’y a pas de note après, sur cette corde.'); rfRender(); return; }
    const auto = nx.x.f > at.f ? 'h' : nx.x.f < at.f ? 'p' : 'g';
    if (!at.l) at.l = auto; else if (at.l !== 'g') at.l = 'g'; else delete at.l;
    rxSay(at.l === 'h' ? 'Hammer : tu frappes la 2de note sans regratter.' : at.l === 'p' ? 'Pull : tu tires la corde pour la 2de note.' : at.l === 'g' ? 'Glissé : tu glisses jusqu’à la 2de note.' : 'Lien retiré.');
  } else if (T === 'tenir') {
    if (!at || at.f === 'x') { rxSay('Touche une note pour la faire tenir.'); rfRender(); return; }
    if (at.t) delete at.t; else at.t = 1;
    rxSay(at.t ? 'Elle sonne jusqu’à la suivante sur sa corde.' : 'Elle ne tient plus.');
  } else if (T === 'x') {
    const st = (c.arpN[k] || []).filter(o => !(o.s === si && !!o.h === !!h));
    if (!(at && at.f === 'x')) { const o = {s: si, f: 'x'}; if (h) o.h = 1; st.push(o); }
    c.arpN[k] = st;
  } else if (T === 'gomme') {
    if (at) c.arpN[k] = (c.arpN[k] || []).filter(o => o !== at);
  }
  rfRender();
};
rfSet = function (v) {
  const c = rfC(), s = RF.sel; if (!c || !s) return;
  const si = 6 - s.n, h = s.h || 0, old = rxAt(c, s.k, si, h), st = (c.arpN[s.k] || []).filter(o => o !== old);
  if (v !== 'x') { const o = {s: si, f: v}; if (h) o.h = 1; if (old && old.t) o.t = 1; if (old && old.l) o.l = old.l; st.push(o); }
  c.arpN[s.k] = st; RF.sel = null; rfRender();
};
function rxTool(t) {
  RF.tool = t || RX_T[(RX_T.indexOf(rxT()) + 1) % RX_T.length][0]; RF.sel = null; rfRender();
  const m = document.querySelector('#rf-sh .rx-mi'); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); }
}
// la barre des outils : Médi porte l'outil en chapeau, la rangée dessous
{ const _r = rfRender; rfRender = function () {
  const r = _r.apply(this, arguments);
  const h = document.getElementById('rf-sh'); if (!h) return r;
  const t = rxT(), sg = h.querySelector('.rf-sig');
  if (sg) sg.insertAdjacentHTML('afterend', `<div class="rx-bar">
    <button type="button" class="rx-mi" onclick="rxTool()" aria-label="Outil : ${t[1]}. Touche pour changer"><span class="rx-hat">${rxIc(t, 18)}</span>${mediSVG('contente', {size: 40})}</button>
    <div class="rx-lb" aria-live="polite"><b>${t[1]}</b><span class="${RF.msg ? 'say' : ''}">${esc(RF.msg || t[2])}</span></div></div>
    <div class="rx-row" role="radiogroup" aria-label="Les outils">${RX_T.map(x => `<button type="button" role="radio" aria-checked="${x[0] === t[0]}" class="${x[0] === t[0] ? 'on' : ''}" onclick="rxTool('${x[0]}')">${rxIc(x)}<span>${x[1]}</span></button>`).join('')}</div>`);
  RF.msg = '';
  if (RF.tool !== 'note') { const pk = h.querySelector('.rf-pick'); if (pk) pk.remove(); }
  return r;
}; }
{ const _o = rfOpen; rfOpen = function () { RF.tool = 'note'; return _o.apply(this, arguments); }; }
