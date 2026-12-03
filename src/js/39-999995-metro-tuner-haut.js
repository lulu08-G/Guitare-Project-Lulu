/* ═══════ Métronome M1 et Accordeur (bêta, 03/12, Lucas) ═══════
   - Métronome : Médi est le bouton lecture (petite pastille ▶ / ⏸) ; plus de gros bouton orange en bas.
     La page tient dans l'écran (pas de défilement). En haut à droite : le logo de l'accordeur, à la place du son et de l'ancien accordeur.
   - Accordeur : en haut à droite, le logo du métronome seul (plus le son ni l'ancien accordeur). */
const MTX_RESET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 12.4a7.4 7.4 0 102.3-5.5"/><path d="M4.2 3.8v4.6h4.6"/></svg>';
function mtxTools() {
  const t = document.querySelector('.nav-tools'); if (!t || t.querySelector('.mtx-tun')) return;
  t.insertAdjacentHTML('beforeend',
    `<button type="button" class="btn-icon mtx-btn mtx-tun" onclick="go('tuner')" aria-label="L’accordeur" title="Accordeur"><span class="acc-w">${COF_TUN}</span></button>`
    + `<button type="button" class="btn-icon mtx-btn mtx-met" onclick="go('metro')" aria-label="Le métronome" title="Métronome">${COF_MET()}</button>`);
}
function mtxSync() {
  const v = typeof curView !== 'undefined' ? curView : '', b = document.body;
  b.classList.toggle('mtx-m1', fsBeta() && v === 'm1');
  b.classList.toggle('mtx-tn', fsBeta() && v === 'tuner');
}
/* 03/12 (Lucas) : Boum et Basile se retirent (× à côté du nom) et se rappellent en un toucher ;
   un petit encart pour la note de Basile (Mi, La, Ré, Sol, comme l'ancien métronome) ; « Réinitialiser » sous la grille. */
