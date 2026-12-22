/* ═══════ Ton Médi (Lucas, 30/11) : seulement avec ?beta. Maquette : https://claude.ai/artifact/BvMXJ6BfUkCyQanXDDouA9 (section 4)
   Chaque pièce est dessinée dans le repère de Médi droit, puis tout le groupe penche de 14°. Les couleurs des pièces sont des dessins (pas des jetons d'interface).
   Pièces gagnées par les défis : couronne de flammes, couronne, cape de scène, guitare dans le dos ; couleurs spéciales : doré, holographique, néon, nuit étoilée ;
   aura (0 à 3) : suit les jours d'affilée ; animée seulement en grand (o.anim), quelques secondes. */
/* ── Médi à habiller : chaque pièce est dessinée dans le repère de Médi (droit), puis tout le groupe penche de 14° ── */
const MP_COLS = [['Orange', '#ff8a2a'], ['Lavande', '#b9a7ff'], ['Menthe', '#7fe0c0'], ['Ciel', '#8fc8ff'], ['Pêche', '#ffb877'], ['Craie', '#f6f1ea'], ['Tomate', '#ff5a4e'], ['Citron', '#ffd84a'], ['Rose', '#ff8fc4'], ['Sapin', '#3fa36b'], ['Prune', '#8a4fd6'], ['Charbon', '#3a3640']];
const MP_INK = '#121014';
const mpDark = c => ['#3a3640', '#8a4fd6', '#3fa36b'].includes(c);
const MP_MOT = [['Uni', ''], ['Rayures', 'ray'], ['Pois', 'pois'], ['Moitié', 'demi'], ['Éclair', 'ecl'], ['Chevrons', 'chev']];
const MP_EYES = [['Classiques', 'cl'], ['Rieurs', 'ri'], ['Clin d’œil', 'clin'], ['Ronds', 'ro'], ['Plissés', 'pl'], ['Étoiles', 'et']];
const MP_HATS = [['Aucun', ''], ['Bonnet', 'bonnet'], ['Casquette', 'casq'], ['Cow-boy', 'cowboy'], ['Béret', 'beret'], ['Haut-de-forme', 'hdf'], ['Bob', 'bob'], ['Bandana', 'band'], ['Casque audio', 'audio'], ['Couronne', 'cour', 'tes fiches dans 100 carnets'], ['Couronne de flammes', 'flamme', '7 jours d’affilée']];
const MP_OUTS = [['Rien', ''], ['Écharpe', 'ech'], ['Nœud pap', 'noeud'], ['Cravate', 'crav'], ['Sangle de guitare', 'sangle'], ['Chemise à fleurs', 'haw'], ['Col roulé', 'col'], ['Cape de scène', 'cape', '10 fiches créées']];
const MP_ACCS = [['Rien', ''], ['Pipe', 'pipe'], ['Lunettes noires', 'sol'], ['Lunettes rondes', 'ronde'], ['Moustache', 'moust'], ['Fleur', 'fleur'], ['Badge médiator', 'badge'], ['Micro', 'micro'], ['Harmonica', 'harmo'], ['Guitare dans le dos', 'guit', '10 prises enregistrées']];
const MP_CATS = [['col', 'Couleur', MP_COLS], ['mot', 'Motif', MP_MOT], ['eye', 'Yeux', MP_EYES], ['hat', 'Chapeau', MP_HATS], ['out', 'Tenue', MP_OUTS], ['acc', 'Accessoire', MP_ACCS]];
const MP_BODY = 'M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z';
const mpStar = (x, y, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; p += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return p + 'Z'; };
let MP_UID = 0;
// « Ton Médi » (10/12) : les nouvelles pièces se branchent ici (fichiers 39-99999997, mode test seulement) ; vide hors du mode test : le dessin reste celui d’avant
const MP_PLUS = {hat: {}, out: {}, acc: {}, eye: {}, dos: {}, libre: {}, cacheYeux: {}, aura: {}};
// les morceaux d'un Médi (dos, tenue, accessoire, chapeau, yeux, motif), avant la mise en couleur : sert à mpSVG et aux mondes de Médi (39-99999998-tmm)
function mpParts(st) {
  const c = st.col, c2 = st.col2 || '#121014';
  const out = mpDark(c) ? `stroke="#f6f1ea" stroke-opacity=".35" stroke-width="5"` : '';
  let mot = '';
  if (st.mot === 'ray') for (let y = 30; y < 220; y += 34) mot += `<rect x="0" y="${y}" width="200" height="14" fill="${c2}" opacity=".55"/>`;
  if (st.mot === 'pois') for (let y = 26; y < 220; y += 30) for (let x = (y / 30) % 2 ? 24 : 40; x < 190; x += 34) mot += `<circle cx="${x}" cy="${y}" r="6" fill="${c2}" opacity=".5"/>`;
  if (st.mot === 'demi') mot = `<rect x="100" y="0" width="100" height="220" fill="${c2}" opacity=".55"/>`;
  if (st.mot === 'ecl') mot = `<path d="M70 0L120 80L90 90L135 220L170 220L125 110L160 100L110 0Z" fill="${c2}" opacity=".5"/>`;
  if (st.mot === 'chev') for (let y = 40; y < 230; y += 40) mot += `<path d="M0 ${y}L100 ${y + 26}L200 ${y}" stroke="${c2}" stroke-width="12" fill="none" opacity=".5"/>`;
  const ink = mpDark(c) && !st.mat || st.mat === 'neon' || st.mat === 'nuit' ? '#f6f1ea' : MP_INK;   // yeux clairs sur un Médi sombre (04/12)
  const E = {cl: `<rect x="66" y="62" width="22" height="44" rx="11" fill="${ink}"/><rect x="118" y="62" width="22" height="44" rx="11" fill="${ink}"/>`,
    ri: `<path d="M64 92Q77 70 90 92M116 92Q129 70 142 92" stroke="${ink}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    clin: `<rect x="66" y="62" width="22" height="44" rx="11" fill="${ink}"/><path d="M116 88Q129 76 142 88" stroke="${ink}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    ro: `<circle cx="77" cy="84" r="14" fill="${ink}"/><circle cx="129" cy="84" r="14" fill="${ink}"/><circle cx="82" cy="79" r="4.5" fill="#fff"/><circle cx="134" cy="79" r="4.5" fill="#fff"/>`,
    pl: `<path d="M64 86h26M116 86h26" stroke="${ink}" stroke-width="11" stroke-linecap="round"/>`,
    et: `<path d="${mpStar(77, 84, 21)}" fill="${ink}"/><path d="${mpStar(129, 84, 21)}" fill="${ink}"/>`}[MP_PLUS.eye[st.eye] ? '' : (st.eye || 'cl')] || (MP_PLUS.eye[st.eye] ? MP_PLUS.eye[st.eye](st, ink) : '');
  const H = {
    bonnet: `<path d="M30 40Q34 -30 100 -32Q166 -30 170 40Z" fill="#e24a3b"/><path d="M58 24Q62 -12 96 -20" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="26" y="26" width="148" height="26" rx="13" fill="#f6f1ea"/>${[44, 62, 80, 98, 116, 134, 152].map(x => `<path d="M${x} 32v14" stroke="#d6cdc0" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle cx="100" cy="-40" r="16" fill="#f6f1ea"/><circle cx="94" cy="-45" r="5" fill="#fff"/>`,
    casq: `<path d="M38 36Q42 -22 100 -24Q156 -22 160 36Z" fill="#2c6be0"/><path d="M100 -22V34M70 -14Q62 8 62 34M130 -14Q138 8 138 34" stroke="#1f4fae" stroke-width="3" fill="none"/><path d="M56 22Q56 -6 80 -16" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M150 30Q200 22 226 34L222 44Q190 38 152 44Z" fill="#1f4fae"/><circle cx="100" cy="-22" r="6" fill="#1f4fae"/>`,
    cowboy: `<ellipse cx="100" cy="30" rx="112" ry="17" fill="#8a5a2e"/><path d="M-6 32Q100 52 206 32" stroke="#6b4422" stroke-width="5" fill="none"/><path d="M52 30Q50 -30 78 -36Q100 -22 122 -36Q150 -30 148 30Z" fill="#a06a37"/><path d="M66 10Q64 -18 80 -26" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="52" y="14" width="96" height="14" fill="#4a2f17"/><circle cx="130" cy="21" r="4" fill="#ffd84a"/>`,
    beret: `<ellipse cx="96" cy="16" rx="86" ry="27" fill="#2a2730" transform="rotate(-8 96 16)"/><path d="M28 22Q94 46 168 14" stroke="#121014" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M40 4Q70 -14 110 -12" stroke="#fff" stroke-opacity=".14" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M98 -11q2-12 10-14" stroke="#2a2730" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    hdf: `<rect x="34" y="18" width="132" height="16" rx="8" fill="#1c1a20"/><rect x="58" y="-70" width="84" height="92" rx="6" fill="#1c1a20"/><rect x="58" y="-4" width="84" height="14" fill="#ff8a2a"/><path d="M70 -58v44" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round" stroke-width="6"/>`,
    bob: `<path d="M48 24Q50 -32 100 -34Q150 -32 152 24Z" fill="#7fe0c0"/><path d="M64 14Q66 -18 92 -24" stroke="#fff" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M56 8Q100 -6 144 8M60 -10Q100 -22 140 -10" stroke="#3fa36b" stroke-width="3" stroke-dasharray="6 6" fill="none"/><path d="M10 40Q100 6 190 40Q196 52 184 54Q100 28 16 54Q4 52 10 40Z" fill="#5cc9a6"/>`,
    band: `<path d="M22 34Q100 6 178 34L176 56Q100 30 24 56Z" fill="#d43b3b"/><path d="M176 40l26-10-6 22zM176 48l22 14-24 2z" fill="#d43b3b"/>${[40, 70, 100, 130, 160].map(x => `<circle cx="${x}" cy="${36 - Math.abs(x - 100) * -.0}" r="3" fill="#f6f1ea"/>`).join('')}`,
    cour: `<path d="M50 30L42 -22L72 4L100 -36L128 4L158 -22L150 30Z" fill="#ffd84a" stroke="#c49a12" stroke-width="4" stroke-linejoin="round"/><path d="M50 22H150" stroke="#c49a12" stroke-width="4"/><circle cx="100" cy="10" r="8" fill="#e24a3b"/><circle cx="72" cy="14" r="5" fill="#2c6be0"/><circle cx="128" cy="14" r="5" fill="#3fa36b"/>${[[42, -22], [100, -36], [158, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff3c2"/>`).join('')}`,
    flamme: `<path d="M34 34Q20 -6 46 -28Q48 0 62 2Q54 -40 92 -66Q88 -24 108 -12Q112 -44 140 -54Q128 -18 146 4Q160 -10 166 -28Q186 10 166 34Z" fill="#ff5a1e"/><path d="M54 34Q48 10 62 -4Q66 14 78 16Q76 -14 98 -32Q98 -2 112 6Q118 -16 134 -22Q128 2 140 18Q150 10 152 2Q160 22 148 34Z" fill="#ffb020"/><path d="M78 34Q76 18 86 8Q90 22 100 22Q102 6 114 -2Q114 18 124 34Z" fill="#fff1a8"/>`,
    audio: `<path d="M18 96Q14 -26 100 -28Q186 -26 182 96" stroke="#2a2730" stroke-width="14" fill="none"/><rect x="4" y="72" width="30" height="50" rx="12" fill="#2a2730"/><rect x="166" y="72" width="30" height="50" rx="12" fill="#2a2730"/><rect x="10" y="82" width="14" height="30" rx="6" fill="#ff8a2a"/><rect x="176" y="82" width="14" height="30" rx="6" fill="#ff8a2a"/>`
  }[MP_PLUS.hat[st.hat] ? '' : st.hat] || (MP_PLUS.hat[st.hat] ? MP_PLUS.hat[st.hat](st, ink) : '');
  const O = {
    ech: `<path d="M34 120Q100 150 166 120L160 146Q100 172 40 146Z" fill="#2c6be0"/><path d="M124 140l26 58-22 6-18-56z" fill="#2c6be0"/><path d="M128 198l22-6M131 205l22-6" stroke="#f6f1ea" stroke-width="4" opacity=".7"/><ellipse cx="124" cy="146" rx="14" ry="12" fill="#1f4fae"/><path d="M48 128l8 18M78 136l4 20M104 138l0 18M146 130l-6 18" stroke="#f6f1ea" stroke-width="5" opacity=".7"/>`,
    noeud: `<path d="M100 138L66 118Q60 138 66 158ZM100 138L134 118Q140 138 134 158Z" fill="#e24a3b"/><path d="M74 128l16 8M126 128l-16 8" stroke="#a8261c" stroke-width="3" stroke-linecap="round"/><rect x="91" y="129" width="18" height="18" rx="6" fill="#a8261c"/>`,
    crav: `<path d="M88 124h24l-5 14h-14z" fill="#1f4fae"/><path d="M93 138h14l12 58-19 18-19-18z" fill="#2c6be0"/><path d="M95 154l16 9M90 176l22 12M98 200l10 6" stroke="#ffd84a" stroke-width="4"/>`,
    sangle: `<path d="M14 90L132 214" stroke="#5a3a1e" stroke-width="22" stroke-linecap="round"/><path d="M14 90L132 214" stroke="#ffb877" stroke-width="3.5" stroke-dasharray="7 7" opacity=".75"/><path d="M8 98l14-14M126 220l14-14" stroke="#2a1a0e" stroke-width="5" stroke-linecap="round"/><circle cx="132" cy="214" r="8" fill="#d9d4dc" stroke="#6f6a76" stroke-width="3"/>`,
    haw: `<path d="M34 126Q100 140 166 126L136 190Q100 230 64 190Z" fill="#2fbfa0"/>${[[70, 150], [110, 160], [92, 188], [134, 140]].map(([x, y]) => `<g fill="#ffd84a">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 8 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 8 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="4" fill="#e24a3b"/>`).join('')}<path d="M84 128l16 18 16-18" stroke="#f6f1ea" stroke-width="5" fill="none"/>`,
    cape: `<path d="M58 122Q100 136 142 122" stroke="#ffd84a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="100" cy="131" r="11" fill="#ffd84a" stroke="#c49a12" stroke-width="3"/><circle cx="97" cy="128" r="3" fill="#fff3c2"/>`,
    col: `<path d="M38 122Q100 146 162 122L154 154Q100 176 46 154Z" fill="#2a2730"/><path d="M46 132Q100 154 156 132M44 142Q100 164 158 142" stroke="#f6f1ea" stroke-opacity=".18" stroke-width="3" fill="none"/>`
  }[MP_PLUS.out[st.out] ? '' : st.out] || (MP_PLUS.out[st.out] ? MP_PLUS.out[st.out](st, ink) : '');
  const A = {
    pipe: `<path d="M112 122Q140 134 160 128" stroke="#4a2f17" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M152 106h32v20q0 18-16 18t-16-18z" fill="#6b4422"/><ellipse cx="168" cy="106" rx="16" ry="5" fill="#2a1a0e"/><path d="M158 114v14" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/><circle cx="172" cy="88" r="7" fill="#f6f1ea" opacity=".5"/><circle cx="182" cy="70" r="9" fill="#f6f1ea" opacity=".35"/><circle cx="174" cy="50" r="11" fill="#f6f1ea" opacity=".2"/>`,
    sol: `<rect x="52" y="64" width="44" height="34" rx="12" fill="#121014"/><rect x="108" y="64" width="44" height="34" rx="12" fill="#121014"/><path d="M96 76h12M52 74L30 66M152 74l22-8" stroke="#121014" stroke-width="6"/><path d="M60 70l12 0" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`,
    ronde: `<circle cx="77" cy="84" r="27" fill="#8fc8ff" fill-opacity=".2" stroke="#c49a12" stroke-width="7"/><circle cx="129" cy="84" r="27" fill="#8fc8ff" fill-opacity=".2" stroke="#c49a12" stroke-width="7"/><path d="M100 80q3-4 6 0" stroke="#c49a12" stroke-width="6" fill="none"/><path d="M50 80L30 72M156 80l20-8" stroke="#c49a12" stroke-width="6" stroke-linecap="round"/><path d="M64 72q6-6 14-6M116 72q6-6 14-6" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    moust: `<path d="M103 116Q86 108 72 116Q60 124 50 116Q58 134 78 130Q94 128 103 120Q112 128 128 130Q148 134 156 116Q146 124 134 116Q120 108 103 116Z" fill="#3a2418"/>`,
    fleur: `<g transform="translate(42 36)"><path d="M6 14q22 4 26 22q-20 0-26-22z" fill="#3fa36b"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(16 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(16 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="13" fill="#ff8fc4"/>`).join('')}<circle r="10" fill="#ffd84a"/><circle cx="-3" cy="-3" r="3" fill="#fff3c2"/></g>`,
    badge: `<g transform="translate(96 122) scale(.25)"><path d="${MP_BODY}" fill="#f6f1ea" stroke="#121014" stroke-width="14"/><path d="M100 64v80M60 104h80" stroke="#ff8a2a" stroke-width="24" stroke-linecap="round"/></g><circle cx="120" cy="126" r="3.5" fill="#a19ca8"/>`,
    micro: `<path d="M146 146L118 206" stroke="#2a2730" stroke-width="13" stroke-linecap="round"/><path d="M140 160l-8 18" stroke="#ff8a2a" stroke-width="4" stroke-linecap="round"/><circle cx="152" cy="130" r="22" fill="#a19ca8"/><path d="M134 122h36M131 132h42M135 142h34" stroke="#5d5863" stroke-width="3"/><circle cx="146" cy="120" r="5" fill="#fff" opacity=".45"/>`,
    harmo: `<rect x="66" y="116" width="74" height="24" rx="6" fill="#c8ccd4" stroke="#6f6a76" stroke-width="3"/><path d="M70 121h66" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>${[76, 88, 100, 112, 124].map(x => `<rect x="${x}" y="126" width="7" height="9" rx="1.5" fill="#5d5863"/>`).join('')}`
  }[MP_PLUS.acc[st.acc] ? '' : st.acc] || (MP_PLUS.acc[st.acc] ? MP_PLUS.acc[st.acc](st, ink) : '');
  let back = '';
  ['hat', 'out', 'acc'].forEach(k => { const f = MP_PLUS.dos[k + ':' + st[k]]; if (f) back += f(st, ink); });
  if (st.out === 'cape') back += `<path d="M34 92Q2 160 2 238Q40 228 66 242Q100 228 134 242Q160 228 198 238Q198 160 166 92Z" fill="#c8243a"/><path d="M52 104Q26 170 28 230Q100 218 172 230Q174 170 148 104Z" fill="#9e1a2d"/>`;
  if (st.acc === 'guit') back += `<g transform="rotate(32 100 110)"><rect x="92" y="-86" width="16" height="176" rx="4" fill="#5a3a1e"/>${[-60, -36, -12, 12, 36].map(y => `<path d="M92 ${y}h16" stroke="#d9d4dc" stroke-width="2"/>`).join('')}<path d="M86 -82L90 -110H110L114 -82Z" fill="#2a1a0e"/>${[0, 1, 2].map(i => `<circle cx="84" cy="${-104 + i * 9}" r="3.5" fill="#d9d4dc"/><circle cx="116" cy="${-104 + i * 9}" r="3.5" fill="#d9d4dc"/>`).join('')}<path d="M100 66C64 66 50 92 56 118C60 134 44 144 42 170C40 214 70 238 100 238C130 238 160 214 158 170C156 144 140 134 144 118C150 92 136 66 100 66Z" fill="#d1782f" stroke="#8a4a1a" stroke-width="6"/><circle cx="100" cy="150" r="18" fill="#2a1a0e"/><rect x="80" y="196" width="40" height="9" rx="3" fill="#2a1a0e"/>${[94, 98, 102, 106].map(x => `<path d="M${x} -82V200" stroke="#f6f1ea" stroke-opacity=".6" stroke-width="1.4"/>`).join('')}</g>`;
  return {back, O, A, H, E, mot, ink, out};
}
function mpSVG(st, size, o = {}) {
  const id = 'mp' + (MP_UID++), c = st.col, {back, O, A, H, E, mot, out} = mpParts(st);
  let fill = c, defs = '', extra = '', stroke2 = out;
  const M = st.mat;
  if (M === 'or') { defs += `<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#ffcf4a"/><stop offset=".7" stop-color="#d9962a"/><stop offset="1" stop-color="#ffe08a"/></linearGradient>`; fill = `url(#g${id})`; stroke2 = ''; }
  if (M === 'holo') { defs += `<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stop-color="#ff9fd8"/><stop offset=".35" stop-color="#9fe8ff"/><stop offset=".65" stop-color="#fff39a"/><stop offset="1" stop-color="#c3a8ff"/></linearGradient>`; fill = `url(#g${id})`; stroke2 = ''; }
  if (M === 'neon') { fill = '#1b1730'; stroke2 = `stroke="${c}" stroke-width="9"`; defs += `<filter id="f${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>`; extra = `<path d="${MP_BODY}" fill="none" stroke="${c}" stroke-width="16" opacity=".55" filter="url(#f${id})"/>`; }
  if (M === 'nuit') { fill = '#1c2346'; stroke2 = `stroke="#8fc8ff" stroke-opacity=".35" stroke-width="4"`; }
  const nuitStars = M === 'nuit' ? [[50, 40], [140, 30], [90, 150], [150, 120], [40, 120], [110, 190], [70, 90]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3 : 5}" fill="#fff7d6"/>`).join('') : '';
  const lv = st.aura || 0, an = o.anim;
  let aura = '', auraDevant = '';
  if (MP_PLUS.aura[lv]) { const r = MP_PLUS.aura[lv](st, an, id) || {}; aura = r.derriere || ''; auraDevant = r.devant || ''; defs += r.defs || ''; }
  else if (lv >= 2) { defs += `<radialGradient id="a${id}"><stop offset=".35" stop-color="${M ? '#ffd84a' : c}" stop-opacity=".55"/><stop offset="1" stop-color="${M ? '#ffd84a' : c}" stop-opacity="0"/></radialGradient>`; aura += `<ellipse cx="100" cy="112" rx="${lv > 2 ? 160 : 135}" ry="${lv > 2 ? 168 : 145}" fill="url(#a${id})"${an ? ' class="au-pulse"' : ''}/>`; }
  if (!MP_PLUS.aura[lv] && lv >= 3) aura += `<g${an ? ' class="au-spin"' : ''}><circle cx="100" cy="112" r="150" fill="none" stroke="#ffd84a" stroke-width="5" stroke-dasharray="2 26" stroke-linecap="round" opacity=".8"/></g>`;
  if (!MP_PLUS.aura[lv] && lv >= 1) aura += [[-22, 30, 14], [222, 50, 11], [214, 196, 15], [-12, 186, 10]].map(([x, y, r], i) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#ffd84a"${an ? ` class="au-tw" style="animation-delay:${i * .4}s"` : ''}/>`).join('');
  const glassesHide = st.acc === 'sol' || !!MP_PLUS.cacheYeux[st.acc];
  return `<svg${OUVERT.medi ? ` class="medi mp${o.anim && typeof o.anim === 'string' ? ' a-' + o.anim : ''}${o.cls ? ' ' + o.cls : ''}"` : ''} width="${size}" height="${size * 1.12}" viewBox="-40 -80 290 330" style="display:block;overflow:visible${o.style ? ';' + o.style : ''}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${MP_BODY}"/></clipPath>${defs}</defs>${aura}
    <g class="mv"><g transform="rotate(-14 100 110)">${back}${extra}<path class="mp-corps" d="${MP_BODY}" fill="${fill}" ${stroke2}/><g clip-path="url(#${id})">${M ? nuitStars : mot}${st.out === 'sangle' || MP_PLUS.libre[st.out] ? '' : O}</g>${st.out === 'sangle' || MP_PLUS.libre[st.out] ? O : ''}${glassesHide ? '' : '<g class="mc">' + E + '</g>'}${A}${H}</g></g>${auraDevant}</svg>`;
}
// O est dessiné dans le corps (découpé), sauf la sangle qui dépasse

/* ── les Médis de départ : une sélection faite à la main (jamais l'orange de l'appli, qui reste celle du guide) ── */
const MP_PRE = [
  {col: '#7fe0c0', col2: '#3fa36b', mot: 'ray', eye: 'ri', hat: 'bob', out: '', acc: 'fleur'},
  {col: '#ff5a4e', col2: '#f6f1ea', mot: '', eye: 'cl', hat: 'bonnet', out: 'ech', acc: ''},
  {col: '#b9a7ff', col2: '#8a4fd6', mot: 'pois', eye: 'clin', hat: 'beret', out: '', acc: 'moust'},
  {col: '#8fc8ff', col2: '#121014', mot: '', eye: 'ro', hat: 'audio', out: '', acc: ''},
  {col: '#ffd84a', col2: '#ff8a2a', mot: 'demi', eye: 'cl', hat: 'casq', out: '', acc: 'sol'},
  {col: '#ff8fc4', col2: '#8a4fd6', mot: '', eye: 'ri', hat: '', out: 'noeud', acc: 'ronde'},
  {col: '#3fa36b', col2: '#ffd84a', mot: 'chev', eye: 'pl', hat: 'band', out: '', acc: ''},
  {col: '#f6f1ea', col2: '#ff5a4e', mot: 'ray', eye: 'cl', hat: '', out: 'col', acc: 'pipe'},
  {col: '#8a4fd6', col2: '#ff8fc4', mot: '', eye: 'ro', hat: 'hdf', out: 'crav', acc: ''},
  {col: '#ffb877', col2: '#ff5a4e', mot: 'pois', eye: 'clin', hat: 'cowboy', out: '', acc: ''},
  {col: '#3a3640', col2: '#7fe0c0', mot: 'demi', eye: 'cl', hat: '', out: '', acc: 'badge'},
  {col: '#8fc8ff', col2: '#8a4fd6', mot: 'chev', eye: 'ri', hat: '', out: 'haw', acc: 'harmo'},
  {col: '#7fe0c0', col2: '#121014', mot: '', eye: 'ro', hat: '', out: 'ech', acc: 'micro'},
  {col: '#ffd84a', col2: '#3fa36b', mot: 'ecl', eye: 'pl', hat: 'beret', out: '', acc: ''},
  {col: '#ff5a4e', col2: '#ffd84a', mot: 'ecl', eye: 'ri', hat: 'casq', out: '', acc: ''},
  {col: '#b9a7ff', col2: '#ffd84a', mot: '', eye: 'cl', hat: 'audio', out: 'noeud', acc: ''}
];
// les couleurs spéciales, à gagner avec les défis (MP_MATS[i] = [nom, valeur, aperçu CSS])
const MP_MATS = [['Doré', 'or', 'linear-gradient(135deg,#fff3c2,#ffcf4a 45%,#d9962a 70%,#ffe08a)'], ['Holographique', 'holo', 'linear-gradient(135deg,#ff9fd8,#9fe8ff 35%,#fff39a 65%,#c3a8ff)'], ['Néon', 'neon', 'radial-gradient(circle,#1b1730 52%,#7fe0c0 56%,#1b1730 70%)'], ['Nuit étoilée', 'nuit', 'radial-gradient(circle at 30% 30%,#fff7d6 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,#fff7d6 0 2px,transparent 3px),#1c2346']];
// « Médi, ses mondes » (22/12) : en mode test, ton Médi vient de gms_mondes (TME, 39-99999998-tmm) ; sinon gms_medi comme avant
function mpGet() { return typeof TM_PRET !== 'undefined' && TM_PRET ? (TME.premier ? null : TME.medi) : LS.get('gms_medi', null); }
function mpMe(o) {
  if (typeof TM_PRET !== 'undefined' && TM_PRET) return Object.assign({}, TM_ST0, mpGet() || MP_PRE[3], o || {});
  const m = mpGet() || MP_PRE[3]; return Object.assign({}, m, {aura: typeof dfAura === 'function' ? dfAura() : 0}, o || {});
}
// ton Médi dans un rond (petites têtes : jamais animé)
const mpAvatar = (st, s) => `<span class="mp-av" style="width:${s}px;height:${s}px">${mpSVG(st || mpMe(), s * 1.04)}</span>`;   // 22/12 : sans fond, Médi en entier

/* ── les grandes bulles plein écran (même famille que celle des tutos) : retour = fermer, glisser vers le bas = fermer ── */
function dpOpen(id, html, cls) {
  let o = $(id); if (o) o.remove();
  o = document.createElement('div'); o.id = id; o.className = 'dp-ov' + (cls ? ' ' + cls : '');
  o.innerHTML = `<div class="dp-in"><button type="button" class="dp-x" onclick="dpClose(this.closest('.dp-ov'))" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="dp-b">${html}</div></div>`;
  document.body.appendChild(o); document.body.classList.add('dp-lock');
  requestAnimationFrame(() => o.classList.add('on'));
  return o;
}
function dpClose(o) {
  if (!o) return; o.classList.remove('on'); o.classList.add('off');
  setTimeout(() => { o.remove(); if (!document.querySelector('.dp-ov')) document.body.classList.remove('dp-lock'); }, 260);
  if (o._onClose) o._onClose();
}

/* ── M1 : choisis ton Médi (au premier lancement, ou à la 1re ouverture du Profil) ── */
const MP = {picks: [], sel: 0, st: null, tab: 'col'};
function mpPickOpen(then) {
  MP.picks = [MP_PRE[0], MP_PRE[3], MP_PRE[7]]; MP.sel = 0;
  const o = dpOpen('mp-pick', `<div class="mp-pk">
    <h2>Choisis ton Médi</h2>
    ${mediBulle('contente', 'J’en ai sorti trois pour toi. Prends celui qui te ressemble, tu pourras l’habiller après.', {size: 46})}
    <div class="mp-car" id="mp-pk3"></div>
    <div class="mp-row"><button type="button" class="mp-btn dk" onclick="mpRoll()">D’autres</button><button type="button" class="mp-btn or" onclick="mpTake()">C’est lui</button></div>
    <button type="button" class="mp-link" onclick="mpTake(1)">Je l’habille moi-même</button></div>`, 'mp-full');
  // fermée sans choisir : on garde le Médi sélectionné, pour ne jamais rester sans Médi
  o._onClose = () => { if (!mpGet()) LS.set('gms_medi', Object.assign({}, MP.picks[Math.max(0, MP.sel)])); if (then) setTimeout(then, 280); };
  // C2 (04/12) : un carrousel, un grand Médi, les deux autres dépassent ; glisser ou toucher un côté
  const g = $('mp-pk3');
  g.setAttribute('aria-roledescription', 'carrousel');
  g.insertAdjacentHTML('afterend', `<div class="mp-name" id="mp-name" aria-live="polite"></div><div class="mp-cdots" aria-hidden="true"><i></i><i></i><i></i></div>`);
  let x0 = null;
  g.addEventListener('pointerdown', e => { x0 = e.clientX; });
  g.addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 30) return mpTurn(dx < 0 ? 1 : -1);
    const b = g.getBoundingClientRect(), rx = (e.clientX - b.left) / b.width;
    if (rx < .3) mpTurn(-1); else if (rx > .7) mpTurn(1); else mpHop();
  });
  g.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mpTurn(-1); if (e.key === 'ArrowRight') mpTurn(1); });
  g.tabIndex = 0;
  mpPkRender();
}
const MP_LOOK = {bob: 'le rêveur', bonnet: 'le frileux', beret: 'l’artiste', audio: 'le DJ', casq: 'le cool', hdf: 'le magicien', band: 'le rebelle', cowboy: 'le cow-boy', cour: 'le roi', flamme: 'le champion'};
const MP_LOOK2 = {pipe: 'le sage', sol: 'la star', moust: 'le moustachu', micro: 'le chanteur', harmo: 'le bluesman', fleur: 'le rêveur', ronde: 'le savant', badge: 'le fan', guit: 'le musicien'};
const mpName = s => { const c = MP_COLS.find(x => x[1] === s.col); return `${c ? c[0] : 'Médi'}<small>${MP_LOOK[s.hat] || MP_LOOK2[s.acc] || 'le classique'}</small>`; };
function mpTurn(d) { MP.sel = (MP.sel + d + 3) % 3; mpPkRender(); }
function mpHop() { const c = document.querySelector('#mp-pk3 .mp-it.c'); if (!c) return; c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); }
function mpPkRender() {
  const g = $('mp-pk3'); if (!g) return;
  if (!g.children.length || g.children.length !== 3) g.innerHTML = MP.picks.map((p, i) => `<div class="mp-it" data-i="${i}">${mpSVG(p, 150)}</div>`).join('');
  [...g.children].forEach((it, i) => {
    let d = (i - MP.sel + 3) % 3; if (d === 2) d = -1;
    it.classList.toggle('c', d === 0); it.style.setProperty('--d', d);
    it.setAttribute('aria-hidden', d !== 0);
  });
  const s = MP.picks[MP.sel], n = $('mp-name'); if (n && s) n.innerHTML = mpName(s);
  document.querySelectorAll('.mp-cdots i').forEach((x, i) => x.classList.toggle('on', i === MP.sel));
}
function mpRoll() {
  const pool = MP_PRE.filter(p => !MP.picks.includes(p)).sort(() => Math.random() - .5);
  const g = $('mp-pk3'); if (!g) return;
  g.classList.add('roll');
  setTimeout(() => { MP.picks = pool.slice(0, 3); MP.sel = 0; g.innerHTML = ''; mpPkRender(); g.classList.remove('roll'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
}
function mpTake(dress) {
  LS.set('gms_medi', Object.assign({}, MP.picks[Math.max(0, MP.sel)]));
  dpClose($('mp-pick'));
  if (dress) setTimeout(mpEdOpen, 280);
  else toast('C’est ton Médi. Tu peux l’habiller en le touchant dans ton profil.');
}

/* ── M2 : l'éditeur ── */
const MP_SAY = {col: 'Ta couleur, c’est la première chose qu’on voit de toi.', mot: 'Un motif et sa 2e couleur : c’est là que ça devient vraiment toi.', eye: 'Mes yeux, c’est mon humeur. Choisis celle qui te ressemble.', hat: 'La couronne de flammes se gagne : sept jours d’affilée.', out: 'La cape de scène, c’est pour ceux qui ont créé dix fiches.', acc: 'Avec une pipe, j’ai l’air plus sage. Ne le dis à personne.'};
function mpEdOpen() {
  MP.st = Object.assign({mat: ''}, mpGet() || MP_PRE[3]); MP.tab = 'col';
  dpOpen('mp-ed', `<div class="mp-ed"><h2>Mon Médi</h2><div class="mp-stage" id="mp-stage"></div>
    <div class="medi-row mp-say">${mediSVG('neutre', {size: 34})}<div class="bulle" id="mp-say"></div></div>
    <div class="mp-tabs" id="mp-tabs" role="tablist"></div><div class="mp-opts" id="mp-opts"></div>
    <div class="mp-row mp-foot"><button type="button" class="mp-btn dk" onclick="mpDice()">Au hasard</button><button type="button" class="mp-btn or" onclick="mpEdSave()">C’est moi</button></div></div>`, 'mp-full');
  mpEdRender();
}
const mpOwns = v => dfOwns(v);
function mpEdRender() {
  const S = MP.st, T = MP.tab, cat = MP_CATS.find(c => c[0] === T);
  $('mp-stage').innerHTML = mpSVG(Object.assign({}, S, {aura: typeof dfAura === 'function' ? dfAura() : 0}), 150, {anim: 1});
  $('mp-tabs').innerHTML = MP_CATS.map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === T}" class="${k === T ? 'on' : ''}" onclick="MP.tab='${k}';mpEdRender()">${n}</button>`).join('');
  const lockI = '<i class="mp-lk"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg></i>';
  let h = '';
  if (T === 'col') {
    h = `<div class="mp-cols">${MP_COLS.map(([n, v]) => `<button type="button" class="mp-sw${S.col === v && !S.mat ? ' on' : ''}" style="background:${v}" onclick="MP.st.col='${v}';MP.st.mat='';mpEdRender()" aria-label="${n}"></button>`).join('')}</div>
      <p class="mp-sub">Couleurs spéciales : elles se gagnent avec les défis</p><div class="mp-cols">${MP_MATS.map(([n, v, bg]) => { const own = mpOwns(v); return `<button type="button" class="mp-sw${S.mat === v ? ' on' : ''}${own ? '' : ' lk'}" style="background:${bg}" onclick="${own ? `MP.st.mat='${v}';mpEdRender()` : `mpLock('${v}')`}" aria-label="${n}${own ? '' : ', à gagner'}">${own ? '' : lockI}</button>`; }).join('')}</div>`;
  } else {
    h = `<div class="mp-grid">${cat[2].map(([n, v, lock]) => { const own = !lock || mpOwns(v), s = Object.assign({}, S, {[T]: v}); return `<button type="button" class="mp-o${S[T] === v ? ' on' : ''}${own ? '' : ' lk'}" onclick="${own ? `MP.st.${T}='${v}';mpEdRender()` : `mpLock('${v}')`}">${mpSVG(s, 52)}<span>${n}</span>${own ? '' : lockI}</button>`; }).join('')}</div>`;
    if (T === 'mot' && S.mot) h += `<p class="mp-sub">La 2e couleur du motif</p><div class="mp-cols">${MP_COLS.map(([n, v]) => `<button type="button" class="mp-sw sm${S.col2 === v ? ' on' : ''}" style="background:${v}" onclick="MP.st.col2='${v}';mpEdRender()" aria-label="${n}"></button>`).join('')}</div>`;
  }
  $('mp-opts').innerHTML = h; $('mp-say').textContent = MP_SAY[T];
}
function mpLock(v) { const r = dfRewardOf(v); $('mp-say').textContent = r ? `Celui-là se gagne avec un défi : ${r}.` : 'Celui-là se gagne avec un défi.'; }
function mpDice() { Object.assign(MP.st, {mat: ''}, MP_PRE[Math.floor(Math.random() * MP_PRE.length)]); mpEdRender(); const g = $('mp-stage'); g.classList.remove('hop'); void g.offsetWidth; g.classList.add('hop'); }
function mpEdSave() { const s = Object.assign({}, MP.st); delete s.aura; LS.set('gms_medi', s); dpClose($('mp-ed')); toast('Ton Médi est habillé.'); if (curView === 'plus') renderPlus(); }
