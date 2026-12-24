/* ═══ 09/12 (Lucas, maquette https://claude.ai/artifact/KoBs9SqqnSyyP4Zo5tdaGo) : l'arpège A2.
   Six cordes à leur épaisseur, un médiator numéroté (la case) par note, l'accord reconnu par Médi au-dessus de chaque mesure.
   Fiche : loupe L1 (tout l'arpège en petit + cadre orange qui se glisse, deux mesures en grand), un petit Médi à droite
   du nom de la partie passe à l'arpège entier (deux mesures par ligne) et revient. Modifier : l'arpège entier, toucher
   une mesure ouvre l'écran des notes (même dessin) à cet endroit. Un seul arpège par partie (plus de « + Arpège » ni de
   « Découper ») ; l'interrupteur Accords / Arpège reste, verrouillé dans les deux sens dès que la partie est remplie.
   Remplace l'affichage de 39-9998 (rfSheetDress) et la loupe 19A de 39-9999991 pour les parties en arpège. ═══ */
const AP2_PK = 'M0 8.6C-1.2 8.6-7.6 1.2-7.6-2.8-7.6-6.6-4.2-8.6 0-8.6S7.6-6.6 7.6-2.8C7.6 1.2 1.2 8.6 0 8.6z';
// une partie en arpège : son arpège (le premier, il n'y en a qu'un)
// (une ancienne partie peut en avoir plusieurs : la fiche les montre bout à bout, Modifier les réunit en un seul)
function ap2Pad(c) { const N = (c.arpN || []).slice(), spm = rfSpm(c); while (N.length % spm) N.push([]); return N; }
function ap2C(p) {
  if (!p || !p.arpm) return null;
  const L = (p.chords || []).filter(rfIs); if (L.length < 2) return L[0] || null;
  return Object.assign({}, L[0], {arpN: [].concat(...L.map(ap2Pad))});
}
// un ancien arpège (p.way = 'arp' : un motif joué sur chaque accord) se lit comme les nouveaux : une mesure par accord (22/12, Lucas),
// ou plusieurs si le motif est plus long (23/12) : le nom de l'accord sur la première
// (24/12 : un accord sans doigté = une mesure vide à son nom ; une tuile d'arpège au milieu = ses propres mesures)
function ap2Old(p) {
  if (!p || p.arpm || pWay(p) !== 'arp') return null;
  const a = p.arp, L = p.chords || [], mes = a.mes || '4/4', spm = rfSpm({mes});
  if (!RF_SIG[mes] || !L.some(ch => rfHas(ch) || (ch.frets || []).some(f => f >= 0))) return null;
  const nm = Math.ceil(a.steps.length / spm), st = Array.from({length: nm * spm}, (_, i) => a.steps[i] || null), o = {rf: 1, mes, noms: [], arpN: [], sp: []};
  L.forEach(ch => {
    const k0 = o.arpN.length; let N;
    if (rfIs(ch)) { if (!rfHas(ch)) return; N = ch.arpN.slice(); while (N.length % spm) N.push([]); (ch.sp || []).forEach(k => o.sp.push(k0 + k)); }
    else N = st.map((r, i) => r && (ch.frets || []).some(f => f >= 0) ? arpStepNotes(r, ch, a.bass, i).map(x => ({s: x.si, f: x.fret})) : []);
    const M = rfIs(ch) ? rfaMeasures(ch) : null;
    for (let m = 0; m < N.length / spm; m++) o.noms.push(M ? (m ? '' : ap2Nom(ch)) || (M[m] && M[m].n) || '' : m ? '' : ch.name || '');
    o.arpN = o.arpN.concat(N);
  });
  return o;
}
const ap2Nom = c => c.name && c.name !== 'Arpège' ? c.name : '';
// 24/12 : une partie faite seulement de tuiles « Arpège » (posées depuis « + Accord ») se lit aussi comme un arpège
function ap2Tiles(p) {
  const L = p && !p.arpm && pWay(p) !== 'arp' && p.chords || []; if (!L.length || !L.every(rfIs)) return null;
  const c = ap2C(Object.assign({}, p, {arpm: 1})), t = [...new Set(L.map(ap2Nom).filter(Boolean))].join(' · ');
  return c && Object.assign({}, c, {titre: t});
}
{ const _m = rfaMeasures; rfaMeasures = function (c) { return c && c.noms ? c.noms.map(n => ({n, has: true})) : _m.apply(this, arguments); }; }
function ap2Merge(p) {
  const L = (p.chords || []).filter(rfIs); if (L.length < 2) return;
  L[0].arpN = [].concat(...L.map(ap2Pad)); p.chords = p.chords.filter(c => !rfIs(c) || c === L[0]);
}
// tout l'arpège, mesure par mesure : MW = largeur d'une mesure
const AP2_LT = ['e', 'B', 'G', 'D', 'A', 'E'], AP2_G = 16;   // 14/12 : les repères (noms des cordes à gauche, compte dessous)
// 14/12 (créateur) : case serrée (deux notes rapides), liens h / p / glissé, notes tenues, notes étouffées
const ap2Sp = (c, k) => !!(c && c.sp && c.sp.includes(k));
function ap2Seq(c, si) { const out = []; (c.arpN || []).forEach((st, k) => (st || []).forEach(x => { if (x.s === si) out.push({k, x, t: k + (x.h ? .5 : 0)}); })); return out.sort((a, b) => a.t - b.t); }
// 14/12 (Lucas) : une note tenue = de petits zigzags légers jusqu'à la suivante
function ap2Zig(xa, xb, y) { let d = `M${xa.toFixed(1)} ${y}`, k = 0; for (let x = xa + 3; x < xb; x += 3, k++) d += `L${x.toFixed(1)} ${y + (k % 2 ? 2.2 : -2.2)}`; return d + `L${Math.max(xa, xb).toFixed(1)} ${y}`; }
function ap2Deco(c, X, Y, W) {
  let s = '';
  for (let si = 0; si < 6; si++) {
    const q = ap2Seq(c, si);
    q.forEach((a, i) => {
      const b = q[i + 1], x1 = X(a.k, a.x.h), y = Y(si);
      if (a.x.t) s += `<path class="tn" d="${ap2Zig(x1 + 7, (b ? X(b.k, b.x.h) - 7 : W - 2), y)}"/>`;
      if (a.x.l && b) { const x2 = X(b.k, b.x.h), mx = (x1 + x2) / 2;
        s += a.x.l === 'g' ? `<path class="lk" d="M${(x1 + 5).toFixed(1)} ${y + 3}L${(x2 - 5).toFixed(1)} ${y - 3}"/>`
          : `<path class="lk" d="M${(x1 + 3).toFixed(1)} ${y - 7}Q${mx.toFixed(1)} ${y - 17} ${(x2 - 3).toFixed(1)} ${y - 7}"/><text class="lkt" x="${mx.toFixed(1)}" y="${y - 15}">${a.x.l}</text>`; }
    });
  }
  return s;
}
function ap2SVG(c, MW, o = {}) {
  const N = c.arpN || [], spm = rfSpm(c), nM = Math.max(1, Math.ceil(N.length / spm)), gx = MW / spm, gy = o.gy || 14, top = o.names === false ? 10 : 34;
  const L = o.lt ? AP2_G : 0, W = L + nM * MW, H = top + 5 * gy + (o.ct ? 24 : 12), M = rfaMeasures(c);
  let s = `<svg class="ap2-s" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  if (L) AP2_LT.forEach((t, r) => { s += `<text class="lt" x="${L / 2 - 2}" y="${top + r * gy + 3.5}">${t}</text>`; });
  for (let r = 0; r < 6; r++) s += `<path class="str" stroke-width="${(.8 + r * .34).toFixed(2)}" d="M${L} ${top + r * gy}H${W}"/>`;
  for (let m = 0; m < nM; m++) {
    const x0 = L + m * MW;
    if (m) s += `<path class="bar" d="M${x0} ${top - 2}V${top + 5 * gy + 2}"/>`;
    if (o.tap) s += `<rect class="hit" data-m="${m}" x="${x0}" y="0" width="${MW}" height="${H}"/>`;
    if (o.names !== false) { const n = M[m] && M[m].n; if (n) s += `<text class="cn" data-cn="${esc(n)}" data-fr="${ap2MFr(c, m)}" x="${x0 + 6}" y="20">${esc(n)}</text>`; }
  }
  if (o.ct) for (let k = 0; k < nM * spm; k++) s += `<text class="ct${rfWeak(c, k) ? ' et' : ''}" x="${(L + (k + .5) * gx).toFixed(1)}" y="${H - 5}">${rfLab(c, k)}</text>`;
  const X = (k, h) => L + (k + (ap2Sp(c, k) ? (h ? .75 : .25) : .5)) * gx, Y = si => top + (5 - si) * gy;
  s += ap2Deco(c, X, Y, W);
  N.forEach((st, k) => (st || []).forEach(x => {
    const cx = X(k, x.h), cy = Y(x.s), sc = (o.pk || 1) * (ap2Sp(c, k) ? .86 : 1);
    s += `<g class="pk${x.f === 'x' ? ' mx' : ''}" transform="translate(${cx.toFixed(1)} ${cy}) scale(${sc})"><path d="${AP2_PK}" transform="rotate(-14)"/><text y="3.6">${x.f === 'x' ? '×' : x.f}</text></g>`;
  }));
  return s + '</svg>';
}
// la petite vue d'ensemble (loupe)
function ap2Mini(c, w) {
  const N = c.arpN || [], spm = rfSpm(c), nM = Math.max(1, Math.ceil(N.length / spm)), n = nM * spm, gx = w / n, gy = 5.2, top = 5;
  let s = `<svg viewBox="0 0 ${w} 36" width="${w}" height="36" aria-hidden="true">`;
  for (let r = 0; r < 6; r++) s += `<path class="str" stroke-width="${(.5 + r * .16).toFixed(2)}" d="M0 ${top + r * gy}H${w}"/>`;
  for (let m = 1; m < nM; m++) s += `<path class="bar" d="M${(m * spm * gx).toFixed(1)} 3V33"/>`;
  N.forEach((st, k) => (st || []).forEach(x => { s += `<circle cx="${((k + .5) * gx).toFixed(1)}" cy="${top + (5 - x.s) * gy}" r="1.9"/>`; }));
  return s + '</svg>';
}

/* ── 1. La fiche (lecture) : la loupe L1 d'abord (la vue d'ensemble + le cadre orange qui se glisse, et dessous l'endroit en grand) ;
   le petit Médi à droite du nom montre tout l'arpège, deux mesures par ligne, et revient.
   24/12 (Lucas : « remets l'ancien ») : le dessin d'avant la fiche compacte, qui ne change que les espacements autour ── */
function ap2Read() {
  if (!cur) return;
  (cur.parts || []).forEach((p, i) => {
    const b = document.getElementById('pvb-' + i); if (!b || b.querySelector('.ap2')) return;
    const row = b.querySelector('.chords-row'), c = ap2C(p) || ap2Old(p) || ap2Tiles(p);
    let n = 0;   // une seule mesure : elle est déjà en grand, pas de bouton
    if (c && rfHas(c)) { n = ap2NM(c); if (row) row.style.display = 'none'; ap2Box(row || b.lastElementChild, c, i); }
    else {   // des accords et une tuile « Arpège » dans la même partie : la loupe à la place de la tuile, les accords restent
      if (p.arpm || !row) return;
      const L = [...row.querySelectorAll('.chord-cell')].map((el, j) => [el, p.chords[j]]).filter(([, x]) => rfIs(x) && rfHas(x)); if (!L.length) return;
      L.forEach(([el, x]) => { n = Math.max(n, ap2NM(x)); el.style.display = 'none'; ap2Box(el, Object.assign({}, x, {titre: ap2Nom(x)}), i); });
    }
    const hd = b.querySelector('.pv-hdr'); if (hd && n > 1 && !hd.querySelector('.ap2-sw')) hd.insertAdjacentHTML('beforeend', ap2TgHTML(i));
  });
}
const ap2NM = c => Math.ceil(c.arpN.length / rfSpm(c));
function ap2Box(after, c, i) {   // la loupe, ou l'arpège entier, juste après un élément
  const nM = Math.ceil(c.arpN.length / rfSpm(c)), mm = `${nM} mesure${nM > 1 ? 's' : ''}`, lg = `<span>${c.titre ? esc(c.titre) + ' · ' : ''}${mm} · ${esc(c.mes || '4/4')}</span>`;
  if (ap2All(i) && nM > 1) {
    after.insertAdjacentHTML('afterend', `<div class="ap2 ap2-all in" role="group" aria-label="Tout l’arpège : ${mm}"></div>`);
    const box = after.nextElementSibling; box.innerHTML = ap2Rows(c, box.clientWidth || 318) + `<div class="ap2-lg">${lg}</div>`;
    return;
  }
  after.insertAdjacentHTML('afterend', `<div class="ap2 in" role="group" aria-label="L’arpège : ${mm}">
      ${nM > 1 ? `<div class="ap2-mini" aria-label="Tout l’arpège : glisse le cadre"><div class="win"></div></div>` : ''}
      <div class="ap2-zw"><div class="ap2-lt" aria-hidden="true">${AP2_LT.map((t, r) => `<span style="top:${34 + r * 14}px">${t}</span>`).join('')}</div><div class="ap2-z" tabindex="0" aria-label="L’arpège en grand : fais défiler"></div></div>
      <div class="ap2-lg">${lg}<span class="pos"></span></div></div>`);
  ap2Wire(after.nextElementSibling, c);
}
function ap2Wire(box, c) {
  const z = box.querySelector('.ap2-z'), mi = box.querySelector('.ap2-mini'), win = mi && mi.querySelector('.win'), pos = box.querySelector('.pos');
  const nM = Math.ceil(c.arpN.length / rfSpm(c));
  const paint = () => {
    const w = z.clientWidth; if (!w) return;
    const MW = Math.round(nM > 2 ? w / 2 : w);   // 24/12 (Lucas) : sur deux mesures, la loupe en montre une à la fois (avant : les deux, donc rien ne changeait)
    if (z._w !== w) { z._w = w; z.innerHTML = `<div class="ap2-in" style="width:${nM * MW}px">${ap2SVG(c, MW, {ct: true})}${Array.from({length: nM}, (_, m) => `<i style="left:${m * MW}px"></i>`).join('')}</div>`; if (mi) { const o = mi.querySelector('svg'); if (o) o.remove(); mi.insertAdjacentHTML('afterbegin', ap2Mini(c, mi.clientWidth)); } }
    const TW = nM * MW, a = Math.round(z.scrollLeft / MW) + 1;
    if (win) { win.style.width = Math.min(mi.clientWidth, w / TW * mi.clientWidth) + 'px'; win.style.left = (z.scrollLeft / TW * mi.clientWidth) + 'px'; }
    if (pos) pos.textContent = nM > 2 ? `mesures ${a} et ${Math.min(nM, a + 1)}` : nM > 1 ? `mesure ${a} sur 2` : '';
  };
  z.addEventListener('scroll', paint, {passive: true});
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(z);
  requestAnimationFrame(paint);
  if (!mi) return;
  // glisser le cadre : il suit le doigt directement
  const seek = ev => { const r = mi.getBoundingClientRect(), TW = z.scrollWidth; z.scrollLeft = (ev.clientX - r.left) / r.width * TW - z.clientWidth / 2; };
  mi.addEventListener('pointerdown', ev => { try { mi.setPointerCapture(ev.pointerId); } catch (e) {} z.classList.add('free'); seek(ev); mi.onpointermove = seek; });
  const stop = () => { mi.onpointermove = null; z.classList.remove('free'); };
  mi.addEventListener('pointerup', stop); mi.addEventListener('pointercancel', stop);
}
{ const _d = rfSheetDress; rfSheetDress = function () { const r = _d.apply(this, arguments); try { ap2Read(); } catch (e) { console.error(e); } return r; }; }

const AP2 = {all: {}};   // l'affichage choisi, par fiche et par partie
const ap2K = i => (cur && cur.id) + ':' + i;
const ap2All = i => !!AP2.all[ap2K(i)];   // la loupe d'abord (23/12, Lucas)
const AP2_IZ = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.4 12.4L17 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const AP2_IL = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="2.5" width="17" height="15" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 6.5h10M5 9h10M5 12h10M5 14.5h10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';
function ap2TgHTML(i) {
  const all = ap2All(i);
  return `<div class="flr-way ap2-sw" data-m="${all ? 'arw' : 'snd'}"><button type="button" class="flr-tg" onclick="ap2Tg(${i})" aria-label="${all ? 'Voir l’arpège en grand' : 'Voir tout l’arpège'}">
    <span class="car"><span class="hc c1">${AP2_IZ}</span><span class="hc c2">${AP2_IL}</span></span><span class="mk">${flrMi(24, 'mkm')}</span></button></div>`;
}
function ap2Tg(i) {
  const b = document.getElementById('pvb-' + i), w = b && b.querySelector('.ap2-sw'); if (!w) return;
  AP2.all[ap2K(i)] = !ap2All(i); w.dataset.m = ap2All(i) ? 'arw' : 'snd'; w.classList.add('ready');
  const bt = w.querySelector('.flr-tg'), mk = bt.querySelector('.mk');
  bt.setAttribute('aria-label', ap2All(i) ? 'Voir l’arpège en grand' : 'Voir tout l’arpège');
  mk.classList.remove('hop'); void mk.offsetWidth; mk.classList.add('hop');
  setTimeout(() => { b.querySelectorAll('.ap2').forEach(o => o.remove()); ap2Read(); }, 280);
}
// tout l'arpège, deux mesures par ligne (la fiche et Modifier)
function ap2Rows(c, W, tap) {
  const spm = rfSpm(c), nM = Math.max(1, Math.ceil(c.arpN.length / spm)), MW = (W - AP2_G) / 2; let rows = '';
  for (let m = 0; m < nM; m += 2) {
    const part = Object.assign({}, c, {arpN: c.arpN.slice(m * spm, (m + 2) * spm), noms: c.noms && c.noms.slice(m, m + 2), sp: (c.sp || []).filter(k => k >= m * spm && k < (m + 2) * spm).map(k => k - m * spm)}), one = m + 1 >= nM;
    // 14/12 (Lucas) : la dernière mesure seule prend la moitié de la ligne (même taille que les autres, calée à gauche)
    const sv = ap2SVG(part, MW, {gy: 12, pk: .86, lt: true, ct: true}).replace('<svg ', `<svg style="width:${one ? ((AP2_G + MW) / W * 100).toFixed(2) : 100}%" `);
    rows += tap ? `<button type="button" class="ap2-row" data-m="${m}" aria-label="Mesures ${m + 1}${m + 1 < nM ? ' et ' + (m + 2) : ''} : changer les notes">${sv}</button>` : `<div class="ap2-row">${sv}</div>`;
  }
  return rows;
}

/* ── 14/12 : toucher (ou survoler sur PC) le nom d'un accord = son petit schéma ── */
// les cases jouées dans une mesure, corde par corde (0 = Mi grave), pour dessiner l'accord quand la bibliothèque ne le connaît pas
function ap2MFr(c, m) {
  const spm = rfSpm(c), fr = [-1, -1, -1, -1, -1, -1];
  (c.arpN || []).slice(m * spm, (m + 1) * spm).forEach(st => (st || []).forEach(x => { if (typeof x.f === 'number' && fr[x.s] < 0) fr[x.s] = x.f; }));
  return fr;
}
function ap2Pop(el) {
  ap2PopX(); const n = el.dataset.cn; let ch = null; try { ch = newChord(n); } catch (e) {}
  if ((!ch || !(ch.frets || []).some(f => f >= 0)) && el.dataset.fr) { ch = newChord(''); ch.frets = el.dataset.fr.split(',').map(Number); }
  if (!ch || !(ch.frets || []).some(f => f >= 0)) return;
  const r = el.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'ap2-pop'; d.innerHTML = `<b>${esc(n)}</b>${chordSVG(ch, {size: 1})}`;
  document.body.appendChild(d);
  const w = d.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  let y = r.bottom + 6; if (y + d.offsetHeight > innerHeight - 8) y = r.top - d.offsetHeight - 6;
  d.style.left = x + 'px'; d.style.top = y + 'px'; d._el = el;
}
function ap2PopX() { document.querySelectorAll('.ap2-pop').forEach(x => x.remove()); }
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('.ap2-s .cn');
  if (t) { e.stopPropagation(); e.preventDefault(); const o = document.querySelector('.ap2-pop'); if (o && o._el === t) ap2PopX(); else ap2Pop(t); return; }
  if (!(e.target.closest && e.target.closest('.ap2-pop'))) ap2PopX();
}, true);
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest && e.target.closest('.ap2-s .cn'); if (t) ap2Pop(t); });
document.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest && e.target.closest('.ap2-s .cn'); if (t) ap2PopX(); });
addEventListener('scroll', ap2PopX, true);

/* ── 2. Modifier / Créer : l'arpège entier (deux mesures par ligne), toucher une mesure = l'écran des notes à cet endroit ── */
function ap2Edit() {
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i]; if (!p || !p.arpm) return;
    ap2Merge(p); const c = ap2C(p); if (!c) return;
    card.classList.add('ap2-card');
    // l'interrupteur Accords / Arpège : seulement tant que la partie est vide
    const pb = card.querySelector('.pc-b'); if (!pb || pb.querySelector('.ap2e')) return;
    const ci = p.chords.indexOf(c), spm = rfSpm(c), nM = Math.max(1, Math.ceil(c.arpN.length / spm));
    const rows = ap2Rows(c, 300, true);
    pb.insertAdjacentHTML('afterbegin', `<div class="ap2e">${rfHas(c) ? rows : ''}
      <div class="ap2e-ft">${rfHas(c) ? '<span>Touche une mesure pour changer ses notes.</span>' : '<span>Ton arpège est vide.</span>'}
      <button type="button" class="ap2e-b" onclick="ap2Go(${i},${ci},${rfHas(c) ? nM : 0})">${rfHas(c) ? '+ une mesure' : 'Écrire les notes'}</button></div></div>`);
    pb.querySelectorAll('.ap2-row').forEach(bt => bt.onclick = () => ap2Go(i, ci, +bt.dataset.m));
  });
}
function ap2Go(pi, ci, m) {
  const c = draft.parts[pi].chords[ci], spm = rfSpm(c);
  if (m >= Math.ceil(c.arpN.length / spm)) for (let k = 0; k < spm; k++) c.arpN.push([]);
  rfOpen(pi, ci);
  requestAnimationFrame(() => requestAnimationFrame(() => { const gw = document.querySelector('#rf-sh .rf-gw'); if (gw) gw.scrollLeft = Math.max(0, 6 + m * spm * 40 - 4); }));
}
{ const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { ap2Edit(); } catch (e) { console.error(e); } return r; }; }
// à la fermeture de l'écran des notes, la carte se redessine
{ const _c = rfClose; rfClose = function () { const r = _c.apply(this, arguments); try { renderParts(); } catch (e) {} return r; }; }
// un seul arpège par partie : « + Arpège » n'en ajoute plus, il ouvre l'écran des notes à la fin
{ const _t = cpToggle; cpToggle = function (ctx, pi) {
  const p = ctx === 'ed' && draft && pi != null && draft.parts[pi], c = p && p.arpm && ap2C(p);
  if (c) { cp.ed = false; return ap2Go(pi, p.chords.indexOf(c), Math.ceil(c.arpN.length / rfSpm(c))); }
  return _t.apply(this, arguments);
}; }
// plus de « Découper » : un seul grand arpège ; Médi écrit seulement les accords qu'il reconnaît, au-dessus des mesures
rfaRuns = () => null;

// l'interrupteur reste toujours là ; une partie qui a déjà un arpège ne repasse plus en accords (comme l'inverse)
const ap2Full = p => { const c = ap2C(p); return !!(p && p.arpm && c && rfHas(c)); };
{ const _h = cpaWayHTML; cpaWayHTML = function (p, i) {
  let h = _h.apply(this, arguments);
  if (ap2Full(p)) h = h.replace('class="arb-sw"', 'class="arb-sw lock lockac"').replace('class="ac" onclick', 'class="ac" aria-disabled="true" onclick');
  return h;
}; }
{ const _s = cpaSw; cpaSw = function (i, w) {
  const p = draft && draft.parts[i];
  if (w === 'rh' && ap2Full(p)) { toast('Cette partie a déjà un arpège. Pour des accords, ajoute une autre partie.'); return; }
  return _s.apply(this, arguments);
}; }

/* ── 3. L'écran des notes : le même dessin que la fiche (cordes à leur épaisseur, médiators numérotés), le fond ne défile plus ── */
rfGrid = function (c) {
  const N = c.arpN, n = N.length, gx = 40, gy = 30, ox = 6, oy = 20, W = ox + n * gx + 6, H = oy + 5 * gy + 30, sel = RF.sel, spm = rfSpm(c);
  let s = `<svg class="rf-grid ap2g" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" onclick="rfTap(event)" role="img" aria-label="Six cordes : touche une corde au bon moment">`;
  if (sel) s += `<rect x="${ox + sel.k * gx + 3}" y="4" width="${gx - 6}" height="${5 * gy + 30}" rx="10" class="selcol"/>`;
  for (let r = 0; r < 6; r++) s += `<path class="str" stroke-width="${(.9 + r * .42).toFixed(2)}" d="M${ox} ${oy + r * gy}H${W - 4}"/>`;
  for (let k = 0; k < n; k++) {
    if (k && k % spm === 0) s += `<path class="bar" d="M${ox + k * gx} ${oy - 4}V${oy + 5 * gy + 4}"/>`;
    (N[k] || []).forEach(o => { const x = ox + (k + .5) * gx, y = oy + (5 - o.s) * gy;
      s += `<g class="nt-pk" transform="translate(${x} ${y}) scale(1.5)"><path d="${AP2_PK}" transform="rotate(-14)"/><text y="3.6">${o.f}</text></g>`; });
    for (let r = 0; r < 6; r++) s += `<rect class="hit" data-k="${k}" data-n="${r + 1}" x="${ox + k * gx}" y="${oy + r * gy - gy / 2}" width="${gx}" height="${gy}" fill="transparent"/>`;
    s += `<text x="${ox + (k + .5) * gx}" y="${H - 6}" class="ct${rfWeak(c, k) ? ' et' : ''}">${rfLab(c, k)}</text>`;
  }
  if (sel) s += `<g transform="translate(${ox + (sel.k + .5) * gx} ${oy + (sel.n - 1) * gy}) scale(1.75)"><path class="selpk" d="${AP2_PK}" transform="rotate(-14)"/></g>`;
  return s + '</svg>';
};
// en haut : le nom de la partie (il se change dans la partie, pas ici) ; plus de « avant / après / retirer » (un seul arpège)
{ const _r = rfRender; rfRender = function () {
  const r = _r.apply(this, arguments);
  const h = document.getElementById('rf-sh'), hd = h && h.querySelector('.rf-hd'), p = draft && draft.parts[RF.pi];
  if (hd && p) hd.innerHTML = `<b class="ap2-hn">${esc(p.name || 'Partie ' + (RF.pi + 1))}</b><span class="ap2-hs">l’arpège</span>`;
  // les accords reconnus : au-dessus des mesures, comme dans la fiche
  const c = rfC(); if (h && c) { h.querySelectorAll('.rfa-m').forEach((m, i) => { m.style.left = (6 + i * rfSpm(c) * 40 + 4) + 'px'; }); const rw = h.querySelector('.rfa-row'); if (rw) rw.style.width = (12 + c.arpN.length * 40) + 'px'; }
  return r;
}; }
{ const _o = rfOpen; rfOpen = function () { const r = _o.apply(this, arguments); document.documentElement.classList.add('ap2-lock'); return r; }; }
{ const _c = rfClose; rfClose = function () { document.documentElement.classList.remove('ap2-lock'); return _c.apply(this, arguments); }; }

