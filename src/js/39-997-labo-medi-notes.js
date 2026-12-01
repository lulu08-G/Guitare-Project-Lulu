/* ═══════ LABO : MÉDI CHANTE QUAND ON LE TOUCHE (28/11, caché : ?beta) ═══════
   Lucas : quand on touche Médi, il rebondit (déjà partout) ; en plus, une petite note de musique, jamais la même,
   qui s'envole et éclate comme un petit feu d'artifice. Trois façons de le montrer, à comparer :
   1 la bulle (la note dans une bulle qui monte puis éclate), 2 la note qui saute (elle part en arc et éclate en étincelles),
   3 la fusée (elle file droit en haut et explose en points de couleur). Chaque toucher joue une note de guitare
   (gamme pentatonique de La mineur : toujours jolie, jamais deux fois la même d'affilée). */
LAB_TESTS27.push({id: 'l27-medi', t: 'Médi chante', d: 'Touche Médi : une note s’envole. Cinq façons, sobres, laquelle tu gardes ?', ask: ['1 L’arc', '2 La portée', '3 Les cordes', '4 La bulle de Médi', '5 L’onde'], askq: 'Laquelle tu gardes ?'});
const MN = {v: 1, last: -1};
const MN_NOTES = [['La', 220], ['Do', 261.63], ['Ré', 293.66], ['Mi', 329.63], ['Sol', 392], ['La', 440], ['Do', 523.25], ['Ré', 587.33], ['Mi', 659.25]];
const MN_V = [[1, 'L’arc'], [2, 'La portée'], [3, 'Les cordes'], [4, 'La bulle de Médi'], [5, 'L’onde']];   // 02/12 : la note qui saute, en cinq variantes sobres (orange et craie, plus de feu d'artifice)
const MN_COL = ['#ff8a2a', '#ffb877', '#b9a7ff', '#7fe0c0', '#8fc8ff'];
const mnGlyph = two => two
  ? '<svg viewBox="0 0 30 32" aria-hidden="true"><path d="M9 6 L27 2 V22" /><ellipse cx="6" cy="25" rx="5.2" ry="4" transform="rotate(-20 6 25)"/><ellipse cx="23" cy="21" rx="5.2" ry="4" transform="rotate(-20 23 21)"/><path d="M9 6 V25 M27 2 V21" /></svg>'
  : '<svg viewBox="0 0 24 32" aria-hidden="true"><ellipse cx="8" cy="25" rx="6" ry="4.6" transform="rotate(-20 8 25)"/><path d="M13 24 V3 Q15 9 22 12" /></svg>';
