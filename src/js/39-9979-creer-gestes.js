/* ═══════ LABO · CRÉER UNE FICHE (bêta, 01/12), SEULEMENT dans la copie du Labo (draft._lab) : les gestes sur un accord, « Saisir à la main » à côté de l'enregistreur, l'éditeur de coups refait ═══════
   Demande de Lucas (après test) : le vrai Créer n'est JAMAIS touché ; dans la copie du Labo, plus de zones en plus sur la page. On touche un accord : sous l'infobulle, les gestes
   (hammer, pull, glissé, tiré, vibrato, comme la maquette 4B https://claude.ai/artifact/Ee7kghbKMxZ7PGBjkku4or) ; un toucher sur un geste
   agrandit l'infobulle avec le manche de l'accord, où l'on pose le départ et l'arrivée. Rangé dans l'accord : ch.emb = [{t, s, a, b, at}]
   (s = corde, 1 = aiguë ; a = case de départ, b = case d'arrivée ; at = quand dans le rythme).
   « Saisir à la main » devient un bouton à droite du bloc « Enregistre ton rythme ». Son éditeur : sans l'onglet Arpège (il est ailleurs),
   sans les rythmes tout faits, avec des étapes et une légende plus visuelles. */
const CG_G = {h: 'Hammer', p: 'Pull', s: 'Glissé', b: 'Tiré', v: 'Vibrato'};
const CG_TIP = {h: 'Pose le doigt d’un coup sec : la note sonne sans regratter.', p: 'Tire le doigt en accrochant la corde : la note d’en dessous sonne.',
  s: 'Garde le doigt appuyé et glisse jusqu’à l’arrivée.', b: 'Pousse la corde vers le haut : la note monte.', v: 'Fais trembler le doigt : la note ondule.'};
const CG_ONE = t => t === 'b' || t === 'v';   // un seul point à poser (la note), pas de départ / arrivée
const CG_AT = [['1', 'Sur le 1'], ['1et', 'Juste après'], ['3', 'Sur le 3'], ['fin', 'À la fin'], ['tout', 'À chaque coup']];
const CG_IC = {   // une icône par geste, au trait (comme les tuiles de la maquette 4B)
  h: '<path d="M15 4v13"/><path d="M10 12l5 5 5-5"/><circle cx="15" cy="24" r="3"/>',
  p: '<circle cx="15" cy="6" r="3"/><path d="M15 26V13"/><path d="M10 18l5-5 5 5"/>',
  s: '<path d="M4 22L24 8"/><path d="M17 8h7v7"/>',
  b: '<path d="M6 26c0-10 6-16 16-17"/><path d="M17 5l5 4-4 5"/>',
  v: '<path d="M3 15c3-6 5-6 8 0s5 6 8 0 5-6 8 0"/>'
};
const cgIc = k => `<svg viewBox="0 0 30 30" aria-hidden="true">${CG_IC[k]}</svg>`;
// 03/12 (Lucas) : le Labo · Créer passe dans le vrai Créer, en bêta (la copie du Labo le garde aussi)
const cgOn = () => !!(draft && (draft._lab || (typeof fsBeta === 'function' && fsBeta())));
const CG = {pi: 0, ci: 0, t: null, s: 0, a: null, b: null, at: '1et'};
const cgCh = () => draft && draft.parts[CG.pi] && draft.parts[CG.pi].chords[CG.ci];
const cgTxt = e => `${CG_G[e.t]} · corde ${e.s}${CG_ONE(e.t) ? ', case ' + e.b : ` · ${e.a} → ${e.b}`}`;

/* ── sous l'infobulle de l'accord : la rangée des gestes, et ceux déjà posés ── */
function cgRowHTML(pi, ci) {
  const ch = draft.parts[pi].chords[ci], E = ch.emb || [];
  return `<div class="cg-row"><span class="cg-l">Embellir</span><div class="cg-tiles">${Object.keys(CG_G).map(k => `<button type="button" class="cg-tile" onclick="cgPick(${pi},${ci},'${k}')">${cgIc(k)}<span>${CG_G[k]}</span></button>`).join('')}</div>
    ${E.length ? `<div class="cg-have">${E.map((e, k) => `<span class="cg-chip">${cgIc(e.t)}${esc(cgTxt(e))}<button type="button" onclick="cgDel(${pi},${ci},${k})" aria-label="Retirer">×</button></span>`).join('')}</div>` : ''}</div>`;
}
function cgDel(pi, ci, k) { const ch = draft.parts[pi].chords[ci]; ch.emb.splice(k, 1); if (!ch.emb.length) delete ch.emb; renderParts(); setTimeout(() => crChordPop(pi, ci), 40); }

