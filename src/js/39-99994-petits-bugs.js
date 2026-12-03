/* ═══════ PETITES CORRECTIONS (bêta, 03/12, demandes de Lucas) ═══════
   1. La fiche en lecture suit « Cale tes accords » (p.cal) : sur la prise, chaque accord est posé à son endroit sur le cadre ;
      sur les flèches, le rythme est coupé en blocs, un par accord, là où on les a calés.
   2. Créer : avec un rythme saisi à la main, « Enregistrer mon rythme » redevient le gros bloc (pointillés, Médi au rond rouge) :
      le rythme, on a toujours envie de l'enregistrer.
   3. L'infobulle d'un accord : une case « Arpège » parmi les embellissements (l'accord est égrené, les notes une à une : ch.eg),
      « Modifier l'accord » entre le nom et la poubelle, et une poubelle refaite.
   4. L'onglet Coffre : le coffre aux yeux de Médi (C4, https://claude.ai/artifact/86GjYWs2QUuZ8vrCeGztkT). */
const pbOn = () => typeof fsBeta === 'function' && fsBeta();
const pbNm = c => esc(((typeof FB !== 'undefined' && FB.simp && typeof fsSimp === 'function') ? fsSimp(c) : c).name || '?');

/* ── 1. les accords calés, dans la fiche ── */
function pbCal(p, k) {   // les accords posés (k = 'snd' sur la prise, 'arw' sur les flèches), triés
  if (!p || !p.cal || p.cal.k !== k || !p.cal.pts) return null;
  const pts = p.cal.pts.filter(o => p.chords[o.c] && p.chords[o.c].name).slice().sort((a, b) => a.x - b.x);
  return pts.length ? pts : null;
}
function pbSplitArrows(p, rh, pts) {   // le rythme coupé en blocs : chaque accord calé commence un bloc
  const t = document.createElement('template'); t.innerHTML = flrCells(rh);
  const nodes = [...t.content.childNodes], n = nodes.filter(x => x.classList && x.classList.contains('cell')).length; if (!n) return '';
  const at = pts.map(o => ({c: p.chords[o.c], a: o.a != null ? o.a : Math.min(n - 1, Math.round(o.x * n))})).filter((o, j, l) => !l.slice(0, j).some(q => q.a === o.a));
  const seg = []; let cur = {c: null, h: '', n: 0}, k = 0;
  if (!at.length || at[0].a > 0) seg.push(cur); else cur = null;
  nodes.forEach(x => {
    const isCell = x.classList && x.classList.contains('cell');
    if (!isCell) return;   // les séparations de mesure : les blocs les remplacent
    const pin = at.find(o => o.a === k); if (pin) { cur = {c: pin.c, h: '', n: 0}; seg.push(cur); }
    k++; cur.n++; cur.h += x.outerHTML;
  });
  return `<div class="pb-cal">${seg.filter(s => s.n).map(s => `<div class="flr-ab pb-seg${s.c && s.c.rf ? ' rf' : ''}" style="flex:${s.n} 1 0">${s.c ? `<span class="cl">${pbNm(s.c)}</span>` : ''}<span class="band">${s.h}</span></div>`).join('')}</div>`;
}
function pbInit1() {
  const _a = flrAltHTML; flrAltHTML = function (p) {
    const h = _a.apply(this, arguments);
    try {
      if (!p || pWay(p) === 'arp') return h;
      const hand = pWay(p) === 'rh', pts = hand && !p.rec ? pbCal(p, 'arw') : p.rec ? pbCal(p, 'snd') : null; if (!pts) return h;
      const rh = hand ? p.rhythm : (p.rec && typeof FB_TKRH !== 'undefined' ? FB_TKRH[fbTkKey(p.rec)] : null);
      if (!rh) return h;
      // sur les flèches d'une prise, la position (0..1) devient une flèche ; à la main, c'est la flèche choisie
      return pbSplitArrows(p, rh, hand && !p.rec ? pts : pts.map(o => ({c: o.c, x: o.x}))) || h;
    } catch (e) { return h; }
  };
  const _w = flrWayHTML; flrWayHTML = function (p, i) {
    const h = _w.apply(this, arguments);
    try {
      const pts = p && p.rec ? pbCal(p, 'snd') : null; if (!pts || !h) return h;
      const pins = `<span class="pb-pins" aria-hidden="true">${pts.map(o => `<b class="${p.chords[o.c].rf ? 'rf' : ''}" style="left:${(o.x * 100).toFixed(2)}%">${pbNm(p.chords[o.c])}</b>`).join('')}</span>`;
      const h2 = h.replace(/<span class="flr-cl">[\s\S]*?<\/span>/, pins);
      return h2.includes('pb-pins') ? h2 : h2.replace('<span class="flr-band"></span>', pins + '<span class="flr-band"></span>');
    } catch (e) { return h; }
  };
}

