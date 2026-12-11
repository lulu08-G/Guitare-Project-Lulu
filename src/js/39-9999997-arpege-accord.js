/* ═══ 09/12 (Lucas, maquette https://claude.ai/artifact/Qm9w4kXsq49xqny5JojSLd) : un arpège SUR un accord. Dans l'infobulle d'un accord, « Arpège » ouvre le créateur d'arpège de cet accord :
   on touche une corde, elle joue la note de l'accord (pas de case à choisir, la case de l'accord est écrite en fond),
   plusieurs cordes au même moment sonnent ensemble. Médi propose trois façons toutes faites. ch.ea = {mes, st:[[cordes]], pat?}
   (cordes : 0 = Mi grave … 5 = Mi aigu ; la case vient de l'accord). Remplace l'ancien « égrené » (ch.eg, 39-99994).
   Pas de son de synthèse ; pas encore dans le PDF. ═══ */
const EA = {pi: 0, ci: 0};
const EA_PK = 'M0 8.6C-1.2 8.6-7.6 1.2-7.6-2.8-7.6-6.6-4.2-8.6 0-8.6S7.6-6.6 7.6-2.8C7.6 1.2 1.2 8.6 0 8.6z';
const eaCh = () => draft && draft.parts[EA.pi] && draft.parts[EA.pi].chords[EA.ci];
const eaFr = ch => { const c = findChord1(ch.name); return (ch.frets && ch.frets.length === 6 ? ch.frets : c && c.f) || [0, 0, 0, 0, 0, 0]; };   // index 0 = Mi grave
const eaSpm = e => RF_SIG[e && e.mes] || 8;
function eaBass(ch) { const f = eaFr(ch); const b = f.findIndex(x => x >= 0); const b2 = f.findIndex((x, i) => i > b && x >= 0); return [Math.max(0, b), b2 < 0 ? b : b2]; }
// les trois façons de Médi (b = basse, a = l'autre basse, 3 4 5 = Sol Si Mi aigu)
const EA_PAT = {
  un: {t: 'Une à une', 8: ['b', 3, 4, 5, 4, 3, 4, 3], 6: ['b', 3, 4, 5, 4, 3], 4: ['b', 3, 4, 5]},
  pl: {t: 'Basse et accord', 8: ['b', '', '345', '', 'a', '', '345', ''], 6: ['b', '', '345', 'a', '', '345'], 4: ['b', '345', 'a', '345']},
  al: {t: 'Basse alternée', 8: ['b', 3, 4, 5, 'a', 3, 4, 5], 6: ['b', 3, 4, 'a', 4, 3], 4: ['b', 4, 'a', 4]},
};
function eaPat(k) {
  const ch = eaCh(); if (!ch) return; const e = ch.ea, n = eaSpm(e), [b, a] = eaBass(ch), P = EA_PAT[k][n] || EA_PAT[k][8];
  const one = Array.from({length: n}, (_, i) => { const v = String(P[i % P.length]); return v === '' ? [] : v === 'b' ? [b] : v === 'a' ? [a] : v.split('').map(Number); });
  const ms = Math.max(1, Math.round(e.st.length / n)); e.st = [].concat(...Array.from({length: ms}, () => one.map(x => x.slice()))); e.pat = k;
  eaRender();
}
function eaGrid(ch) {
  const e = ch.ea, N = e.st, n = N.length, spm = eaSpm(e), f = eaFr(ch), gx = 38, gy = 30, ox = 40, oy = 18, W = ox + n * gx + 6, H = oy + 5 * gy + 30;
  let s = `<svg class="rf-grid ap2g ea-g" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" onclick="eaTap(event)" role="img" aria-label="Six cordes : touche une corde au bon moment">`;
  for (let r = 0; r < 6; r++) {
    const si = 5 - r, y = oy + r * gy, mu = f[si] < 0;
    s += `<path class="str${mu ? ' mu' : ''}" stroke-width="${(.9 + r * .42).toFixed(2)}" d="M${ox - 4} ${y}H${W - 4}"/>`;
    s += `<rect class="fb" x="4" y="${y - 11}" width="26" height="22" rx="8"/><text class="fbt${mu ? ' mu' : ''}" x="17" y="${y + 4.5}">${mu ? '×' : f[si]}</text>`;
  }
  for (let k = 0; k < n; k++) {
    if (k && k % spm === 0) s += `<path class="bar" d="M${ox + k * gx} ${oy - 4}V${oy + 5 * gy + 4}"/>`;
    (N[k] || []).forEach(si => { const x = ox + (k + .5) * gx, y = oy + (5 - si) * gy;
      s += `<g class="nt-pk"><path transform="translate(${x} ${y}) scale(1.35) rotate(-14)" d="${EA_PK}"/></g>`; });
    for (let r = 0; r < 6; r++) if (f[5 - r] >= 0) s += `<rect class="hit" data-k="${k}" data-s="${5 - r}" x="${ox + k * gx}" y="${oy + r * gy - gy / 2}" width="${gx}" height="${gy}" fill="transparent"/>`;
    s += `<text x="${ox + (k + .5) * gx}" y="${H - 6}" class="ct${rfWeak({mes: e.mes}, k) ? ' et' : ''}">${rfLab({mes: e.mes}, k)}</text>`;
  }
  return s + '</svg>';
}
function eaTap(ev) {
  const h = ev.target.closest('.hit'), ch = eaCh(); if (!h || !ch) return;
  const k = +h.dataset.k, si = +h.dataset.s, st = ch.ea.st[k] || [];
  ch.ea.st[k] = st.includes(si) ? st.filter(x => x !== si) : st.concat(si).sort(); delete ch.ea.pat;
  eaRender();
}
function eaOpen(pi, ci) {
  EA.pi = pi; EA.ci = ci; const ch = eaCh(); if (!ch) return;
  if (!ch.ea) { ch.ea = {mes: (draft.parts[pi].rhythm && draft.parts[pi].rhythm.mes) || '4/4', st: []}; ch.ea.st = Array.from({length: eaSpm(ch.ea)}, () => []); }
  if (document.getElementById('fp-pop')) fpPopClose(true);
  document.body.insertAdjacentHTML('beforeend', '<div class="rf-bg" id="ea-bg" onclick="eaClose()"></div><div class="rf-sh ea-sh" id="ea-sh" role="dialog" aria-modal="true" aria-label="L’arpège de l’accord"></div>');
  eaRender(); document.documentElement.classList.add('ap2-lock');
  requestAnimationFrame(() => { document.getElementById('ea-bg').classList.add('on'); document.getElementById('ea-sh').classList.add('on'); });
}
function eaRender() {
  const h = document.getElementById('ea-sh'), ch = eaCh(); if (!h || !ch) return;
  const e = ch.ea, has = e.st.some(x => x.length), sc = h.querySelector('.rf-gw'), left = sc ? sc.scrollLeft : 0;
  const fr = eaFr(ch), c1 = findChord1(ch.name);
  h.innerHTML = `<span class="rf-grab" aria-hidden="true"></span>
    ${mediBulle('contente', `Touche une corde : elle joue la note de ${esc(ch.name)}. Plusieurs cordes au même moment sonnent ensemble.`, {size: 32, anim: 'blink', cls: 'rf-say'})}
    <div class="rf-hd ea-hd"><span class="ea-dg">${chordSVG({frets: fr, fingers: c1 ? c1.g : [0, 0, 0, 0, 0, 0]}, {size: .34})}</span><b class="ap2-hn">${esc(ch.name)}</b><span class="ap2-hs">en arpège</span></div>
    <div class="ea-pats"><span>Médi te propose</span>${Object.keys(EA_PAT).map(k => `<button type="button" class="ea-pt${e.pat === k ? ' on' : ''}" onclick="eaPat('${k}')">${EA_PAT[k].t}</button>`).join('')}</div>
    <div class="rf-sig" role="radiogroup" aria-label="La mesure">${RF_SIGS.map(m => `<button type="button" role="radio" aria-checked="${e.mes === m}" class="${e.mes === m ? 'on' : ''}" onclick="eaSig('${m}')">${m}</button>`).join('')}</div>
    <div class="rf-gw">${eaGrid(ch)}</div>
    <div class="rf-ft"><button type="button" class="rf-b" onclick="eaClear()"${has ? '' : ' disabled'}>Effacer</button><button type="button" class="rf-b" onclick="eaMore()">+ une mesure</button><button type="button" class="rf-ok" onclick="eaClose()">Terminé</button></div>`;
  const g = h.querySelector('.rf-gw'); if (g) g.scrollLeft = left;
}
function eaSig(m) { const ch = eaCh(); if (!ch) return; const ms = Math.max(1, Math.round(ch.ea.st.length / eaSpm(ch.ea))); ch.ea.mes = m; ch.ea.st = Array.from({length: ms * eaSpm(ch.ea)}, (_, i) => ch.ea.st[i] || []); if (ch.ea.pat) return eaPat(ch.ea.pat); eaRender(); }
function eaClear() { const ch = eaCh(); if (!ch) return; ch.ea.st = ch.ea.st.map(() => []); delete ch.ea.pat; eaRender(); }
function eaMore() { const ch = eaCh(); if (!ch) return; const n = eaSpm(ch.ea); ch.ea.st = ch.ea.st.concat(ch.ea.st.slice(0, n).map(x => x.slice())); eaRender(); const g = document.querySelector('#ea-sh .rf-gw'); if (g) g.scrollLeft = g.scrollWidth; }
function eaClose() {
  const h = document.getElementById('ea-sh'), b = document.getElementById('ea-bg'), ch = eaCh();
  if (ch && ch.ea && !ch.ea.st.some(x => x.length)) delete ch.ea;
  document.documentElement.classList.remove('ap2-lock');
  if (h) { h.classList.remove('on'); b.classList.remove('on'); setTimeout(() => { h.remove(); b.remove(); }, 220); }
  renderParts();
}
// le petit arpège (sans chiffres) sous l'accord
function eaMini(ch, w = 64) {
  const N = ch.ea.st, n = N.length, gx = w / n, gy = 3.6, top = 3;
  let s = `<svg class="ea-mini" viewBox="0 0 ${w} 24" width="${w}" height="24" aria-hidden="true">`;
  for (let r = 0; r < 6; r++) s += `<path d="M0 ${top + r * gy}H${w}" stroke-width="${(.4 + r * .12).toFixed(2)}"/>`;
  N.forEach((st, k) => st.forEach(si => { s += `<circle cx="${((k + .5) * gx).toFixed(1)}" cy="${top + (5 - si) * gy}" r="1.7"/>`; }));
  return s + '</svg>';
}
// l'infobulle : la case « Arpège » ouvre le créateur (plus « les notes une à une »)
pbArp = (pi, ci) => eaOpen(pi, ci);
{ const _p = crChordPop; crChordPop = function (pi, ci) {
  const r = _p.apply(this, arguments);
  try { const ch = draft.parts[pi].chords[ci], t = document.querySelector('#fp-pop .pb-arp');
    if (t) { t.classList.toggle('on', !!ch.ea); t.setAttribute('aria-pressed', !!ch.ea); t.querySelector('small').textContent = ch.ea ? 'Ton arpège sur l’accord' : 'Faire ton arpège sur l’accord'; }
    document.querySelectorAll('#fp-pop .cg-chip').forEach(c => { if (/une à une/.test(c.textContent)) c.remove(); });
    if (ch.ea) { let hv = document.querySelector('#fp-pop .cg-have'); if (!hv) { document.querySelector('#fp-pop .cg-row').insertAdjacentHTML('beforeend', '<div class="cg-have"></div>'); hv = document.querySelector('#fp-pop .cg-have'); }
      hv.insertAdjacentHTML('afterbegin', `<span class="cg-chip ea-chip" onclick="eaOpen(${pi},${ci})">${eaMini(ch, 44)}Arpège<button type="button" onclick="event.stopPropagation();delete draft.parts[${pi}].chords[${ci}].ea;renderParts();setTimeout(()=>crChordPop(${pi},${ci}),40)" aria-label="Retirer">×</button></span>`); }
  } catch (e) { console.error(e); }
  return r;
}; }
// sous l'accord, dans la partie
{ const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments);
  try { document.querySelectorAll('#parts-ed .part-card').forEach(card => { const pi = +card.dataset.i, p = draft.parts[pi]; if (!p) return;
    p.chords.forEach((c, ci) => { const el = crChEl(pi, ci); if (!el) return; const o = el.querySelector('.ea-mk'); if (o) o.remove(); const eg = el.querySelector('.pb-egi'); if (eg) eg.remove();
      if (c.ea) el.insertAdjacentHTML('beforeend', `<span class="ea-mk">${eaMini(c, 52)}</span>`); }); }); } catch (e) { console.error(e); }
  return r; }; }
// dans la fiche : le petit arpège sous le doigté
{ const _v = viewSheet; viewSheet = async function () { const r = await _v.apply(this, arguments);
  try { (cur.parts || []).forEach((p, i) => document.querySelectorAll(`#pvb-${i} .chords-row .chord-cell`).forEach((el, j) => { const c = p.chords[j];
    if (c && c.ea && !el.querySelector('.ea-mini')) el.insertAdjacentHTML('beforeend', eaMini(c, 60)); })); } catch (e) {}
  return r; }; }
// le retour du téléphone ferme d'abord le créateur
NAVX.unshift(['#ea-sh', () => eaClose()]);

