/* ═══════ ACCORDS ET ARPÈGE DANS « CRÉER » (bêta, 30/11) ═══════
   Maquette https://claude.ai/artifact/SK6HfiNZdvaw5ZDBf2tQAW, choix de Lucas :
   - « Créer mon accord » = A (le doigté en grand, Médi trouve le nom) + B1 (la case ▲ ▼ à gauche du manche, la gomme à droite), sans ▶ ;
   - toucher un accord = M1 : une bulle (renommer sur le nom, déplacer, poubelle, autres façons de le jouer, ▶ de la fiche, « Changer les doigts ») ;
   - une partie : onglets « Gratter · Arpège » ; en arpège on écrit l'arpège (corde + case) et les accords se trouvent tout seuls,
     ou on l'enregistre (la prise joue sur la fiche) et Médi essaie de le lire (bêta).
   Le modèle ne change pas : un arpège = p.way 'arp' + p.arp.steps (les cordes jouées à chaque croche, 1 à 6), une mesure = un accord
   (ses cases dans chord.frets). La fiche, le PDF et le son le lisent déjà. */

const CA = {m: {}, sel: null, read: null};
const caPart = i => draft && draft.parts[i];
const caSi = n => 6 - n;   // corde 1 (Mi aigu) … 6 (Mi grave) → index du manche (0 = Mi grave)
FP_I.lt = '<path d="M15 6l-6 6 6 6"/>'; FP_I.rt = '<path d="M9 6l6 6-6 6"/>';
FP_I.up = '<path d="M6 15l6-6 6 6"/>'; FP_I.dn = '<path d="M6 9l6 6 6-6"/>';
FP_I.eraser = '<path d="M9 20h11M5.6 14.4l7.6-7.6a2 2 0 012.8 0l2.2 2.2a2 2 0 010 2.8L12.2 18H8.6l-3-3a.8.8 0 010-.6z"/><path d="M9.5 10.5l5 5"/>';
FP_I.shape = '<path d="M6 4.5h12" stroke-width="2.6"/><path d="M7 4.5v15M11.3 4.5v15M15.6 4.5v15M6 9.5h12M6 14.5h12" stroke-width="1.4"/><circle class="f" cx="13.45" cy="12" r="2.6" style="fill:var(--gold)"/>';
const caNote = (si, fret) => { try { const ac = audio(); if (ac.state === 'suspended') ac.resume(); pluck(fretFreq(si, fret, draft ? draft.capo : 0), ac.currentTime + .02, 1.1, .16); } catch (e) {} };