/* ── 2. le gros « Enregistrer mon rythme » sous un rythme saisi à la main ── */
const PB_H = [.35, .6, .85, .5, .95, .45, .7, 1, .55, .4, .85, .6, .35, .9, .5, .75, .45, .65, .95, .5, .4, .8];
function pbRecBig() {
  document.querySelectorAll('#parts-ed .crl-row .crl-l').forEach(b => {
    if (!/enregistrer/i.test(b.textContent)) return;
    const i = +((b.getAttribute('onclick') || '').match(/,(\d+)\)/) || [])[1]; if (isNaN(i)) return;
    const row = b.closest('.crl-row'); if (!row || row.previousElementSibling && row.previousElementSibling.classList.contains('pb-rec')) return;
    row.insertAdjacentHTML('beforebegin', `<button type="button" class="pb-rec lb4" onclick="fpRec('rh',this.querySelector('.lb4-go'),${i})" aria-label="Enregistrer mon rythme"><span class="lb4-fr"><span class="lb4-bd">${PB_H.map(h => `<i style="--h:${h}"></i>`).join('')}</span><span class="lb4-go">${mediSVG('neutre', {size: 34, anim: 'blink'})}<i class="rd"></i></span></span></button>`);
    b.textContent = 'Enregistrer mon rythme'; b.className = 'lb4-lb pb-lb';
  });
}