/* ── l'infobulle s'agrandit : le manche de l'accord, on pose le départ puis l'arrivée ── */
function cgPick(pi, ci, t) {
  Object.assign(CG, {pi, ci, t, s: 0, a: null, b: null});
  cgRender();
}
function cgRender() {
  const ch = cgCh(); if (!ch) return;
  const one = CG_ONE(CG.t), done = CG.s && CG.b != null && (one || CG.a != null);
  const step = !CG.s ? (one ? 'Touche la note sur le manche.' : 'Touche la case de départ.') : one ? '' : CG.b == null ? 'Puis la case d’arrivée, sur la même corde.' : '';
  const html = `<div class="cg-x">
    <div class="cg-hd"><button type="button" class="cg-back" onclick="crChordPop(${CG.pi},${CG.ci})" aria-label="Revenir à l’accord">‹</button><span class="cg-gi">${cgIc(CG.t)}</span><div><b>${CG_G[CG.t]} sur le ${esc(ch.name || '?')}</b><small>${CG_TIP[CG.t]}</small></div></div>
    <div class="cg-gs">${Object.keys(CG_G).map(k => `<button type="button" class="${k === CG.t ? 'on' : ''}" onclick="cgPick(${CG.pi},${CG.ci},'${k}')" aria-pressed="${k === CG.t}">${cgIc(k)}</button>`).join('')}</div>
    <div class="cg-neck">${cgNeck(ch)}</div>
    <p class="cg-step">${step || (done ? esc(cgTxt(CG)) : '')}</p>
    <div class="cg-at">${CG_AT.map(([v, l]) => `<button type="button" class="${CG.at === v ? 'on' : ''}" onclick="CG.at='${v}';cgRender()">${l}</button>`).join('')}</div>
    <div class="cg-act"><button type="button" class="cg-pl" onclick="cgPlay()" ${done ? '' : 'disabled'} aria-label="Écouter">${FB_PLAYO}</button><button type="button" class="cg-ok" onclick="cgKeep()" ${done ? '' : 'disabled'}>Garder</button></div></div>`;
  fpPopOpen(crChEl(CG.pi, CG.ci), html, 'cg-pop');
}
function cgNeck(ch) {   // le manche vu comme une tab : corde 1 (aiguë) en haut ; les points de l'accord, puis le geste en orange
  const F = ch.frets || [], maxF = Math.max(4, ...F.filter(f => f > 0), CG.a || 0, CG.b || 0) + 1, n = Math.min(12, maxF);
  const W = 320, H = 150, x0 = 36, y0 = 16, dy = 23, dx = (W - x0 - 10) / n, X = f => f === 0 ? x0 - 15 : x0 + (f - .5) * dx, Y = s => y0 + (s - 1) * dy;
  const NM = ['e', 'B', 'G', 'D', 'A', 'E'];
  let g = `<rect x="${x0 - 3}" y="${y0 - 6}" width="4" height="${dy * 5 + 12}" rx="1" class="cg-nut"/>`;
  for (let k = 1; k <= n; k++) g += `<line x1="${x0 + k * dx}" x2="${x0 + k * dx}" y1="${y0 - 6}" y2="${y0 + dy * 5 + 6}" class="cg-fr"/>`;
  [3, 5, 7, 9].filter(k => k <= n).forEach(k => g += `<circle cx="${x0 + (k - .5) * dx}" cy="${y0 + dy * 2.5}" r="3" class="cg-in"/>`);
  for (let s = 1; s <= 6; s++) g += `<line x1="${x0 - 22}" x2="${W - 6}" y1="${Y(s)}" y2="${Y(s)}" class="cg-st${CG.s === s ? ' on' : ''}" style="stroke-width:${.9 + (s - 1) * .3}"/><text x="6" y="${Y(s) + 4}" class="cg-sn">${NM[s - 1]}</text>`;
  F.forEach((f, k) => { const s = 6 - k; if (f > 0) g += `<circle cx="${X(f)}" cy="${Y(s)}" r="8" class="cg-cd"/>`; else if (f === 0) g += `<circle cx="${X(0)}" cy="${Y(s)}" r="5" class="cg-op"/>`; });
  if (CG.s) {
    const y = Y(CG.s);
    if (!CG_ONE(CG.t) && CG.a != null) g += `<circle cx="${X(CG.a)}" cy="${y}" r="9" class="cg-a"/>`;
    if (CG.b != null) {
      if (!CG_ONE(CG.t) && CG.a != null) { const xa = X(CG.a), xb = X(CG.b), up = CG.s === 1 ? 1 : -1;
        g += CG.t === 's' ? `<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" class="cg-ar" stroke-dasharray="4 4"/>` : `<path d="M${xa} ${y + up * 10} Q${(xa + xb) / 2} ${y + up * 28} ${xb} ${y + up * 10}" class="cg-ar"/>`; }
      g += `<circle cx="${X(CG.b)}" cy="${y}" r="10" class="cg-b"/>`;
      if (CG.t === 'b') g += `<path d="M${X(CG.b)} ${y - 12} l0 -12 m-5 5 l5 -5 l5 5" class="cg-ar"/>`;
      if (CG.t === 'v') g += `<path d="M${X(CG.b) - 14} ${y - 16} q4 -6 7 0 t7 0 t7 0 t7 0" class="cg-ar"/>`;
    }
  }
  /* les zones à toucher : chaque case de chaque corde */
  for (let s = 1; s <= 6; s++) for (let f = 0; f <= n; f++) g += `<rect x="${f === 0 ? x0 - 30 : x0 + (f - 1) * dx}" y="${Y(s) - dy / 2}" width="${f === 0 ? 30 : dx}" height="${dy}" class="cg-hit" onclick="cgTap(${s},${f})"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Le manche du ${esc(ch.name || 'l’accord')} : touche une case">${g}</svg>`;
}
function cgTap(s, f) {
  if (CG_ONE(CG.t)) { CG.s = s; CG.b = f; CG.a = f; }
  else if (!CG.s || CG.s !== s || CG.b != null) { CG.s = s; CG.a = f; CG.b = null; }   // une nouvelle corde, ou on recommence
  else if (f === CG.a) return;
  else CG.b = f;
  cgRender();
  if (CG.b != null) cgPlay();
}
function cgPlay() {   // l'accord, puis le geste sur sa corde
  const ch = cgCh(); if (!ch || !CG.s || CG.b == null) return;
  const capo = draft.capo || 0, ac = audio(); if (ac.state === 'suspended') ac.resume();
  const t = ac.currentTime + .05, si = 6 - CG.s, a = CG.a == null ? CG.b : CG.a;
  try { strumChord(ch, capo, 'D', t, 1); } catch (e) {}
  const t2 = t + .5;
  if (CG.t === 'v') { for (let k = 0; k < 6; k++) pluck(fretFreq(si, CG.b, capo) * (k % 2 ? 1.012 : .992), t2 + k * .09, .25, .1); return; }
  if (CG.t === 'b') { pluck(fretFreq(si, CG.b, capo), t2, .3, .2); pluck(fretFreq(si, CG.b + 2, capo), t2 + .2, .7, .18); return; }
  pluck(fretFreq(si, a, capo), t2, .35, .22);
  if (CG.t === 's') { const d = CG.b > a ? 1 : -1; for (let f = a + d; f !== CG.b; f += d) pluck(fretFreq(si, f, capo), t2 + .06 * Math.abs(f - a), .1, .05); }
  pluck(fretFreq(si, CG.b, capo), t2 + (CG.t === 's' ? .06 * Math.abs(CG.b - a) + .04 : .18), .7, .16);
}
function cgKeep() {
  const ch = cgCh(); if (!ch || !CG.s || CG.b == null) return;
  ch.emb = ch.emb || []; ch.emb.push({t: CG.t, s: CG.s, a: CG_ONE(CG.t) ? CG.b : CG.a, b: CG.b, at: CG.at});
  const {pi, ci} = CG; renderParts(); setTimeout(() => crChordPop(pi, ci), 40);
  toast(`${CG_G[CG.t]} gardé sur le ${ch.name || 'l’accord'}.`);
}

