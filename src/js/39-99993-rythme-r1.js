/* ═══════ LE RYTHME À LA MAIN, R1 (bêta, 03/12, validé par Lucas) ═══════
   Maquette : https://claude.ai/artifact/QW1AJwiFyizKUDmeuMbppA (R1 · Médi porte le pinceau).
   L'écran « Saisir à la main » (weOpen, rythme) dans la DA de Médi : la mesure en cases (flèches, point = rien), les accords
   au-dessus, les temps dessous ; Médi = ▶ à droite (il danse, une bille-médiator saute de case en case au tempo, sans son
   de synthèse) ; dessous, Médi porte l'outil en chapeau : on le touche, il tourne et passe au suivant (Coup, Fort, Claqué, Gomme).
   Les données et les gestes restent ceux de l'éditeur (weRibDown / weApplyCell : toucher, glisser sur plusieurs cases). */
const r1On = () => typeof fsBeta === 'function' && fsBeta();
const R1_AR = {D: '<svg viewBox="0 0 22 34" aria-hidden="true"><path d="M11 3V30M3 22l8 8 8-8"/></svg>', U: '<svg viewBox="0 0 22 34" aria-hidden="true"><path d="M11 31V4M3 12l8-8 8 8"/></svg>', X: '<svg viewBox="0 0 22 34" aria-hidden="true"><path d="M4 10l14 14M18 10L4 24"/></svg>'};
const R1_TOOLS = [['coup', 'Coup', 'bas sur les temps, haut sur les « et »', '<svg viewBox="0 0 16 20"><path d="M5 2v15M1.5 13.5L5 17l3.5-3.5M11 18V3M7.5 6.5L11 3l3.5 3.5"/></svg>'],
  ['fort', 'Fort', 'le coup accentué', '<svg viewBox="0 0 16 20" style="stroke-width:3.6"><path d="M8 2v15M3.5 12.5L8 17l4.5-4.5"/></svg>'],
  ['etouffe', 'Claqué', 'cordes étouffées', '<svg viewBox="0 0 16 20"><path d="M3 5l10 10M13 5L3 15"/></svg>'],
  ['gomme', 'Gomme', 'retirer un coup', '<svg viewBox="0 0 16 20"><path d="M3 14l6-9 5 3.4-6 9H4.5z"/></svg>']];
