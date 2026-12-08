/* ═══════ Créer (pour tout le monde, 08/12, trois maquettes validées par Lucas : 17A, 18A, 19A) ═══════
   Maquettes : 17A Accords / Arpège sur le ruban de la partie, 18A un geste sur une seule corde, 19A la tablature en loupe.
   - 17A : l'interrupteur Accords / Arpège n'est plus une grosse rangée : une petite pilule à droite du nom de la partie
     (même ligne), Médi glisse sur le choix. Même comportement (`cpaSw` / `cpaWay`, `p.arpm`, une partie qui a déjà des accords
     ne passe plus en Arpège).
   - 18A : un geste (hammer, pull, glissé, tiré, vibrato) sur UNE corde : on touche la case d'arrivée, la corde est choisie, le départ
     vient de la note de l'accord sur cette corde (− / + s'il est différent). Le manche reprend le dessin de l'arpège (six cordes,
     colonnes, tuiles : classes `rf-grid` de 39-9998). Rangé comme avant : ch.emb = [{t, s, a, b, at}].
   - 19A : une partie en arpège (p.arpm) = une longue tablature (la loupe) de la hauteur des cartes, qu'on fait défiler ; au-dessus,
     tout l'arpège en petit avec un cadre orange qu'on glisse. Les arpèges de la partie (accords `rf`) sont mis bout à bout ;
     toucher la tablature ouvre les notes de celui qu'on touche (écran de 39-9998). Médi propose de découper en accords (39-999993). */

/* ── 17A : la pilule sur le ruban ── */
const ARB_IAC = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="14" rx="2"/><path d="M8 3v14M12 3v14M4 8h12M4 12.5h12"/></svg>';
const ARB_IAR = '<svg width="24" height="18" viewBox="0 0 46 34" aria-hidden="true"><path d="M2 3H44M2 8.6H44M2 14.2H44M2 19.8H44M2 25.4H44M2 31H44" opacity=".55"/><g fill="currentColor" stroke="none"><circle cx="7" cy="31" r="3.4"/><circle cx="15" cy="19.8" r="3.4"/><circle cx="23" cy="14.2" r="3.4"/><circle cx="31" cy="8.6" r="3.4"/><circle cx="39" cy="14.2" r="3.4"/></g></svg>';
cpaWayHTML = function (p, i) {
  const a = cpmArp(p), lock = !a && rfaHasCh(p);   // une partie qui a déjà des accords ne passe plus en arpège
  return `<div class="arb-sw${lock ? ' lock' : ''}" data-on="${a ? 1 : 0}" role="radiogroup" aria-label="La partie se joue en accords ou en arpège">
    <span class="th" aria-hidden="true">${mediSVG('neutre', {size: 24, anim: 'blink'})}</span>
    <button type="button" role="radio" aria-checked="${!a}" class="ac" onclick="cpaSw(${i},'rh',this)">${ARB_IAC}<b>Accords</b></button>
    <button type="button" role="radio" aria-checked="${a}" class="ap"${lock ? ' aria-disabled="true"' : ''} onclick="cpaSw(${i},'arp',this)">${ARB_IAR}<b>Arpège</b></button></div>`;
};
cpaSw = function (i, w, b) {
  const p = draft && draft.parts[i], sw = b && b.closest('.arb-sw'); if (!p || !sw || (w === 'arp') === cpmArp(p)) return;
  if (w === 'arp' && rfaHasCh(p)) { toast('Cette partie a déjà des accords. Pour un arpège, ajoute une autre partie.'); return; }
  sw.dataset.on = w === 'arp' ? 1 : 0;
  const m = sw.querySelector('.medi'); if (m) { m.classList.remove('arb-hop'); void m.getBoundingClientRect(); m.classList.add('arb-hop'); }
  sw.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
  setTimeout(() => cpaWay(i, w), 460);   // Médi glisse d'abord, puis la partie change
};

