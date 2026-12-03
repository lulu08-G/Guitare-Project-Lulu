/* ═══════ Créer (bêta, 03/12, maquette A1 validée par Lucas) : Médi repère les accords dans l'arpège ═══════
   - « Arpège » (l'interrupteur) ouvre tout de suite l'écran de l'arpège.
   - Pendant qu'on écrit les notes, Médi devine l'accord de chaque mesure (8 cases) et l'affiche au-dessus des cordes.
   - Dès qu'il voit deux accords qui se suivent, il propose en bas de couper l'arpège : un arpège par accord,
     nommé d'après lui, qui garde ses notes. Même écran qu'avant, rien d'autre ne change. */
const RFA_MIDI = [40, 45, 50, 55, 59, 64];
// l'accord d'une liste de notes {s,f} : la plus grave fait la basse (même règles que chordGuess)
function rfaGuess(notes) {
  const ps = notes.filter(o => o && o.f >= 0).map(o => RFA_MIDI[o.s] + o.f).sort((a, b) => a - b);
  if (ps.length < 2) return '';
  const set = [...new Set(ps.map(x => x % 12))], bass = ps[0] % 12;
  if (set.length < 2) return '';
  let best = null;
  set.forEach(r => {
    const iv = set.map(n => (n - r + 12) % 12);
    CG_T.forEach(([suf, t], k) => {
      const ok = iv.every(x => t.includes(x)) && t.every(x => iv.includes(x) || (x === 7 && t.length > 2 && suf !== 'aug'));
      if (!ok) return;
      const score = k + (r === bass ? 0 : 20) + (iv.includes(7) || !t.includes(7) ? 0 : 3);
      if (!best || score < best.score) best = {score, name: CG_N[r] + suf + (r === bass ? '' : '/' + CG_N[bass])};
    });
  });
  return best ? best.name : '';
}
// une entrée par mesure : {n: nom ou '', has: des notes ?}
function rfaMeasures(c) {
  const N = (c && c.arpN) || [], out = [];
  const S = rfSpm(c);
  for (let m = 0; m * S < N.length; m++) {
    const notes = [].concat(...N.slice(m * S, m * S + S).map(st => st || []));
    out.push({n: rfaGuess(notes), has: notes.length > 0});
  }
  return out;
}
// les morceaux à couper : les mesures qui suivent le même accord vont ensemble ; une mesure sans accord reconnu
// (ou vide) reste avec celle d'avant
function rfaRuns(c) {
  const ms = rfaMeasures(c), runs = [];
  ms.forEach((m, i) => {
    const last = runs[runs.length - 1];
    if (m.n && (!last || (last.n && last.n !== m.n))) runs.push({n: m.n, a: i, b: i});
    else if (last) { if (!last.n && m.n) last.n = m.n; last.b = i; }
    else runs.push({n: m.n, a: i, b: i});
  });
  // les mesures vides à la fin ne font pas un arpège à elles seules
  while (runs.length > 1 && !runs[runs.length - 1].n) { const r = runs.pop(); runs[runs.length - 1].b = r.b; }
  return runs.filter(r => r.n).length >= 2 ? runs : null;
}
const rfaSig = c => JSON.stringify((c && c.arpN) || []);
const RFA = {no: '', seen: new Set()};   // « Laisser » : Médi ne repropose pas tant que les notes ne changent pas
const rfaNums = ['', 'un', 'deux', 'trois', 'quatre'];
function rfaSayHTML(runs) {
  const ns = runs.map(r => r.n), k = ns.length;
  const list = k === 2 ? `${ns[0]}, puis ${ns[1]}` : `${ns.slice(0, -1).join(', ')}, puis ${ns[k - 1]}`;
  const en = k <= 4 ? 'en ' + rfaNums[k] : `en ${k}`;
  return `<div class="rfa-say">${mediBulle('contente', `J’ai vu ${esc(list)}. Je coupe ton arpège ${en}, un par accord ?`, {size: 32, anim: 'blink'})}
    <div class="rfa-bt"><button type="button" class="rf-b" onclick="rfaNo()">Laisser</button><button type="button" class="rf-ok" onclick="rfaCut()">Couper</button></div></div>`;
}
function rfaDress() {
  const h = $('rf-sh'), c = rfC(); if (!h || !c || !fsBeta()) return;
  const ms = rfaMeasures(c);
  const gw0 = h.querySelector('.rf-gw');
  if (!ms.some(m => m.has) && gw0) gw0.insertAdjacentHTML('beforebegin', `<p class="rfa-lb">Les accords que j’entends</p><p class="rfa-wait">Écris quelques notes, je te dis quel accord c’est.</p>`);
  else if (ms.some(m => m.has)) {
    const gx = 38, ox = 22, W = ox + c.arpN.length * gx + 6;
    const cells = ms.map((m, i) => { const key = i + ':' + m.n, nw = m.n && !RFA.seen.has(key); if (m.n) RFA.seen.add(key);
      return `<span class="rfa-m" style="left:${ox + i * rfSpm(c) * gx + 2}px">${m.n ? `<b class="${nw ? 'nw' : ''}">${esc(m.n)}</b>` : m.has ? '<b class="q">?</b>' : ''}</span>`; }).join('');
    const gw = h.querySelector('.rf-gw');
    if (gw) {
      gw.insertAdjacentHTML('beforebegin', `<p class="rfa-lb">Les accords que j’entends</p>`);
      gw.insertAdjacentHTML('afterbegin', `<div class="rfa-row" style="width:${W}px">${cells}</div>`);
    }
  }
  const runs = rfaRuns(c), ft = h.querySelector('.rf-ft');
  if (runs && ft && RFA.no !== rfaSig(c) && RF.ci != null) ft.insertAdjacentHTML('beforebegin', rfaSayHTML(runs));
}
{ const _r = rfRender; rfRender = function () { const r = _r.apply(this, arguments); try { rfaDress(); } catch (e) {} return r; }; }
function rfaNo() { RFA.no = rfaSig(rfC()); const s = document.querySelector('#rf-sh .rfa-say'); if (s) s.remove(); }
function rfaCut() {
  const p = draft.parts[RF.pi], c = rfC(), runs = c && rfaRuns(c); if (!p || !runs) return;
  const ci = RF.ci, parts = runs.map((r, i) => {
    const x = rfNew(); x.name = (r.n || c.name || 'Arpège').slice(0, 12);
    const S = rfSpm(c); if (c.mes) x.mes = c.mes;
    x.arpN = c.arpN.slice(r.a * S, (i === runs.length - 1 ? Math.ceil(c.arpN.length / S) : r.b + 1) * S).map(st => (st || []).map(o => ({...o})));
    return x;
  });
  // ce qui garde la place de l'arpège (doigts, gestes…) reste sur le premier morceau
  Object.keys(c).forEach(k => { if (!['name', 'arpN', 'id'].includes(k) && !(k in parts[0])) parts[0][k] = c[k]; });
  p.chords.splice(ci, 1, ...parts);
  // les accords calés plus loin dans la partie se décalent
  if (p.cal && Array.isArray(p.cal.pts)) p.cal.pts.forEach(o => { if (o.c > ci) o.c += parts.length - 1; });
  RFA.no = '';
  const h = $('rf-sh'), b = $('rf-bg'); if (h) { h.classList.remove('on'); b.classList.remove('on'); setTimeout(() => { h.remove(); b.remove(); }, 220); }
  renderParts();
  toast('Coupé, chaque arpège garde ses notes. Touche-en un pour le modifier.');
}
// l'interrupteur « Arpège » : l'écran de l'arpège s'ouvre tout de suite
{ const _w = cpaWay; cpaWay = function (i, w) {
  const p = draft && draft.parts[i], was = p && cpmArp(p);
  const r = _w.apply(this, arguments);
  if (w === 'arp' && p && !was && fsBeta()) {
    const k = p.chords.findIndex(c => rfIs(c) && !rfHas(c));
    if (k >= 0) setTimeout(() => rfOpen(i, k), 80);
  }
  return r;
}; }
// 03/12 (Lucas) : une partie qui a déjà des accords ne passe plus en arpège (l'inverse reste possible)
const rfaHasCh = p => !!(p && (p.chords || []).some(c => !rfIs(c) && c.name));
{ const _h = cpaWayHTML; cpaWayHTML = function (p, i) {
  let s = _h.apply(this, arguments);
  if (fsBeta() && !cpmArp(p) && rfaHasCh(p)) s = s.replace('class="cpa-sw"', 'class="cpa-sw rfa-lock"').replace('class="ap"', 'class="ap" aria-disabled="true"');
  return s;
}; }
{ const _s = cpaSw; cpaSw = function (i, w, b) {
  const p = draft && draft.parts[i];
  if (fsBeta() && w === 'arp' && p && !cpmArp(p) && rfaHasCh(p)) { toast('Cette partie a déjà des accords. Pour un arpège, ajoute une autre partie.'); return; }
  return _s.apply(this, arguments);
}; }
