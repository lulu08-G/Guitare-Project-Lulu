/* ═══════ Réglages : couper les conseils (Médi professeur) et les mini-cours (le petit Médi à pastille dans la fiche) — bêta, 03/12 (Lucas) ═══════
   Préférences localStorage : gms_noprof, gms_nocours. Coupés, les conseils (Médi à lunettes et sa note) ne s'affichent plus ; rien n'est effacé, ils reviennent si on rallume. */
const RGM = [['gms_noprof', 'no-prof', 'Les conseils de Médi professeur', 'Médi à lunettes et ses conseils sous tes parties'], ['gms_nocours', 'no-cours', 'Les mini-cours de Médi', 'Le petit Médi à pastille dans tes fiches']].filter(r => r[0] !== 'gms_nocours' || MCR_BETA);
function rgmApply() { RGM.forEach(([k, c]) => document.body.classList.toggle(c, !!LS.get(k, false))); }
function rgmToggle(k, b) {
  const off = !LS.get(k, false); LS.set(k, off); rgmApply();
  b.classList.toggle('on', !off); b.setAttribute('aria-checked', !off);
}
// la section « Médi » en tête des réglages (renderPlus, 24-5)
function rgmHTML() {
  return `<section class="mo-g rgm"><h2>Médi</h2><div class="mo-box">${RGM.map(([k, , t, s]) => { const on = !LS.get(k, false);
    return `<button type="button" class="shv-sw rgm-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" onclick="rgmToggle('${k}',this)"><span><b>${t}</b><small>${s}</small></span><i></i></button>`; }).join('')}</div></section>`;
}
rgmApply();