function mnCardHTML() {
  const done = !!labAns()['l27-medi'];
  return `<button type="button" class="lsn-card mn-card${done ? ' done' : ''}" onclick="labGo('l27-medi')"><span class="lsn-ci">${mnGlyph(false)}</span><span class="lsn-cc"><small>${done ? 'Test fait · le refaire' : 'Nouveau test'}</small><b>Médi chante</b><small>Touche-le : une note s’envole</small></span><i aria-hidden="true">›</i></button>`;
}
function mnHTML() {
  return `<div class="rp-top"><button type="button" class="mt-back" onclick="labGo('home')" aria-label="Retour à S’entraîner">${RP_BACK}</button><div><small>Labo · nouveau test</small><h1>Médi chante</h1></div></div>
    <div class="mn-pills" role="group" aria-label="La façon">${MN_V.map(([k, l]) => `<button type="button" class="${MN.v === k ? 'on' : ''}" aria-pressed="${MN.v === k}" onclick="mnPick(${k})"><b>${k}</b>${l}</button>`).join('')}</div>
    <section class="mn-stage" id="mn-stage"><span class="mn-medi" id="mn-medi" onpointerdown="mnTap(event)">${mediSVG('contente', {size: 150, anim: 'breathe', label: 'Médi : touche-le'})}</span><p class="mn-hint">Touche Médi, plusieurs fois</p></section>`
    + labFormHTML(LAB_TESTS27.find(t => t.id === 'l27-medi'));
}
function mnPick(k) { MN.v = k; MN.col = 0; clearTimeout(MN.stT); clearTimeout(MN.csT); document.querySelectorAll('#mn-stage .mn-n, #mn-staff, #mn-str, .mn-ring, .mn-wave').forEach(e => e.remove()); document.querySelectorAll('.mn-pills button').forEach((b, i) => { b.classList.toggle('on', i + 1 === k); b.setAttribute('aria-pressed', i + 1 === k); }); }
function mnTap() {   // 02/12 : cinq variantes sobres de la note qui saute (orange et craie seulement)
  const st = $('mn-stage'), md = $('mn-medi'); if (!st || !md) return;
  let k; do k = Math.floor(Math.random() * MN_NOTES.length); while (k === MN.last && MN_NOTES.length > 1); MN.last = k;
  try { const ac = audioReady(); pluck(MN_NOTES[k][1], ac.currentTime + .01, 1.3, .2); } catch (e) {}
  const sr = st.getBoundingClientRect(), mr = md.getBoundingClientRect();
  const x = mr.left - sr.left + mr.width * .55, y = mr.top - sr.top + mr.height * .12, two = Math.random() < .3, W = sr.width;
  const side = Math.random() < .5 ? -1 : 1, hi = k / (MN_NOTES.length - 1);   // hi : 0 = la note la plus grave, 1 = la plus aiguë
  const mk = (cls, html, px, py) => { const e = document.createElement('span'); e.className = cls; e.style.left = px + 'px'; e.style.top = py + 'px'; if (html) e.innerHTML = html; st.appendChild(e); return e; };
  const bye = (e, ms) => setTimeout(() => e.remove(), ms);
  if (MN.v === 1) {   // L'arc : elle part de la tête de Médi en arc, se pose, un petit rond s'ouvre
    const e = mk('mn-n va', `<i class="gl">${mnGlyph(two)}</i>`, x, y);
    e.style.setProperty('--sx', side * (50 + Math.random() * 40) + 'px'); e.style.setProperty('--hy', -(90 + hi * 60) + 'px'); e.style.setProperty('--rot', side * 14 + 'deg');
    setTimeout(() => { const r = e.firstChild.getBoundingClientRect(); bye(mk('mn-ring', '', r.left - sr.left + r.width / 2, r.top - sr.top + r.height / 2), 700); }, 640);
    bye(e, 900);
  } else if (MN.v === 2) {   // La portée : la note se pose sur sa ligne ; on voit la petite mélodie se dessiner
    let sf = $('mn-staff'); if (!sf) { sf = mk('mn-staff', '<i></i><i></i><i></i><i></i><i></i>', 0, 40); sf.id = 'mn-staff'; MN.col = 0; }
    clearTimeout(MN.stT); sf.classList.add('on');
    const notes = st.querySelectorAll('.mn-n.vp'); if (notes.length >= 7) { notes.forEach(n => n.style.setProperty('--shift', (parseFloat(n.style.getPropertyValue('--shift') || 0) - 38) + 'px')); notes[0].classList.add('out'); bye(notes[0], 400); }
    const col = Math.min(MN.col || 0, 6); MN.col = col + 1;
    const tx = W * .2 + col * 38, ty = 40 + 72 - hi * 72;   // portée : 5 lignes de 18 px, du bas (grave) au haut (aigu)
    const e = mk('mn-n vp', `<i class="gl">${mnGlyph(false)}</i>`, tx, ty);
    e.style.setProperty('--fx', (x - tx) + 'px'); e.style.setProperty('--fy', (y - ty) + 'px');
    MN.stT = setTimeout(() => { st.querySelectorAll('.mn-n.vp').forEach(n => { n.classList.add('out'); bye(n, 500); }); sf.classList.remove('on'); MN.col = 0; }, 3200);
  } else if (MN.v === 3) {   // Les cordes : la note tombe sur sa corde, qui vibre
    let cs = $('mn-str'); if (!cs) { cs = mk('mn-str', [0, 1, 2, 3, 4, 5].map(i => `<i style="top:${i * 16}px;height:${1 + i * .35}px"></i>`).join(''), 0, 50); cs.id = 'mn-str'; }
    clearTimeout(MN.csT); cs.classList.add('on');
    const si = Math.max(0, Math.min(5, 5 - Math.round(hi * 5))), tx = W * (.22 + Math.random() * .56), ty = 50 + si * 16;
    const e = mk('mn-n vc', `<i class="gl">${mnGlyph(two)}</i>`, tx, ty - 14);
    e.style.setProperty('--fx', (x - tx) + 'px'); e.style.setProperty('--fy', (y - ty + 14) + 'px');
    setTimeout(() => { const l = cs.children[si]; if (l) { l.classList.remove('vib'); void l.offsetWidth; l.classList.add('vib'); } }, 420);
    bye(e, 1300); MN.csT = setTimeout(() => cs.classList.remove('on'), 2600);
  } else if (MN.v === 4) {   // La bulle de Médi : le nom de la note dans sa bulle, qui monte doucement
    const e = mk('mn-n vb', `<i class="bb">${mnGlyph(two)}<b>${MN_NOTES[k][0]}</b></i>`, x + side * 20, y);
    e.style.setProperty('--sx', side * 18 + 'px'); bye(e, 1400);
  } else {   // L'onde : la note monte tout droit, une onde s'ouvre derrière elle
    const e = mk('mn-n vo', `<i class="gl">${mnGlyph(two)}</i>`, x, y);
    e.style.setProperty('--hy', -(70 + hi * 50) + 'px');
    setTimeout(() => bye(mk('mn-wave', '', x, y - 20), 900), 60);
    bye(e, 1000);
  }
}
// le petit feu d'artifice : des éclats qui partent en étoile et s'éteignent
function mnBurst(st, x, y, v) {
  const n = v === 3 ? 14 : 9;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * .3, d = (v === 3 ? 34 : 24) + Math.random() * 14, s = document.createElement('i');
    s.className = 'mn-sp v' + v; s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(1) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * d + (v === 3 ? 10 : 0)).toFixed(1) + 'px');
    s.style.setProperty('--a', (a * 180 / Math.PI).toFixed(0) + 'deg'); s.style.setProperty('--c', MN_COL[(i + (v === 3 ? 1 : 0)) % MN_COL.length]);
    st.appendChild(s); s.addEventListener('animationend', () => s.remove());
  }
}
