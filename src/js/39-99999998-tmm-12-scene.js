/* ═══════ UN MONDE VIVANT : les trois plans, ce qui vole, Médi et ses humeurs ═══════ */
const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
const entre = (a, b) => a + Math.random() * (b - a), un = L => L[Math.floor(Math.random() * L.length)];
/* ce qui vole : n, couleurs, tailles, vitesses (unités du monde par seconde), forme, zone (t = partout, m = autour de Médi) */
const VOLE = {
  poudre: {n: 22, c: ['#ffe3b0', '#fff'], r: [.8, 2], vx: [-6, 6], vy: [-9, -2], f: 'rond', a: .5},
  braises: {n: 34, c: ['#ff7a1f', '#ffb020', '#ff4a1c'], r: [1.2, 3], vx: [-10, 14], vy: [-60, -24], f: 'rond', osc: 12, lueur: 1, a: .95},
  fumee: {n: 9, c: ['#8fb0ff', '#c89aff'], r: [40, 80], vx: [-8, 8], vy: [-10, -3], f: 'nuage', a: .07},
  confettis: {n: 46, c: ['#ff5f8f', '#ffd84a', '#5fe0ff', '#fff', '#b9a7ff'], r: [3, 5.5], vx: [-14, 14], vy: [34, 74], f: 'papier', a: 1},
  pluie: {n: 90, c: ['#a9c8ff', '#d8e6ff'], r: [9, 18], vx: [-70, -60], vy: [520, 680], f: 'trait', a: .5},
  sable: {n: 40, c: ['#ffd9a0', '#e8a86a'], r: [.8, 2.2], vx: [40, 120], vy: [-8, 8], f: 'rond', osc: 8, a: .7},
  cendres: {n: 40, c: ['#ff7a1f', '#ffce5a', '#6a4a50'], r: [1, 3], vx: [-18, 10], vy: [-44, -14], f: 'rond', osc: 14, lueur: 1, a: .9},
  mouettes: {n: 3, c: ['#fff'], r: [7, 11], vx: [18, 34], vy: [-4, 3], f: 'oiseau', a: .95},
  etoiles: {n: 26, c: ['#fff', '#9fe8ff'], r: [1.5, 4], vx: [-3, 3], vy: [-2, 2], f: 'etoile', a: .9},
  pixels: {n: 26, c: ['#5fe8ff', '#ff4fd0', '#ffe14a'], r: [2.5, 5], vx: [0, 0], vy: [-46, -16], f: 'carre', a: .85},
  neige: {n: 70, c: ['#fff'], r: [1.2, 3.4], vx: [-14, 8], vy: [24, 60], f: 'rond', osc: 14, a: .9},
  copeaux: {n: 18, c: ['#f2c98a', '#ffe0b0'], r: [4, 7], vx: [-10, 10], vy: [14, 34], f: 'copeau', a: .9},
  petales: {n: 26, c: ['#ffc4e0', '#ff9ec8', '#fff0f6'], r: [4, 7], vx: [-26, 6], vy: [18, 42], f: 'petale', osc: 12, a: .95},
  feuilles: {n: 9, c: ['#7ac86a', '#b8d85a', '#ffc85a'], r: [5, 8], vx: [-24, 8], vy: [14, 30], f: 'feuille', osc: 14, a: .9},
  spores: {n: 34, c: ['#a8ffe0', '#ffd0f0', '#fff3b0'], r: [1.4, 3.4], vx: [-8, 8], vy: [-20, -5], f: 'rond', lueur: 1, osc: 10, a: .95},
  bulles: {n: 22, c: ['#e8ffff'], r: [3, 10], vx: [-5, 5], vy: [-52, -20], f: 'bulle', osc: 8, a: .8}
};
const AURAS = {
  pissenlits: {n: 20, c: ['#ffffff', '#fff6d8'], r: [7, 12], vx: [6, 24], vy: [-24, 2], f: 'graine', osc: 14, a: .95},
  veilleuse: {n: 16, c: ['#ffe9a8', '#cfd8ff', '#ffffff'], r: [3, 6], vx: [-4, 4], vy: [-14, -3], f: 'rond', osc: 9, lueur: 1, a: .95},
  ampoules: {n: 14, c: ['#ffd27a', '#ffb84a', '#fff0c8'], r: [6, 10], vx: [-3, 3], vy: [-9, 5], f: 'rond', osc: 6, lueur: 1, a: .95},
  etincelles: {n: 14, c: ['#ffd84a', '#fff'], r: [5, 12], vx: [-3, 3], vy: [-8, 2], f: 'etoile', a: 1},
  lucioles: {n: 16, c: ['#d8ff5a'], r: [2.5, 4], vx: [-14, 14], vy: [-12, 12], f: 'rond', lueur: 1, osc: 10, a: 1},
  poussiere: {n: 34, c: ['#ffd98a', '#fff3d0'], r: [1.4, 3.6], vx: [-5, 5], vy: [-16, -4], f: 'rond', lueur: 1, a: .95},
  braises: {n: 34, c: ['#ff7a1f', '#ffb020', '#ff4a1c'], r: [2, 5], vx: [-10, 10], vy: [-80, -34], f: 'losange', lueur: 1, a: 1},
  gouttes: {n: 26, c: ['#9fd8ff', '#d8f0ff'], r: [4, 7], vx: [-2, 2], vy: [90, 170], f: 'goutte', a: .95},
  confettis: {n: 40, c: ['#ff5f8f', '#ffd84a', '#5fe0ff', '#fff', '#7fe0c0'], r: [3.5, 6.5], vx: [-26, 26], vy: [20, 60], f: 'papier', a: 1},
  sable: {n: 46, c: ['#ffd9a0', '#ffb070', '#fff0d0'], r: [1.4, 3.4], vx: [60, 150], vy: [-12, 12], f: 'rond', osc: 10, a: .95},
  flammes: {n: 60, c: ['#ff4a1c', '#ff8a2a', '#ff6a1c'], r: [24, 44], vx: [-6, 6], vy: [-120, -60], f: 'flamme', a: 1, arr: 1},
  bulles: {n: 18, c: ['#d8f8ff'], r: [5, 13], vx: [-8, 8], vy: [-44, -16], f: 'bulle', osc: 10, a: .95},
  meteores: {n: 8, c: ['#fff', '#9fe8ff', '#ffc2f0'], r: [22, 40], vx: [-150, -90], vy: [70, 110], f: 'filante', a: 1},
  pixels: {n: 26, c: ['#5fe8ff', '#ff4fd0', '#ffe14a', '#4be08c'], r: [4, 8], vx: [0, 0], vy: [-60, -24], f: 'carre', a: 1},
  copeaux: {n: 22, c: ['#f2c98a', '#ffe0b0', '#d99a5a'], r: [6, 11], vx: [-16, 16], vy: [16, 40], f: 'copeau', a: 1},
  flocons: {n: 24, c: ['#fff', '#d8ecff'], r: [5, 10], vx: [-10, 10], vy: [16, 38], f: 'flocon', osc: 10, a: 1},
  accords: {n: 11, nv: 7, c: ['#ff8a2a', '#ffd84a', '#7fe0c0', '#b9a7ff', '#f6f1ea'], r: [15, 23], vx: [-7, 7], vy: [-26, -9], f: 'lettre', osc: 7, a: 1},
  coeurs: {n: 16, c: ['#ff5f8f', '#ff8fc4', '#ffc2dc'], r: [6, 12], vx: [-8, 8], vy: [-46, -18], f: 'coeur', osc: 9, a: 1},
  avions: {n: 8, c: ['#ffffff', '#ffe2c6', '#cfe8ff'], r: [13, 19], vx: [34, 62], vy: [-26, -8], f: 'avion', osc: 10, a: 1},
  disques: {n: 10, c: ['#ff8a2a', '#5fe0ff', '#ff8fc4', '#ffd84a'], r: [10, 16], vx: [-9, 9], vy: [-16, 10], f: 'disque', a: 1},
  petales: {n: 24, c: ['#ffc4e0', '#ff9ec8', '#fff0f6'], r: [7, 11], vx: [-26, 14], vy: [18, 42], f: 'petale', osc: 14, a: 1},
  feuilles: {n: 18, c: ['#ff8a2a', '#e8574a', '#ffc24a', '#b8743a'], r: [9, 14], vx: [-22, 22], vy: [18, 44], f: 'feuille', osc: 14, a: 1},
  papillons: {n: 9, c: ['#5fd8ff', '#ffb84a', '#c89aff', '#ff8fc4'], r: [10, 15], vx: [-18, 18], vy: [-14, 12], f: 'papillon', osc: 16, a: 1},
  lanternes: {n: 10, c: ['#ffb84a', '#ff8a4a', '#ffd98a'], r: [11, 17], vx: [-5, 5], vy: [-26, -9], f: 'lanterne', osc: 6, a: 1}
};
const _lett = ['Am', 'C', 'G', 'Em', 'D', 'F', 'E', 'A', 'Dm', 'B7'];
const long = c => c.length === 4 ? '#' + [...c.slice(1)].map(a => a + a).join('') : c;
const FORME = {
  graine: (x, r, p, t) => { x.rotate(Math.sin(t * 1.1 + p.a * 5) * .35); x.lineWidth = Math.max(1, r * .13); x.beginPath(); for (let i = -3; i <= 3; i++) { x.moveTo(0, 0); x.lineTo(Math.sin(i * .42) * r * 1.05, -Math.cos(i * .42) * r * 1.05); } x.moveTo(0, 0); x.lineTo(0, r * .9); x.stroke(); for (let i = -3; i <= 3; i++) { x.beginPath(); x.arc(Math.sin(i * .42) * r * 1.05, -Math.cos(i * .42) * r * 1.05, r * .13, 0, 7); x.fill(); } x.fillStyle = '#b98a4a'; x.beginPath(); x.ellipse(0, r * 1.02, r * .13, r * .3, 0, 0, 7); x.fill(); },
  lettre: (x, r, p, t) => { x.rotate(Math.sin(t * 1.4 + p.a * 5) * .16); x.font = `800 ${r}px "Bricolage Grotesque",Inter,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const m = _lett[Math.floor(p.a * 9.7) % 10]; x.lineWidth = r * .26; x.lineJoin = 'round'; x.strokeStyle = '#1a1024'; x.strokeText(m, 0, 0); x.fillText(m, 0, 0); },
  coeur: (x, r, p, t) => { x.rotate(Math.sin(t * 2 + p.a * 5) * .22); const k = r * (1 + .1 * Math.sin(t * 6 + p.a)); x.beginPath(); x.moveTo(0, k); x.bezierCurveTo(-k * 1.5, 0, -k * .9, -k * 1.1, 0, -k * .35); x.bezierCurveTo(k * .9, -k * 1.1, k * 1.5, 0, 0, k); x.fill(); x.globalAlpha *= .55; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-k * .46, -k * .34, k * .2, k * .13, -.7, 0, 7); x.fill(); },
  avion: (x, r, p, t) => { x.rotate(-.34 + Math.sin(t * 1.8 + p.a * 5) * .14); x.beginPath(); x.moveTo(r * 1.15, 0); x.lineTo(-r * .95, -r * .66); x.lineTo(-r * .5, 0); x.fill(); x.fillStyle = '#8fa4c8'; x.beginPath(); x.moveTo(r * 1.15, 0); x.lineTo(-r * .5, 0); x.lineTo(-r * .46, r * .58); x.fill(); x.fillStyle = p.c; x.beginPath(); x.moveTo(r * 1.15, 0); x.lineTo(-r * .3, r * .1); x.lineTo(-r * .72, r * .62); x.fill(); },
  disque: (x, r, p, t) => { x.rotate(p.a); x.scale(1, .55 + .45 * Math.abs(Math.sin(t * .9 + p.a * 4))); const c = p.c; x.fillStyle = '#17131f'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.strokeStyle = '#6a6278'; x.lineWidth = 1; [.86, .7, .54].forEach(k => { x.beginPath(); x.arc(0, 0, r * k, t * 3, t * 3 + 4.6); x.stroke(); }); x.fillStyle = c; x.beginPath(); x.arc(0, 0, r * .38, 0, 7); x.fill(); x.fillStyle = '#17131f'; x.beginPath(); x.arc(0, 0, r * .08, 0, 7); x.fill(); },
  petale: (x, r, p, t) => { x.rotate(p.a + t * p.w * .5); x.scale(1, .5 + .5 * Math.abs(Math.cos(t * 1.6 + p.a * 5))); x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.1, r * .2, -r * .8, -r, -r * .14, -r * .9); x.lineTo(0, -r * .62); x.lineTo(r * .14, -r * .9); x.bezierCurveTo(r * .8, -r, r * 1.1, r * .2, 0, r); x.fill(); },
  feuille: (x, r, p, t) => { x.rotate(p.a + Math.sin(t * 1.6 + p.a * 5) * .8); x.scale(1, .55 + .45 * Math.abs(Math.cos(t * 1.1 + p.a * 3))); x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(-r * .1, -r * .95, r, 0); x.quadraticCurveTo(-r * .1, r * .95, -r, 0); x.fill(); x.strokeStyle = 'rgba(60,24,12,.5)'; x.lineWidth = r * .13; x.beginPath(); x.moveTo(-r * 1.35, 0); x.lineTo(r * .7, 0); x.stroke(); },
  papillon: (x, r, p, t) => { x.rotate(Math.sin(t * .9 + p.a * 5) * .5); const b = .25 + .75 * Math.abs(Math.sin(t * 7 + p.a * 9)), c = p.c; [-1, 1].forEach(s => { x.save(); x.scale(s * b, 1); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(r * .3, -r * 1.2, r * 1.3, -r * 1.1, r * 1.05, -r * .2); x.quadraticCurveTo(r * .9, r * .1, 0, r * .06); x.bezierCurveTo(r * .9, r * .1, r * .95, r * .95, r * .4, r * .9); x.quadraticCurveTo(r * .1, r * .8, 0, 0); x.fill(); x.fillStyle = '#fff'; x.globalAlpha *= .7; x.beginPath(); x.arc(r * .72, -r * .5, r * .16, 0, 7); x.fill(); x.restore(); }); x.strokeStyle = '#1a1024'; x.lineWidth = r * .16; x.beginPath(); x.moveTo(0, -r * .5); x.lineTo(0, r * .6); x.stroke(); },
  lanterne: (x, r, p, t) => { x.rotate(Math.sin(t * 1.2 + p.a * 5) * .12); const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, p.c); g.addColorStop(1, '#fff3c0'); x.fillStyle = g; x.beginPath(); x.moveTo(-r * .5, r * .8); x.lineTo(-r * .72, -r * .5); x.quadraticCurveTo(0, -r * 1.3, r * .72, -r * .5); x.lineTo(r * .5, r * .8); x.fill(); x.fillStyle = '#a8431a'; x.fillRect(-r * .52, r * .74, r * 1.04, r * .16); },
  rond: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); },
  carre: (x, r) => x.fillRect(-r / 2, -r / 2, r, r),
  losange: (x, r) => { x.beginPath(); x.moveTo(0, -r); x.lineTo(r * .7, 0); x.lineTo(0, r); x.lineTo(-r * .7, 0); x.fill(); },
  papier: (x, r, p, t) => { x.rotate(p.a + t * p.w); x.scale(1, Math.cos(t * 4 + p.a * 5)); x.fillRect(-r / 2, -r * .8, r, r * 1.6); },
  trait: (x, r, p) => { x.lineWidth = 1.3; x.beginPath(); x.moveTo(0, 0); x.lineTo(r * .11, -r); x.stroke(); },
  etoile: (x, r, p, t) => { const k = r * (.55 + .45 * Math.sin(t * 3 + p.a * 9)), c = k * .16; x.beginPath(); x.moveTo(0, -k); x.quadraticCurveTo(c, -c, k, 0); x.quadraticCurveTo(c, c, 0, k); x.quadraticCurveTo(-c, c, -k, 0); x.quadraticCurveTo(-c, -c, 0, -k); x.fill(); },
  nuage: (x, r, p) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, p.c); g.addColorStop(1, long(p.c) + '00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); },
  oiseau: (x, r, p, t) => { const b = Math.sin(t * 5 + p.a * 9) * r * .5; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-r, -b); x.quadraticCurveTo(-r * .4, -r * .35, 0, 0); x.quadraticCurveTo(r * .4, -r * .35, r, -b); x.stroke(); },
  copeau: (x, r, p, t) => { x.rotate(p.a * 6 + t * p.w * .6); x.lineWidth = r * .36; x.beginPath(); x.arc(0, 0, r * .6, 0, 4.6); x.stroke(); },
  goutte: (x, r) => { x.beginPath(); x.moveTo(0, -r * 1.3); x.quadraticCurveTo(r * .8, 0, r * .6, r * .4); x.arc(0, r * .4, r * .6, 0, Math.PI); x.quadraticCurveTo(-r * .8, 0, 0, -r * 1.3); x.fill(); },
  flamme: (x, r, p, t) => { r *= 1 - .8 * p.u; const k = Math.sin(t * 7 + p.a) * r * .22, f = (r, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(k, -r * 1.7); x.quadraticCurveTo(r * .2 + k, -r * .9, r * .62, -r * .2); x.quadraticCurveTo(r * .95, r * .75, 0, r * .8); x.quadraticCurveTo(-r * .95, r * .75, -r * .62, -r * .2); x.quadraticCurveTo(-r * .1 + k * .4, -r * .5, k, -r * 1.7); x.fill(); }; f(r, p.c); f(r * .5, '#ffd84a'); },
  bulle: (x, r) => { x.lineWidth = 1.8; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.save(); x.globalAlpha *= .18; x.fill(); x.restore(); x.beginPath(); x.arc(0, 0, r * .66, 3.5, 4.5); x.stroke(); },
  filante: (x, r, p) => { const d = Math.hypot(p.vx, p.vy), g = x.createLinearGradient(0, 0, -p.vx / d * r * 1.8, -p.vy / d * r * 1.8); g.addColorStop(0, p.c); g.addColorStop(1, long(p.c) + '00'); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(-p.vx / d * r * 1.8, -p.vy / d * r * 1.8); x.stroke(); x.beginPath(); x.arc(0, 0, 2.6, 0, 7); x.fill(); },
  flocon: (x, r, p, t) => { x.rotate(t * p.w * .4 + p.a); x.lineWidth = 1.8; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); x.moveTo(0, -r * .6); x.lineTo(r * .28, -r * .86); x.moveTo(0, -r * .6); x.lineTo(-r * .28, -r * .86); x.stroke(); } }
};
function grain(d, z, age) {   // z = la zone {x, y, w, h} en unités du monde
  const p = {c: un(d.c), r: entre(...d.r), vx: entre(...d.vx), vy: entre(...d.vy), a: Math.random() * 6.28, w: entre(-3, 3), vie: z.m ? entre(1.4, 3) : entre(5, 11)};
  if (z.m) { const an = d.arr ? entre(-.5, 3.64) : Math.random() * 6.28, R = d.arr ? entre(.4, .72) : d.bas ? entre(.3, .75) : entre(.55, 1); p.x = z.x + Math.cos(an) * z.w * R; p.y = z.y + (d.bas ? z.h * entre(-.1, .75) : Math.sin(an) * z.h * R); if (d.arr) { p.vie = entre(.9, 1.5); p.y = z.y - z.h * .1 + Math.sin(an) * z.h * R; } if (d.vy[1] > 60) p.y = z.y - z.h * entre(.6, 1.1); }
  else { p.x = z.x + Math.random() * z.w; p.y = z.y + Math.random() * z.h; }
  p.t = age ? Math.random() * p.vie : 0; return p;
}
function dessineGrains(x, d, L, t, dt, z, k) {
  for (let i = 0; i < L.length; i++) { let p = L[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.u = p.t / p.vie;
    if (p.u >= 1 || (!z.m && (p.y > z.y + z.h + 30 || p.x > z.x + z.w + 60 || p.x < z.x - 60))) { p = L[i] = grain(d, z); if (!z.m && d.vy[0] > 20) p.y = z.y - 20; if (!z.m && d.vx[0] > 15) p.x = z.x - 20; p.u = 0; }
    let al = d.a * Math.min(1, p.u * 6, (1 - p.u) * 4); if (z.m && !d.arr) { const q = Math.hypot((p.x - z.x + z.w * .06) / (z.w * .5), (p.y - z.y + z.h * .08) / (z.h * .36)); al *= Math.max(0, Math.min(1, (q - .85) * 3)); } if (al <= 0) continue;
    x.save(); x.translate((p.x + (d.osc ? Math.sin(t * 1.6 + p.a) * d.osc : 0)) * k, p.y * k); x.fillStyle = x.strokeStyle = p.c; x.lineCap = 'round';
    if (d.lueur) { x.globalAlpha = al * .28; x.beginPath(); x.arc(0, 0, p.r * k * 2.8, 0, 7); x.fill(); }
    x.globalAlpha = al; FORME[d.f](x, p.r * k, p, t); x.restore(); }
}
const _img = {};   // les calques de Médi, gardés (une image par état)
const garde = (cle, f) => { if (_img[cle] == null) { const s = f(); _img[cle] = s ? uri(s) : ''; const L = Object.keys(_img); if (L.length > 260) L.slice(0, 80).forEach(k => delete _img[k]); } return _img[cle]; };
const cleSt = st => st.leg ? 'leg ' + st.leg : [st.col, st.col2, st.mot, st.hat, st.out, st.acc, st.mat].join('|');
const TOUS = new Set(); let _t0 = 0, _rb = 0;
const vit = m => m.actif && !m.o.fixe && !CALME && m.el.isConnected;
const lance = () => { if (!_rb && !document.hidden && [...TOUS].some(vit)) _rb = requestAnimationFrame(boucle); };   // rien à l'écran = rien ne tourne
class Monde {
  constructor(el, st, o = {}) {
    this.el = el; this.o = Object.assign({sol: .6, k: 1}, o); this.st = {}; this.cam = {x: 0, y: 0, z: 1}; this.par = [0, 0]; this.vise = [0, 0]; el.classList.add('md'); if (o.fixe) el.classList.add('fixe');
    el.innerHTML = '<div class="md-cam"><div class="md-loin"></div><div class="md-mil"></div><canvas class="md-vol"></canvas><div class="md-med"><i class="md-omb"></i><div class="md-corps"><img class="md-aur" alt=""><svg class="md-l1 lv" viewBox="' + VB.join(' ') + '" aria-hidden="true"></svg><img class="md-arr" alt=""><svg class="md-hum" viewBox="' + VB.join(' ') + '" aria-hidden="true"></svg><svg class="md-l2 lv" viewBox="' + VB.join(' ') + '" aria-hidden="true"></svg><img class="md-dev" alt=""></div></div><canvas class="md-vol2"></canvas><div class="md-dvt"></div></div><i class="md-bas"></i>';
    this.q = s => el.querySelector(s); this.actif = o.actif !== false; this.mesure(); this.set(st, {net: 1}); TOUS.add(this); lance();
    if (!o.fixe) { this._mv = e => { const r = el.getBoundingClientRect(); this.vise = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; }; el.addEventListener('pointermove', this._mv); }
  }
  mesure() {
    const w = this.w = this.el.clientWidth || 390, h = this.h = this.el.clientHeight || 844, o = this.o, s = this.s = Math.max(w / 400, o.sol * h / 512); this.solY = o.sol * h;
    const L = s * 480, x0 = w / 2 - 240 * s, y0 = this.solY - 520 * s;
    ['.md-loin', '.md-mil', '.md-dvt'].forEach(q => { const e = this.q(q); e.style.cssText = `width:${L}px;height:${680 * s}px;left:${x0}px;top:${y0}px`; });
    const m = this.m = 408 * s * o.k; this.q('.md-med').style.cssText = `width:${m}px;height:${m}px;left:${w / 2 - m * .515}px;top:${this.solY - m * .853}px`;
    this.q('.md-bas').style.top = y0 + 560 * s + 'px'; this.q('.md-bas').style.height = Math.max(0, h - y0 - 560 * s) + 'px';
    const dp = Math.min(2, devicePixelRatio || 1); ['.md-vol', '.md-vol2'].forEach(q => { const c = this.q(q); c.width = w * dp; c.height = h * dp; }); this.dp = dp;
    this.zT = {x: 0, y: 0, w: w / s, h: Math.min(h, this.solY + 150 * s) / s}; this.zM = {m: 1, x: w / 2 / s, y: this.solY / s - 108 * o.k, w: 158 * o.k, h: 140 * o.k}; this.gr = null;
  }
  set(st, o = {}) {
    const a = this.st, n = this.st = enLeg(Object.assign({}, ST0, st)), M = MONDES[n.dec] || MONDES.loge, neuf = a.dec !== n.dec; if (a.leg !== n.leg) this.el.classList.remove('pouv');
    if (neuf) { const P = plansDe(n.dec); ['loin', 'milieu', 'devant'].forEach((k, i) => { const e = this.q(['.md-loin', '.md-mil', '.md-dvt'][i]), im = new Image(); im.alt = ''; im.src = P[k]; if (o.net) { e.innerHTML = ''; e.appendChild(im); return; } im.className = 'va'; e.appendChild(im); const f = () => { requestAnimationFrame(() => im.classList.remove('va')); setTimeout(() => { while (e.firstChild !== im && e.firstChild) e.firstChild.remove(); }, 460); }; im.decode ? im.decode().then(f, f) : f(); }); this.el.style.setProperty('--sol', M.sol); this.el.style.setProperty('--bord', M.bord); this.dv = VOLE[M.part]; this.gr = null; } if (n.dec === 'base') this.el.style.setProperty('--sol', teinte(n));
    if (o.nu) { this.q('.md-med').style.opacity = 0; } else this.q('.md-med').style.opacity = 1;
    if (neuf || cleSt(a) !== cleSt(n)) { const w = 720, c = cleSt(n) + '|' + n.dec, t = this._tour = (this._tour || 0) + 1, A = new Image(), D = new Image(), u = garde('a' + c, () => svgArriere(n, w, M)), v = garde('d' + c, () => svgDevant(n, w, M)); A.src = u; D.src = v || u;
      const f = () => { if (t !== this._tour) return; this.q('.md-arr').src = u; const d = this.q('.md-dev'); d.style.visibility = v ? '' : 'hidden'; if (v) d.src = v; }; if (o.net) f(); else Promise.all([A, D].map(i => i.decode ? i.decode().catch(() => 0) : 0)).then(f); }
    if (a.leg !== n.leg) { this.q('.md-l1').innerHTML = legDos(n); this.q('.md-l2').innerHTML = legDev(n); this.el.classList.toggle('leg-f', !!(n.leg && LEG[n.leg].flotte)); }
    if (a.aura !== n.aura || o.net) { const s = garde('u' + n.aura, () => svgAura(n, 600)), e = this.q('.md-aur'); e.style.visibility = s ? '' : 'hidden'; if (s) e.src = s; this.da = AURAS[n.aura]; this.ga = null; }
    if (a.eye !== n.eye || a.col !== n.col || a.mat !== n.mat || a.acc !== n.acc || a.leg !== n.leg || o.net) { const s = this.q('.md-hum'); s.innerHTML = humSVG(n.eye, n); if (a.eye !== n.eye) { const c = this.q('.md-corps'); c.className = 'md-corps mv-' + (HUM[n.eye] || HUM.cl).mv; if (!o.net) { s.classList.remove('neuf'); void s.getBoundingClientRect(); s.classList.add('neuf'); } } s.classList.toggle('vif', !this.o.fixe && !CALME); }
    if (o.geste) this.geste(o.geste);
  }
  geste(g) { const e = this.q('.md-med'); e.classList.remove('g-saut', 'g-hop', 'g-entre', 'g-tour'); void e.offsetWidth; e.classList.add('g-' + g); }
  pouvoir() { const l = LEG[this.st.leg]; if (!l) return this.geste('saut'); this.geste('hop'); const e = this.el; e.classList.remove('pouv'); void e.offsetWidth; e.dataset.l = l.id; e.classList.add('pouv'); clearTimeout(this._p); const A = {phenix: 'flammes', etoiles: 'meteores', dragon: 'braises', foudre: 'etincelles', kintsugi: 'poussiere', automate: 'copeaux', vitrail: 'confettis', revenant: 'lucioles', rappel: 'confettis'}; this.da = AURAS[A[l.id]]; this.ga = null; this._p = setTimeout(() => { e.classList.remove('pouv'); this.da = AURAS[this.st.aura]; this.ga = null; }, 2200); }
  sol(v) { this.el.classList.add('bouge'); this.o.sol = v; this.mesure(); clearTimeout(this._b); this._b = setTimeout(() => this.el.classList.remove('bouge'), 460); }
  camera(x, y, z) { this.cam = {x, y, z}; }
  pas(t, dt) {
    const p = this.par, c = this.cam, d = this.dc || (this.dc = {x: 0, y: 0, z: 1}), f = 1 - Math.pow(.004, dt);
    p[0] += (this.vise[0] + Math.sin(t * .35) * .35 - p[0]) * f * .5; p[1] += (this.vise[1] * .5 - p[1]) * f * .5; ['x', 'y', 'z'].forEach(k => d[k] += (c[k] - d[k]) * f);
    const S = this.s, G = this.glis || 0, T = (q, k) => this.q(q).style.transform = `translate3d(${(-p[0] * k * S + G * (k < 5 ? .45 : k < 8 ? .28 : k < 10 ? .1 : -.25)).toFixed(2)}px,${(-p[1] * k * .4 * S).toFixed(2)}px,0)`;
    T('.md-loin', 3); T('.md-mil', 7); T('.md-med', 9); T('.md-dvt', 22); this.q('.md-cam').style.transform = `scale(${d.z.toFixed(4)}) translate3d(${d.x.toFixed(2)}px,${d.y.toFixed(2)}px,0)`;
    this.vol(t, dt);
  }
  vol(t, dt) {
    const k = this.s * this.dp, A = this.da, C = [this.q('.md-vol'), this.q('.md-vol2')].map(c => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); return x; });
    [[C[0], this.dv, 'gr', this.zT], [C[A && A.arr ? 0 : 1], A, 'ga', this.zM]].forEach(([x, d, g, z]) => { if (!d) return; if (!this[g]) this[g] = Array.from({length: d.n}, () => grain(d, z, 1)); dessineGrains(x, d, this[g], t, dt, z, k); });
  }
  fin() { TOUS.delete(this); }
}
function boucle(ms) { _rb = 0; const t = ms / 1000, dt = Math.max(0, Math.min(.05, t - _t0)); _t0 = t; TOUS.forEach(m => { if (!m.el.isConnected) { TOUS.delete(m); return; } if (vit(m)) m.pas(t, dt); }); lance(); }
document.addEventListener('visibilitychange', lance);
addEventListener('resize', () => TOUS.forEach(m => { if (m.el.isConnected) m.mesure(); }));

/* ── les images fixes : affiche d'un monde, vignette d'une pièce ── */
function affiche(st, o = {}) {   // un monde immobile qui remplit son cadre (o.sol : où est le sol, 0 à 1 ; o.k : taille de Médi)
  const P = plansDe(st.dec), M = MONDES[st.dec], c = cleSt(st) + '|' + st.dec;
  return `<span class="af" style="--sol:${st.dec === 'base' ? teinte(st) : M.sol};--af-y:${o.sol || .8};--af-k:${o.k || 1}"><img src="${P.loin}" alt=""><img src="${P.milieu}" alt="">${o.vide ? '' : `<span class="af-m">${mediFixe(st, 420, M, c)}</span>`}<img src="${P.devant}" alt=""></span>`;
}
function mediFixe(st, w, L, c) { st = enLeg(st); c = c || cleSt(st); const v = garde('d' + c, () => svgDevant(st, 720, L)), u = garde('u' + st.aura, () => svgAura(st, 600)); const V = `viewBox="${VB.join(' ')}" aria-hidden="true"`; return `<span class="mf">${u ? `<img src="${u}" alt="">` : ''}${st.leg ? `<svg ${V}>${legDos(st)}</svg>` : ''}<img src="${garde('a' + c, () => svgArriere(st, 720, L || (st.leg && MONDES['l_' + st.leg])))}" alt=""><svg viewBox="${VB.join(' ')}" aria-hidden="true">${humSVG(st.eye, st)}</svg>${st.leg ? `<svg ${V}>${legDev(st)}</svg>` : ''}${v ? `<img src="${v}" alt="">` : ''}</span>`; }
const VISAGE = '10 2 196 208';
function vignette(p, st, creux) {
  const k = p.k, v = p.v;
  if (k === 'eye') { st = Object.assign({}, enLeg(st), {acc: ''}); const c = st.mat && MATS[st.mat] && MATS[st.mat].g ? MATS[st.mat].g[1][1] : st.col; return `<svg class="vg vg-hum" viewBox="${VISAGE}" aria-hidden="true"><g transform="${ROT}"><path d="${MP_BODY}" transform="translate(5 3)" fill="${creux ? '#0c0a10' : ombre(c)}"/><path d="${MP_BODY}" fill="${creux ? '#24212b' : c}"/>${creux ? '' : `<path d="M34 60Q36 34 62 25" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`}</g>${humSVG(v, creux ? Object.assign({}, st, {col: '#3a3640', mat: ''}) : st)}</svg>`; }
  if (k === 'hat' || k === 'out' || k === 'acc') return v ? `<img class="vg" loading="lazy" src="${garde('p' + p.id + (creux ? 'x' : ''), () => svgPiece(k, v, 220, {creux}))}" alt="">` : RIEN;
  if (k === 'leg') return v ? `<span class="vg vg-leg">${mediFixe(Object.assign({}, ST0, {leg: v, eye: st.eye}), 300)}</span>` : RIEN;
  if (k === 'dec') return `<span class="vg vg-dec">${affiche(Object.assign({}, ST0, {dec: v}), {vide: 1})}</span>`;
  if (k === 'aura') return v ? `<img class="vg" src="${auraVig(v)}" alt="">` : RIEN;
  const s = Object.assign({}, ST0, k === 'col' ? {col: v} : k === 'mat' ? {mat: v, col: st.col} : {mot: v, col: st.col, col2: st.col2 || '#ff8a2a'}); Object.assign(s, enLeg(s));
  return `<img class="vg vg-med" loading="lazy" src="${garde('m' + cleSt(s), () => svgArriere(s, 260).replace(`viewBox="${VB.join(' ')}"`, 'viewBox="10 2 196 208"'))}" alt="">`;
}
const RIEN = '<svg class="vg vg-rien" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="17" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M18.500 41.500L41.500 18.500" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const _av = {};
function auraVig(k) { if (_av[k]) return _av[k]; const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), d = AURAS[k];
  if (!d) return _av[k] = uri(svgAura({aura: k}, 200).replace('</svg>', `<path d="${MP_BODY}" fill="#3a3640" transform="${ROT}"/></svg>`));
  const p = new Path2D(MP_BODY); x.save(); x.translate(100, 108); x.scale(.52, .52); x.rotate(-14 * Math.PI / 180); x.translate(-100, -110); x.fillStyle = '#3a3640'; x.fill(p); x.restore();
  const z = {m: 1, x: 100, y: 100, w: 84, h: 82}; for (let i = 0; i < Math.min(d.nv || (d.arr ? 26 : 16), d.n); i++) { const g = grain(d, z); g.vie = 2; g.t = 1; g.r *= d.arr ? .8 : 1.25; dessineGrains(x, d, [g], i, 0, z, 1); } return _av[k] = c.toDataURL(); }
