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

/* ═══════ LES GENS (exemples) ═══════ */
const TI = {ww: ['Wonderwall', 'Oasis', 'Em7 G Dsus4 A7sus4'], zo: ['Zombie', 'The Cranberries', 'Em C G D'], hd: ['Hey There Delilah', 'Plain White T’s', 'D F#m Bm G'], rm: ['Losing My Religion', 'R.E.M.', 'Am Em Dm G'], ha: ['Hallelujah', 'Leonard Cohen', 'C Am F G'], lb: ['Let It Be', 'The Beatles', 'C G Am F'], kd: ['Knockin’ on Heaven’s Door', 'Bob Dylan', 'G D Am C'], jo: ['Jolene', 'Dolly Parton', 'Am C G'], ri: ['Riptide', 'Vance Joy', 'Am G C'], sb: ['Stand by Me', 'Ben E. King', 'G Em C D']};
const PERS = {
  zoe: {n: 'Zoé', mot: 'Trois accords et une mauvaise blague.', st: COFFRET('pirate').st, cpt: {fiches: 118, prises: 57, rythmes: 31, partages: 64, aimes: 260, jours: 142}, f: [['jo', 'plage'], ['zo', 'garage'], ['ri', 'balcon'], ['sb', 'toits'], ['kd', 'ouest'], ['lb', 'cuisine']], cach: 4},
  olivier: {n: 'Olivier', mot: 'Je joue tous les soirs après la vaisselle.', st: legSt('phenix'), cpt: {fiches: 540, prises: 262, rythmes: 121, partages: 55, aimes: 34, jours: 1004}, f: [['rm', 'camp'], ['kd', 'ouest'], ['ha', 'club'], ['lb', 'studio'], ['ww', 'metro'], ['hd', 'balcon'], ['sb', 'bus']], cach: 0},
  nour: {n: 'Nour', mot: 'Premier mois, premiers barrés.', st: Object.assign({}, ST0, {col: '#7fe0c0', hat: 'beret', eye: 'ri', out: 'marin', dec: 'base'}), cpt: {fiches: 6, prises: 1, rythmes: 2, partages: 5, aimes: 0, jours: 12}, f: [['ri', 'parc'], ['sb', 'chambre']], cach: 1, np: 1},
  toi: {n: 'Toi', moi: 1, mot: 'Je note tout, sinon j’oublie.', f: [['ww', 'camp'], ['ha', 'neige'], ['hd', 'balcon'], ['kd', 'ouest'], ['rm', 'toits'], ['lb', 'studio'], ['zo', 'garage'], ['jo', 'phare'], ['ri', 'plage']], cach: 0}
};
const propre = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
let QUI = 'toi'; const p_retour = q => PERS[q].moi ? 'accueil' : 'profils'; const AJ = {};
const pers = q => { const p = PERS[q] || PERS.zoe; return p.moi ? Object.assign({}, p, {st: E.st, cpt: E.cpt, mot: E.pmot != null ? E.pmot : E.neuf ? '' : p.mot, f: p.f.slice(0, E.cpt.fiches)}) : p; };
const gagnes = p => FAMS.flatMap(f => SEUILS.map((s, i) => p.cpt[f.k] >= s ? [f.k, i] : 0).filter(Boolean)).sort((a, b) => b[1] - a[1] || FAMS.findIndex(f => f.k === a[0]) - FAMS.findIndex(f => f.k === b[0]));
const meilleurs = (p, n) => { const L = gagnes(p), v = new Set(), h = L.filter(b => !v.has(b[0]) && v.add(b[0])); return h.slice(0, n); };
const montres = (p, n) => { const c = b => b[0] + ':' + b[1]; if (p.moi && E.pb) { const L = gagnes(p).map(c); return E.pb.filter(b => L.includes(b)).map(b => { const [k, i] = b.split(':'); return [k, +i]; }).slice(0, n); } return meilleurs(p, n); };
const chiffres = p => `${mille(p.cpt.fiches)} fiche${p.cpt.fiches > 1 ? 's' : ''} · ${mille(p.cpt.jours)} jour${p.cpt.jours > 1 ? 's' : ''} joué${p.cpt.jours > 1 ? 's' : ''}`;
const btAj = q => PERS[q].moi ? `<button class="bt or pt" data-a="arr">Arranger</button>` : AJ[q] ? `<button class="bt so pt" data-a="aj">Demande envoyée</button>` : `<button class="bt or pt" data-a="aj">Ajouter</button>`;
const balance = b => { b.classList.remove('bal'); void b.offsetWidth; b.classList.add('bal'); };

