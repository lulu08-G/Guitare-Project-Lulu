/* ═══════ LABO · CRÉER UNE FICHE, choix de Lucas du 03/12 (bêta, SEULEMENT la copie du Labo : draft._lab) ═══════
   Maquette : https://claude.ai/artifact/QDf4PKsDfcwEWJEpnnjJy9
   - « + Accord » = A2D : en haut deux grands choix avec un aperçu (trois doigtés « Des accords » / un bout de tablature
     « Un arpège », qui change la façon de jouer la partie), puis « Touche un accord » + « Créer mon accord »,
     puis les accords en lignes qui défilent (une ligne par famille, sans onglets) ;
   - « Enregistrer mon rythme » = R3A : le lecteur de la fiche en pointillés (vide), Médi avec un petit rond rouge à droite ;
     dessous, sur une seule ligne : « Enregistrer mon rythme » et « ou le saisir à la main ».
   Le vrai Créer n'est jamais touché. */
const LB4_WAVE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7v6M10 4v12M15 7v6"/></svg>';
const LB4_TAB = '<svg class="lb4-tab" viewBox="0 0 70 36" aria-hidden="true"><g class="l">' + [0, 1, 2, 3, 4, 5].map(i => `<path d="M2 ${3 + i * 6}H68"/>`).join('') + '</g>'
  + [[8, 5, '0'], [20, 4, '2'], [32, 3, '2'], [44, 2, '1'], [56, 1, '0']].map(([x, s, t]) => `<text x="${x}" y="${5.5 + s * 6}">${t}</text>`).join('') + '</svg>';
const LB4_H = [.35, .6, .85, .5, .95, .45, .7, 1, .55, .4, .85, .6, .35, .9, .5, .75, .45, .65, .95, .5, .4, .8, .55, .7, .9, .45, .6, .85];

/* ── R3A ── (03/12, Lucas : plus de petit Médi à gauche, la barre en pointillés et Médi au rond rouge suffisent) */
function lb4Rec() {
  if (!lb3Lab()) return;
  document.querySelectorAll('#parts-ed .cr-rh .fp-rh0.lb3-rec:not(.lb4)').forEach(r0 => {
    r0.classList.add('lb4');
    const oc = (r0.getAttribute('onclick') || '').replace(".fp-recm", '.lb4-go');
    r0.setAttribute('onclick', oc); r0.setAttribute('aria-label', 'Enregistrer mon rythme');
    r0.innerHTML = `<span class="lb4-fr"><span class="lb4-bd">${LB4_H.map(h => `<i style="--h:${h}"></i>`).join('')}</span>`
      + `<span class="lb4-go">${mediSVG('neutre', {size: 34, anim: 'blink'})}<i class="rd"></i></span></span>`;
    const hand = r0.parentElement.querySelector('.cg-hand');
    const row = document.createElement('div'); row.className = 'lb4-row';
    row.innerHTML = `<button type="button" class="lb4-lb">Enregistrer mon rythme</button>`;
    row.firstChild.onclick = e => { e.stopPropagation(); r0.click(); };
    r0.after(row); if (hand) row.appendChild(hand);
  });
}

/* ── A2D ── */
const LB4_FAMS = [['top', 'Courants'], ['7', '7'], ['min', 'Mineurs'], ['maj', 'Majeurs'], ['sus', 'sus'], ['add', 'add9']];
function lb4Rows() {
  const keep = cp.tab, seen = new Set();
  const rows = LB4_FAMS.map(([k]) => { cp.tab = k; return cpList().filter(c => !seen.has(c.n) && seen.add(c.n)); }).filter(r => r.length);
  cp.tab = keep;
  return rows.map(r => `<div class="lb4-rw">${r.map(c => `<button type="button" class="cp-cell" onclick="cpPick('ed','${esc(c.n)}')" aria-label="Ajouter ${esc(c.n)}"><b>${esc(c.n)}</b>${chordSVG({frets: c.f, fingers: c.g}, {size: .55})}</button>`).join('')}</div>`).join('');
}
function lb4Way(w) {
  const p = draft && draft.parts[cp.pi]; if (!p || (w === 'arp') === crArp(p)) return;
  document.querySelectorAll('.lb4-ad button').forEach(b => b.classList.toggle('on', (b.dataset.w === 'arp') === (w === 'arp')));
  crWay(cp.pi, w); setTimeout(() => { if (cp.ed) edCpSheet(); }, 460);
}
{ const _s = edCpSheet; edCpSheet = function () {
  _s.apply(this, arguments);
  if (!lb3Lab() || cp.tab === 'mine') return;
  const host = $('cp-sheet'), inn = host && host.querySelector('.cr-cp'); if (!inn || !host.classList.contains('on')) return;
  const p = draft.parts[cp.pi], a = crArp(p), mini = ['Em', 'G', 'D'].map(n => { const c = findChord1(n); return c ? chordSVG({frets: c.f, fingers: c.g}, {size: .38}) : ''; }).join('');
  inn.classList.add('lb4-cp');
  inn.querySelector('.cr-fams')?.remove(); inn.querySelector('.cr-g4')?.remove();
  const h = inn.querySelector('.cr-cph');
  h.insertAdjacentHTML('beforebegin', `<div class="lb4-ad" role="group" aria-label="Accords ou arpège"><button type="button" data-w="rh" class="${a ? '' : 'on'}" aria-pressed="${!a}" onclick="lb4Way('rh')"><span class="pv">${mini}</span><b>Des accords</b></button>`
    + `<button type="button" data-w="arp" class="${a ? 'on' : ''}" aria-pressed="${a}" onclick="lb4Way('arp')"><span class="pv">${LB4_TAB}</span><b>Un arpège</b></button></div>`);
  h.insertAdjacentHTML('afterend', `<div class="lb4-rows">${lb4Rows()}</div>`);
}; }
{ const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { lb4Rec(); } catch (e) {} return r; }; }