/* ── « Saisir à la main » : un bouton à part, à droite du bloc « Enregistre ton rythme » ── */
const CG_HAND = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 26V8"/><path d="M4 12l4-4 4 4"/><path d="M19 4v18"/><path d="M15 18l4 4 4-4"/></svg>';
function cgDecorate() {
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const pi = +card.dataset.i, p = draft && draft.parts[pi]; if (!p) return;
    card.querySelectorAll('.cr-rh .ed-alt').forEach(e => e.remove());   // l'ancienne rangée « Saisir à la main · Arpège »
    const tk = card.querySelector('.cr-rh .fp-tk');
    if (tk && pWay(p) === 'none' && !tk.querySelector('.cg-hand')) {
      tk.classList.add('cg-tk');
      tk.insertAdjacentHTML('beforeend', `<button type="button" class="cg-hand" onclick="weOpen('draft',${pi})">${CG_HAND}<span>Saisir à la main</span></button>`);
    }
    (p.chords || []).forEach((c, ci) => { const el = crChEl(pi, ci); if (el && c.emb && c.emb.length && !el.querySelector('.cg-dot')) el.insertAdjacentHTML('beforeend', '<span class="cg-dot" aria-hidden="true"></span>'); });
  });
}

/* ── l'éditeur des coups (bêta) : plus d'Arpège en onglet, plus de rythmes tout faits, des étapes visuelles ── */
const CG_TOOLS = {coup: ['Coup', 'bas ou haut'], fort: ['Fort', 'accentué'], etouffe: ['Claqué', 'cordes étouffées'], gomme: ['Gomme', 'effacer']};
function cgWeDress() {
  const sh = $('we-sheet'); if (!sh || !we) return;
  const seg = sh.querySelector('.we-seg'); if (seg) seg.outerHTML = `<h2 class="cg-wt">${we.kind === 'arp' ? 'L’arpège' : 'Le rythme'} à la main</h2>`;
  if (we.kind !== 'rh') return;
  sh.querySelectorAll('.we-chips').forEach(e => e.remove());
  const secs = sh.querySelectorAll('.we-sec');
  if (secs[0]) secs[0].outerHTML = `<div class="cg-sec"><i>1</i>Pose tes coups</div>
    <div class="cg-leg"><span>${rhArrow('D', 1)}vers le bas</span><span>${rhArrow('U', 1)}vers le haut</span><span>${rhArrow('X', 1)}claqué</span><span><i class="cg-nd"></i>rien</span></div>`;
  const tools = sh.querySelector('.we-tools');
  if (tools) {
    tools.insertAdjacentHTML('beforebegin', '<div class="cg-sec"><i>2</i>Ton pinceau</div>');
    tools.querySelectorAll('.we-tool').forEach((b, j) => { const k = WE_TOOLS[j] && WE_TOOLS[j][0], T = CG_TOOLS[k]; if (!T) return; const ic = b.querySelector('span'); b.innerHTML = `${ic ? ic.outerHTML : ''}<b>${T[0]}</b><small>${T[1]}</small>`; });
  }
  const play = sh.querySelector('.we-play'); if (play) play.insertAdjacentHTML('beforebegin', '<div class="cg-sec"><i>3</i>Écoute et règle le tempo</div>');
  const m = sh.querySelector('.we-medi p, .we-medi .mb-t'); if (m && !we.heard) m.textContent = 'Touche une case : bas, puis haut, puis rien. Glisse le doigt pour en poser plusieurs.';
}

/* ── branchements (bêta, Créer seulement) ── */
(function cgInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const _pop = crChordPop; crChordPop = function (pi, ci) {
    const r = _pop.apply(this, arguments);
    try { if (cgOn() && curView === 'ed') { const p = $('fp-pop'); if (p && !p.querySelector('.cg-row')) p.insertAdjacentHTML('beforeend', cgRowHTML(pi, ci)); } } catch (e) {}
    return r;
  };
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { if (cgOn()) cgDecorate(); } catch (e) {} return r; };   // openEditor dessine les parties avant d'ouvrir la vue
  const _we = weRender; weRender = function () { const r = _we.apply(this, arguments); try { const w = $('we'); if (w) w.classList.toggle('cg-we', !!(we && we.ctx === 'draft' && cgOn())); if (we && we.ctx === 'draft' && cgOn()) cgWeDress(); } catch (e) {} return r; };
})();
