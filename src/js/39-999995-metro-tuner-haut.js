/* ═══════ Métronome M1 et Accordeur (bêta, 03/12, Lucas) ═══════
   - Métronome : Médi est le bouton lecture (petite pastille ▶ / ⏸) ; plus de gros bouton orange en bas.
     La page tient dans l'écran (pas de défilement). En haut à droite : « Réinitialiser » (tempo 90, 4/4, cases
     de départ, Basile pas appelé ; « Annuler » dans la bulle) et le logo de l'accordeur, à la place du son et de l'ancien accordeur.
   - Accordeur : en haut à droite, le logo du métronome seul (plus le son ni l'ancien accordeur). */
const MTX_RESET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 12.4a7.4 7.4 0 102.3-5.5"/><path d="M4.2 3.8v4.6h4.6"/></svg>';
function mtxTools() {
  const t = document.querySelector('.nav-tools'); if (!t || t.querySelector('.mtx-tun')) return;
  t.insertAdjacentHTML('beforeend',
    `<button type="button" class="btn-icon mtx-btn mtx-rst" onclick="m1Reset()" aria-label="Réinitialiser le métronome" title="Réinitialiser">${MTX_RESET}</button>`
    + `<button type="button" class="btn-icon mtx-btn mtx-tun" onclick="go('tuner')" aria-label="L’accordeur" title="Accordeur"><span class="acc-w">${COF_TUN}</span></button>`
    + `<button type="button" class="btn-icon mtx-btn mtx-met" onclick="go('metro')" aria-label="Le métronome" title="Métronome">${COF_MET()}</button>`);
}
function mtxSync() {
  const v = typeof curView !== 'undefined' ? curView : '', b = document.body;
  b.classList.toggle('mtx-m1', fsBeta() && v === 'm1');
  b.classList.toggle('mtx-tn', fsBeta() && v === 'tuner');
}
function m1Reset() {
  const old = {bpm: MET1.bpm, sig: MET1.sig, pat: JSON.parse(JSON.stringify(MET1.pat || {})), bas: MET1.bas};
  const was = MET1.play; if (was) m1Stop();
  Object.assign(MET1, {bpm: 90, sig: '4/4', pat: {}, bas: false}); m1Save(); m1Render();
  toast('Tout est revenu comme au début.', false, () => { Object.assign(MET1, old); m1Save(); m1Render(); });
}
// Médi = lecture
{ const _h = m1HTML; m1HTML = function () {
  let s = _h.apply(this, arguments);
  if (!fsBeta()) return s;
  s = s.replace(/<div class="m1-gol">[\s\S]*<\/div>$/, '');
  s = s.replace('<div class="m1-medi" id="m1-medi">', `<button type="button" class="m1-medi m1-mb${MET1.play ? ' on' : ''}" id="m1-medi" onclick="m1Toggle()" aria-label="${MET1.play ? 'Arrêter' : 'Lancer'} le métronome">`);
  s = s.replace(/(<button type="button" class="m1-medi[^>]*>[\s\S]*?<\/svg>)<\/div>/, `$1<span class="m1-pa" id="m1-play" aria-hidden="true">${M1_PLAY}</span></button>`);
  return s;
}; }
{ const _p = m1Paint; m1Paint = function () {
  const r = _p.apply(this, arguments);
  const m = $('m1-medi'); if (m && m.tagName === 'BUTTON') { m.classList.toggle('on', !!MET1.play); m.setAttribute('aria-label', (MET1.play ? 'Arrêter' : 'Lancer') + ' le métronome'); }
  return r;
}; }
(function mtxInit() {
  if (!fsBeta()) return;
  mtxTools();
  const _go = go; go = function () { const r = _go.apply(this, arguments); try { mtxTools(); mtxSync(); } catch (e) {} return r; };
  mtxSync();
})();