/* un pass en grand : on le tourne au doigt, au dos il y a ce qu'il a donné */
function enGrand(el, k, i) {
  const f = FAM(k), g = PAR[f.p[i]], d = document.createElement('div'); d.className = 'grd'; d.style.setProperty('--f', f.c);
  d.innerHTML = `<div class="g3"><i class="lan"></i><div class="gt"><div class="fa rto">${pass(k, i)}<i class="rfc"><i class="refl"></i></i></div><div class="fa vers_"><b>${compte(f, SEUILS[i])}</b><span class="im">${vignette(g, ST0)}</span><small>Il a débloqué</small><strong>${g.n}</strong><em>Palier ${i + 1} sur 9</em></div></div></div><p>Tourne-le.</p><button class="bt so" data-a="fer">Fermer</button>`; el.appendChild(d);
  const T = $('.gt', d), R = $('.refl', d); let a = CALME ? 0 : -150, v = 0, but = 0, g_ = null, x0 = 0; const pose = () => { T.style.transform = `rotateY(${a.toFixed(1)}deg)`; R.style.transform = `translateX(${((a % 180) * 1.6).toFixed(1)}%)`; };
  const f_ = () => { if (!d.isConnected) return; if (!g_) { v += (but - a) * .05; v *= .82; a += v; } pose(); requestAnimationFrame(f_); }; f_();
  d.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; g_ = {x: e.clientX, a, m: 0}; d.setPointerCapture(e.pointerId); }); d.addEventListener('pointermove', e => { if (!g_) return; const n = g_.a + (e.clientX - g_.x) * .75; v = n - a; a = n; g_.m = Math.max(g_.m, Math.abs(e.clientX - g_.x)); });
  const l = () => { if (!g_) return; but = g_.m < 6 ? but + 180 : Math.round((a + v * 6) / 180) * 180; g_ = null; vibre(12); }; d.addEventListener('pointerup', l); d.addEventListener('pointercancel', l); $('button', d).onclick = e => { e.stopPropagation(); d.remove(); };
}
/* tous ses pass */
function tousPass(el, q) { const p = pers(q), L = gagnes(p), d = document.createElement('div'); d.className = 'tps'; d.innerHTML = `<div class="haut" style="position:sticky;top:0">${rond('fer', 'x', 'Fermer')}</div><h1>${L.length} pass</h1>${FAMS.map(f => { const l = L.filter(b => b[0] === f.k).reverse(); return l.length ? `<h3 style="color:${f.c}">${f.nom}</h3><div class="gr_">${l.map(b => `<button data-b="${b[0]}:${b[1]}">${pass(b[0], b[1])}</button>`).join('')}</div>` : ''; }).join('')}`; el.appendChild(d); d.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return d.remove(); const [k, i] = b.dataset.b.split(':'); enGrand(el, k, +i); }; }
function commun(el, q, e) { const b = e.target.closest('button'); if (!b) return 0; const d = b.dataset; if (d.a === 'ret') { va(p_retour(q)); return 1; } if (d.a === 'aj') { AJ[q] = !AJ[q]; vibre(20); b.outerHTML = btAj(q); return 1; } if (d.a === 'tous') { tousPass(el, q); return 1; } if (d.a === 'hab') { va('persB'); return 1; } return 0; }

/* ═══════ LE PROFIL : le décor n'est pas une image en haut, c'est toute la page.
   Le monde reste derrière, ce qui vole dedans traverse la page entière, et chaque couleur (cartes, traits, barre du bas) sort de lui. ═══════ */
