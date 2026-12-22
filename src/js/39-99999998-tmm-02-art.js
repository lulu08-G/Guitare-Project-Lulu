/* ═══════ LE MÉDI EN VOLUME : mêmes pièces que l'appli, éclairées (lumière en haut à gauche, ombre à droite, reflet du décor sur le bord) ═══════ */
const VB = [-100, -130, 400, 400];                       // le cadre de tous les calques de Médi
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const enHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return enHex(A.map((v, i) => v + (B[i] - v) * t)); };
function hsl(h) { let [r, g, b] = hex(h).map(v => v / 255); const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let H = 0; if (d) H = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; const l = (M + m) / 2; return [(H * 60 + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
function deHsl(h, s, l) { h = (h + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; const t = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return enHex(t.map(v => (v + m) * 255)); }
const vers = (h, cible, t) => { let d = ((cible - h + 540) % 360) - 180; return h + Math.max(-t, Math.min(t, d)); };
const ombre = (c, k = 1) => mix(c, '#2b1450', Math.min(.8, .46 * k));
const clair = (c, k = 1) => { const [h, s, l] = hsl(c); return deHsl(vers(h, 50, 12 * k), Math.min(1, s * 1.05), l + (1 - l) * .34 * k); };
const DARK = new Set(['#3a3640', '#8a4fd6', '#3fa36b', '#3d4fa8', '#7a2f45', '#5d6b3a']);
const lum = c => hsl(c)[2];
const encre = st => (MATS[st.mat] && MATS[st.mat].ink) || (DARK.has(st.col) ? '#f6f1ea' : '#16101c');

/* le filtre qui donne le volume : ombre propre en bas à droite, fin reflet du décor sur ce bord, lumière en haut à gauche */
const vol = (id, o = {}) => { const k = o.k || 1; return `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">`
  + `<feOffset in="SourceAlpha" dx="${-9 * k}" dy="${-10 * k}" result="o1"/><feGaussianBlur in="o1" stdDeviation="${6 * k}" result="b1"/><feComposite in="SourceAlpha" in2="b1" operator="out" result="s1"/><feFlood flood-color="${o.ombre || '#1d0f3c'}" flood-opacity="${o.op || .5}"/><feComposite in2="s1" operator="in" result="S"/>`
  + `<feOffset in="SourceAlpha" dx="${-3.2 * k}" dy="${-2.2 * k}" result="o2"/><feGaussianBlur in="o2" stdDeviation="${.9 * k}" result="b2"/><feComposite in="SourceAlpha" in2="b2" operator="out" result="s2"/><feFlood flood-color="${o.bord || '#ffd9b0'}" flood-opacity="${o.bo || .85}"/><feComposite in2="s2" operator="in" result="B"/>`
  + `<feOffset in="SourceAlpha" dx="${3 * k}" dy="${3.4 * k}" result="o3"/><feGaussianBlur in="o3" stdDeviation="${1.5 * k}" result="b3"/><feComposite in="SourceAlpha" in2="b3" operator="out" result="s3"/><feFlood flood-color="#fff" flood-opacity="${o.hi || .5}"/><feComposite in2="s3" operator="in" result="H"/>`
  + `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="S"/><feMergeNode in="B"/><feMergeNode in="H"/></feMerge></filter>`; };
const lg = (id, st, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, st, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;

/* ── les matières : de vraies matières de médiator, puis des plus folles. {g: dégradé, sur: dessin par-dessus, defs, ink, rouge…} ── */
const bruit = (id, fx, fy, oct, mat, seed = 3) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix values="${mat}"/></filter>`;
const etoile4 = (x, y, r) => { const k = r * .16; return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`; };
const MATS = {
  '': null,
  ecaille: {ink: '#fff3df', g: [[0, '#e08a35'], [.5, '#a84f17'], [1, '#6a2a0c']], defs: bruit('tx', .018, .022, 3, '0 0 0 0 .16  0 0 0 0 .05  0 0 0 0 .02  0 0 0 9 -4.5', 8), sur: '<rect width="200" height="220" filter="url(#tx)" opacity=".92"/>'},
  nacre: {ink: '#2a2038', g: [[0, '#fffaf2'], [.35, '#e6f4ef'], [.6, '#f6dff0'], [1, '#cfdcf7']], defs: bruit('tx', .012, .03, 3, '0 0 0 0 1  .4 0 0 0 .55  0 .4 0 0 .7  0 0 0 5 -2.3', 5), sur: '<rect width="200" height="220" filter="url(#tx)" opacity=".55"/><path d="M0 60Q60 30 110 64T200 50M0 120Q70 96 120 130T200 110" stroke="#fff" stroke-width="7" fill="none" opacity=".6"/>'},
  or: {ink: '#3b2205', g: [[0, '#fff6cf'], [.3, '#ffd45a'], [.55, '#d18a1c'], [.72, '#ffe592'], [1, '#a8640e']], sur: '<path d="M-10 96L110 -20H150L-10 140Z" fill="#fff" opacity=".45"/><path d="M-10 160L170 -20H182L-10 176Z" fill="#fff" opacity=".35"/>'},
  chrome: {ink: '#15131c', g: [[0, '#fbfdff'], [.32, '#aab6c9'], [.47, '#39404f'], [.52, '#e9eef7'], [.75, '#8f9bb1'], [1, '#434a5b']], sur: '<path d="M-10 104Q60 84 110 98T210 88V112Q150 104 100 116T-10 122Z" fill="#fff" opacity=".35"/>'},
  bois: {ink: '#fff0da', g: [[0, '#b56a33'], [1, '#6d3413']], defs: bruit('tx', .008, .13, 3, '0 0 0 0 .2  0 0 0 0 .07  0 0 0 0 .02  0 0 0 6 -3', 11), sur: '<g transform="rotate(68 100 110)"><rect x="-60" y="-60" width="320" height="340" filter="url(#tx)" opacity=".75"/></g><g fill="none" stroke="#f4dfb4" stroke-width="3"><circle cx="100" cy="142" r="19"/><circle cx="100" cy="142" r="25" stroke-dasharray="4 4"/></g>'},
  cuir: {ink: '#ffe9cc', g: [[0, '#a4592a'], [1, '#5d2b10']], defs: bruit('tx', .32, .32, 2, '0 0 0 0 .1  0 0 0 0 .03  0 0 0 0 .01  0 0 0 4 -2.1', 2), sur: `<rect width="200" height="220" filter="url(#tx)" opacity=".5"/><path d="${MP_BODY}" transform="translate(10 10) scale(.9)" fill="none" stroke="#f3cf94" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>`},
  holo: {ink: '#2a1a4a', g: [[0, '#ff9fd8'], [.28, '#ffe39a'], [.5, '#9ff5d6'], [.72, '#93c9ff'], [1, '#d6a4ff']], diag: 1, sur: '<path d="M-20 60L90 -30H130L-20 100ZM-20 180L190 0H206L-20 200Z" fill="#fff" opacity=".5"/>' + [[52, 40, 9], [150, 60, 7], [70, 150, 8], [126, 160, 10], [110, 28, 6]].map(p => `<path d="${etoile4(...p)}" fill="#fff"/>`).join('')},
  neon: {ink: '#fff', g: [[0, '#241a3d'], [1, '#120c22']], neon: 1},
  galaxie: {ink: '#fff', g: [[0, '#1c1f5a'], [.5, '#4c1f7a'], [1, '#0d1030']], defs: bruit('tx', .012, .018, 4, '0 0 0 0 1  0 0 0 0 .35  0 0 0 0 .8  0 0 0 4 -2', 21) + bruit('tx2', .015, .01, 4, '0 0 0 0 .3  0 0 0 0 .75  0 0 0 0 1  0 0 0 4 -2.1', 4), sur: '<rect width="200" height="220" filter="url(#tx)" opacity=".7"/><rect width="200" height="220" filter="url(#tx2)" opacity=".6"/>' + [[40, 40, 2], [60, 130, 1.6], [150, 40, 2.4], [160, 100, 1.5], [90, 30, 1.5], [110, 170, 2], [80, 160, 1.4], [32, 80, 1.5], [128, 140, 1.8], [100, 50, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('') + [[56, 60, 9], [148, 126, 11], [104, 188, 7]].map(p => `<path d="${etoile4(...p)}" fill="#fff"/>`).join('')},
  lave: {ink: '#fff2c0', g: [[0, '#2b1a22'], [1, '#160b10']], defs: bruit('tx', .02, .02, 2, '0 0 0 0 1  0 0 0 0 .35  0 0 0 0 .05  0 0 0 14 -7.6', 14) + '<filter id="fl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>', sur: '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><g id="cr"><path d="M20 60L52 40L78 48L104 22L140 36L182 26M52 40L46 8M104 22L112 0M20 128L58 142L84 124L98 146L88 176L104 214M98 146L134 136L170 150M134 136L150 116L186 112M58 142L50 176M78 48L74 30"/></g></g><use href="#cr" stroke="#ff4a14" stroke-width="15" fill="none" filter="url(#fl)"/><use href="#cr" stroke="#ff7a1f" stroke-width="7" fill="none"/><use href="#cr" stroke="#ffe07a" stroke-width="2.6" fill="none"/>'},
  glace: {ink: '#123a5c', g: [[0, '#f4fdff'], [.45, '#a9e2f7'], [1, '#4f9fd8']], sur: '<path d="M10 90L70 40L60 130ZM70 40L150 20L120 90ZM60 130L120 90L130 190ZM120 90L190 60L170 130Z" fill="#fff" opacity=".28"/><path d="M70 40L60 130L120 90ZM150 20L190 60L120 90Z" fill="#2f86c8" opacity=".16"/><path d="M10 90L70 40L150 20M60 130L120 90L190 60M120 90L130 190M70 40L60 130M150 20L120 90" stroke="#fff" stroke-width="2.4" opacity=".75" fill="none"/>'},
  verre: {ink: '#1a1230', verre: 1, sur: '<path d="M-10 120L120 -10H168L-10 170Z" fill="#fff" opacity=".32"/>'},
  plasma: {ink: '#fff', g: [[0, '#ff3d9a'], [.5, '#8a3cff'], [1, '#17c8ff']], diag: 1, sur: Array.from({length: 11}, (_, i) => `<path d="M0 ${20 + i * 20}H200" stroke="#fff" stroke-opacity="${.08 + i * .02}" stroke-width="2"/>`).join('')},
  caramel: {ink: '#3a1a06', g: [[0, '#ffd894'], [.5, '#e79a3c'], [1, '#a8541a']], sur: '<path d="M0 74Q40 58 66 78Q74 118 92 84Q128 58 140 86Q150 142 166 90Q184 70 210 76V0H0Z" fill="#7a3a12" opacity=".88"/><path d="M26 40Q50 22 90 26" stroke="#fff" stroke-opacity=".45" stroke-width="8" fill="none" stroke-linecap="round"/>'}
};
/* ── les motifs nouveaux (les anciens viennent de l'appli) ── */
const MOTS = {
  flam: c => `<path d="M-6 220V150Q14 160 18 128Q34 150 40 118Q58 156 66 104Q82 150 94 122Q104 150 118 96Q130 148 146 120Q152 152 168 112Q176 150 206 136V220Z" fill="${c}"/><path d="M10 220V186Q24 188 28 166Q42 186 50 158Q62 190 72 150Q86 188 98 164Q108 188 120 146Q132 186 146 164Q154 186 170 160V220Z" fill="${clair(c, .9)}" opacity=".75"/>`,
  dam: c => { let s = ''; for (let y = 0; y < 11; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2) s += `<rect x="${x * 20}" y="${y * 20}" width="20" height="20" fill="${c}" opacity=".7"/>`; return s; },
  ecla: c => `<g fill="${c}" opacity=".85"><path d="M34 120Q20 96 44 92Q56 70 72 88Q98 84 92 108Q110 126 88 136Q80 160 60 142Q36 148 34 120Z" transform="translate(40 48)"/><circle cx="150" cy="30" r="13"/><circle cx="166" cy="50" r="6"/><circle cx="40" cy="36" r="9"/><circle cx="26" cy="54" r="4"/><circle cx="64" cy="128" r="7"/><circle cx="50" cy="144" r="4"/><circle cx="156" cy="132" r="6"/></g>`,
  etl: c => [[40, 34, 13], [100, 26, 9], [156, 40, 14], [38, 104, 9], [166, 100, 10], [70, 142, 13], [128, 150, 12], [100, 186, 10], [100, 124, 8]].map(([x, y, r]) => `<path d="${mpStar(x, y, r)}" fill="${c}" opacity=".85"/>`).join(''),
  vag: c => { let s = ''; for (let i = 0; i < 6; i++) { const y = 26 + i * 34; s += `<path d="M-10 ${y}q20 -18 40 0t40 0 40 0 40 0 40 0 40 0" stroke="${c}" stroke-width="10" fill="none" opacity=".6"/>`; } return s; },
  six: c => [22, 53, 84, 115, 146, 177].map((x, i) => `<path d="M${x} -4V224" stroke="${c}" stroke-width="${7 - i}" opacity=".75"/>`).join('')
};

/* ── le calque arrière : aura dessinée, dos, corps, tenue, objet ── */
const DEVANT = new Set(['ronde', 'ambre', 'sol', 'etoilu', 'pixsh']);   // les lunettes : par-dessus les yeux
const LIBRE_H = {};                                                    // ce qui ne reçoit pas le filtre (le verre du bocal)
const AUR_SVG = new Set(['anneau', 'ondes', 'juste', 'harmoniques', 'lune', 'larsen', 'notes']);
const LUM0 = {bord: '#ffcf9e', ombre: '#1d0f3c'};
function morceaux(st) {
  const s = Object.assign({}, st, {mat: '', aura: 0, eye: 'cl', mot: MOTS[st.mot] ? '' : st.mot, acc: st.acc === 'guit' ? 'guit_' : st.acc});
  const p = mpParts(s); p.libre = s.out === 'sangle' ? !MP_PLUS.out.sangle : !!MP_PLUS.libre[s.out]; if (MOTS[st.mot]) p.mot = MOTS[st.mot](st.col2 || '#16101c'); return p;
}
const ROT = 'rotate(-14 100 110)';
function svgDoc(dedans, w) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.join(' ')}" width="${w}" height="${w}">${dedans}</svg>`; }
function svgArriere(st, w, L) {
  L = L || LUM0; const p = morceaux(st), M = MATS[st.mat], c = M && M.g ? M.g[Math.floor(M.g.length / 2)][1] : st.col;
  const g = M && M.g ? lg('co', M.g, 0, 0, M.diag ? 1 : .35, 1) : lg('co', [[0, clair(c, .55)], [.45, c], [1, mix(c, deHsl(hsl(c)[0] + (hsl(c)[0] > 180 ? -34 : 34), .8, .62), .55)]], .2, 0, .5, 1);
  const verre = M && M.verre, sombre = ombre(verre ? st.col : c, 1.15), neon = M && M.neon;
  let s = `<defs>${g}${vol('v1', {k: 1.5, bord: L.bord, ombre: L.ombre, op: verre ? .3 : .46, hi: .42})}${vol('v2', {k: .72, bord: L.bord, ombre: L.ombre, op: .5, hi: .4})}${M && M.defs || ''}<clipPath id="cb"><path d="${MP_BODY}"/></clipPath>${rg('hl', [[0, '#fff', .62], [1, '#fff', 0]])}<filter id="fb" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter><filter id="fc" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .03  0 0 0 0 .16  0 0 0 .55 0"/><feGaussianBlur stdDeviation="4"/></filter></defs>`;
  s += `<g transform="${ROT}">`;
  if (p.back) s += `<g filter="url(#v2)">${p.back}</g>`;
  if (neon) s += `<path d="${MP_BODY}" fill="none" stroke="${st.col}" stroke-width="22" opacity=".75" filter="url(#fb)"/>`;
  s += `<path d="${MP_BODY}" transform="translate(6.5 3.5)" fill="${sombre}"${verre ? ' opacity=".55"' : ''}/>`;                       // la tranche du médiator
  s += `<g filter="url(#v1)"><path d="${MP_BODY}" fill="${verre ? st.col : 'url(#co)'}"${verre ? ' fill-opacity=".62"' : ''}/></g>`;
  s += `<g clip-path="url(#cb)">${M && M.sur ? M.sur : ''}${M && !verre ? '' : p.mot}`;
  s += `<ellipse cx="66" cy="42" rx="64" ry="40" fill="url(#hl)" transform="rotate(-24 66 42)" opacity="${lum(c) > .8 ? .9 : .62}"/>`;
  if (p.H) s += `<g filter="url(#fc)" transform="translate(5 13)">${p.H}</g>`;
  if (!p.libre && p.O) s += `<g filter="url(#fc)" transform="translate(3 -5)">${p.O}</g><g filter="url(#v2)">${p.O}</g>`;
  s += `<path d="${MP_BODY}" fill="none" stroke="${L.bord}" stroke-width="5" opacity=".28" transform="translate(-1.5 -1)"/></g>`;
  if (neon) s += `<path d="${MP_BODY}" fill="none" stroke="${st.col}" stroke-width="8"/><path d="${MP_BODY}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".85"/>`;
  s += `<path d="M34 60Q36 34 62 25" stroke="#fff" stroke-width="7.5" stroke-linecap="round" fill="none" opacity="${p.H ? 0 : .8}"/>`;
  if (p.libre && p.O) s += `<g filter="url(#v2)">${p.O}</g>`;
  if (p.A && !DEVANT.has(st.acc)) s += `<g filter="url(#v2)">${p.A}</g>`;
  return svgDoc(s + '</g>', w);
}
function svgDevant(st, w, L) {
  L = L || LUM0; const p = morceaux(st), u = !st.leg && LUN[st.acc], d = u ? u.m : ''; if (!p.H && !d) return '';
  return svgDoc(`<defs>${vol('v2', {k: .8, bord: L.bord, ombre: L.ombre, op: .5, hi: .42})}</defs><g transform="${ROT}">${u && !u.noir ? `<path d="${u.v.join('')}" ${u.n}/>` : ''}<g filter="url(#v2)">${d}</g>${u ? u.r : ''}${LIBRE_H[st.hat] || ''}<g filter="url(#v2)">${p.H}</g></g>`, w);
}
function svgAura(st, w) {
  if (!AUR_SVG.has(st.aura)) return '';
  const r = MP_PLUS.aura[st.aura](st, 0, 'x') || {}; return svgDoc(`<defs><filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs><g filter="url(#gl)" opacity=".8">${r.derriere || ''}</g>${r.derriere || ''}`, w);
}
/* la pièce toute seule, éclairée (mousse du flight-case, tuiles) */
function svgPiece(k, v, w, o = {}) {
  const st = Object.assign({}, ST0, {hat: '', out: '', acc: '', [k]: v}), p = morceaux(st), d = (p.back || '') + (k === 'hat' ? p.H : k === 'out' ? p.O : p.A);
  const f = o.creux ? `<filter id="v2"><feColorMatrix values="0 0 0 0 .04  0 0 0 0 .03  0 0 0 0 .06  0 0 0 1 0"/></filter>` : vol('v2', {k: .8, op: .5, hi: .42});
  const z = k === 'out' ? CADRES.out : cadre(k, v);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${z.join(' ')}" width="${w}" height="${w}"><defs>${f}<clipPath id="cb"><path d="${MP_BODY}"/></clipPath></defs>${k === 'hat' && !o.creux && LIBRE_H[v] || ''}<g filter="url(#v2)">${k === 'out' && !p.libre ? `<g clip-path="url(#cb)">${d}</g>` : d}</g></svg>`;
}
const CADRES = {hat: [-10, -78, 220, 170], out: [0, 82, 200, 160], acc: [10, 30, 180, 180]};
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);

/* le cadre serré d'un chapeau ou d'un objet, mesuré une fois */
const _cadre = {}; let _mes = null;
function cadre(k, v) { const c = k + v; if (_cadre[c]) return _cadre[c]; const d = CADRES[k]; if (!_mes) { _mes = document.createElement('div'); _mes.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden'; document.body.appendChild(_mes); }
  _cadre[c] = d; _mes.innerHTML = svgPiece(k, v, 100); let b = null; const S = _mes.querySelector('svg'), M = S.getScreenCTM(); [...S.children].forEach(g => { if (g.tagName === 'g' || g.tagName === 'path') { try { const r = g.getBoundingClientRect(); if (r.width < 1) return; const I = M.inverse(), p = new DOMPoint(r.left, r.top).matrixTransform(I), q = new DOMPoint(r.right, r.bottom).matrixTransform(I); b = b ? [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], q.x), Math.max(b[3], q.y)] : [p.x, p.y, q.x, q.y]; } catch (e) {} } }); _mes.innerHTML = '';
  if (b) { const L = Math.max(b[2] - b[0], b[3] - b[1], 60) + 18, x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; _cadre[c] = [x - L / 2, y - L / 2, L, L].map(n => +n.toFixed(1)); } if (v === 'planete') { const [x, y, L] = _cadre[c]; _cadre[c] = [x + L * .5, y + L * .4, L * .52, L * .52]; } return _cadre[c]; }

/* ── Médi en petit dans l'appli : à plat (comme aujourd'hui), ou en volume (images prêtes d'avance, aucun filtre à l'écran) ── */
function svgPlat(st, w) {
  const p = morceaux(st), M = MATS[st.mat], g = M && M.g ? lg('co', M.g, 0, 0, M.diag ? 1 : .35, 1) : '', d = DEVANT.has(st.acc);
  return svgDoc(`<defs>${g}${M && M.defs || ''}<clipPath id="cb"><path d="${MP_BODY}"/></clipPath></defs><g transform="${ROT}">${p.back}<path d="${MP_BODY}" fill="${g ? 'url(#co)' : st.col}"/><g clip-path="url(#cb)">${M && M.sur ? M.sur : p.mot}${p.libre ? '' : p.O}</g><path d="M34 60Q36 34 62 25" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linecap="round" fill="none"/>${p.libre ? p.O : ''}${d ? '' : p.A}</g>${humSVG(st.eye, st)}<g transform="${ROT}">${d ? (LUN[st.acc].noir ? '' : `<path d="${LUN[st.acc].v.join('')}" ${LUN[st.acc].n}/>`) + LUN[st.acc].m + LUN[st.acc].r : ''}${LIBRE_H[st.hat] || ''}${p.H}</g>`, w);
}