/* ── 3. l'infobulle d'un accord ── */
const PB_ARP_IC = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 25h22M4 19h22M4 13h22M4 7h22" style="stroke:var(--card3);stroke-width:1.4"/><circle cx="8" cy="25" r="2.6" style="fill:var(--gold);stroke:none"/><circle cx="15" cy="19" r="2.6" style="fill:var(--gold);stroke:none"/><circle cx="22" cy="13" r="2.6" style="fill:var(--gold);stroke:none"/></svg>';
const PB_PEN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.6 3.6l3.8 3.8-9.2 9.2H3.4v-3.8z"/><path d="M10.6 5.6l3.8 3.8"/></svg>';
const PB_BIN = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.6h13"/><path d="M8 5.4V4.2c0-.7.5-1.2 1.2-1.2h1.6c.7 0 1.2.5 1.2 1.2v1.2"/><path d="M5 5.8l.8 9.6c.1 1 .9 1.6 1.8 1.6h4.8c.9 0 1.7-.7 1.8-1.6l.8-9.6"/><path d="M8.6 9v4.6M11.4 9v4.6"/></svg>';
function pbPop(pi, ci) {
  const pop = $('fp-pop'), ch = draft && draft.parts[pi] && draft.parts[pi].chords[ci]; if (!pop || !ch || ch.rf || pop.classList.contains('pb-pop')) return;
  if (!pop.classList.contains('lb3-pop')) return;
  pop.classList.add('pb-pop');
  // « Modifier l'accord » entre le nom (et Médi qui le joue) et la poubelle
  const big = pop.querySelector('.lb3-mod'); if (big) big.remove();
  const acts = pop.querySelector('.fp-ph .fp-acts');
  if (acts) acts.insertAdjacentHTML('beforebegin', `<button type="button" class="pb-mod" onclick="cmaOpen(${pi},${ci})">${PB_PEN}<span>Modifier l’accord</span></button>`);
  const del = pop.querySelector('.fp-ph .fp-act.del'); if (del) { del.innerHTML = PB_BIN; del.classList.add('pb-del'); }
  // la case Arpège, avec les embellissements
  const tiles = pop.querySelector('.cg-tiles');
  if (tiles) tiles.insertAdjacentHTML('beforeend', `<button type="button" class="cg-tile pb-arp${ch.eg ? ' on' : ''}" aria-pressed="${!!ch.eg}" onclick="pbArp(${pi},${ci})">${PB_ARP_IC}<span>Arpège</span><small>${ch.eg ? 'Égrené : les notes une à une' : 'Égrener les notes'}</small></button>`);
  if (ch.eg) {
    let have = pop.querySelector('.cg-have'); if (!have) { pop.querySelector('.cg-row').insertAdjacentHTML('beforeend', '<div class="cg-have"></div>'); have = pop.querySelector('.cg-have'); }
    have.insertAdjacentHTML('afterbegin', `<span class="cg-chip">${PB_ARP_IC}Arpège · les notes une à une<button type="button" onclick="pbArp(${pi},${ci})" aria-label="Retirer">×</button></span>`);
  }
}
function pbArp(pi, ci) {
  const ch = draft.parts[pi] && draft.parts[pi].chords[ci]; if (!ch) return;
  if (ch.eg) delete ch.eg; else ch.eg = 1;
  renderParts(); setTimeout(() => crChordPop(pi, ci), 40);
}
function pbEgMark() {   // un petit escalier orange sur l'accord égrené
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const p = draft && draft.parts[+card.dataset.i]; if (!p) return;
    p.chords.forEach((c, ci) => {
      const el = crChEl(+card.dataset.i, ci); if (!el) return;
      const m = el.querySelector('.pb-egi'); if (!c.eg) { if (m) m.remove(); return; }
      if (!m) el.insertAdjacentHTML('beforeend', `<span class="pb-egi" aria-label="égrené">${PB_ARP_IC}</span>`);
    });
  });
}

/* ── 4. l'onglet Coffre : C4, le coffre aux yeux de Médi ── */
const PB_BODY = 'M3.5 11h17v7.5a2.5 2.5 0 0 1-2.5 2.5h-12a2.5 2.5 0 0 1-2.5-2.5z', PB_LID = 'M3.5 11V9c0-2.2 1.8-4 4-4h9c2.2 0 4 1.8 4 4v2z';
const PB_COF_O = `<path d="${PB_BODY}"/><g class="pbc-eyes"><path d="M10.2 14v2.2M13.8 14v2.2" stroke-width="2.2"/></g><g class="pbc-lid"><path d="${PB_LID}"/></g>`;
const PB_COF_F = `<path class="fl" d="${PB_BODY}"/><g class="pbc-eyes"><path class="inks" d="M10.2 14v2.2M13.8 14v2.2" stroke-width="2.2"/></g><g class="pbc-lid"><path class="fl" d="${PB_LID}"/><path class="inks" d="M3.5 11h17"/></g>`;
function pbTab() {
  const b = $('tb-train'); if (b) { const s = b.querySelectorAll('svg'); if (s[0]) s[0].innerHTML = PB_COF_O; if (s[1]) s[1].innerHTML = PB_COF_F; }
  const n = $('nl-train'), sv = n && n.querySelector('svg'); if (sv) sv.innerHTML = PB_COF_O;
}

(function pbInit() {
  if (!pbOn()) return;
  pbInit1();
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { if (typeof cgOn === 'function' && cgOn()) { pbRecBig(); pbEgMark(); } } catch (e) {} return r; };
  const _pop = crChordPop; crChordPop = function (pi, ci) { const r = _pop.apply(this, arguments); try { pbPop(pi, ci); } catch (e) {} return r; };
  if (typeof cofOn === 'function' && cofOn()) pbTab();
})();