/* ── 19A : la loupe ── */
const ARB = {sc: {}, fresh: null};   // sc : où en est la loupe de chaque partie ; fresh : la partie qui vient d'être découpée
const ARB_SW = 22, ARB_PAD = 24, ARB_H = 150, ARB_TY = r => 30 + r * 19;   // r : 0 = corde 1 (aiguë) … 5 = corde 6
const arbOn = p => !!(p && p.arpm && p.way !== 'arp' && !p.collapsed);
// les arpèges de la partie, mis bout à bout
function arbSegs(p) {
  const segs = []; let x = ARB_PAD, m = 1;
  (p.chords || []).forEach((c, ci) => {
    if (!rfIs(c)) return;
    const S = rfSpm(c), n = Math.max(1, Math.ceil(((c.arpN || []).length || S) / S)) * S;
    segs.push({c, ci, S, n, x0: x, m0: m}); x += n * ARB_SW; m += n / S;
  });
  return {segs, TW: x + ARB_PAD};
}
function arbTabSVG(L, cut) {
  const {segs, TW} = L, many = segs.length > 1;
  let s = `<svg class="arb-tab${cut ? ' cutd' : ''}" width="${TW}" height="${ARB_H}" viewBox="0 0 ${TW} ${ARB_H}" aria-hidden="true"><g class="l">`;
  for (let r = 0; r < 6; r++) s += `<path d="M8 ${ARB_TY(r)}H${TW - 8}"/>`;
  s += '</g>';
  segs.forEach((g, gi) => {
    const ms = g.n / g.S;
    for (let k = 0; k <= ms; k++) {
      const x = g.x0 + k * g.S * ARB_SW;
      s += `<path class="bar" d="M${x} ${ARB_TY(0)}V${ARB_TY(5)}"/>`;
      if (k < ms) s += `<text class="mn" x="${x + 4}" y="13">${g.m0 + k}</text>`;
    }
    (g.c.arpN || []).forEach((st, k) => (st || []).forEach(o => {
      const cx = g.x0 + (k + .5) * ARB_SW, cy = ARB_TY(5 - o.s);
      s += `<rect class="nb" x="${cx - 7}" y="${cy - 7}" width="14" height="14" rx="4"/><text class="nt" x="${cx}" y="${cy + 4}">${o.f}</text>`;
    }));
    if (many) {
      if (gi) s += `<path class="cutl" d="M${g.x0} 18V${ARB_TY(5) + 12}"/>`;
      s += `<text class="cuttx" x="${g.x0 + g.n * ARB_SW / 2}" y="${ARB_TY(5) + 20}">${esc(g.c.name || 'Arpège')}</text>`;
    }
  });
  return s + '</svg>';
}
// tout l'arpège en petit
function arbMiniSVG(L, w) {
  const k = w / L.TW; let s = `<svg viewBox="0 0 ${w} 30" aria-hidden="true">`;
  L.segs.forEach(g => {
    for (let j = 1; j < g.n / g.S; j++) { const x = (g.x0 + j * g.S * ARB_SW) * k; s += `<path class="bar" d="M${x} 2V28"/>`; }
    (g.c.arpN || []).forEach((st, i) => (st || []).forEach(o => { s += `<rect class="d" x="${(g.x0 + (i + .5) * ARB_SW) * k - 1.2}" y="${4 + (5 - o.s) * 4}" width="2.4" height="2.4" rx="1"/>`; }));
  });
  return s + '</svg>';
}
function arbSayHTML(i, g, runs) {
  const ns = runs.map(r => esc(r.n)).join(', ');
  return `<div class="arb-say">${mediBulle('contente', `J’ai lu ta tablature : je crois entendre ${runs.length} accords (${ns}). Je découpe ?`, {size: 32, anim: 'blink'})}
    <div class="arb-bt"><button type="button" onclick="arbNo(${i},${g.ci})">Laisser</button><button type="button" class="or" onclick="arbCut(${i},${g.ci})">Découper</button></div></div>`;
}
function arbNo(i, ci) { const c = draft.parts[i] && draft.parts[i].chords[ci]; if (c) RFA.no = rfaSig(c); renderParts(); }
function arbCut(i, ci) { const p = draft.parts[i]; if (!p) return; ARB.fresh = p.id; ARB.sc[p.id] = 0; RF.pi = i; RF.ci = ci; rfaCut(); }
function arbDecorate() {
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i];
    // 17A : la pilule va sur la ligne du nom (une seule par carte)
    const sws = card.querySelectorAll('.arb-sw'), h = card.querySelector('.pc-h');
    sws.forEach((sw, k) => { if (k || !h) { if (k) sw.remove(); return; } if (sw.parentNode !== h) h.appendChild(sw); h.classList.add('arb-rib'); });
    if (!h && sws[0]) sws[0].classList.add('alone');
    // 19A : la loupe
    if (!arbOn(p) || card.querySelector('.arb-wrap')) return;
    const L = arbSegs(p), pb = card.querySelector('.pc-b'); if (!L.segs.length || !pb) return;
    const empty = !L.segs.some(g => rfHas(g.c)), fresh = ARB.fresh === p.id;
    let say = '';
    for (const g of L.segs) { const runs = rfaRuns(g.c); if (runs && RFA.no !== rfaSig(g.c)) { say = arbSayHTML(i, g, runs); break; } }
    pb.insertAdjacentHTML('afterbegin', `<div class="arb-wrap"><div class="arb-mini" aria-hidden="true"><div class="win"></div></div>
      <div class="arb-lpw"><div class="arb-lp" role="button" tabindex="0" aria-label="La tablature de l’arpège : fais défiler pour te déplacer, touche pour écrire les notes">${arbTabSVG(L, !fresh)}</div>${empty ? '<span class="arb-hint">Touche pour écrire ton arpège</span>' : ''}</div>${say}</div>`);
    const ch = pb.querySelector('.ed-chs'); if (ch) ch.classList.toggle('arb-solo', L.segs.length === 1);
    if (fresh) { ARB.fresh = null; requestAnimationFrame(() => requestAnimationFrame(() => { const t = card.querySelector('.arb-tab'); if (t) t.classList.add('cutd'); })); }
    arbWire(card, i, p, L);
  });
}
function arbWire(card, pi, p, L) {
  const lp = card.querySelector('.arb-lp'), mi = card.querySelector('.arb-mini'), win = card.querySelector('.arb-mini .win'); if (!lp || !mi) return;
  let ready = false;
  const paint = () => {
    const w = mi.clientWidth; if (!w || !lp.clientWidth) return;
    if (!ready) { ready = true; lp.scrollLeft = ARB.sc[p.id] || 0; }
    if (mi._w !== w) { mi._w = w; const o = mi.querySelector('svg'); if (o) o.remove(); mi.insertAdjacentHTML('afterbegin', arbMiniSVG(L, w)); }
    win.style.width = Math.min(w, lp.clientWidth / L.TW * w) + 'px'; win.style.left = (lp.scrollLeft / L.TW * w) + 'px';
  };
  lp.addEventListener('scroll', () => { if (ready) ARB.sc[p.id] = lp.scrollLeft; paint(); }, {passive: true});
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(paint).observe(mi);
  requestAnimationFrame(paint);
  const seek = ev => { const r = mi.getBoundingClientRect(); lp.scrollLeft = (ev.clientX - r.left) / r.width * L.TW - lp.clientWidth / 2; };
  mi.addEventListener('pointerdown', ev => { try { mi.setPointerCapture(ev.pointerId); } catch (e) {} seek(ev); mi.onpointermove = seek; });
  const stop = () => { mi.onpointermove = null; };
  mi.addEventListener('pointerup', stop); mi.addEventListener('pointercancel', stop);
  // toucher la tablature : les notes de l'arpège touché
  const open = x => {
    const g = L.segs.find(g => x < g.x0 + g.n * ARB_SW) || L.segs[L.segs.length - 1], k = Math.max(0, Math.min(g.n - 1, Math.floor((x - g.x0) / ARB_SW)));
    rfOpen(pi, g.ci);
    requestAnimationFrame(() => { const gw = document.querySelector('#rf-sh .rf-gw'); if (gw) gw.scrollLeft = Math.max(0, 22 + k * 38 - gw.clientWidth / 2); });
  };
  lp.addEventListener('click', ev => open(ev.clientX - lp.getBoundingClientRect().left + lp.scrollLeft));
  lp.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(lp.scrollLeft); } });
}
{ const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { arbDecorate(); } catch (e) {} return r; }; }

