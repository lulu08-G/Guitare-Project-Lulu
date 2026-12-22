/* ═══ 22/12 nuit (Lucas) : LA FICHE COMPACTE. Un petit bouton, sans prendre de place : à droite de « Privée » sur ta fiche, entre « Ami » et ⋯
   sur celle d'un ami, à droite de Médi sur la sienne. Médi est le bouton : entre deux barres, il s'aplatit (compacte) ou se relève (en grand).
   Compacte = la même fiche, tout serré pour tenir sur un écran : chaque accord, chaque rythme et l'arpège entier restent lisibles.
   Seulement des styles (classe `cpt` sur #v-sheet, 99-zzzzzzzzzcompacte.css) ; l'arpège est redessiné en entier (cptArp). Choix gardé : gms_compacte. ═══ */
const cptOn = () => LS.get('gms_compacte', false) === true;
const cptLab = on => on ? 'Fiche compacte : toucher pour la voir en grand' : 'Fiche en grand : toucher pour la voir compacte';
function cptBtn() { const on = cptOn();
  return `<button type="button" class="cpt-b${on ? ' on' : ''}" onclick="event.stopPropagation();cptTg()" aria-label="${cptLab(on)}"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path class="h" d="M8 3h14"/><path class="l" d="M8 27h14"/><g class="m"><g transform="translate(5.6 4.6) scale(.094)"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="70" y="64" width="21" height="42" rx="10"/><rect class="e" x="123" y="64" width="21" height="42" rx="10"/></g></g></g></svg></button>`; }
function cptTg() {
  const on = !cptOn(), v = $('v-sheet'); LS.set('gms_compacte', on); mes('fiche_compacte', on ? 'oui' : 'non');
  document.querySelectorAll('.cpt-b').forEach(b => { b.classList.toggle('on', on); b.classList.add('go'); b.setAttribute('aria-label', cptLab(on)); });
  if (!v) return; v.classList.toggle('cpt', on); v.classList.remove('cpt-in'); void v.offsetWidth; v.classList.add('cpt-in');
  v.querySelectorAll('.pv-block .ap2').forEach(e => e.remove()); ap2Read();   // l'arpège se redessine
  v.querySelectorAll('.flr-way[data-i]').forEach(w => flrPaint(+w.dataset.i)); flrNoteFit(v);   // la bille du lecteur suit la nouvelle taille
}
/* l'arpège compact : tout, deux mesures par ligne, les accords au-dessus */
function cptArp() {
  (cur.parts || []).forEach((p, i) => { const c = ap2C(p), b = $('pvb-' + i); if (!c || !rfHas(c) || !b || b.querySelector('.ap2')) return;
    const row = b.querySelector('.chords-row'), spm = rfSpm(c), nM = Math.max(1, Math.ceil(c.arpN.length / spm)), W = 330, MW = (W - AP2_G) / 2; if (row) row.style.display = 'none'; let h = '';
    for (let m = 0; m < nM; m += 2) { const q = Object.assign({}, c, {arpN: c.arpN.slice(m * spm, (m + 2) * spm), sp: (c.sp || []).filter(k => k >= m * spm && k < (m + 2) * spm).map(k => k - m * spm)}), w = m + 1 >= nM ? AP2_G + MW : W, g = 9.5;
      const nom = rfaMeasures(q).some(x => x && x.n), y0 = nom ? 8 : 20, H = 34 + 5 * g + 6 - y0;
      h += ap2SVG(q, MW, {gy: g, pk: .74, lt: true}).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="0 ${y0} ${w} ${H}" style="width:${(w / W * 100).toFixed(2)}%"`); }
    (row || b.querySelector('.pv-body')).insertAdjacentHTML(row ? 'afterend' : 'afterbegin', `<div class="ap2 cpt-ap" role="img" aria-label="Tout l’arpège : ${nM} mesures">${h}</div>`); });
}
{ const _r = ap2Read; ap2Read = function () { const v = $('v-sheet'); if (cur && v && v.classList.contains('cpt') && v.classList.contains('flr')) return cptArp(); return _r.apply(this, arguments); }; }
{ const _v = viewSheet; viewSheet = function () { const v = $('v-sheet'); if (v) { v.classList.toggle('cpt', cptOn()); v.classList.remove('cpt-in'); } return _v.apply(this, arguments); }; }
{ const _h = flrHead; flrHead = function (s) { const r = _h.apply(this, arguments); try { const t = document.querySelector('#flr-head .flr-ht'); if (t && s && !s._ko && (s.parts || []).length && !t.querySelector('.cpt-b')) t.insertAdjacentHTML('beforeend', cptBtn()); } catch (e) {} return r; }; }
