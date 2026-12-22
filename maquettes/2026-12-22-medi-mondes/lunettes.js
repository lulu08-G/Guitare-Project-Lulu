/* ═══════ LES LUNETTES : posées sur les yeux, jamais à côté.
   v = la forme des verres (un par œil), c = leur centre, n = le verre, m = la monture, r = les reflets.
   Verre foncé : l'humeur s'y lit en clair, comme sur un écran. Verre clair : on voit les yeux à travers. ═══════ */
const _bx = (x, y, w, h, a, b) => `M${x + a} ${y}H${x + w - b}Q${x + w} ${y} ${x + w} ${y + b}V${y + h - a}Q${x + w} ${y + h} ${x + w - a} ${y + h}H${x + a}Q${x} ${y + h} ${x} ${y + h - a}V${y + a}Q${x} ${y} ${x + a} ${y}Z`;
const _et5 = (x, y, r) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .56 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('') + 'Z';
const _rd = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const _pix = (L, x0, y0, q, c) => L.map((l, j) => [...l].map((k, i) => c[k] ? `<rect x="${x0 + i * q}" y="${y0 + j * q}" width="${q + .4}" height="${q + .4}" fill="${c[k]}"/>` : '').join('')).join('');
const _bras = (c, w, y = 76, g = 46, d = 160) => `<path d="M${g} ${y}L${g - 24} ${y - 8}M${d} ${y}L${d + 24} ${y - 8}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const LUN = {
  ronde: {v: [_rd(74, 85, 29), _rd(132, 85, 29)], n: 'fill="#e6f4ff" fill-opacity=".2"',
    m: _bras('#c9991a', 6, 80, 43, 163) + `<path d="${_rd(74, 85, 29)}${_rd(132, 85, 29)}" fill="none" stroke="#d9a520" stroke-width="7"/><path d="M99 80q4-6 8 0" stroke="#d9a520" stroke-width="6" fill="none"/>`,
    r: '<path d="M55 78Q59 64 72 62M113 78Q117 64 130 62" stroke="#fff" stroke-opacity=".75" stroke-width="4" fill="none" stroke-linecap="round"/>'},
  sol: {noir: 1, k: .84, c: [[74, 85], [132, 85]], v: [_bx(45, 60, 56, 50, 20, 9), _bx(105, 60, 56, 50, 20, 9)], n: 'fill="#17151f"',
    m: _bras('#0f0d14', 8, 74, 46, 160) + `<path d="${_bx(45, 60, 56, 50, 20, 9)}${_bx(105, 60, 56, 50, 20, 9)}" fill="none" stroke="#0f0d14" stroke-width="7"/><path d="M42 61H164" stroke="#0f0d14" stroke-width="9" stroke-linecap="round"/><path d="M99 76q4-6 8 0" stroke="#0f0d14" stroke-width="6" fill="none"/>`,
    r: '<path d="M52 78L62 66M110 78L120 66" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>'},
  ambre: {v: [_bx(46, 58, 55, 54, 25, 10), _bx(105, 58, 55, 54, 25, 10)], n: 'fill="#ff9a2e" fill-opacity=".42"',
    m: _bras('#4a2a14', 6, 74, 46, 160) + `<path d="${_bx(46, 58, 55, 54, 25, 10)}${_bx(105, 58, 55, 54, 25, 10)}" fill="none" stroke="#5a3218" stroke-width="6"/><path d="M44 58H162" stroke="#5a3218" stroke-width="7" stroke-linecap="round"/>`,
    r: '<path d="M54 100L88 64M113 100L147 64" stroke="#fff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>'},
  etoilu: {noir: 1, k: .74, c: [[72, 87], [134, 87]], v: [_rd(72, 87, 24), _rd(134, 87, 24)], n: 'fill="#43103f"',
    m: _bras('#d92c63', 7, 74, 44, 162) + `<path d="${_et5(72, 86, 40)}${_rd(72, 87, 23)}${_et5(134, 86, 40)}${_rd(134, 87, 23)}" fill="#ff4f8f" fill-rule="evenodd" stroke="#ff4f8f" stroke-width="9" stroke-linejoin="round"/>`,
    r: '<path d="M56 82q3-9 12-11M118 82q3-9 12-11" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>'},
  pixsh: {noir: 1, k: .8, c: [[73, 87], [133, 87]], v: ['M46 64H100V100H91V109H55V100H46Z', 'M106 64H160V100H151V109H115V100H106Z'], n: 'fill="#1d1730"',
    m: _pix(['################'], 31, 56, 9, {'#': '#0f0c16'}) + '<path d="M46 64H100V100H91V109H55V100H46ZM106 64H160V100H151V109H115V100H106Z" fill="none" stroke="#0f0c16" stroke-width="7" stroke-linejoin="miter"/>',
    r: _pix(['oo', 'o.'], 51, 69, 6, {o: '#8f7bd6'}) + _pix(['oo', 'o.'], 111, 69, 6, {o: '#8f7bd6'})}
};
Object.keys(LUN).forEach(k => { const L = LUN[k], A0 = `<path d="${L.v.join('')}" ${L.n}/>${L.m}${L.r}`; MP_PLUS.acc[k] = () => A0; });
/* les yeux d'un Médi qui porte des verres foncés */
function yeuxVerre(s, L, id) {
  const V = L.v.join(''), clairs = s('#f6f1ea');
  return `<clipPath id="lh${id}"><path clip-rule="evenodd" d="M-300 -300H500V500H-300ZM40 26H166V113H40Z"/></clipPath><g clip-path="url(#lh${id})">${s.dehors}</g><path d="${V}" ${L.n}/>` +
    L.v.map((v, i) => `<clipPath id="lv${id}${i}"><path d="${v}"/></clipPath><g clip-path="url(#lv${id}${i})"><g transform="translate(${L.c[i][0]} ${L.c[i][1]}) scale(${L.k}) translate(${i ? -129 : -77} -84)">${clairs}</g></g>`).join('');
}
