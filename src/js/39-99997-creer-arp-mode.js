/* ═══════ Créer (bêta, 03/12, retour de Lucas) : la partie en Arpège = le nouvel arpège, et on peut revenir aux accords ═══════
   - « Arpège » ne passe plus par l'ancien éditeur (mesures, six lignes sous la partie) : la partie garde son rythme
     (Enregistrer / le saisir à la main = R1) et ses tuiles sont des arpèges (39-9998 : six cordes, case par case).
     « + Arpège » à la place de « + Accord » en ajoute un et l'ouvre tout de suite.
   - L'interrupteur Accords / Arpège reste toujours là : on change quand on veut, rien n'est effacé (les arpèges
     écrits restent dans la partie ; un arpège vide, posé par l'interrupteur, s'en va).
   - p.arpm = 1 : la partie est en arpège. Les anciennes parties en arpège (p.way === 'arp') s'affichent comme avant
     tant qu'on ne touche pas l'interrupteur. */
const cpmArp = p => !!(p && (p.arpm || p.way === 'arp'));
cpaWayHTML = function (p, i) {
  const a = cpmArp(p), em = findChord1('Em');
  return `<div class="cpa-sw" data-on="${a ? 1 : 0}" role="radiogroup" aria-label="La partie se joue en accords ou en arpège">
    <span class="kn" aria-hidden="true"><span class="mk">${mediSVG('contente', {size: 22, anim: 'still'})}</span></span>
    <button type="button" role="radio" aria-checked="${!a}" class="ac" onclick="cpaSw(${i},'rh',this)">${em ? chordSVG({frets: em.f, fingers: em.g}, {size: .3}) : ''}<b>Accords</b></button>
    <button type="button" role="radio" aria-checked="${a}" class="ap" onclick="cpaSw(${i},'arp',this)">${typeof RF_TAB !== 'undefined' ? RF_TAB : CPA_ARP}<b>Arpège</b></button></div>`;
};
cpaSw = function (i, w, b) {
  const p = draft.parts[i], sw = b.closest('.cpa-sw'); if (!p || (w === 'arp') === cpmArp(p)) return;
  sw.dataset.on = w === 'arp' ? 1 : 0; sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
  sw.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
  setTimeout(() => cpaWay(i, w), 460);
};
cpaWay = function (i, w) {
  const p = draft.parts[i]; if (!p || (w === 'arp') === cpmArp(p)) return;
  p.chords = (p.chords || []).filter(c => rfIs(c) ? rfHas(c) : c.name);   // les cases vides et les arpèges vides s'en vont
  if (w === 'arp') {
    p.arpm = 1;
    if (!p.chords.some(rfIs)) p.chords.push(rfNew());
  } else {
    delete p.arpm;
    if (p.way === 'arp') p.way = p.rhythm ? 'rh' : 'none';
  }
  if (typeof CA !== 'undefined') CA.sel = null;
  renderParts();
};
cpaDecorate = function () {
  if (!cpaOn()) return;
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i]; if (!p || p.collapsed) return;
    card.classList.add('cpa');
    card.querySelectorAll('.cr-swr, .cpa-wh').forEach(e => e.remove());
    if (!card.querySelector('.cpa-sw')) { const h = card.querySelector('.pc-h'); if (h) h.insertAdjacentHTML('afterend', cpaWayHTML(p, i)); }
    const add = card.querySelector('.ed-ct.add');
    if (add && p.arpm) { add.classList.add('cpm-add'); add.innerHTML = '<span>+</span>Arpège'; add.setAttribute('aria-expanded', 'false'); }
  });
};
// « + Arpège » : un arpège de plus, ouvert tout de suite
{ const _t = cpToggle; cpToggle = function (ctx, pi) {
  const p = ctx === 'ed' && draft && pi != null && draft.parts[pi];
  if (p && p.arpm && cpaOn()) {
    cp.ed = false; const c = rfNew(); p.chords.push(c);
    renderParts(); setTimeout(() => rfOpen(pi, p.chords.length - 1), 60); return;
  }
  return _t.apply(this, arguments);
}; }

// 03/12 (Lucas) : l'écran de l'arpège se baisse au doigt pour le fermer, comme « + Accord »
{ const _o = rfOpen; rfOpen = function () {
  const r = _o.apply(this, arguments);
  try { const h = $('rf-sh'); if (h && !h._sw && typeof crSwipe === 'function') { h._sw = 1; crSwipe(h, rfClose); } } catch (e) {}
  return r;
}; }