/* ── « Créer mon accord » (A + B1) : une grande bulle, le doigté en grand ── */
const CMA = {pi: 0, ci: -1, ch: null, nm: false, touched: false};
function cmaOpen(pi, ci) {
  fpPopClose(true);
  const src = ci >= 0 && draft.parts[pi] ? draft.parts[pi].chords[ci] : null;
  CMA.pi = pi || 0; CMA.ci = src ? ci : -1; CMA.nm = !!(src && src.nm);
  CMA.ch = src ? JSON.parse(JSON.stringify(src)) : newChord(''); CMA.touched = !!src;
  if (!src) CMA.ch.frets = [0, 0, 0, 0, 0, 0];   // on part des cordes à vide : il suffit de poser ses doigts
  if (cp.ed) { cp.ed = false; edCpSheet(); }
  if (!$('cma')) {
    document.body.insertAdjacentHTML('beforeend', '<div id="cma-dim" onclick="cmaClose()"></div><div id="cma" role="dialog" aria-label="Créer mon accord"></div>');
    crSwipe($('cma'), cmaClose);
    requestAnimationFrame(() => document.body.classList.add('cma-on'));
  }
  cmaRender();
}
function cmaClose() {
  const a = $('cma'), d = $('cma-dim'); document.body.classList.remove('cma-on');
  setTimeout(() => { if (a) a.remove(); if (d) d.remove(); }, 280);
}
function cmaBack() { const pi = CMA.pi; cmaClose(); setTimeout(() => cpToggle('ed', pi), 120); }
const cmaGuess = () => chordGuess(CMA.ch.frets);
function cmaName() { CMA.ch.name = CMA.touched ? cmaGuess() || 'Perso' : ''; return CMA.ch.name; }   // le nom ne se change pas (Lucas, 30/11) : Médi le trouve, sinon « Perso »
function cmaBoard() {
  const c = CMA.ch, NF = 5, W = 236, ml = 22, mt = 38, cw = (W - ml - 18) / 5, rh = 44, H = mt + NF * rh + 26;
  let s = `<svg class="cma-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" onclick="cmaTap(event)" role="img" aria-label="Le manche : touche une case pour poser un doigt">`;
  for (let f = 0; f < NF; f++) for (let i = 0; i < 5; i++) s += `<rect x="${ml + i * cw + 2}" y="${mt + f * rh + 2}" width="${cw - 4}" height="${rh - 4}" rx="7" class="cma-cell"/>`;
  if (c.base === 1) s += `<rect x="${ml - 2}" y="${mt - 5}" width="${cw * 5 + 4}" height="6" rx="2" class="cma-nut"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="${ml + i * cw}" y1="${mt}" x2="${ml + i * cw}" y2="${mt + NF * rh}" class="cma-str" stroke-width="${(2.6 - i * .3).toFixed(1)}"/>`;
  for (let f = 1; f <= NF; f++) s += `<line x1="${ml}" y1="${mt + f * rh}" x2="${ml + 5 * cw}" y2="${mt + f * rh}" class="cma-fr"/><text x="${ml - 12}" y="${mt + (f - .5) * rh + 4}" class="cma-fn">${c.base + f - 1}</text>`;
  c.frets.forEach((fr, i) => {
    const x = ml + i * cw;
    s += `<rect class="hit" data-s="${i}" data-f="0" x="${x - cw / 2}" y="${mt - 34}" width="${cw}" height="30" fill="transparent"/>`;
    if (fr === -1) s += `<text x="${x}" y="${mt - 13}" class="cma-x">×</text>`;
    else if (fr === 0) s += `<circle cx="${x}" cy="${mt - 18}" r="8" class="cma-o"/>`;
    s += `<text x="${x}" y="${H - 4}" class="cma-sn">${6 - i}</text>`;
  });
  for (let i = 0; i < 6; i++) for (let f = 1; f <= NF; f++) {
    const x = ml + i * cw, y = mt + (f - .5) * rh;
    s += `<rect class="hit" data-s="${i}" data-f="${f}" x="${x - cw / 2}" y="${y - rh / 2}" width="${cw}" height="${rh}" fill="transparent"/>`;
    if (c.frets[i] === c.base + f - 1) s += `<circle cx="${x}" cy="${y}" r="14" class="cma-d"/>`;
  }
  return s + '</svg>';
}
function cmaRender() {
  const o = $('cma'); if (!o) return;
  const nm = cmaName(), any = CMA.touched, edit = CMA.ci >= 0;
  const known = nm && nm !== 'Perso', sub = known ? 'trouvé par Médi' : any ? 'je ne le connais pas' : '';
  o.innerHTML = `<span class="cp-grab" aria-hidden="true"></span>
    <div class="cma-top">${edit ? '<span></span>' : `<button type="button" class="cma-back" onclick="cmaBack()">${fpI('lt')}Les accords</button>`}${FP_X.replace('fpPopClose()', 'cmaClose()')}</div>
    <div class="cma-lab">${edit ? 'Modifier l’accord' : 'Créer mon accord'}</div>
    <div class="cma-nm"><b>${esc(nm || '?')}</b><small>${sub}</small></div>
    <div class="cr-said">${mediSVG('curieuse', {size: 34})}<p>${known || !any ? 'Touche les cases où tu poses tes doigts. Je trouve le nom tout seul.' : 'Je ne connais pas celui-là : il s’appellera « Perso ».'}</p></div>
    <div class="cma-b"><div class="cma-step"><button type="button" onclick="cmaBase(-1)" aria-label="Remonter d’une case"${CMA.ch.base <= 1 ? ' disabled' : ''}>${fpI('up')}</button><b>${CMA.ch.base}</b><small>case</small><button type="button" onclick="cmaBase(1)" aria-label="Descendre d’une case">${fpI('dn')}</button></div>
      <div class="cma-board">${cmaBoard()}</div>
      <div class="cma-er"><button type="button" onclick="cmaClear()" aria-label="Effacer">${fpI('eraser')}</button><small>Effacer</small></div></div>
    <button type="button" class="cr-cta cma-go" onclick="cmaDone()">${edit ? 'C’est bon' : 'Ajouter ' + esc(nm || 'cet accord')}</button>`;
}
function cmaTap(e) {
  const hit = e.target.closest('.hit'); if (!hit) return;
  const si = +hit.dataset.s, f = +hit.dataset.f, c = CMA.ch;
  if (f === 0) c.frets[si] = c.frets[si] === 0 ? -1 : 0;
  else { const abs = c.base + f - 1; if (c.frets[si] === abs) { c.frets[si] = 0; c.fingers[si] = 0; } else { c.frets[si] = abs; c.fingers[si] = autoFinger(c, si, abs); } }
  CMA.touched = true; cmaRender();   // pas de son pendant qu'on pose les doigts (Lucas, 30/11)
}
function cmaBase(d) {
  const c = CMA.ch, nb = Math.max(1, Math.min(12, c.base + d)), sh = nb - c.base; if (!sh) return;
  c.base = nb; c.frets = c.frets.map(f => f > 0 ? Math.max(1, f + sh) : f); CMA.touched = true; cmaRender();
}
function cmaClear() { const c = CMA.ch; CMA.touched = false; c.frets = [0, 0, 0, 0, 0, 0]; c.fingers = [0, 0, 0, 0, 0, 0]; CMA.nm = false; cmaRender(); }
function cmaRename(v) { CMA.ch.name = v.slice(0, 12); CMA.nm = true; CMA.ch.nm = 1; cmaRender(); }
function cmaDone() {
  const c = CMA.ch;
  if (!CMA.touched || c.frets.every(f => f === -1)) { toast('Pose au moins un doigt sur le manche', true); return; }
  c.name = (c.name || '').trim() || 'Perso';
  const p = draft.parts[CMA.pi]; if (!p) return cmaClose();
  if (CMA.ci >= 0 && p.chords[CMA.ci]) p.chords[CMA.ci] = c; else { c.id = c.id || uid(); p.chords.push(c); }
  const pi = CMA.pi, add = CMA.ci < 0;
  cmaClose(); renderParts(); if (add) edChordFly(pi); playChord(c, draft.capo);   // il sonne en arrivant, comme les autres
}

