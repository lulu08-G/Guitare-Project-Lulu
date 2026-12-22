/* ── Réglages R1 (17/12, choix de Lucas sur https://claude.ai/artifact/6zKf4nDXujHXPNQJf7HRNY) ──
   La liste rangée : Mon compte (comme avant : Google ou e-mail), Médi, Son et toucher, Mon carnet, L'appli ;
   un logo par ligne, interrupteurs T1 (ceux d'aujourd'hui) ; « Outils » retiré (accordeur et métronome sont en haut de Découvrir / Mes fiches,
   « Accords » passe dans Mon carnet) ; « Licences et merci » ; la version tout en bas.
   On range les lignes déjà dessinées par les autres fichiers (elles gardent leurs gestes) : une ligne inconnue va dans « L'appli ». */
const R1_SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const R1_IC = {
  prof: R1_SVG('<circle cx="7.5" cy="13" r="3.5"/><circle cx="16.5" cy="13" r="3.5"/><path d="M11 13h2M4 13l-1-2M20 13l1-2"/>'),
  cours: R1_SVG('<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c3 2 7 2 10 0v-4"/>'),
  sons: R1_SVG('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>'),
  vib: R1_SVG('<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 9v6M20 9v6"/>'),
  dec: R1_SVG('<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5a1.5 1.5 0 0 1 3 0V12M14 11.5a1.5 1.5 0 0 1 3 0v3a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 15l-1-2.5a1.4 1.4 0 0 1 2.5-1.2L8 13"/>'),
  temps: R1_SVG('<path d="M9 3h6l3 18H6z"/><path d="M12 15l4-8"/>'),
  ecout: R1_SVG('<path d="M5 15v-3a7 7 0 0 1 14 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>'),
  video: R1_SVG('<rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>'),
  note: R1_SVG('<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
  rap: R1_SVG('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  cgu: R1_SVG('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A1.5 1.5 0 0 1 6 19V4.5a1 1 0 0 1 1-1z"/><path d="M9.5 11h5M9.5 14.5h5"/>'),
  lic: R1_SVG('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
  medi: R1_SVG('<path d="M12 3c4.5 0 8 2.6 8 6.5 0 4.6-4.2 9.6-8 11.5C8.2 19.1 4 14.1 4 9.5 4 5.6 7.5 3 12 3z"/><circle cx="9.5" cy="10" r=".6" fill="currentColor"/><circle cx="14.5" cy="10" r=".6" fill="currentColor"/>')
};
// les lignes, reconnues à leur titre ; [groupe, logo si la ligne n'en a pas]
const R1_MAP = [
  [/^Mon Médi/, 'medi'], [/conseils de Médi/, 'medi', 'prof'], [/mini-cours/, 'medi', 'cours'], [/^Cadre du Profil|^Où vit ton Médi/, 'medi'], [/rappels/i, 'medi', 'rap'],
  [/sons de l/, 'son', 'sons'], [/^Les vibrations/, 'son', 'vib'], [/décompte/, 'son', 'dec'], [/Sentir le temps/, 'son', 'temps'], [/Calibrer/, 'son', 'ecout'],
  [/^Sauvegarder/, 'carnet'], [/^Restaurer/, 'carnet'], [/qualité de mes vidéos/, 'carnet', 'video'], [/^Accords/, 'carnet'], [/place de mes prises/i, 'carnet'],
  [/^Accordeur|^Métronome/, null],
  [/Noter l/, 'appli', 'note'], [/^Confidentialité/, 'appli'], [/^Conditions/, 'appli', 'cgu'], [/^Licences/, 'appli'],
  [/Labo|Test/i, 'test']
];
const R1_G = [['medi', 'Médi'], ['son', 'Son et toucher'], ['carnet', 'Mon carnet'], ['appli', 'L’appli'], ['test', 'Tests']];
function r1Licences() {
  const L = [['Les sons de l’appli', 'Enregistrements de guitare de Freesound, tous dans le domaine public (CC0) : n° 141524, 161470, 353605, 8506, 420954, 690185. Merci à leurs auteurs.'],
    ['Les notes de guitare', 'Les notes jouées par l’appli viennent des échantillons libres de l’Université de l’Iowa (Electronic Music Studios).'],
    ['Les polices', 'Bricolage Grotesque et Inter, sous licence libre SIL Open Font License.'],
    ['Les pochettes', 'Les pochettes et les liens « Écouter sur Apple Music » viennent d’Apple Music.'],
    ['Médi', 'Dessiné pour l’appli. Merci à tous ceux qui l’ont essayée avant toi.']];
  dpOpen('r1-lic', `<h2>Licences et merci</h2><div class="r1-lic">${L.map(([t, d]) => `<p><b>${t}</b>${d}</p>`).join('')}</div>`);
}
{ const _pfs = pfSettings; pfSettings = function () {
  const r = _pfs.apply(this, arguments);
  try { r1Arrange(); } catch (e) { console.error(e); }
  return r;
}; }
function r1Arrange() {
  const o = $('pf-set'), sb = o && o.querySelector('.pf-setb'); if (!sb || sb.dataset.r1) return; sb.dataset.r1 = '1';
  const rows = [], keep = [];
  const me = o.querySelector('.ds-last');   // « Mon Médi · L'habiller » au-dessus de la liste : il rejoint le groupe Médi
  if (me) { me.classList.add('mo-row', 'r1-me'); const t = me.querySelector('.t'); if (t) t.innerHTML = '<b>Mon Médi</b><small>L’habiller, changer sa couleur</small>'; rows.push(me); }
  sb.querySelectorAll('section.mo-g').forEach(s => {
    if (s.classList.contains('sb-set')) { keep.push(s); return; }   // Mon compte : comme aujourd'hui
    s.querySelectorAll('.mo-box > *').forEach(x => rows.push(x));
    s.remove();
  });
  const lic = document.createElement('button'); lic.type = 'button'; lic.className = 'mo-row'; lic.setAttribute('onclick', 'r1Licences()');
  lic.innerHTML = `<span class="mo-t"><b>Licences et merci</b><small>Sons, polices, pochettes</small></span>`; rows.push(lic);
  const cgu = document.createElement('button'); cgu.type = 'button'; cgu.className = 'mo-row'; cgu.setAttribute('onclick', 'cguOpen()');   // 22/12
  cgu.innerHTML = `<span class="mo-t"><b>Conditions d’utilisation</b><small>Ce que tu peux partager, et nos engagements</small></span>`; rows.splice(rows.length - 1, 0, cgu);
  const by = {}; R1_G.forEach(([k]) => by[k] = []);
  rows.forEach(x => {
    const t = (x.querySelector('b') || x).textContent.trim();
    const m = R1_MAP.find(([re]) => re.test(t)), g = m ? m[1] : 'appli';
    if (g === null) { x.remove(); return; }
    if (!x.querySelector('svg, .mo-i, .mp-av, img')) {   // un logo par ligne
      const k = (m && m[2]) || (/Licences/.test(t) ? 'lic' : 'note');
      x.insertAdjacentHTML('afterbegin', `<span class="mo-i rg-i r1-i">${R1_IC[k]}</span>`);
    }
    x.classList.add('r1-row'); by[g].push(x);
  });
  R1_G.forEach(([k, n]) => {
    if (!by[k].length) return;
    const s = document.createElement('section'); s.className = 'mo-g r1-g' + (k === 'medi' ? ' rgm' : '');
    s.innerHTML = `<h2>${n}</h2><div class="mo-box"></div>`;
    by[k].forEach(x => s.lastElementChild.appendChild(x)); sb.appendChild(s);
  });
  const v = document.createElement('p'); v.className = 'r1-ver';
  v.textContent = 'Médi : carnet de guitare · version ' + (typeof GM_VER === 'string' && !/__/.test(GM_VER) ? GM_VER.slice(0, 7) : '1.0');
  sb.appendChild(v);
}