const MTX = Object.assign({boum: true, note: 0}, LS.get('gms_mm2', {}) || {});
const mtxSave = () => LS.set('gms_mm2', {boum: MTX.boum, note: MTX.note});
const MTX_NOTES = ['Mi', 'La', 'Ré', 'Sol'];
function m1Reset() {
  const old = {bpm: MET1.bpm, sig: MET1.sig, pat: JSON.parse(JSON.stringify(MET1.pat || {})), bas: MET1.bas}, o2 = {...MTX};
  const was = MET1.play; if (was) m1Stop();
  Object.assign(MET1, {bpm: 90, sig: '4/4', pat: {}, bas: false}); Object.assign(MTX, {boum: true, note: 0}); m1Save(); mtxSave(); m1Render();
  toast('Tout est revenu comme au début.', false, () => { Object.assign(MET1, old); Object.assign(MTX, o2); m1Save(); mtxSave(); m1Render(); });
}
function m1Drop(w) {
  if (w === 'b') MTX.boum = false; else MET1.bas = false;
  m1Save(); mtxSave(); m1Render();
  toast(w === 'b' ? 'Boum est parti en coulisses.' : 'Basile est parti en coulisses.', false, () => { m1Add(w); });
}
function m1Add(w) {
  if (w === 'b') MTX.boum = true; else MET1.bas = true;
  m1Save(); mtxSave(); m1Render();
  const r = document.querySelector(w === 'b' ? '.m1-row.mtx-b' : '.m1-row.mtx-s'); if (r) metroBump(r, 6, 380, .06);
}
function m1Note(i) {
  MTX.note = i; mtxSave(); metroState.bassString = i;
  document.querySelectorAll('.mtx-nt button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', k === i); });
}
{ const _p = m1Pat; m1Pat = function () { const p = _p.apply(this, arguments); return fsBeta() && !MTX.boum ? Object.assign({}, p, {b: p.b.map(() => 0)}) : p; }; }
{ const _s = m1Start; m1Start = function () { if (typeof metroState !== 'undefined') metroState.bassString = MTX.note || 0; return _s.apply(this, arguments); }; }
const MTX_X = '<i class="mtx-x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg></i>';
// Médi = lecture
{ const _h = m1HTML; m1HTML = function () {
  let s = _h.apply(this, arguments);
  if (!fsBeta()) return s;
  s = s.replace(/<div class="m1-gol">[\s\S]*<\/div>$/, '');
  s = s.replace('<div class="m1-medi" id="m1-medi">', `<button type="button" class="m1-medi m1-mb${MET1.play ? ' on' : ''}" id="m1-medi" onclick="m1Toggle()" aria-label="${MET1.play ? 'Arrêter' : 'Lancer'} le métronome">`);
  s = s.replace(/(<button type="button" class="m1-medi[^>]*>[\s\S]*?<\/svg>)<\/div>/, `$1<span class="m1-pa" id="m1-play" aria-hidden="true">${M1_PLAY}</span></button>`);
  // Boum : × pour le retirer, ou « Rappeler Boum »
  s = s.replace(/<div class="m1-row"><span class="m1-who">((?:(?!m1-row)[\s\S])*?)Boum<\/span>(<div class="m1-cells"[^>]*>[\s\S]*?<\/div>)<\/div>/, (m, ic, cells) => MTX.boum
    ? `<div class="m1-row mtx-b"><button type="button" class="m1-who mtx-who" onclick="m1Drop('b')" aria-label="Retirer Boum">${ic}<span>Boum</span>${MTX_X}</button>${cells}</div>`
    : `<div class="m1-row off mtx-b"><span class="m1-who">${ic}Boum</span><button type="button" class="m1-call" onclick="m1Add('b')">Rappeler Boum (la batterie)</button></div>`);
  // Basile : × pour le retirer (l'appeler : le bouton d'avant)
  s = s.replace(/<div class="m1-row"><span class="m1-who">((?:(?!m1-row)[\s\S])*?)Basile<\/span>(<div class="m1-cells"[^>]*>[\s\S]*?<\/div>)<\/div>/, (m, ic, cells) =>
    `<div class="m1-row mtx-s"><button type="button" class="m1-who mtx-who" onclick="m1Drop('s')" aria-label="Retirer Basile">${ic}<span>Basile</span>${MTX_X}</button>${cells}</div>`);
  s = s.replace('<div class="m1-row off"><span class="m1-who">', '<div class="m1-row off mtx-s"><span class="m1-who">');
  // sous la grille : la note de Basile (s'il est là) et « Réinitialiser »
  const nt = MET1.bas ? `<div class="mtx-nt" role="radiogroup" aria-label="La note de Basile"><span>Basile joue</span>${MTX_NOTES.map((n, i) => `<button type="button" role="radio" aria-checked="${i === MTX.note}" class="${i === MTX.note ? 'on' : ''}" onclick="m1Note(${i})">${n}</button>`).join('')}</div>` : '';
  s += `<div class="mtx-ft">${nt}<button type="button" class="mtx-rs" onclick="m1Reset()" aria-label="Réinitialiser le métronome">${MTX_RESET}<span>Réinitialiser</span></button></div>`;
  return s;
}; }
{ const _p = m1Paint; m1Paint = function () {
  const r = _p.apply(this, arguments);
  const m = $('m1-medi'); if (m && m.tagName === 'BUTTON') { m.classList.toggle('on', !!MET1.play); m.setAttribute('aria-label', (MET1.play ? 'Arrêter' : 'Lancer') + ' le métronome'); }
  return r;
}; }
(function mtxInit() {
  if (!fsBeta()) return;
  // 03/12 (audit) : l'accordeur et le métronome viennent du Coffre : c'est cet onglet qui s'allume ; l'accordeur a son ‹ retour
  SPACE_OF.tuner = 'train'; SPACE_OF.metro = 'train';
  { const t = document.querySelector('#v-tuner .tn-top'); if (t && !t.querySelector('.m1-back')) t.insertAdjacentHTML('afterbegin', '<button type="button" class="m1-back tn-back" onclick="go(\'cof\')" aria-label="Retour au coffre">‹</button>'); }
  mtxTools();
  const _go = go; go = function () { const r = _go.apply(this, arguments); try { mtxTools(); mtxSync(); } catch (e) {} return r; };
  mtxSync();
})();