/* ── M1 : toucher un accord ouvre une bulle ── */
const CR_ORD = ['1er', '2e', '3e', '4e', '5e', '6e', '7e', '8e', '9e', '10e'];
function crChVariants(ch) {
  const m = String(ch.name || '').match(/^([A-G][#b]?)(.*)$/); if (!m) return [];
  const root = m[1], minor = /^m(?!aj)/.test(m[2]);
  const q = minor ? ['m', 'm7', 'm9', 'madd9', 'msus2'] : ['', '7', 'maj7', 'add9', 'sus2', 'sus4', '6'];
  const out = [ch.name];
  q.forEach(s => { const l = findChord(root + s); if (l && !out.includes(l.n)) out.push(l.n); });
  return out.slice(0, 4);
}
function crChEl(pi, ci) { const card = document.querySelector(`#parts-ed .part-card[data-i="${pi}"]`); return card ? card.querySelectorAll('.ed-ct:not(.add)')[ci] : null; }
function crChordPop(pi, ci) {
  const p = draft.parts[pi], ch = p && p.chords[ci]; if (!ch) return;
  const el = crChEl(pi, ci), n = p.chords.length, part = p.name ? (/^[AEIOUÉ]/i.test(p.name) ? 'de l’' : 'du ') + p.name.toLowerCase() : 'de la partie';
  const acts = [];
  if (ci > 0) acts.push(['lt', 'Le mettre avant', `crChMove(${pi},${ci},-1)`]);
  if (ci < n - 1) acts.push(['rt', 'Le mettre après', `crChMove(${pi},${ci},1)`]);
  acts.push(['trash', 'Retirer', `crChDel(${pi},${ci})`]);
  const vs = crChVariants(ch);
  fpPopOpen(el, `<div class="fp-ph"><div><b>${esc(ch.name || '?')}</b><small>${CR_ORD[ci] || (ci + 1) + 'e'} accord ${part}</small></div>${fpActs(acts)}</div>
    ${vs.length > 1 ? `<div class="cr-chv-l">Autres façons de le jouer</div><div class="cr-chv">${vs.map(v => { const c2 = v === ch.name ? ch : newChord(v); return `<button type="button" class="${v === ch.name ? 'on' : ''}" onclick="crChSwap(${pi},${ci},'${esc(v)}')" aria-label="Jouer ${esc(v)} à la place">${chordSVG(c2, {size: .5})}<span>${esc(v)}</span></button>`; }).join('')}</div>` : ''}
    <div class="cr-chb"><button type="button" class="fs-pl cr-chp" onclick="crChPlay(${pi},${ci},this)" aria-label="Écouter ${esc(ch.name || 'l’accord')}">${FB_PLAYO}</button><button type="button" class="cr-chf" onclick="cmaOpen(${pi},${ci})">${fpI('shape')}Changer les doigts</button></div>`, 'cr-chpop');
}
function crChPlay(pi, ci, b) {
  const ch = draft.parts[pi] && draft.parts[pi].chords[ci]; if (!ch) return;
  playChord(ch, draft.capo); b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 1300);
}
function crChRename(pi, ci, v) {
  const ch = draft.parts[pi] && draft.parts[pi].chords[ci]; if (!ch) return;
  ch.name = v.slice(0, 12); ch.nm = 1; const el = crChEl(pi, ci); if (el) { const b = el.querySelector('b'); if (b) b.textContent = ch.name; }
}
function crChMove(pi, ci, d) {
  const cs = draft.parts[pi].chords, j = ci + d; if (j < 0 || j >= cs.length) return;
  [cs[ci], cs[j]] = [cs[j], cs[ci]]; fpPopClose(true); renderParts(); setTimeout(() => crChordPop(pi, j), 60);
}
function crChDel(pi, ci) {
  const cs = draft.parts[pi].chords, ch = cs.splice(ci, 1)[0]; fpPopClose(true); renderParts();
  toast((ch.name || 'Accord') + ' retiré', false, () => { draft.parts[pi].chords.splice(ci, 0, ch); renderParts(); });
}
function crChSwap(pi, ci, v) {
  const cs = draft.parts[pi].chords, old = cs[ci]; if (!old || old.name === v) return;
  const nc = newChord(v); nc.id = old.id; nc.arp = old.arp || []; cs[ci] = nc;
  renderParts(); playChord(nc, draft.capo); setTimeout(() => crChordPop(pi, ci), 40);
}
{ const _o = openChordEditor; openChordEditor = function (pi, ci) { if (crOn() && curView === 'ed' && ci >= 0) { crChordPop(pi, ci); return; } return _o.apply(this, arguments); }; }

/* ── une partie : « Gratter · Arpège » ── */
const crArp = p => p && p.way === 'arp';
function crWayTabs(p, i) {
  const a = crArp(p);
  return `<div class="cr-swr"><button type="button" class="cr-sw" data-on="${a ? 1 : 0}" role="switch" aria-checked="${a}" aria-label="Gratter ou arpège" onclick="crWay(${i},'${a ? 'rh' : 'arp'}',this)">
    <span class="l">Gratter</span><svg viewBox="0 0 60 30" aria-hidden="true"><path class="st" d="M3 17H57"/><path class="vb" d="M3 17Q10.5 11 18 17T33 17T48 17T57 17"/><g class="pk"><path transform="translate(-7 -8.6) scale(.083)" d="${FS_BODY}"/></g></svg><span class="r">Arpège</span></button></div>`;
}
function crWay(i, w, btn) {
  const p = caPart(i); if (!p || (w === 'arp') === crArp(p)) return;
  if (btn) { btn.dataset.on = w === 'arp' ? 1 : 0; btn.classList.add('go'); }   // le médiator glisse d'abord, puis la carte change
  setTimeout(() => {
    if (w === 'arp') {
      p.way = 'arp'; if (!p.arp || !Array.isArray(p.arp.steps)) p.arp = arpEmpty();
      if (!p.chords.length) p.chords.push(newChord(''));
    } else p.way = 'rh';
    CA.sel = null; renderParts();
  }, 420);
}
// la grille de l'arpège : six cordes (1 en haut), huit croches ; chaque note montre sa case
function caGrid(p, i, m) {
  const ch = p.chords[m], st = p.arp.steps, n = st.length, W = 252, ox = 20, oy = 14, gy = 19, gx = (W - ox - 4) / n, H = oy + 5 * gy + 30;
  const sel = CA.sel && CA.sel.pi === i ? CA.sel : null;
  let s = `<svg class="ca-grid" viewBox="0 0 ${W} ${H}" onclick="caTap(event,${i})" role="img" aria-label="L’arpège de la mesure : touche une corde au bon moment">`;
  for (let k = 0; k < n; k++) s += `<rect x="${ox + k * gx + 1.5}" y="3" width="${gx - 3}" height="${5 * gy + 22}" rx="7" class="ca-col${k % 2 ? ' et' : ''}${sel && sel.k === k ? ' on' : ''}"/>`;
  for (let r = 0; r < 6; r++) { const y = oy + r * gy; s += `<line x1="${ox}" y1="${y}" x2="${W - 2}" y2="${y}" class="ca-str" stroke-width="${(1 + r * .25).toFixed(2)}"/><text x="${ox - 11}" y="${y + 4}" class="ca-sn">${r + 1}</text>`; }
  for (let k = 0; k < n; k++) {
    arpStepNotes(st[k], ch, p.arp.bass, k).forEach(o => {
      const x = ox + (k + .5) * gx, y = oy + (5 - o.si) * gy;
      s += `<rect x="${x - 10}" y="${y - 9}" width="20" height="18" rx="6" class="ca-nt${o.bs ? ' bs' : ''}"/><text x="${x}" y="${y + 4.5}" class="ca-nf">${o.fret}</text>`;
    });
    for (let r = 0; r < 6; r++) s += `<rect class="hit" data-k="${k}" data-n="${r + 1}" x="${ox + k * gx}" y="${oy + r * gy - gy / 2}" width="${gx}" height="${gy}" fill="transparent"/>`;
    s += `<text x="${ox + (k + .5) * gx}" y="${H - 6}" class="ca-ct${k % 2 ? ' et' : ''}">${k % 2 ? 'et' : k / 2 + 1}</text>`;
  }
  if (sel) { const y = oy + (sel.n - 1) * gy, x = ox + (sel.k + .5) * gx; s += `<circle cx="${x}" cy="${y}" r="11" class="ca-selc"/>`; }
  return s + '</svg>';
}
// petite vue d'une mesure (dans « Toutes les mesures ») : des points, gros point = au pouce
function caMini(p, m) {
  const ch = p.chords[m], st = p.arp.steps, n = st.length, W = 120, ox = 4, oy = 6, gy = 7, gx = (W - ox - 2) / n;
  let s = `<svg class="ca-mini" viewBox="0 0 ${W} ${oy + 5 * gy + 6}" aria-hidden="true">`;
  for (let r = 0; r < 6; r++) s += `<line x1="${ox}" y1="${oy + r * gy}" x2="${W - 1}" y2="${oy + r * gy}" class="ca-str"/>`;
  for (let k = 0; k < n; k++) arpStepNotes(st[k], ch, p.arp.bass, k).forEach(o => { s += `<circle cx="${ox + (k + .5) * gx}" cy="${oy + (5 - o.si) * gy}" r="${o.bs ? 3.6 : 2.6}" class="ca-md"/>`; });
  return s + '</svg>';
}
function caName(ch) { const g = chordGuess(ch.frets); ch.name = g || (ch.frets.some(f => f > 0) ? 'Perso' : ''); return ch.name; }   // Médi nomme ; inconnu = « Perso »
function caArpHTML(p, i) {
  const n = p.chords.length, m = Math.min(CA.m[i] || 0, n - 1); CA.m[i] = m;
  const ch = p.chords[m], nm = caName(ch), sel = CA.sel && CA.sel.pi === i ? CA.sel : null;
  p.chords.forEach(caName);
  const named = p.chords.filter(c => c.name);
  const row = `<div class="ca-row"><span class="ca-rl">Les accords</span>${named.length ? p.chords.map((c, j) => c.name ? `<button type="button" class="${j === m ? 'on' : ''}" onclick="caPick(${i},${j})">${esc(c.name)}</button>` : '').join('') : '<em>ils arrivent dès tes premières notes</em>'}<small>trouvés dans ton arpège</small></div>`;
  const nav = `<div class="ca-nav"><button type="button" class="fp-act" onclick="caPick(${i},${m - 1})" aria-label="Mesure d’avant"${m ? '' : ' disabled'}>${fpI('lt')}</button><b>Mesure ${m + 1} <span>sur ${n}</span></b>${n > 1 ? `<button type="button" class="fp-act del" onclick="caDel(${i},${m})" aria-label="Retirer la mesure">${fpI('trash')}</button>` : ''}<button type="button" class="fp-act" onclick="caPick(${i},${m + 1})" aria-label="Mesure d’après"${m < n - 1 ? '' : ' disabled'}>${fpI('rt')}</button></div>`;
  const left = `<div class="ca-ch"><b>${esc(nm || '?')}</b><small>${nm ? 'trouvé' : 'à écrire'}</small>${chordSVG(ch, {size: .62})}<small class="ca-auto">se dessine tout seul</small></div>`;
  const pick = sel ? `<div class="ca-pick"><div class="ca-pq">Corde ${sel.n}, sur le ${sel.k % 2 ? (sel.k + 1) / 2 + ' et' : sel.k / 2 + 1} · quelle case ?</div><div class="ca-pb">${['x', 0, 1, 2, 3, 4, 5, 7].map(v => `<button type="button" class="${v === 'x' ? 'x' : ''}${caFretAt(p, sel.k, sel.n, ch) === v ? ' on' : ''}" onclick="caSet(${i},${v === 'x' ? "'x'" : v})">${v === 'x' ? '×' : v}</button>`).join('')}</div></div>` : '';
  const add = `<button type="button" class="fp-dash ca-add" onclick="caAdd(${i})" aria-label="Ajouter une mesure">${mediSVG('contente', {size: 30})}<span>Une mesure de plus : je reprends tes cordes, tu changes les cases.</span><i aria-hidden="true">+</i></button>`;
  const all = n > 1 ? `<div class="ca-all">${p.chords.map((c, j) => `<button type="button" class="ca-card${j === m ? ' on' : ''}" onclick="caPick(${i},${j})"><span class="ca-ch2"><b>${esc(c.name || '?')}</b>${chordSVG(c, {size: .42})}</span>${caMini(p, j)}</button>`).join('')}</div>` : '';
  return `${row}${nav}<div class="ca-ed">${left}<div class="ca-gw">${caGrid(p, i, m)}</div></div>${pick}${add}${all}${caRecHTML(p, i)}`;
}
const caHas = (p, k, n, ch) => arpStepNotes(p.arp.steps[k], ch, p.arp.bass, k).some(o => o.si === caSi(n));
const caFretAt = (p, k, n, ch) => { const o = arpStepNotes(p.arp.steps[k], ch, p.arp.bass, k).find(o => o.si === caSi(n)); return o ? o.fret : null; };
// l'accord principal de la mesure, d'après ses notes : la case la plus jouée sur chaque corde (Lucas, 30/11)
function caChordFrom(ch) {
  const N = ch.arpN || [], fr = [-1, -1, -1, -1, -1, -1], cnt = {};
  N.forEach(st => (st || []).forEach(o => { const k = o.s + ':' + o.f; cnt[k] = (cnt[k] || 0) + 1; }));
  for (let si = 0; si < 6; si++) { let best = -1, bc = 0; Object.keys(cnt).forEach(k => { const [s2, f] = k.split(':').map(Number); if (s2 === si && cnt[k] > bc) { bc = cnt[k]; best = f; } }); fr[si] = best; }
  if (fr.every(f => f < 0)) return;
  ch.frets = fr; ch.fingers = [0, 0, 0, 0, 0, 0]; ch.base = 1;
  const hi = Math.max(...fr); if (hi > 5) ch.base = Math.max(1, Math.min(...fr.filter(f => f > 0)));
  fr.forEach((f, si) => { if (f > 0) ch.fingers[si] = autoFinger(ch, si, f); });
}
// les cordes jouées à chaque croche, toutes mesures confondues (pour que la fiche sache qu'il y a un arpège)
function caSteps(p) { p.arp.steps = p.arp.steps.map((_, k) => [...new Set(p.chords.flatMap(c => Array.isArray(c.arpN) ? (c.arpN[k] || []).map(o => String(6 - o.s)) : []))]); }
function caPick(i, m) { const p = caPart(i); if (!p || m < 0 || m >= p.chords.length) return; CA.m[i] = m; CA.sel = null; renderParts(); }
function caTap(e, i) {
  const hit = e.target.closest('.hit'); if (!hit) return;
  const k = +hit.dataset.k, n = +hit.dataset.n;
  CA.sel = CA.sel && CA.sel.pi === i && CA.sel.k === k && CA.sel.n === n ? null : {pi: i, k, n};
  renderParts();
  if (CA.sel) setTimeout(() => { const pk = document.querySelector(`#parts-ed .part-card[data-i="${i}"] .ca-pick`); if (pk && pk.getBoundingClientRect().bottom > innerHeight - 20) pk.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }, 30);
}
function caSet(i, v) {
  const p = caPart(i), s = CA.sel; if (!p || !s) return;
  const m = CA.m[i] || 0, ch = p.chords[m], si = caSi(s.n);
  if (!Array.isArray(ch.arpN)) ch.arpN = Array.from({length: p.arp.steps.length}, () => []);   // chaque croche devient libre
  const at = (ch.arpN[s.k] || []).filter(o => o.s !== si);
  if (v !== 'x') { at.push({s: si, f: v}); caNote(si, v); }
  ch.arpN[s.k] = at;
  caChordFrom(ch); caSteps(p);
  CA.sel = null; caName(ch); renderParts();
}
function caAdd(i) {
  const p = caPart(i); if (!p) return;
  const c0 = p.chords[CA.m[i] || 0], c = c0 ? JSON.parse(JSON.stringify(c0)) : newChord('');
  c.id = uid(); c.nm = 0; p.chords.push(c); CA.m[i] = p.chords.length - 1; CA.sel = null; caName(c); renderParts();
}
function caDel(i, m) {
  const p = caPart(i); if (!p || p.chords.length < 2) return;
  const c = p.chords.splice(m, 1)[0]; CA.m[i] = Math.max(0, m - 1); CA.sel = null; caSteps(p); renderParts();
  toast('Mesure retirée', false, () => { p.chords.splice(m, 0, c); caSteps(p); renderParts(); });
}

/* ── l'arpège enregistré : la prise joue sur la fiche, et Médi essaie de le lire (bêta) ── */
function caRecHTML(p, i) {
  const ts = fpTakes(p), rd = CA.read && CA.read.pi === i ? CA.read : null;
  let h = `<div class="ca-rec">${fpTakesRow(p, i).replace('Enregistre ton rythme', 'Enregistre ton arpège').replace('c’est lui qui jouera sur la fiche', 'il joue sur la fiche, et je le lis pour toi').replace('Prises du rythme', 'Prises de l’arpège')}`;
  if (ts.length && !rd) h += `<button type="button" class="ca-readb" onclick="caRead(${i})">${mediSVG('curieuse', {size: 24})}<span>Médi, lis mon arpège</span><em>bêta</em></button>`;
  if (rd) h += rd.busy ? `<div class="ca-res"><div class="ca-rh">${mediSVG('curieuse', {size: 28})}<b>J’écoute ta prise…</b></div></div>`
    : rd.fail ? `<div class="ca-res"><div class="ca-rh">${mediSVG('neutre', {size: 28})}<b>Je n’ai pas réussi à lire celle-là.</b></div><p class="ca-rp">Joue les notes bien séparées, une à une, puis réessaie. Tu peux aussi écrire l’arpège au-dessus.</p><div class="ca-rb"><button type="button" class="ca-no" onclick="CA.read=null;renderParts()">D’accord</button></div></div>`
    : `<div class="ca-res"><div class="ca-rh">${mediSVG('contente', {size: 28})}<b>J’ai lu ton arpège</b><em>bêta</em></div><div class="ca-rc">${rd.chords.map(c => `<span>${esc(c.name || '?')}</span>`).join('')}</div>
      <div class="ca-all">${rd.chords.map((c, j) => `<div class="ca-card">${caMini({arp: {steps: rd.steps, bass: 'auto'}, chords: rd.chords}, j)}</div>`).join('')}</div>
      <div class="ca-rb"><button type="button" class="ca-ok" onclick="caReadApply(${i})">Le mettre dans la fiche</button><button type="button" class="ca-no" onclick="caReadApply(${i},1)">Corriger</button></div></div>`;
  return h + '</div>';
}
async function caRead(i) {
  const p = caPart(i), t = p && (p.rec || fpTakes(p)[0]); if (!t) return;
  CA.read = {pi: i, busy: true}; renderParts();
  try {
    const buf = await recBuffer(t.mediaId), r = caReadBuf(buf, t.start || 0, Math.min(t.end || buf.duration, buf.duration), draft.bpm, draft.capo || 0);
    CA.read = r ? Object.assign(r, {pi: i}) : {pi: i, fail: true};
  } catch (e) { CA.read = {pi: i, fail: true}; }
  if (curView === 'ed') renderParts();
}
// lire un arpège : les coups (même méthode que le rythme), la hauteur de chaque note (YIN de l'accordeur),
// la corde la plus simple pour chaque note (case la plus basse), puis 8 croches par mesure
function caReadBuf(buf, a, b, bpm, capo) {
  const tl = l26FromTake(buf, a, b, bpm); if (!tl || tl.hits.length < 3) return null;
  const sr = buf.sampleRate, d = buf.getChannelData(0), cell = tl.bar / 8, t0 = tl.hits[0].t;
  const notes = [];
  tl.hits.forEach(h => {
    const i0 = Math.floor((a + h.t + .045) * sr), len = Math.floor(sr * .16); if (i0 + len > d.length) return;
    const f = yinPitch(d.subarray(i0, i0 + len), sr); if (!f || f < 70 || f > 1200) return;
    const midi = Math.round(69 + 12 * Math.log2(f / 440)) - capo;
    let best = null; for (let si = 0; si < 6; si++) { const fr = midi - OPEN_MIDI[si]; if (fr >= 0 && fr <= 7 && (!best || fr < best.fr)) best = {si, fr}; }
    if (best) notes.push({k: Math.round((h.t - t0) / cell), si: best.si, fr: best.fr});
  });
  if (notes.length < 3) return null;
  const nm = Math.min(8, Math.floor(notes[notes.length - 1].k / 8) + 1), chords = [];
  for (let m = 0; m < nm; m++) {
    const c = newChord(''); c.arpN = Array.from({length: 8}, () => []);
    notes.filter(o => Math.floor(o.k / 8) === m).forEach(o => { const at = c.arpN[o.k % 8]; if (!at.some(x => x.s === o.si)) at.push({s: o.si, f: o.fr}); });
    caChordFrom(c); caName(c); chords.push(c);
  }
  const steps = Array.from({length: 8}, (_, k) => [...new Set(chords.flatMap(c => c.arpN[k].map(o => String(6 - o.s))))]);
  return {steps, chords};
}
function caReadApply(i, fix) {
  const p = caPart(i), r = CA.read; if (!p || !r || !r.chords) return;
  p.way = 'arp'; p.arp = Object.assign(p.arp || arpEmpty(), {steps: r.steps}); p.chords = r.chords; CA.m[i] = 0; CA.read = null; CA.sel = null;
  renderParts();
  setTimeout(() => { const e = document.querySelector(`#parts-ed .part-card[data-i="${i}"] .ca-ed`); if (e) e.scrollIntoView({block: 'center', behavior: 'smooth'}); }, 40);
  if (!fix) toast('Ton arpège est dans la fiche');
}

/* ── branchement : les onglets en haut de chaque partie, l'arpège à la place du rythme ── */
{ const _r = crRhHTML; crRhHTML = function (p, i) {
  if (crArp(p)) return `<div class="cr-rh ca">${caArpHTML(p, i)}</div>`;
  return _r.apply(this, arguments).replace(`<button type="button" onclick="weOpen('draft',${i},'arp')">Arpège</button>`, '');   // l'arpège a son onglet
}; }
{ const _rp = renderParts; renderParts = function (...a) {
  const r = _rp.apply(this, a);
  try {
    if (crOn() && draft) document.querySelectorAll('#parts-ed .part-card').forEach(card => {
      const i = +card.dataset.i, p = draft.parts[i], b = card.querySelector('.pc-b'); if (!p || !b) return;
      card.classList.toggle('cr-arpm', crArp(p));
      b.insertAdjacentHTML('afterbegin', crWayTabs(p, i));
    });
  } catch (e) {}
  return r;
}; }

// sur la fiche aussi, une partie en arpège parle de son arpège
{ const _t = fpTakesRow; fpTakesRow = function (p, i) { const h = _t.apply(this, arguments); return crArp(p) ? h.replace('Enregistre ton rythme', 'Enregistre ton arpège').replace('Prises du rythme', 'Prises de l’arpège') : h; }; }
