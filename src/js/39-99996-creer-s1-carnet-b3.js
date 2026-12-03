/* ═══════ MENU CRÉER « S1 » + BANDEAU DU CARNET « B3 » (bêta, 03/12) ═══════
   Maquette https://claude.ai/artifact/FW7detLRd9ihNfeEakD9yi, choix de Lucas : S1 et B3.
   - S1 : dans « On ajoute quoi à ton carnet ? », Médi au trait (craie, sans remplissage) : le crayon gribouille une ligne
     orange (Créer une fiche), l'écran du tuto s'allume et Médi le regarde (Créer une fiche avec un tuto). Le geste se joue
     à chaque ouverture du menu, une seule fois.
   - B3 : dans Mes fiches, le carrousel de conseils de Médi ET le bouton « Mon carnet » sont remplacés par un bandeau :
     une pile de fiches, Médi passe la tête au-dessus, la pile s'ouvre en éventail, il regarde à gauche puis à droite,
     un ruban orange les attache. Toucher le bandeau = « Mon carnet » (fhCarnet). Joué en arrivant sur Mes fiches
     (au plus une fois toutes les 30 s), puis au toucher ; il n'y est pas avec moins de 2 fiches. */
const s1On = () => typeof fsBeta === 'function' && fsBeta();
const S1_BODY = typeof MEDI_BODY !== 'undefined' ? MEDI_BODY : 'M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z';
const S1_EYES = '<g class="s1-ey"><rect x="72" y="64" width="20" height="42" rx="10"/><rect x="124" y="64" width="20" height="42" rx="10"/></g>';
const s1Medi = (x, y, s, cls) => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><g transform="rotate(-14 100 110)"><path class="s1-bd" d="${S1_BODY}"/>${S1_EYES}</g></g></g>`;
const S1_PEN = () => `<svg class="s1-ic" viewBox="0 0 210 210" aria-hidden="true">${s1Medi(-6, 16, .7, 's1-rise')}<g class="s1-pen"><g transform="rotate(32 160 110)"><rect class="s1-pb" x="150" y="44" width="22" height="104" rx="6"/><path class="s1-pt" d="M150 148l11 26 11-26z"/></g></g><path class="s1-line" d="M70 196 q14 -12 28 0 t28 0 t28 0 t28 0"/></svg>`;
const S1_TUTO = () => `<svg class="s1-ic" viewBox="0 0 210 210" aria-hidden="true">${s1Medi(-10, 30, .66, 's1-look')}<rect class="s1-sc" x="98" y="46" width="102" height="74" rx="14"/><path class="s1-tri" d="M139 66v34l28-17z"/><path class="s1-ft" d="M149 120v36M128 158h42"/></svg>`;
if (typeof caBetaHTML === 'function') {
  const _ca = caBetaHTML;
  caBetaHTML = function () {
    const h = _ca.apply(this, arguments); if (!s1On()) return h;
    return h.replace(/<span class="ca-i cr">[\s\S]*?<\/svg><\/span>/, `<span class="ca-i cr s1">${S1_PEN()}</span>`)
            .replace(/<span class="ca-i cr">[\s\S]*?<\/svg><\/span>/, `<span class="ca-i cr s1">${S1_TUTO()}</span>`);
  };
}
function s1Play() {
  const m = $('create-ask'); if (!m) return;
  m.querySelectorAll('.s1-ic').forEach((s, k) => { s.classList.remove('go'); void s.getBoundingClientRect(); clearTimeout(s._t);
    s._t = setTimeout(() => { s.classList.add('go'); }, 260 + k * 350); });
}
if (typeof createAsk === 'function') { const _c = createAsk; createAsk = function () { const r = _c.apply(this, arguments); try { if (s1On()) s1Play(); } catch (e) {} return r; }; }

/* ── B3 : le bandeau du carnet ── */
const B3 = {last: 0};
function b3HTML() {
  const cards = [0, 1, 2, 3].map(i => `<g class="b3-cd" style="--i:${i};--r:${[-22, -8, 8, 22][i]}deg"><rect class="b3-c${i === 3 ? ' top' : ''}" x="40" y="${44 - i * 3}" width="52" height="60" rx="7"/>${i === 3 ? `<rect class="b3-po" x="47" y="41" width="38" height="24" rx="4"/><path class="b3-ln" d="M48 69h30M48 76h20"/>` : ''}</g>`).join('');
  return `<section class="hm-nudge fh-b3" role="button" tabindex="0" aria-label="Mon carnet : tes fiches en images ou en PDF" onclick="fhB3Tap(event)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();fhB3Tap(event)}">
    <div class="b3-st"><svg viewBox="16 -6 100 114" aria-hidden="true">${s1MediB3()}${cards}<path class="b3-rib" d="M36 84 h60"/></svg></div>
    <div class="b3-tx"><b>Ton carnet</b><p>Tes fiches en images ou en PDF</p></div><span class="b3-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></span></section>`;
}
function s1MediB3() { return `<g class="b3-ms"><g transform="translate(38 2) scale(.28)"><g transform="rotate(-14 100 110)"><path class="b3-bd" d="${S1_BODY}"/><g class="b3-ey"><rect x="72" y="64" width="20" height="42" rx="10"/><rect x="124" y="64" width="20" height="42" rx="10"/></g></g></g></g>`; }
function fhB3Play() {
  const b = document.querySelector('#resume-wrap .fh-b3'); if (!b) return;
  b.classList.remove('go', 'done'); void b.getBoundingClientRect(); b.classList.add('go'); B3.last = Date.now();
  clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('go'); b.classList.add('done'); }, 2700);
}
function fhB3Tap(e) {
  if (e) e.stopPropagation();
  fhB3Play(); setTimeout(() => { if (typeof fhCarnet === 'function') fhCarnet(); }, 380);
}
function fhB3Render() {
  const w = $('resume-wrap'); if (!w) return;
  if (typeof fsN !== 'undefined') clearTimeout(fsN.t);
  if (!(typeof sheets !== 'undefined' && sheets.length >= 2)) { w.innerHTML = ''; return; }
  if (!w.querySelector('.fh-b3')) w.innerHTML = b3HTML();
  const home = $('v-home');
  if (home && home.classList.contains('on') && Date.now() - B3.last > 30000) setTimeout(fhB3Play, 250);
  else { const b = w.querySelector('.fh-b3'); if (b && !b.classList.contains('go')) b.classList.add('done'); }
}
(function b3Init() {
  if (!s1On() || typeof fsNudge !== 'function') return;
  const _n = fsNudge; fsNudge = function () { if (!s1On()) return _n.apply(this, arguments); try { fhB3Render(); } catch (e) { return _n.apply(this, arguments); } };
  if (typeof fhNudge === 'function') fhNudge = function () {};   // l'ancien bouton « Mon carnet » n'est plus mis
  const _g = go; go = function (v) { const r = _g.apply(this, arguments); try { if (v === 'home' && s1On()) setTimeout(() => { if (Date.now() - B3.last > 30000) fhB3Play(); }, 300); } catch (e) {} return r; };
  if (document.querySelector('#resume-wrap .fs-nd')) fhB3Render();
})();