const R1_PICK = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 23C8.6 23 1.5 13.5 1.2 8.3 .9 3.4 4.8.9 10 .9s9.1 2.5 8.8 7.4C18.5 13.5 11.4 23 10 23Z"/></svg>';
const R1 = {run: false, raf: 0};
const r1Cell = x => !x ? '<span class="rest"></span>' : x.d === 'X' ? R1_AR.X : R1_AR[x.d].replace('<svg', `<svg class="${x.a === 2 ? 'f' : ''}"`);
const r1Lbl = (spb, j, b) => j === 0 ? String(b + 1) : spb === 2 || (spb === 4 && j === 2) ? 'et' : '·';
function r1Rows(r) {   // une ligne par mesure ; 12 ou 16 cases : coupée en deux sur un temps
  const nB = RH_BEATS[r.mes], spb = rhSpb(r.mes, r.res), per = nB * spb, rows = [];
  const half = per > 9 && nB % 2 === 0 ? per / 2 : per;
  for (let k = 0; k < r.cells.length; k += half) rows.push({k0: k, n: Math.min(half, r.cells.length - k)});
  return {rows, spb};
}
function r1Bar(r) {
  const p = wePart(), {rows, spb} = r1Rows(r), ch = p.chords.filter(c => c && c.name);
  // 03/12 (Lucas) : pas calés = une simple ligne « G · C · D · Em » ; calés sur les flèches = chacun sur sa case
  const n = r.cells.length, pts = !p.rec && typeof pbCal === 'function' ? pbCal(p, 'arw') : null;
  const at = pts ? pts.map(o => ({c: p.chords[o.c], a: o.a != null ? o.a : Math.min(n - 1, Math.round(o.x * n))})) : null;
  const line = !at && ch.length ? `<div class="r1-chs">${ch.map(c => esc(c.name)).join(' · ')}</div>` : '';
  const hint = !at && ch.length > 1 ? `<p class="r1-calh">Cale tes accords pour les poser sur les bons temps.</p>` : '';
  return line + rows.map((row, ri) => {
    const cs = at ? at.filter(o => o.a >= row.k0 && o.a < row.k0 + row.n) : [];
    return `<div class="r1-row">${cs.length ? `<div class="r1-chn cal" style="--n:${row.n}">${cs.map(o => `<b style="grid-column:${o.a - row.k0 + 1}">${esc(o.c.name || '?')}</b>`).join('')}</div>` : ''}
      <div class="r1-bar" style="--n:${row.n}">${Array.from({length: row.n}, (_, j) => { const k = row.k0 + j, o = k % spb; return `<div class="rgc r1-cell${o ? ' e' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${r1Lbl(spb, o, Math.floor((k % (RH_BEATS[r.mes] * spb)) / spb))}">${r1Cell(r.cells[k])}</div>`; }).join('')}</div>
      <div class="r1-cts" style="--n:${row.n}">${Array.from({length: row.n}, (_, j) => { const k = row.k0 + j, o = k % spb; return `<span class="${o ? 'e' : ''}">${r1Lbl(spb, o, Math.floor((k % (RH_BEATS[r.mes] * spb)) / spb))}</span>`; }).join('')}</div></div>`;
  }).join('') + hint;
}
function r1HTML() {
  const p = wePart(), s = weSheet(), r = rhNorm(p.rhythm), t = R1_TOOLS.findIndex(x => x[0] === we.tool), T = R1_TOOLS[t < 0 ? 0 : t], N = R1_TOOLS[((t < 0 ? 0 : t) + 1) % R1_TOOLS.length];
  return `<div class="we-top r1-top"><button type="button" class="we-x" onclick="weClose(false)" aria-label="Annuler et fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2>Le rythme à la main</h2><button type="button" class="we-ok" onclick="weClose(true)">Terminé</button></div>
    <div class="we-body r1" data-live="${we.ctx}-${we.i}">
      ${mediBulle('contente', 'Touche une case pour poser un coup. Touche-moi pour changer d’outil.', {size: 30, cls: 'r1-say'})}
      <div class="r1-pt${R1.run ? ' run' : ''}" id="r1-pt"><div class="r1-wrap">
        <div class="r1-rib" id="we-rib" onpointerdown="weRibDown(event)" onpointermove="weRibMove(event)" onpointerup="weRibUp()" onpointercancel="weRibUp()" onkeydown="weRibKey(event)">${r1Bar(r)}<span class="r1-ball" id="r1-ball">${R1_PICK}</span></div>
        <button type="button" class="r1-go" onclick="r1Toggle()" aria-label="${R1.run ? 'Arrêter' : 'Médi relit le rythme'}"><span class="gm">${mediSVG('contente', {size: 40, anim: 'blink'})}</span><span class="bd"><svg class="ip" viewBox="0 0 24 24"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></span></button></div>
        <div class="r1-tmp"><span class="r1-bars"><button type="button" class="r1-more" onclick="weBars(${r.bars > 1 ? -1 : 1})">${r.bars > 1 ? '− une mesure' : '+ une mesure'}</button>
          <button type="button" class="r1-more r1-sig" onclick="we.sets=!we.sets;$('we-sets').hidden=!we.sets;this.setAttribute('aria-expanded',we.sets)" aria-expanded="${!!we.sets}">${r.mes} · ${rbRN[r.res]}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></span>
          <span class="r1-tc" role="group" aria-label="Tempo"><button type="button" onclick="weBpm(-1)" aria-label="Moins vite">−</button><b id="we-bpm">${s.bpm || 90}</b><button type="button" onclick="weBpm(1)" aria-label="Plus vite">+</button></span></div>
        <div class="rb-sels r1-sets" id="we-sets" ${we.sets ? '' : 'hidden'}>
          <label>Mesure<select onchange="weOpt('mes',this.value)">${['4/4', '3/4', '6/8'].map(m => `<option ${r.mes === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
          <label>Subdivision<select onchange="weOpt('res',+this.value)">${[[8, 'Croches'], [12, 'Triolets'], [16, 'Doubles croches']].map(([v, n]) => `<option value="${v}" ${r.res === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div></div>
      <button type="button" class="r1-brush" id="r1-brush" onclick="r1Next()" aria-label="Outil : ${T[1]}. Toucher pour changer"><span class="who"><span class="hat bk">${N[3]}</span><span class="bm" id="r1-bm">${mediSVG('contente', {size: 42, anim: 'still'})}</span><span class="hat">${T[3]}</span></span>
        <span class="tx"><b>${T[1]}</b><small>${T[2]}</small></span><span class="dots" aria-hidden="true">${R1_TOOLS.map(x => `<i class="${x === T ? 'on' : ''}"></i>`).join('')}</span></button>
    </div>`;
}
function r1Next() {
  const t = R1_TOOLS.findIndex(x => x[0] === we.tool), n = R1_TOOLS[((t < 0 ? 0 : t) + 1) % R1_TOOLS.length], N2 = R1_TOOLS[((t < 0 ? 0 : t) + 2) % R1_TOOLS.length];
  we.tool = n[0];
  const b = $('r1-brush'); if (!b) return;
  b.querySelector('.hat:not(.bk)').innerHTML = n[3]; b.querySelector('.hat.bk').innerHTML = N2[3];
  b.querySelector('.tx b').textContent = n[1]; b.querySelector('.tx small').textContent = n[2];
  b.querySelectorAll('.dots i').forEach((d, j) => d.classList.toggle('on', R1_TOOLS[j] === n));
  b.setAttribute('aria-label', `Outil : ${n[1]}. Toucher pour changer`);
  const m = $('r1-bm'); m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop');
}
function r1Refresh() {   // après un coup posé : seules les cases changent (la bille continue)
  const box = $('we-rib'), p = wePart(); if (!box || !p) return;
  const r = rhNorm(p.rhythm);
  box.querySelectorAll('.r1-cell[data-k]').forEach(c => { const h = r1Cell(r.cells[+c.dataset.k]); if (c.innerHTML !== h) c.innerHTML = h; });
}
/* Médi ▶ : il danse, la bille saute de case en case au tempo (rien ne sonne) */
function r1Toggle() { R1.run ? r1Stop() : r1Start(); }
function r1Start() {
  const pt = $('r1-pt'); if (!pt) return;
  stopPlay(); R1.run = true; pt.classList.add('run'); R1.t0 = performance.now(); R1.li = -1;
  const go = pt.querySelector('.r1-go'); go.setAttribute('aria-label', 'Arrêter');
  const f = now => {
    const box = $('we-rib'), ball = $('r1-ball'); if (!R1.run || !box || !ball) { r1Stop(); return; }
    const r = rhNorm(wePart().rhythm), s = weSheet(), cd = 60 / (s.bpm || 90) / rhSpb(r.mes, r.res) * 1000;
    pt.style.setProperty('--bt', (cd * rhSpb(r.mes, r.res) * 2 / 1000) + 's');
    const cells = [...box.querySelectorAll('.r1-cell')], n = cells.length; if (!n) return;
    const P = (Math.max(0, now - R1.t0) / cd) % n, i = Math.floor(P), u = P - i, br = box.getBoundingClientRect();
    const g = c => { const q = c.getBoundingClientRect(); return [q.left - br.left + q.width / 2, q.top - br.top]; };
    const a = g(cells[i]), b = g(cells[(i + 1) % n]), same = Math.abs(a[1] - b[1]) < 4 && i + 1 < n;
    const x = same ? a[0] + (b[0] - a[0]) * u : a[0], y = a[1] + 6 - 10 * 4 * u * (1 - u), sq = u < .12 ? 1 - (.12 - u) * 2.2 : 1;
    ball.style.transform = `translate(${x - 6}px,${y}px)`; ball.firstElementChild.style.transform = `scale(${2 - sq},${sq}) rotate(${(u - .5) * 22}deg)`;
    if (i !== R1.li) { R1.li = i; cells.forEach((c, k) => c.classList.toggle('lit', k === i && !c.querySelector('.rest'))); }
    R1.raf = requestAnimationFrame(f);
  };
  R1.raf = requestAnimationFrame(f);
}
function r1Stop() {
  R1.run = false; cancelAnimationFrame(R1.raf);
  const pt = $('r1-pt'); if (!pt) return;
  pt.classList.remove('run'); pt.querySelectorAll('.lit').forEach(c => c.classList.remove('lit'));
  const go = pt.querySelector('.r1-go'); if (go) go.setAttribute('aria-label', 'Médi relit le rythme');
}

(function r1Init() {
  if (!r1On()) return;
  const _wr = weRender; weRender = function () {
    if (!we || we.kind !== 'rh') { r1Stop(); const w = $('we'); if (w) w.classList.remove('r1-we'); return _wr.apply(this, arguments); }
    const sh = $('we-sheet'); if (!sh || !wePart()) return;
    const run = R1.run; r1Stop();
    sh.innerHTML = r1HTML(); $('we').classList.add('r1-we');
    if (run) r1Start();
  };
  const _rr = weRibRefresh; weRibRefresh = function () { if (we && we.kind === 'rh' && $('r1-pt')) { r1Refresh(); return; } return _rr.apply(this, arguments); };
  const _wc = weClose; weClose = function () { r1Stop(); const w = $('we'); if (w) w.classList.remove('r1-we'); return _wc.apply(this, arguments); };
  const _wo = weOpen; weOpen = function (ctx, i, k) { const r = _wo.apply(this, arguments); if (we && we.kind === 'rh' && R1_TOOLS.every(x => x[0] !== we.tool)) we.tool = 'coup'; return r; };
})();