/* ── 18A : un geste sur une seule corde ── */
const ARB_SN = ['', 'Mi aigu', 'Si', 'Sol', 'Ré', 'La', 'Mi grave'];
// le départ : la note de l'accord sur cette corde (une corde non jouée ou à vide : case 0)
const arbStart = (ch, s) => { const f = ((ch && ch.frets) || [])[6 - s]; return f > 0 ? f : 0; };
const arbBad = () => !CG_ONE(CG.t) && (CG.a === CG.b || (CG.t === 'h' && CG.b < CG.a) || (CG.t === 'p' && CG.b > CG.a));
function arbMsg() {
  const one = CG_ONE(CG.t);
  if (!CG.s || CG.b == null) return [one ? 'Touche la note.' : 'Touche la case où ton doigt arrive.', 0];
  if (arbBad()) return [CG.t === 'h' ? 'Un hammer monte : choisis une case plus haute.' : CG.t === 'p' ? 'Un pull descend : choisis une case plus basse.' : 'Choisis une autre case que le départ.', 0];
  return [one ? `${CG_G[CG.t]} sur la corde ${ARB_SN[CG.s]}, case ${CG.b}` : `${CG_G[CG.t]} sur la corde ${ARB_SN[CG.s]} : ${CG.a} → ${CG.b}`, 1];
}
// le manche, dessiné comme l'arpège : six cordes, une colonne par case, des tuiles
cgNeck = function (ch) {
  const F = ch.frets || [], one = CG_ONE(CG.t), sel = CG.s;
  const n = Math.min(12, Math.max(5, ...F, CG.a || 0, CG.b || 0)), W = 320, ox = 24, gx = (W - ox - 4) / (n + 1), gy = 34, oy = 18, H = oy + 5 * gy + 30;
  const X = f => ox + (f + .5) * gx, Y = s => oy + (s - 1) * gy, dim = s => sel && sel !== s ? ' opacity=".3"' : '';
  const up = sel === 1 ? 1 : -1;
  let g = '';
  for (let f = 0; f <= n; f++) g += `<rect x="${ox + f * gx + 2}" y="4" width="${gx - 4}" height="${5 * gy + 28}" rx="9" class="col${CG.b === f ? ' on' : ''}"/>`;
  for (let s = 1; s <= 6; s++) g += `<line x1="${ox}" y1="${Y(s)}" x2="${W - 4}" y2="${Y(s)}" class="str" stroke-width="${(1 + (s - 1) * .3).toFixed(2)}"${dim(s)}/><text x="${ox - 12}" y="${Y(s) + 4}" class="sn"${dim(s)}>${s}</text>`;
  for (let f = 0; f <= n; f++) g += `<text x="${X(f)}" y="${H - 6}" class="ct">${f}</text>`;
  F.forEach((f, k) => {   // les notes de l'accord
    const s = 6 - k; if (f < 0) { g += `<text x="${X(0)}" y="${Y(s) + 5}" class="arb-x"${dim(s)}>×</text>`; return; }
    g += `<rect x="${X(f) - 13}" y="${Y(s) - 12}" width="26" height="24" rx="8" class="cn"${dim(s)}/><text x="${X(f)}" y="${Y(s) + 5}" class="cf"${dim(s)}>${f}</text>`;
  });
  if (sel && CG.b != null) {
    const y = Y(sel), xa = X(CG.a), xb = X(CG.b);
    if (!one && CG.a != null && CG.a !== CG.b) {
      g += `<rect x="${xa - 16}" y="${y - 15}" width="32" height="30" rx="10" class="arb-ring"/>`;
      const d = xb > xa ? 1 : -1, mid = (xa + xb) / 2;
      g += CG.t === 's' ? `<line x1="${xa + d * 16}" y1="${y}" x2="${xb - d * 16}" y2="${y}" class="arb-ar" stroke-dasharray="4 4"/>`
        : `<path d="M${xa + d * 8} ${y + up * 14}Q${mid} ${y + up * 32} ${xb - d * 8} ${y + up * 14}" class="arb-ar"/>`;
    }
    g += `<rect x="${xb - 13}" y="${y - 12}" width="26" height="24" rx="8" class="nt"/><text x="${xb}" y="${y + 5}" class="nf">${CG.b}</text>`;
    const top = sel > 1;   // sur la corde 1 il n'y a pas de place au-dessus : le signe se pose à droite de la tuile
    const sd = xb + 46 > W ? -1 : 1;   // et à gauche s'il n'y a plus de place à droite
    if (CG.t === 'b') g += top ? `<path d="M${xb} ${y - 14}v-12m-5 5l5-5l5 5" class="arb-ar"/>` : `<path d="M${xb + sd * 22} ${y + 9}v-16m-5 5l5-5l5 5" class="arb-ar"/>`;
    if (CG.t === 'v') g += top ? `<path d="M${xb - 14} ${y - 18}q4-6 7 0t7 0t7 0t7 0" class="arb-ar"/>` : `<path d="M${sd > 0 ? xb + 16 : xb - 44} ${y}q4-6 7 0t7 0t7 0" class="arb-ar"/>`;
  }
  for (let s = 1; s <= 6; s++) for (let f = 0; f <= n; f++) g += `<rect class="hit" x="${ox + f * gx}" y="${Y(s) - gy / 2}" width="${gx}" height="${gy}" fill="transparent" onclick="cgTap(${s},${f})"/>`;
  return `<svg class="rf-grid arb-nk" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Le manche du ${esc(ch.name || 'l’accord')} : touche la case où ton doigt arrive">${g}</svg>`;
};
// un seul toucher : la case d'arrivée ; la corde est choisie, le départ vient de l'accord
cgTap = function (s, f) {
  const ch = cgCh(); if (!ch) return;
  CG.s = s; CG.b = f; CG.a = CG_ONE(CG.t) ? f : arbStart(ch, s);
  cgRender();
};
function arbPm(k, d) {
  if (!CG.s) return;
  const v = Math.max(0, Math.min(12, (CG[k] == null ? 0 : CG[k]) + d));
  CG[k] = v; if (CG_ONE(CG.t)) CG.a = CG.b = v;
  cgRender();
}
{ const _p = cgPick; cgPick = function (pi, ci, t) {
  const inPop = !!document.querySelector('#fp-pop .cg-x'), prev = {s: CG.s, b: CG.b, same: CG.pi === pi && CG.ci === ci};
  const r = _p.apply(this, arguments);
  if (inPop && prev.same && prev.s && prev.b != null) {   // changer de geste garde la corde et la case touchées
    const ch = cgCh(); CG.s = prev.s; CG.b = prev.b;
    CG.a = CG_ONE(t) ? prev.b : arbStart(ch, prev.s);
    cgRender();
  }
  return r;
}; }
{ const _r = cgRender; cgRender = function () {
  const r = _r.apply(this, arguments);
  try {
    const x = document.querySelector('#fp-pop .cg-x'), st = x && x.querySelector('.cg-step'); if (!x || !st) return r;
    const [m, ok] = arbMsg(), one = CG_ONE(CG.t);
    st.className = 'cg-step arb-step' + (ok ? ' ok' : '');
    st.innerHTML = (ok ? mediSVG('contente', {size: 24, anim: 'still'}).replace('a-still', 'a-still poke') : '') + `<span>${esc(m)}</span>`;
    if (CG.s && CG.b != null) {
      const grp = (lb, k) => `<span class="g"><i>${lb}</i><button type="button" onclick="arbPm('${k}',-1)" aria-label="${lb} : une case de moins">−</button><em>${CG[k]}</em><button type="button" onclick="arbPm('${k}',1)" aria-label="${lb} : une case de plus">+</button></span>`;
      st.insertAdjacentHTML('afterend', `<div class="arb-rg">${one ? grp('Case', 'b') : grp('Départ', 'a') + grp('Arrivée', 'b')}</div>`);
    }
    const kp = x.querySelector('.cg-ok'); if (kp) kp.disabled = !ok;
    if (typeof fpPlace === 'function') fpPlace();
  } catch (e) {}
  return r;
}; }
{ const _k = cgKeep; cgKeep = function () { if (!arbMsg()[1]) return; return _k.apply(this, arguments); }; }
