/* ═══════ LE DÉCOR DE BASE : un fond tout simple, éclairé, qui prend la couleur de ton Médi. Tout le monde commence là. ═══════ */
const teinte = (st, k = .6) => mix(enLeg(st).col || '#ff8a2a', '#1a1424', k);

/* ═══════ LES PASS : un badge = un vrai pass de scène, et la matière monte avec le palier ═══════ */
const PMOT = {fiches: 'FICHES', prises: 'PRISES', rythmes: 'RYTHMES', partages: 'VIDÉOS', aimes: 'J’AIME', jours: 'JOURS'};
const matP = i => i < 3 ? 'carton' : i < 6 ? 'laque' : ['argent', 'or', 'holo'][i - 6];
const PDEF = lg('p-argent', [[0, '#f7f8fb'], [.3, '#aeb4c2'], [.5, '#ffffff'], [.72, '#8d94a5'], [1, '#d9dde6']], 0, 0, 1, 1) + lg('p-or', [[0, '#fff0a8'], [.3, '#e9a92c'], [.5, '#fff6cf'], [.74, '#c67d12'], [1, '#ffd45c']], 0, 0, 1, 1) + lg('p-holo', [[0, '#ff9ad5'], [.22, '#ffd98a'], [.42, '#9df5c4'], [.62, '#8ad4ff'], [.82, '#c5a2ff'], [1, '#ff9ad5']], 0, 0, 1, 1) + '<clipPath id="p-c"><rect x="4" y="4" width="112" height="162" rx="15"/></clipPath>';
function pass(k, i) {
  const f = FAM(k), M = matP(i), n = mille(SEUILS[i]), D = M === 'laque', fond = M === 'carton' ? f.c : D ? '#1d1826' : `url(#p-${M})`, enc = D ? f.c : '#17111c', c = FAMS.indexOf(f), T = {1: 88, 2: 70, 3: 52, 5: 40}[n.length] || 40;
  return `<svg class="psv" viewBox="0 0 120 170" role="img" aria-label="${compte(f, SEUILS[i])}"><defs>${PDEF}</defs><rect x="6" y="7" width="112" height="162" rx="15" fill="#0b0810" opacity=".55"/><g clip-path="url(#p-c)"><rect x="4" y="4" width="112" height="162" fill="${fond}"/>${M === 'carton' ? `<path d="M4 4H116V34H4Z" fill="#17111c" opacity=".12"/>` : D ? `<path d="M4 4H116V34H4Z" fill="${f.c}"/><path d="M-20 170L70 0H104L14 170Z" fill="#fff" opacity=".055"/>` : `<path d="M-30 170L50 0H72L-8 170ZM34 170L114 0H124L44 170Z" fill="#fff" opacity=".34"/>`}
   ${M === 'holo' ? [[24, 52, 5], [98, 58, 4], [18, 112, 4], [104, 104, 6]].map(([x, y, r]) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff"/>`).join('') : ''}
   <text x="60" y="${72 + T * .36}" text-anchor="middle" font-size="${T}" fill="${enc}" class="pn">${n}</text><text x="60" y="122" text-anchor="middle" class="pm_" fill="${enc}">${PMOT[k]}</text>
   ${[0, 1, 2, 3, 4, 5].map(j => `<path d="M4 ${133 + j * 5}H116" stroke="${j === c && !D && M !== 'carton' ? f.c : enc}" stroke-width="${j === c ? 4 : 1.1}" opacity="${j === c ? 1 : .38}"/>`).join('')}</g><rect x="4" y="4" width="112" height="162" rx="15" fill="none" stroke="${D ? f.c : '#fff'}" stroke-opacity="${D ? 1 : .55}" stroke-width="${D ? 3 : 2}"/><rect x="42" y="12" width="36" height="9" rx="4.500" fill="#0b0810"/></svg>`; }
const pend = (b, x = '') => `<button class="pd" data-b="${b[0]}:${b[1]}" ${x} style="--f:${FAM(b[0]).c}"><i class="lan"></i>${pass(b[0], b[1])}</button>`;

const propre = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const gagnes = p => FAMS.flatMap(f => SEUILS.map((s, i) => p.cpt[f.k] >= s ? [f.k, i] : 0).filter(Boolean)).sort((a, b) => b[1] - a[1] || FAMS.findIndex(f => f.k === a[0]) - FAMS.findIndex(f => f.k === b[0]));
const meilleurs = (p, n) => { const L = gagnes(p), v = new Set(), h = L.filter(b => !v.has(b[0]) && v.add(b[0])); return h.slice(0, n); };
const montres = (p, n) => { const c = b => b[0] + ':' + b[1]; if (E.pb) { const L = gagnes(p).map(c); return E.pb.filter(b => L.includes(b)).map(b => { const [k, i] = b.split(':'); return [k, +i]; }).slice(0, n); } return meilleurs(p, n); };
const balance = b => { b.classList.remove('bal'); void b.offsetWidth; b.classList.add('bal'); };

/* un pass en grand : on le tourne au doigt, au dos il y a ce qu'il a donné */
function enGrand(el, k, i, fin) {
  const f = FAM(k), g = PAR[f.p[i]], d = document.createElement('div'); d.className = 'grd'; d.style.setProperty('--f', f.c);
  d.innerHTML = `<div class="g3"><i class="lan"></i><div class="gt"><div class="fa rto">${pass(k, i)}<i class="rfc"><i class="refl"></i></i></div><div class="fa vers_"><b>${compte(f, SEUILS[i])}</b><span class="im">${vignette(g, ST0)}</span><small>Il a débloqué</small><strong>${g.n}</strong><em>Palier ${i + 1} sur 9</em></div></div></div><p>Tourne-le.</p><button class="bt so" data-a="fer">Fermer</button>`; el.appendChild(d);
  const T = $('.gt', d), R = $('.refl', d); let a = CALME ? 0 : -150, v = 0, but = 0, g_ = null, x0 = 0; const pose = () => { T.style.transform = `rotateY(${a.toFixed(1)}deg)`; R.style.transform = `translateX(${((a % 180) * 1.6).toFixed(1)}%)`; };
  const f_ = () => { if (!d.isConnected) return; if (!g_) { v += (but - a) * .05; v *= .82; a += v; } pose(); requestAnimationFrame(f_); }; f_();
  d.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; g_ = {x: e.clientX, a, m: 0}; d.setPointerCapture(e.pointerId); }); d.addEventListener('pointermove', e => { if (!g_) return; const n = g_.a + (e.clientX - g_.x) * .75; v = n - a; a = n; g_.m = Math.max(g_.m, Math.abs(e.clientX - g_.x)); });
  const l = () => { if (!g_) return; but = g_.m < 6 ? but + 180 : Math.round((a + v * 6) / 180) * 180; g_ = null; vibre(12); }; d.addEventListener('pointerup', l); d.addEventListener('pointercancel', l); $('button', d).onclick = e => { e.stopPropagation(); if (fin) return fin(); d.remove(); };
}
const lum_ = c => { const [r, g, b] = hex(c).map(v => (v /= 255) <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const PAGE = {plage: '#1a8ea6', l_phenix: '#a8321a', cerisiers: '#a8457c'};   // le sable va vers la mer, le phénix vers la braise
function palette(st) {
  st = enLeg(st); const M = MONDES[st.dec], u = st.dec === 'base', ac = u ? clair(st.col, 1) : M.bord;
  const nuit = (c, max, s_ = 1.2) => { let [h, s, l] = hsl(c); s = Math.min(.62, s * s_); l = Math.min(l, max); let r = deHsl(h, s, l); while (.93 / (lum_(r) + .05) < 8) r = deHsl(h, s, l -= .012); return r; }, plus = (c, d, k = 1) => { const [h, s, l] = hsl(c); return deHsl(h, s * k, Math.max(.075, l + d)); };
  const leg = st.dec[1] === '_', s0 = PAGE[st.dec] || (u ? st.col : leg ? mix(M.sol, ac, .3) : M.sol), fd = nuit(s0, .27, u ? .62 : 1.25), f2 = nuit(u ? st.col : mix(fd, M.ombre, .35), .17, u ? .7 : 1.1);
  return {fd, f2, ac, pn: plus(fd, .075), p2: plus(fd, .14), tr: plus(fd, .24, .9), ba: plus(fd, -.06)};
}
/* ce qui vole dans le monde, sur toute la page (même moteur que le décor) */
function pluie(c) {
  const o = {el: c, o: {}, actif: true, d: null, gr: null, mesure() { const p = c.parentNode; if (!p) return; o.w = p.clientWidth; o.h = p.clientHeight; o.dp = Math.min(2, devicePixelRatio || 1); c.width = o.w * o.dp; c.height = o.h * o.dp; o.gr = null; },
    pas(t, dt) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); if (!o.d) return; const z = {x: 0, y: 0, w: o.w, h: o.h}; if (!o.gr) o.gr = Array.from({length: Math.min(34, o.d.n)}, () => grain(o.d, z, 1)); dessineGrains(x, o.d, o.gr, t, dt, z, o.dp); },
    set(k) { const d = VOLE[MONDES[k].part]; o.d = d && d.f !== 'nuage' ? d : VOLE.poudre; if (k === 'base') o.d = null; o.gr = null; }};
  o.mesure(); TOUS.add(o); lance(); return o;
}

/* ═══════ LE PROFIL, DANS L'APPLI ═══════
   Trois ombres : le fond (le décor, fixe, derrière toute la page), la tête (nom, chiffres, phrase, badges), et le tiroir « Arranger ».
   Le reste (Épinglées, amis, Mes fiches, Mes prises) est celui de l'appli : seules ses couleurs viennent du décor. */
const PROF = {m: null, P: null, arr: false, fond: null, tete: null, reg: null, trio: null, H: 0, sol: .4, pt: false};
let ARRIVE = false;
const hote_ = (id, html) => { const h = document.createElement('div'); h.id = id; const r = ombre_(h); r.appendChild(Object.assign(document.createElement('div'), {className: 'rac9', innerHTML: html})); h.q = s => r.querySelector(s); h.r = r; return h; };
const moiP = () => ({cpt: E.cpt});
const maPhrase = () => pfGet().bio || '';
const mesChiffres = () => { const n = sheets.length, j = E.cpt.jours; return `${mille(n)} fiche${n > 1 ? 's' : ''} · ${compte(FAM('jours'), j)}`; };
function profMonte() {
  if (PROF.fond) return; const V = document.getElementById('v-plus');
  PROF.fond = hote_('tmm-fond', '<div class="fnd9 prf"><div class="sc"></div><div class="nap"></div><canvas class="plu"></canvas></div>'); PROF.fond.setAttribute('aria-hidden', 'true');
  PROF.tete = hote_('tmm-tete', `<div class="te9"><div class="haut"><button class="bt so pt" data-a="arr">Arranger</button><span class="pl"></span><button class="rd" data-a="reg" aria-label="Réglages">${dsIc('gear', 22)}</button></div><div class="esp"><button class="bxp" data-a="cad" hidden></button></div><header class="idt"></header></div>`);
  PROF.trio = hote_('tmm-trio', '<div class="tri9"></div>'); PROF.trio.r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vibre(12); if (b.dataset.v === 'defis' && E.att.length) return ouvre([['defis', {id: E.att[0]}], ['palier', {id: E.att[0]}]]); va(b.dataset.v); });
  PROF.reg = hote_('tmm-reg', '<div class="rg9"><div class="rgp"></div></div>'); PROF.reg.hidden = true;
  V.insertBefore(PROF.fond, V.firstChild); document.body.appendChild(PROF.reg); profTaille();
  PROF.m = new Monde(PROF.fond.q('.sc'), E.st, {sol: PROF.sol, k: profK(PROF.sol, PROF.pt ? .74 : .78)}); PROF.P = pluie(PROF.fond.q('.plu'));
  addEventListener('scroll', profBouge, {passive: true});
  addEventListener('resize', () => { if (curView !== 'plus' || !PROF.fond.isConnected) return; const a = PROF.reg.r.activeElement; if (a && a.tagName === 'INPUT') return; profTaille(); profPlace(); });
  PROF.tete.r.addEventListener('pointermove', e => { PROF.m.vise = [(e.clientX / innerWidth - .5) * 2, (e.clientY / PROF.H - .5) * 2]; });
  PROF.tete.r.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) { if (e.target.closest('.esp')) PROF.m.pouvoir(); return; } const d = b.dataset;
    if (d.a === 'cad') { vibre(20); return ouvreCadeau(); } if (d.a === 'arr') return arrange(true); if (d.a === 'reg') return pfSettings(); if (d.a === 'tous') return va('tousPass');
    if (d.b) { balance(b); vibre(12); va('badge', {b: d.b}); }
  });
  PROF.reg.r.addEventListener('input', e => { const P = pfGet(); P.bio = e.target.value.slice(0, 80); LS.set('gms_prof', P); profId(); });
  PROF.reg.r.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); });
  PROF.reg.r.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.a === 'fini') return arrange(false); if (d.a === 'hab') { arrange(false); return va('persB'); }
    if (d.d) { E.st = poser(E.st, PAR[d.d]); sauve(); PROF.m.set(E.st, {geste: 'hop'}); profCouleurs(); vibre(16); tabMedi(); return profCoche(); }
    if (d.t) { let L = montres(moiP(), 5).map(x => x.join(':')); L = L.includes(d.t) ? L.filter(x => x !== d.t) : L.concat(d.t).slice(-5); E.pb = L; sauve(); vibre(12); profId(); const n = PROF.tete.q(`.bdg [data-b="${d.t}"]`); if (n) balance(n); return profCoche(); }
  });
}
function profTaille() { const H = PROF.H = innerHeight; PROF.pt = H < 700; PROF.sol = PROF.arr ? (PROF.pt ? .26 : .315) : PROF.pt ? .4 : .405; PROF.fond.style.height = H + 'px'; const r = document.querySelector('#v-plus>.wrap').getBoundingClientRect(), g = r.width ? Math.max(0, Math.round(r.left + r.right - innerWidth)) : 0; /* la largeur de la barre de gauche */ document.body.style.setProperty('--tmm-g', (innerWidth >= 900 ? g : 0) + 'px'); }
// sur un grand écran le monde est plus grand : Médi garde une taille raisonnable
const profK = (sol, k) => { const w = PROF.fond.q('.sc').clientWidth || innerWidth, s = Math.max(w / 400, sol * PROF.H / 512); return Math.min(k, 330 / (408 * s)); };
function profPlace() {
  const k = PROF.arr ? (PROF.pt ? .5 : .62) : PROF.pt ? .74 : .78; PROF.m.o.k = profK(PROF.sol, k); PROF.m.sol(PROF.sol); PROF.P.mesure();
  const y = PROF.tete.getBoundingClientRect().top + scrollY; PROF.tete.q('.esp').style.height = Math.max(120, PROF.H * PROF.sol + (PROF.pt ? 2 : PROF.arr ? 4 : 12) - y) + 'px'; profBouge();
}
function profCouleurs() {
  const c = palette(E.st), V = document.getElementById('v-plus'), B = document.body; [V, PROF.reg].forEach(e => Object.keys(c).forEach(k => e.style.setProperty('--' + k, c[k])));
  B.style.setProperty('--tmm-ba', c.ba); B.style.setProperty('--tmm-fd', c.fd); PROF.fond.q('.sc').style.setProperty('--sol', c.fd); PROF.P.set(enLeg(E.st).dec);
}
function profBouge() {
  if (curView !== 'plus' || !PROF.m || !PROF.tete.isConnected) return; const H = PROF.H, y = Math.max(0, scrollY), vu = !PILE.length;
  PROF.fond.q('.sc').style.transform = `translate3d(0,${-Math.min(y, H) * .35}px,0)`; PROF.fond.q('.nap').style.transform = `translate3d(0,${H * PROF.sol - 26 - Math.min(y, H)}px,0)`;
  PROF.m.actif = vu && y < H * .7; PROF.P.actif = vu && !!PROF.P.d; lance();
}
// une page quittée ou recouverte ne dessine plus rien
function profPause() { if (PROF.m) PROF.m.actif = PROF.P.actif = false; }
function profId() {
  const n9 = String(pfGet().n || '').trim() || 'Toi', L = montres(moiP(), 5), n = gagnes(moiP()).length - L.length, ph = maPhrase();
  PROF.tete.q('.idt').innerHTML = `<h1${n9.length > 11 ? ' class="lg9"' : ''}>${propre(n9)}</h1><small>${mesChiffres()}</small>${ph ? `<p>${propre(ph)}</p>` : ''}${L.length ? `<div class="bdg">${L.map(b => pend(b, `aria-label="${compte(FAM(b[0]), SEUILS[b[1]])}"`)).join('')}${n > 0 ? `<button class="plus" data-a="tous" aria-label="Tous tes badges">+${n}</button>` : ''}</div>` : ''}`;
}
/* Arranger : la page change sous les yeux */
function arrange(v) {
  if (v === PROF.arr || (v && !PROF.m)) return; PROF.arr = v; const R = PROF.reg.q('.rgp'); scrollTo(0, 0);
  if (v) {
    const T = de('dec').filter(aMoi).filter(d => !d.leg || E.st.leg === d.leg), G = gagnes(moiP());
    R.innerHTML = `<label><span>Ta phrase</span><input maxlength="80" enterkeyhint="done" placeholder="Une phrase sur toi et ta guitare" value="${propre(maPhrase())}"></label><h3>Ton décor</h3><div class="rnp">${T.map(d => `<button data-d="${d.id}" aria-label="${d.n}">${d.v === 'base' ? `<span class="uni" style="background:${teinte(E.st, .4)}"></span>` : vignette(d, E.st)}</button>`).join('')}</div>${G.length ? `<h3>Tes badges <em></em></h3><div class="rnp bd_">${G.map(b => `<button data-t="${b[0]}:${b[1]}" aria-label="${compte(FAM(b[0]), SEUILS[b[1]])}">${pass(b[0], b[1])}</button>`).join('')}</div>` : ''}<div class="li"><button class="bt so" data-a="hab">L’habiller</button><button class="bt or" data-a="fini">Terminé</button></div>`;
    profCoche(); PROF.reg.hidden = false; void PROF.reg.offsetWidth;
  } else setTimeout(() => { if (!PROF.arr) PROF.reg.hidden = true; }, 420);
  PROF.reg.q('.rg9').classList.toggle('arr', v); PROF.tete.q('.te9').classList.toggle('arr', v); document.body.classList.toggle('tmm-arr', v); vibre(10); profTaille(); profPlace();
}
function profCoche() {
  const c = enLeg(E.st).dec, L = montres(moiP(), 5).map(b => b.join(':')), r = PROF.reg.r; $$('[data-d]', r).forEach(b => b.classList.toggle('on', b.dataset.d === 'dec:' + c)); $$('[data-t]', r).forEach(b => b.classList.toggle('on', L.includes(b.dataset.t)));
  const e = r.querySelector('.rgp em'); if (e) e.textContent = L.length + ' sur 5'; const o = r.querySelector('.rnp .on'); if (o && !PROF._vu) { PROF._vu = 1; o.parentNode.scrollLeft = o.offsetLeft - 120; }
}
/* la boîte posée à côté de Médi : elle n'est là que s'il y a quelque chose à ouvrir, et un toucher l'ouvre */
function profBoite() {
  const L = attente(), n = L.length, B0 = PROF.tete.q('.bxp'); B0.hidden = !n; if (!n) return;
  const g = L[0][0] === 'b' && L[0].includes('.') && (ARR[+L[0].split('.')[1] - 1] || {}).t === 'grand', m = n > 1 ? n + ' cadeaux' : 'Ouvre-moi'; if (B0._m === m + g) return; B0._m = m + g;
  B0.setAttribute('aria-label', n > 1 ? `${n} cadeaux à ouvrir` : 'Un cadeau à ouvrir'); B0.innerHTML = `<span class="bxi">${boite({grand: g})}</span><b>${m}</b>`;
}
/* trois portes de la même famille : un dessin, un nom, où on en est */
function profTrio() {
  const g = E.att.length, b = boitePrete(), n = paliersFaits(), a = Math.min(10, Math.floor(E.t.j / 3) + 1), mi = E.packs.length, haut = gagnes(moiP())[0] || ['fiches', 0];
  const t = (v, img, nom, et, on) => `<button data-v="${v}"><span class="im9 ${v}">${img}</span><b>${nom}</b><small${on ? ' class="on"' : ''}>${et}</small></button>`;
  PROF.trio.q('.tri9').innerHTML = t('defis', pass(haut[0], haut[1]), 'Mes défis', g ? `${g} à ouvrir` : `${n} sur ${FAMS.length * 9}`, g) + t('tournee', boiteImg('or', {}), 'Ma tournée', b ? 'Une boîte !' : `Arrêt ${a} sur 10`, b)
    + (TM_VENTE ? t('vitrine', `${banne}<img src="${garde('phat:tricorne', () => svgPiece('hat', 'tricorne', 220))}" alt=""><i></i>`, 'La vitrine', plsVie() ? 'Tout est à toi' : mi ? `${mi} pack${mi > 1 ? 's' : ''} à toi` : `${PAYANTS.length + COFFRETS.length} packs`) : '');
}
/* la page de l'appli, avec la nouvelle tête : le décor derrière, Épinglées en premier, puis Mes défis, Ma tournée et La vitrine */
function profHabille() {
  const body = document.getElementById('plus-body'), cov = body.querySelector('.pf-cover'), ch = body.querySelector('.pf-chips'), ep = body.querySelector('.pfe'); if (!cov || !ch) return;
  profMonte(); profBoite(); cov.innerHTML = ''; cov.className = 'pf-cover tmm-vide'; body.insertBefore(PROF.tete, body.firstChild); if (ep) PROF.tete.after(ep);
  ch.className = 'pf-chips tmm-trio'; ch.innerHTML = ''; ch.appendChild(PROF.trio); profTrio();
  if (PROF.arr) arrange(false); profTaille(); profId(); PROF.m.set(E.st, {net: 1}); profCouleurs(); profPlace(); setTimeout(() => { if (curView === 'plus') profPlace(); }, 60);
  if (ARRIVE) { ARRIVE = false; PROF.m.geste('entre'); setTimeout(() => dire('Te voilà chez toi. Le décor, la phrase, les badges : tout se change dans Arranger.', 'Arranger', () => arrange(true)), 500); }
}
/* un badge en grand, tous les badges : par-dessus la page */
ECR.badge = (el, o) => { el.className += ' vit9'; const [k, i] = o.b.split(':'); if (!FAM(k) || !SEUILS[+i]) return ferme(); enGrand(el, k, +i, retour); };
ECR.tousPass = el => { const L = gagnes(moiP()); el.innerHTML = `<div class="tps"><div class="haut" style="position:sticky;top:0">${rond('fer', 'x', 'Fermer')}</div><h1>${L.length} badge${L.length > 1 ? 's' : ''}</h1>${FAMS.map(f => { const l = L.filter(b => b[0] === f.k).reverse(); return l.length ? `<h3 style="color:${f.c}">${f.nom}</h3><div class="gr_">${l.map(b => `<button data-b="${b[0]}:${b[1]}">${pass(b[0], b[1])}</button>`).join('')}</div>` : ''; }).join('')}</div>`; el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return retour(); va('badge', {b: b.dataset.b}); }; };
