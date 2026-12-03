/* ═══════ MÉDI DANS CHAQUE FICHE : UN MINI-COURS (bêta, 02/12) ═══════
   Choix de Lucas sur la maquette https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq (section 3, variantes 3A + 3B).
   3A : un petit Médi est posé sur le coin de la première partie, avec une pastille (le nombre de choses à voir).
        Un petit geste à l'arrivée, une seule fois par fiche et par séance ; un toucher ouvre une infobulle « Dans ta fiche, j'ai vu… ».
   3B : un sujet ouvre le mini-cours dans l'infobulle : le geste en animation sur TES accords, une phrase de Médi,
        « Mini-jeu · 30 s » (Accords éclair du défi du jour de S'entraîner) et « Le mur complet » (les déclics).
   Ce que Médi repère tout seul, par le calcul (rien d'inventé) : les doigts qui restent d'un accord au suivant, les barrés,
   le capo, les accords nouveaux pour toi (absents de tes autres fiches), la valse (mesure à 3 temps).
   Tout est calculé dans le téléphone depuis la fiche (cur). Fichiers : 48-medi-cours.css, préfixe mcr-. */
const MCR = {open: false, sub: null, list: [], seen: {}};
const mcrNum = ['aucun', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'];
const mcrNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const mcrFlat = {Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#'};

/* ── les accords d'une fiche : frets / fingers, ou la forme de la bibliothèque ── */
function mcrShape(c) {
  if (!c) return null;
  let f = c.frets, g = c.fingers;
  if (!Array.isArray(f) || f.length !== 6) { const l = typeof findChord === 'function' ? findChord(c.name) : null; if (!l || !l.f) return null; f = l.f; g = l.g; }
  return {name: c.name, f: f.slice(), g: Array.isArray(g) && g.length === 6 ? g.slice() : [0, 0, 0, 0, 0, 0], base: c.base || 1, src: c};
}
const mcrIsBarre = c => { const sh = mcrShape(c); if (!sh) return false; if (barreFret(sh.f, sh.g)) return true; const l = typeof findChord === 'function' ? findChord(c.name) : null; return !!(l && l.barre && String(l.f) === String(sh.f)); };

/* ── les doigts qui restent entre deux accords : même corde, même case, même doigt ── */
function mcrStays(a, b) {
  const s = [];
  for (let i = 0; i < 6; i++) if (a.f[i] > 0 && a.f[i] === b.f[i] && (!a.g[i] || !b.g[i] || a.g[i] === b.g[i])) s.push(i);
  return s;
}

/* ── ce que Médi repère ── */
function mcrScan(s) {
  const out = [], parts = (s && s.parts) || [];
  const seq = []; parts.forEach(p => (p.chords || []).forEach(c => seq.push(c)));
  // 1. les doigts qui restent (la paire d'accords voisins qui en garde le plus)
  let best = null;
  for (let i = 0; i + 1 < seq.length; i++) {
    const a = mcrShape(seq[i]), b = mcrShape(seq[i + 1]); if (!a || !b || a.name === b.name) continue;
    const st = mcrStays(a, b); if (!st.length) continue;
    if (!best || st.length > best.st.length) best = {a, b, st};
  }
  if (best) out.push({k: 'restent', t: 'Les doigts qui restent', d: `De ${best.a.name} à ${best.b.name}, ${best.st.length > 1 ? mcrNum[Math.min(6, best.st.length)] + ' doigts ne bougent' : 'un doigt ne bouge'} pas`, a: best.a, b: best.b, st: best.st});
  // 2. le barré (le premier de la fiche)
  const bc = seq.find(mcrIsBarre);
  if (bc) {
    const a = mcrShape(bc), sp = typeof fsSimp === 'function' ? fsSimp(bc) : bc, b = sp !== bc ? mcrShape(sp) : null;
    const part = parts.find(p => (p.chords || []).includes(bc)), pn = part && /refrain|couplet|pont|intro|solo/i.test(part.name || '') ? ' du ' + part.name.toLowerCase().replace(/\s*\d+$/, '') : '';
    out.push({k: 'barre', t: `Le barré${pn || ' du ' + a.name}`, d: b ? `Le ${a.name} : on le simplifie, ou on l’apprend` : `Le ${a.name} : l’index couché sur les cordes`, a, b});
  }
  // 3. le capo
  if (s.capo > 0 && seq.length) {
    const up = n => { const m = String(n || '').match(/^([A-G][#b]?)(.*)$/); if (!m) return null; const r = mcrFlat[m[1]] || m[1], i = mcrNotes.indexOf(r); return i < 0 ? null : mcrNotes[(i + s.capo) % 12] + m[2]; };
    const names = []; seq.forEach(c => { if (c.name && !names.includes(c.name)) names.push(c.name); });
    const sh = names.slice(0, 3).map(n => ({n, up: up(n), c: seq.find(c => c.name === n)})).filter(x => x.up && mcrShape(x.c));
    if (sh.length) out.push({k: 'capo', t: `Le capo ${s.capo}`, d: `Tu joues ${sh[0].n}, ça sonne ${sh[0].up}`, sh});
  }
  // 4. les accords nouveaux pour toi (absents de tes autres fiches)
  const others = (typeof sheets !== 'undefined' ? sheets : []).filter(x => x.id !== s.id);
  if (others.length) {
    const known = new Set(); others.forEach(o => (o.parts || []).forEach(p => (p.chords || []).forEach(c => known.add(String(c.name || '').trim()))));
    const nw = []; seq.forEach(c => { const n = String(c.name || '').trim(); if (n && !known.has(n) && !nw.some(x => x.name === n) && mcrShape(c)) nw.push(mcrShape(c)); });
    if (nw.length) out.push({k: 'nouveaux', t: nw.length > 1 ? 'Des accords nouveaux pour toi' : 'Un accord nouveau pour toi', d: nw.slice(0, 3).map(x => x.name).join(', ') + ' : pas dans tes autres fiches', nw: nw.slice(0, 3)});
  }
  // 5. la valse : une mesure à 3 temps
  if (parts.some(p => p.rhythm && p.rhythm.mes === '3/4')) out.push({k: 'valse', t: 'La valse en 3/4', d: 'Trois temps : un fort, deux légers'});
  return out;
}

/* ── les dessins ── */
const MCR_IC = {
  restent: '<circle cx="8" cy="9" r="2.6"/><circle cx="16" cy="9" r="2.6"/><path d="M5 17.5h14"/>',
  barre: '<path d="M4 8h16"/><circle cx="8" cy="15" r="2.4"/><circle cx="16" cy="15" r="2.4"/>',
  capo: '<rect x="3.5" y="9" width="17" height="6" rx="3"/><path d="M7 4v5M12 4v5M17 4v5M7 15v5M12 15v5M17 15v5"/>',
  nouveaux: '<path d="M12 4v16M4 12h16"/>',
  valse: '<circle cx="5.5" cy="12" r="2.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>'
};
const mcrIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${MCR_IC[k] || ''}</svg>`;

// le manche qui se transforme de A vers B : les doigts qui restent en orange, les autres glissent
function mcrFig(A, B, st, la, lb) {
  const used = [].concat(A.f, B.f).filter(v => v > 0), mn = used.length ? Math.min(...used) : 1, mx = used.length ? Math.max(...used) : 1;
  const base = mx > 5 ? mn : 1, W = 150, H = 150, ml = 26, mt = 26, cw = (W - ml - 12) / 5, rh = (H - mt - 10) / 5;
  const px = i => ml + i * cw, py = f => mt + (f - base + .5) * rh;
  let g = base === 1 ? `<rect x="${ml}" y="${mt - 4}" width="${cw * 5}" height="4" rx="2" class="nut"/>` : `<text x="${ml - 6}" y="${mt + rh / 2 + 4}" text-anchor="end" class="fr">${base}fr</text>`;
  for (let f = 0; f <= 5; f++) g += `<line x1="${ml}" y1="${mt + f * rh}" x2="${ml + cw * 5}" y2="${mt + f * rh}" class="gr"/>`;
  for (let i = 0; i < 6; i++) g += `<line x1="${px(i)}" y1="${mt}" x2="${px(i)}" y2="${mt + rh * 5}" class="gr"/>`;
  const dot = (i, f, fi, cls, sty) => `<g class="${cls}"${sty ? ` style="${sty}"` : ''}><circle cx="${px(i)}" cy="${py(f)}" r="${Math.min(cw, rh) * .42}"/>${fi ? `<text x="${px(i)}" y="${py(f) + 4}" text-anchor="middle">${fi}</text>` : ''}</g>`;
  const ga = [], gb = [];
  for (let i = 0; i < 6; i++) {
    if (st.includes(i)) { g += dot(i, A.f[i], A.g[i] || B.g[i], 'st'); continue; }
    if (A.f[i] > 0) ga.push(i);
    if (B.f[i] > 0) gb.push(i);
  }
  const byG = (x, S) => x.sort((p, q) => (S.g[p] || 9) - (S.g[q] || 9) || p - q);
  byG(ga, A); byG(gb, B);
  ga.forEach((i, k) => {
    const j = gb[k];
    if (j != null) g += dot(i, A.f[i], A.g[i], 'mv', `--dx:${(px(j) - px(i)).toFixed(1)}px;--dy:${(py(B.f[j]) - py(A.f[i])).toFixed(1)}px`);
    else g += dot(i, A.f[i], A.g[i], 'mv out');
  });
  gb.slice(ga.length).forEach(j => { g += dot(j, B.f[j], B.g[j], 'mv inn'); });
  // cordes à vide / non jouées de l'accord d'arrivée, discrètes
  for (let i = 0; i < 6; i++) { const v = B.f[i]; if (v === 0) g += `<circle cx="${px(i)}" cy="${mt - 11}" r="3.2" class="op"/>`; else if (v < 0) g += `<path d="M${px(i) - 3} ${mt - 14}l6 6m0-6l-6 6" class="mu"/>`; }
  return `<div class="mcr-fig"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(A.name)} vers ${esc(B.name)}">${g}</svg>
    <div class="mcr-lab"><b class="la">${esc(la || A.name)}</b><b class="lb">${esc(lb || B.name)}</b></div></div>`;
}
const mcrChordRow = (list, up) => `<div class="mcr-fig mcr-row3">${list.map(x => `<div class="mcr-c">${chordSVG(x.sh, {size: 1.25})}<b>${esc(x.n)}</b>${up ? `<small>ça sonne ${esc(x.up)}</small>` : ''}</div>`).join('')}</div>`;
const mcrWaltz = () => `<div class="mcr-fig mcr-waltz" aria-label="Un, deux, trois">${[1, 2, 3].map(n => `<span class="w${n}"><i></i><b>${n}</b></span>`).join('')}</div>`;

/* ── où mènent « Mini-jeu » et « Le mur complet » (le mur du barré n'a pas encore de déclics : la liste s'ouvre quand même) ── */
const MCR_GO = {
  restent: {jeu: ['eclair', 'Mini-jeu · 30 s'], mur: 0},
  barre: {jeu: ['eclair', 'Mini-jeu · 30 s'], mur: 3},
  capo: {jeu: ['oreille', 'Mini-jeu · L’oreille'], mur: 2},
  nouveaux: {jeu: ['eclair', 'Mini-jeu · 30 s'], mur: 2},
  valse: {jeu: ['ninja', 'Mini-jeu · Rythme ninja'], mur: 1}
};
const MCR_SAY = {
  restent: s => `Garde ${s.st.length > 1 ? 'tes ' + mcrNum[Math.min(6, s.st.length)] + ' doigts posés' : 'ce doigt posé'} : seuls les autres bougent. Ton changement devient un tout petit geste.`,
  barre: s => s.b ? `Le ${s.a.name} demande ton index couché sur les cordes. Commence par la version simplifiée, tu garderas le barré pour plus tard.` : `Le ${s.a.name} demande ton index couché sur les cordes. Appuie près de la frette, doucement mais franchement.`,
  capo: s => `Le capo monte tout d’un coup : tu gardes tes formes, le son change. Ici, ton ${s.sh[0].n} sonne ${s.sh[0].up}.`,
  nouveaux: () => 'Ces accords sont nouveaux pour toi. Prends-les un par un, doigts bien posés, avant de les enchaîner.',
  valse: () => 'Trois temps : un fort, deux légers. Compte 1-2-3 en balançant la main.'
};

/* ── l'infobulle ── */
function mcrHTML() {
  const head = (t, back) => `<div class="mcr-hd">${back ? `<button type="button" class="mcr-back" onclick="mcrBack()" aria-label="Retour"><svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2 L2 8 L8 14"/></svg></button>` : mediSVG('contente', {size: 34, anim: 'still'})}<b>${t}</b><button type="button" class="mcr-x" onclick="mcrClose()" aria-label="Fermer">&times;</button></div>`;
  if (MCR.sub == null) return head('Dans ta fiche, j’ai vu…') + `<div class="mcr-ls">${MCR.list.map((x, i) => `<button type="button" class="mcr-r" onclick="mcrSub(${i})"><span class="mcr-pt">${mcrIc(x.k)}</span><span class="mcr-tx"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span><i class="mcr-ch" aria-hidden="true">›</i></button>`).join('')}</div>`;
  const x = MCR.list[MCR.sub], go = MCR_GO[x.k];
  const fig = x.k === 'restent' ? mcrFig(x.a, x.b, x.st) : x.k === 'barre' ? (x.b ? mcrFig(x.a, x.b, mcrStays(x.a, x.b), x.a.name + (x.a.name === x.b.name ? " barré" : ""), x.b.name + (x.a.name === x.b.name ? " simplifié" : "")) : mcrChordRow([{n: x.a.name, sh: x.a.src}])) : x.k === 'capo' ? mcrChordRow(x.sh.map(y => ({n: y.n, sh: mcrShape(y.c).src, up: y.up})), true) : x.k === 'nouveaux' ? mcrChordRow(x.nw.map(y => ({n: y.name, sh: y.src}))) : mcrWaltz();
  const simp = x.k === 'barre' && x.b && !(typeof FB !== 'undefined' && FB.simp) ? `<button type="button" class="mcr-simp" onclick="mcrSimp()">Voir ma fiche sans barré</button>` : '';
  return head(esc(x.t), true) + `<div class="mcr-lesson"><div class="mcr-figw" onclick="mcrReplay()" title="Rejouer">${fig}</div>
    <div class="mcr-say">${mediSVG('contente', {size: 34, anim: 'still'})}<p>${esc(MCR_SAY[x.k](x))}</p></div>${simp}
    <div class="mcr-btns"><button type="button" class="mcr-jeu" onclick="mcrJeu('${x.k}')">${go.jeu[1]}</button><button type="button" class="mcr-mur" onclick="mcrMur('${x.k}')">Le mur complet</button></div></div>`;
}
function mcrRender() { const p = document.querySelector('.mcr-pop'); if (p) p.innerHTML = mcrHTML(); }
function mcrToggle(e) {
  if (e) e.stopPropagation();
  if (MCR.open) { mcrClose(); return; }
  const host = document.querySelector('.mcr-host'); if (!host || !cur) return;
  MCR.list = mcrScan(cur); if (!MCR.list.length) return;
  MCR.open = true; MCR.sub = MCR.list.length === 1 ? 0 : null;
  const p = document.createElement('div'); p.className = 'mcr-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Médi, mini-cours'); p.addEventListener('click', ev => ev.stopPropagation());
  host.appendChild(p); host.classList.add('mcr-open'); mcrRender();
  const f = host.querySelector('.mcr-fab'); if (f) f.setAttribute('aria-expanded', 'true');
}
function mcrClose() {
  MCR.open = false; MCR.sub = null;
  document.querySelectorAll('.mcr-pop').forEach(p => p.remove());
  document.querySelectorAll('.mcr-open').forEach(h => { h.classList.remove('mcr-open'); const f = h.querySelector('.mcr-fab'); if (f) f.setAttribute('aria-expanded', 'false'); });
}
function mcrSub(i) { MCR.sub = i; mcrRender(); }
function mcrBack() { if (MCR.list.length === 1) { mcrClose(); return; } MCR.sub = null; mcrRender(); }
function mcrReplay() { const w = document.querySelector('.mcr-figw'); if (!w) return; const h = w.innerHTML; w.innerHTML = ''; void w.offsetWidth; w.innerHTML = h; }
function mcrSimp() { mcrClose(); if (typeof fsSimpToggle === 'function') fsSimpToggle(); }
// le mini-jeu : le défi du jour (Accords éclair) ou le jeu le plus proche, dans S'entraîner (bêta)
function mcrJeu(k) {
  const g = MCR_GO[k].jeu[0], lv = typeof ENT !== 'undefined' ? ENT.lvl : 1; mcrClose();
  go('ent'); if (typeof rpGameStart !== 'function') return;
  rpGameStart(g, g === 'eclair' ? {lvl: lv + 1, defi: true} : {lvl: lv});
}
function mcrMur(k) { mcrClose(); go('ent'); if (typeof entGo === 'function') { ENT.mur = MCR_GO[k].mur; entGo('dc'); } }

/* ── Médi posé sur le coin de la première partie ── */
function mcrMount() {
  if (!(typeof fsBeta === 'function' && fsBeta()) || !cur) return;
  // 03/12 (choix de Lucas, F1) : Médi est à droite du titre de la fiche (en lecture), plus sur la première partie
  const hd = $('flr-head'), host = hd && hd.offsetParent ? hd : document.querySelector('#sv-parts .pv-block'); if (!host) return;
  document.querySelectorAll('.mcr-fab').forEach(f => { if (!host.contains(f)) f.remove(); });
  document.querySelectorAll('.mcr-host').forEach(h => { if (h !== host) h.classList.remove('mcr-host'); });
  if (host.querySelector('.mcr-fab')) return;
  const n = mcrScan(cur).length; if (!n) return;
  const first = !MCR.seen[cur.id]; MCR.seen[cur.id] = 1;
  host.classList.add('mcr-host');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mcr-fab' + (host === hd ? ' hd' : '') + (first ? ' hi' : ''); b.setAttribute('aria-label', `Médi a repéré ${n} chose${n > 1 ? 's' : ''} dans ta fiche`); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
  b.innerHTML = mediSVG('contente', {size: 40, anim: 'still'}) + `<span class="mcr-n">${n}</span>`;
  b.onclick = mcrToggle;
  host.appendChild(b);
}
(function mcrInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const sv = viewSheet;
  viewSheet = async function (id, k) { mcrClose(); const r = await sv.apply(this, arguments); mcrMount(); return r; };
  document.addEventListener('pointerdown', e => { if (MCR.open && !e.target.closest('.mcr-host')) mcrClose(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && MCR.open) mcrClose(); });
  // d'autres écrans de la fiche (lecture, modifier) peuvent refaire les parties : Médi se repose dessus
  setTimeout(() => ['sv-parts', 'flr-head'].forEach(id => { const pv = $(id); if (pv) new MutationObserver(() => { if (curView === 'sheet') requestAnimationFrame(mcrMount); }).observe(pv, {childList: true}); }));
})();