const lum_ = c => { const [r, g, b] = hex(c).map(v => (v /= 255) <= .04 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const PAGE = {plage: '#1a8ea6', l_phenix: '#a8321a', cerisiers: '#a8457c'};   // le sable va vers la mer, le phénix vers la braise
function palette(st) {
  st = enLeg(st); const M = MONDES[st.dec], u = st.dec === 'base', ac = u ? clair(st.col, 1) : M.bord;
  const nuit = (c, max, s_ = 1.2) => { let [h, s, l] = hsl(c); s = Math.min(.62, s * s_); l = Math.min(l, max); let r = deHsl(h, s, l); while (.93 / (lum_(r) + .05) < 8) r = deHsl(h, s, l -= .012); return r; }, plus = (c, d, k = 1) => { const [h, s, l] = hsl(c); return deHsl(h, s * k, Math.max(.075, l + d)); };
  const leg = st.dec[1] === '_', s0 = PAGE[st.dec] || (u ? st.col : leg ? mix(M.sol, ac, .3) : M.sol), fd = nuit(s0, .27, u ? .62 : 1.25), f2 = nuit(u ? st.col : mix(fd, M.ombre, .35), .17, u ? .7 : 1.1);
  return {fd, f2, ac, pn: plus(fd, .075), p2: plus(fd, .14), tr: plus(fd, .24, .9), ba: plus(fd, -.06)};
}
const PROF = {   // ce que le profil d'aujourd'hui a déjà
  prises: [['Wonderwall', 'Couplet · 0:42', 5], ['Hallelujah', 'Arpège · 1:18', 9], ['Zombie', 'Refrain · 0:31', 3]]
};
const pinsDe = p => p.moi ? (E.pins || (E.neuf ? [] : p.f.slice(0, 3).map(a => a[0]))).filter(k => p.f.some(a => a[0] === k)) : p.f.slice(0, p.np || 3).map(a => a[0]);
const cv_ = d => `<span class="cv">${affiche(Object.assign({}, ST0, {dec: d}), {vide: 1})}</span>`;
/* ce qui vole dans le monde, sur toute la page (même moteur que le décor) */
function pluie(c) {
  const o = {el: c, o: {}, actif: true, d: null, gr: null, mesure() { const p = c.parentNode; o.w = p.clientWidth; o.h = p.clientHeight; o.dp = Math.min(2, devicePixelRatio || 1); c.width = o.w * o.dp; c.height = o.h * o.dp; o.gr = null; },
    pas(t, dt) { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); if (!o.d) return; const z = {x: 0, y: 0, w: o.w, h: o.h}; if (!o.gr) o.gr = Array.from({length: Math.min(34, o.d.n)}, () => grain(o.d, z, 1)); dessineGrains(x, o.d, o.gr, t, dt, z, o.dp); },
    set(k) { const d = VOLE[MONDES[k].part]; o.d = d && d.f !== 'nuage' ? d : VOLE.poudre; if (k === 'base') o.d = null; o.gr = null; }};
  o.mesure(); TOUS.add(o); return o;
}
function profil(el, o) {
  const q = QUI = o.id && PERS[o.id] ? o.id : 'toi', moi = !!PERS[q].moi; let p = pers(q), arr = false, ong = 'f'; const H = el.clientHeight, pt = H < 700, sol = pt ? .4 : .405; el.className += ' prf';
  el.innerHTML = `<div class="sc"></div><div class="nap"></div><canvas class="plu"></canvas><div class="dfl"><div class="esp" style="height:${H * sol + (pt ? 6 : 14)}px"></div><header class="idt"></header><div class="pin_"></div>${moi ? '<div class="deux"><button data-a="def">Mes défis</button><button data-a="tou">Ma tournée</button></div>' : ''}<div class="fi__"></div></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span>${moi ? '<button class="bt so pt" data-a="arr">Arranger</button>' : ''}</div>${barre(moi ? 'pro' : 'hub')}<div class="rgp"></div>`;
  const S = $('.sc', el), D = $('.dfl', el), N = $('.nap', el), m = new Monde(S, p.st, {sol, k: pt ? .74 : .78}), P = pluie($('.plu', el));
  const couleurs = () => { const c = palette(p.st); Object.keys(c).forEach(k => el.style.setProperty('--' + k, c[k])); S.style.setProperty('--sol', c.fd); P.set(enLeg(p.st).dec); };
  const bouge = () => { const y = D.scrollTop; S.style.transform = `translate3d(0,${-Math.min(y, H) * .35}px,0)`; N.style.transform = `translate3d(0,${H * sol - 26 - (el._n || 0) - Math.min(y, H)}px,0)`; m.actif = y < H * .7; $('.haut', el).classList.toggle('cache', y > H * .3 && !arr); };
  const id = () => { const L = montres(p, 5), n = gagnes(p).length - L.length; $('.idt', el).innerHTML = `<div class="l1"><h1>${p.n}</h1>${moi ? '' : btAj(q)}</div><small>${chiffres(p)}</small>${p.mot ? `<p>${propre(p.mot)}</p>` : ''}<div class="bdg">${L.map((b, i) => pend(b, `aria-label="${compte(FAM(b[0]), SEUILS[b[1]])}"`)).join('')}${n > 0 ? `<button class="plus" data-a="tous" aria-label="Tous les badges">+${n}</button>` : ''}</div>`; };
  const pin = () => { const L = pinsDe(p); $('.pin_', el).innerHTML = `<h2>Épinglées</h2>${L.length ? `<div class="gri">${L.map(k => { const f = p.f.find(a => a[0] === k); return `<button class="tui" data-k="${k}">${cv_(f[1])}<b>${TI[k][0]}</b></button>`; }).join('')}</div>` : moi ? `<div class="vid_"><i></i><p>Garde le doigt sur une fiche : elle passe ici, en premier.</p></div>` : ''}`; };
  const fic = () => { const L = pinsDe(p), R = p.f.filter(a => !L.includes(a[0])).concat(moi ? p.f.filter(a => L.includes(a[0])) : []); $('.fi__', el).innerHTML = moi
    ? `<div class="ong"><button data-o="f" class="${ong === 'f' ? 'on' : ''}">Mes fiches</button><button data-o="p" class="${ong === 'p' ? 'on' : ''}">Mes prises</button></div>` + (ong === 'f' ? `<div class="gri">${R.map(([k, d]) => `<button class="tui" data-k="${k}">${cv_(d)}<b>${TI[k][0]}</b></button>`).join('')}</div>` : E.neuf ? '<p class="ri">Ta première prise arrivera ici.</p>' : PROF.prises.map(([a, b, g]) => { const r = alea(g * 31); return `<div class="pri">${`<span class="ond">${Array.from({length: 22}, () => `<i style="height:${20 + r() * 80 | 0}%"></i>`).join('')}</span>`}<span><b>${a}</b><small>${b}</small></span></div>`; }).join(''))
    : (R.length ? `<h2>Ses fiches</h2>` + R.map(([k, d]) => { const [a, b, c] = TI[k]; return `<div class="fi_">${cv_(d)}<span class="ft"><b>${a}</b><small>${b}</small><span class="ac">${c.split(' ').map(x => `<i>${x}</i>`).join('')}</span></span></div>`; }).join('') : '') + (p.cach ? `<p class="ri">${p.cach > 1 ? p.cach + ' autres fiches, pour ses amis.' : 'Une autre fiche, pour ses amis.'}</p>` : ''); };
  const tout = () => { p = pers(q); couleurs(); id(); pin(); fic(); };
  /* Arranger : la page change sous les yeux */
  const regle = () => { const R = $('.rgp', el), T = de('dec').filter(aMoi).filter(d => !d.leg || E.st.leg === d.leg), G = gagnes(p);
    R.innerHTML = `<label><span>Ta phrase</span><input maxlength="48" placeholder="Une phrase sur toi et ta guitare" value="${propre(p.mot)}"></label><h3>Ton décor</h3><div class="rnp">${T.map(d => `<button data-d="${d.id}" aria-label="${d.n}">${d.v === 'base' ? `<span class="uni" style="background:${teinte(E.st, .4)}"></span>` : vignette(d, E.st)}</button>`).join('')}</div><h3>Tes badges <em></em></h3><div class="rnp bd_">${G.map(b => `<button data-t="${b[0]}:${b[1]}">${pass(b[0], b[1])}</button>`).join('')}</div><div class="li"><button class="bt so" data-a="hab">L’habiller</button><button class="bt or" data-a="fini">Terminé</button></div>`; coche(); };
  const coche = () => { const c = enLeg(E.st).dec, L = montres(p, 5).map(b => b.join(':')); $$('[data-d]', el).forEach(b => b.classList.toggle('on', b.dataset.d === 'dec:' + c)); $$('[data-t]', el).forEach(b => b.classList.toggle('on', L.includes(b.dataset.t))); const e = $('.rgp em', el); if (e) e.textContent = L.length + ' sur 5'; };
  const mode = v => { arr = v; if (v) regle(); D.scrollTop = 0; el.classList.toggle('arr', v); const s_ = v ? (pt ? .26 : .315) : sol; m.o.k = v ? (pt ? .5 : .62) : pt ? .74 : .78; m.sol(s_); $('.esp', el).style.height = H * s_ + (pt ? 2 : v ? 4 : 14) + 'px'; el._n = v ? H * (sol - s_) : 0; D.style.overflowY = v ? 'hidden' : ''; bouge(); };
  tout(); bouge(); D.addEventListener('scroll', bouge, {passive: true});
  if (o.neuf) { const b = document.createElement('div'); b.className = 'mot_'; b.innerHTML = `${mediOr('ri')}<p>Te voilà chez toi. Le décor, la phrase, les badges : tout se change dans Arranger.</p>`; el.appendChild(b); setTimeout(() => b.classList.add('off'), 5200); b.onclick = () => b.classList.add('off'); }
  /* garder le doigt sur une fiche : elle s'épingle, ou se décroche */
  let app = null, fait = 0; const lache = () => { clearTimeout(app); app = null; };
  if (moi) { D.addEventListener('pointerdown', e => { const b = e.target.closest('.tui'); fait = 0; if (!b || arr) return; const x = e.clientX, y = e.clientY; app = setTimeout(() => { fait = 1; vibre(30); const k = b.dataset.k, L = pinsDe(p); E.pins = L.includes(k) ? L.filter(a => a !== k) : L.concat(k).slice(-3); sauve(); pin(); const n = $(`.pin_ [data-k="${k}"]`, el); if (n) { n.classList.add('nv'); if (D.scrollTop > H * .35) D.scrollTo({top: H * .2, behavior: 'smooth'}); } }, 260); D._xy = [x, y]; });
    D.addEventListener('pointermove', e => { if (app && Math.hypot(e.clientX - D._xy[0], e.clientY - D._xy[1]) > 9) lache(); }); ['pointerup', 'pointercancel', 'scroll'].forEach(t => D.addEventListener(t, lache)); D.addEventListener('contextmenu', e => e.preventDefault()); }
  el.addEventListener('input', e => { E.pmot = e.target.value; sauve(); p = pers(q); id(); });
  el.addEventListener('click', e => { if (e.target.closest('.grd,.tps')) return; if (e.target.closest('.esp')) return m.pouvoir(); const b = e.target.closest('button'); if (!b || fait) return; const d = b.dataset;
    if (d.n) return onglet(el, d.n, moi ? 'pro' : 'hub'); if (d.a === 'def') return va('defis'); if (d.a === 'tou') return va('tournee'); if (d.a === 'arr') return mode(true); if (d.a === 'fini') return mode(false);
    if (d.o) { ong = d.o; vibre(8); return fic(); }
    if (d.d) { E.st = poser(E.st, PAR[d.d]); sauve(); p = pers(q); m.set(p.st, {geste: 'hop'}); couleurs(); vibre(16); return coche(); }
    if (d.t) { let L = montres(p, 5).map(x => x.join(':')); L = L.includes(d.t) ? L.filter(x => x !== d.t) : L.concat(d.t).slice(-5); E.pb = L; sauve(); vibre(12); id(); const n = $(`.bdg [data-b="${d.t}"]`, el); if (n) balance(n); return coche(); }
    if (d.b) { const [k, i] = d.b.split(':'); balance(b); vibre(12); return enGrand(el, k, +i); }
    commun(el, q, e); });
  if (o.arr) mode(true);
}

/* les autres : on touche quelqu'un, on entre chez lui */
function profils(el) {
  el.className += ' acc chx prs'; el.innerHTML = `<div class="haut">${rond('ret', 'ret', 'Retour')}</div><h1>Les autres profils</h1><p class="sst_">Trois personnes d’exemple. Chacune a sa page à elle.</p><div class="acc-l">${['zoe', 'olivier', 'nour'].map(k => { const p = pers(k); return `<button class="car" data-q="${k}">${affiche(p.st, {sol: .86, k: .9})}<span class="tx"><b>${p.n}</b><span>${chiffres(p)}</span></span></button>`; }).join('')}</div>`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return va('accueil'); va('profil', {id: b.dataset.q}); };
}
