/* ═══════ Créer (bêta) : accords OU arpège, choisi une fois ; « + Accord » en 2A — choix de Lucas, 03/12 ═══════
   Maquette : https://claude.ai/artifact/5gVq9otiSZZSuu1z7rMAsa (1 et 2A).
   - Une partie vide propose « Accords » ou « Arpège ». Dès qu'elle a un accord, une prise ou un rythme, le choix
     disparaît : on ne peut plus changer, sauf en vidant la partie.
   - Les accords de la partie : 4 par ligne, simples et lisibles.
   - « + Accord » : « Créer mon accord » en gros bouton, « Les plus joués » en grand, puis une famille à la fois. */
const cpaOn = () => typeof cgOn === 'function' && cgOn();
const cpaFull = p => (p.chords || []).some(c => c.name) || !!p.rec || pWay(p) !== 'none';
const CPA = {fam: 'maj'};
const CPA_FAMS = [['maj', 'Majeurs'], ['min', 'Mineurs'], ['7', '7'], ['sus', 'sus'], ['add', 'add9']];
const CPA_TOP = ['Em', 'G', 'D', 'C', 'Am', 'E', 'A'];   // 03/12 : la 8e place est la tuile Arpège ; Dm est dans « Mineurs »
const CPA_ACC = () => ['Em', 'G', 'D'].map(n => { const c = findChord1(n); return c ? chordSVG({frets: c.f, fingers: c.g}, {size: .34}) : ''; }).join('');
const CPA_ARP = '<svg class="cpa-tb" viewBox="0 0 46 34" aria-hidden="true"><g class="l"><path d="M2 3H44M2 8.6H44M2 14.2H44M2 19.8H44M2 25.4H44M2 31H44"/></g><g class="n"><circle cx="7" cy="31" r="2.8"/><circle cx="15" cy="19.8" r="2.8"/><circle cx="23" cy="14.2" r="2.8"/><circle cx="31" cy="8.6" r="2.8"/><circle cx="39" cy="14.2" r="2.8"/></g></svg>';

/* ── 1. le choix, dans une partie vide : un interrupteur où Médi glisse (Lucas, 03/12 : « trop gros », « une sorte de switch ») ── */
function cpaWayHTML(p, i) {
  const a = crArp(p), em = findChord1('Em');
  return `<div class="cpa-sw" data-on="${a ? 1 : 0}" role="radiogroup" aria-label="La partie se joue en accords ou en arpège">
    <span class="kn" aria-hidden="true"><span class="mk">${mediSVG('contente', {size: 22, anim: 'still'})}</span></span>
    <button type="button" role="radio" aria-checked="${!a}" class="ac" onclick="cpaSw(${i},'rh',this)">${em ? chordSVG({frets: em.f, fingers: em.g}, {size: .3}) : ''}<b>Accords</b></button>
    <button type="button" role="radio" aria-checked="${a}" class="ap" onclick="cpaSw(${i},'arp',this)">${typeof RF_TAB !== 'undefined' ? RF_TAB : CPA_ARP}<b>Arpège</b></button></div>
    <p class="cpa-wh">Choisis avant d’ajouter : ensuite, la partie reste comme ça.</p>`;
}
function cpaSw(i, w, b) {
  const p = draft.parts[i], sw = b.closest('.cpa-sw'); if (!p || cpaFull(p) || (w === 'arp') === crArp(p)) return;
  sw.dataset.on = w === 'arp' ? 1 : 0; sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
  sw.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b));
  setTimeout(() => cpaWay(i, w), 460);   // Médi glisse d'abord, puis la partie change
}
function cpaWay(i, w) {
  const p = draft.parts[i]; if (!p || cpaFull(p) || (w === 'arp') === crArp(p)) return;
  if (w === 'arp') { p.way = 'arp'; if (!p.arp || !Array.isArray(p.arp.steps)) p.arp = arpEmpty(); if (!p.chords.length) p.chords.push(newChord('')); }
  else { p.way = 'rh'; p.chords = p.chords.filter(c => c.name); }
  if (typeof CA !== 'undefined') CA.sel = null;
  renderParts();
}
function cpaDecorate() {
  if (!cpaOn()) return;
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i]; if (!p || p.collapsed) return;
    card.classList.add('cpa');
    card.querySelectorAll('.cr-swr').forEach(e => e.remove());   // l'ancien interrupteur Gratter / Arpège
    if (cpaFull(p) || card.querySelector('.cpa-sw')) return;
    const h = card.querySelector('.pc-h'); if (h) h.insertAdjacentHTML('afterend', cpaWayHTML(p, i));
  });
}

/* ── 2A. « + Accord » ── */
const cpaCell = (c, z) => `<button type="button" class="cp-cell" onclick="cpPick('ed','${esc(c.n)}')" aria-label="Ajouter ${esc(c.n)}"><b>${esc(c.n)}</b>${chordSVG({frets: c.f, fingers: c.g}, {size: z})}</button>`;
function cpaFam() { const top = new Set(CPA_TOP); return LIB.filter(c => c.fam === CPA.fam && !top.has(c.n) && libVis(c)).map(cpaCell.bind(null)).join(''); }
function cpaPickFam(k) {
  CPA.fam = k;
  document.querySelectorAll('#cp-sheet .cpa-fams button').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  const g = document.querySelector('#cp-sheet .cpa-g.fam'); if (g) g.innerHTML = LIB.filter(c => c.fam === k && !CPA_TOP.includes(c.n) && libVis(c)).map(c => cpaCell(c, .62)).join('');
}
{ const _s = edCpSheet; edCpSheet = function () {
  _s.apply(this, arguments);
  if (!cpaOn() || cp.tab === 'mine') return;
  const host = $('cp-sheet'), inn = host && host.querySelector('.cr-cp'); if (!inn || !host.classList.contains('on')) return;
  inn.classList.add('cpa-cp');
  inn.querySelectorAll('.cr-fams,.cr-g4,.lb4-ad,.lb4-rows').forEach(e => e.remove());
  const h = inn.querySelector('.cr-cph');
  const big = `<button type="button" class="cpa-big" onclick="cmaOpen(cp.pi,-1)">${mediSVG('contente', {size: 38, anim: 'still'})}<span><b>Créer mon accord</b><small>Pose tes doigts sur le manche</small></span></button>`;
  const top = CPA_TOP.map(findChord1).filter(Boolean).map(c => cpaCell(c, .74)).join('');
  const fam = LIB.filter(c => c.fam === CPA.fam && !CPA_TOP.includes(c.n) && libVis(c)).map(c => cpaCell(c, .62)).join('');
  const html = `${big}<p class="cpa-l">Les plus joués</p><div class="cpa-g top">${top}</div>
    <p class="cpa-l">Les autres</p><div class="cpa-fams" role="tablist">${CPA_FAMS.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${CPA.fam === k}" class="${CPA.fam === k ? 'on' : ''}" onclick="cpaPickFam('${k}')">${l}</button>`).join('')}</div>
    <div class="cpa-g fam">${fam}</div>`;
  if (h) h.outerHTML = html; else inn.insertAdjacentHTML('beforeend', html);
}; }

(function cpaInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { cpaDecorate(); } catch (e) {} return r; };
})();
