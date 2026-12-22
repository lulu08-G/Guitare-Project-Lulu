/* ═══════ LES PETITS OUTILS DES ÉCRANS, ET LE PREMIER CHOIX : LE MÉLI-MÉLO ═══════ */
const PIC = (c = '') => `<svg class="${c}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21C7 21 1 10.500 1 6C1 2.500 5.500 1 10 1S19 2.500 19 6C19 10.500 13 21 10 21Z"/></svg>`;
const IC = {ret: '<path d="M14.500 5L7.500 12l7 7"/>', de: '<rect x="3.500" y="3.500" width="17" height="17" rx="5.500"/><path d="M8.300 9.200c0-1 3-1 3 0S9.900 12 9.800 12 8.300 10.200 8.300 9.200ZM13 13.700c0-1 3-1 3 0s-1.400 2.800-1.500 2.800S13 14.700 13 13.700Z" fill="currentColor"/>', ann: '<path d="M5 9h9.500a5 5 0 0 1 0 10H9M5 9l4.500-4.500M5 9l4.500 4.500"/>', x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'};
const ico = k => `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${IC[k]}</svg>`;
const rond = (a, k, l) => `<button class="rd" data-a="${a}" aria-label="${l}">${ico(k)}</button>`;
const pause = ms => new Promise(r => setTimeout(r, CALME ? Math.min(ms, 60) : ms));
const melange = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
function adopte(k) { E = JSON.parse(E0); Object.assign(E, {packs: [], inv: Object.fromEntries(k.ids.map(i => [i, 1])), ecl: 0, neuf: 1, cpt: {fiches: 1, prises: 0, rythmes: 0, partages: 0, aimes: 0, jours: 1}, t: {n: 1, j: 0, pris: {}}, vu: 0}); E.st = Object.assign({}, k.st); sauve(); k.id === 'melo' ? va('coffres') : va('ouvre', {pack: k.id, st: k.st, depart: 1}); }
const plat = st => { const n = enLeg(st), c = 'z' + cleSt(st) + st.eye, V = `viewBox="${VB.join(' ')}" aria-hidden="true"`; return `<span class="tet pl_"><span class="mf">${st.leg ? `<svg ${V}>${legDos(st)}</svg>` : ''}<img src="${garde(c, () => svgPlat(n, 300))}" alt="">${st.leg ? `<svg ${V}>${legDev(st)}</svg>` : ''}</span></span>`; };
let MELO = null;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
/* ── 4. LE MÉLI-MÉLO : un livre coupé en trois. On glisse la tête, les yeux, le corps, et le nom se fait tout seul. ── */
const ML = [
  [['Mo', {hat: ''}], ['Za', {hat: 'bonnet'}], ['Ti', {hat: 'casq'}], ['Bé', {hat: 'beret'}], ['Fa', {hat: 'bob'}]],
  [['mi', {eye: 'cl'}], ['ri', {eye: 'ri'}], ['lo', {eye: 'ro'}], ['pi', {eye: 'clin'}], ['do', {eye: 'dodo'}], ['ké', {eye: 'malin'}], ['so', {eye: 'ro', acc: 'ronde'}]],
  [['bus', {col: '#8fc8ff', col2: '#ff8a2a', mot: 'ray', out: 'sangle'}], ['lin', {col: '#7fe0c0', out: 'marin'}], ['ra', {col: '#ff8a2a', out: 'ech'}], ['zo', {col: '#f6f1ea', col2: '#ff8a2a', mot: 'demi', out: 'noeud'}], ['co', {col: '#ffd84a', col2: '#ff8a2a', mot: 'vag'}], ['dine', {col: '#ffb877', col2: '#fff3dc', mot: 'pois', out: 'noeud'}], ['na', {col: '#b9a7ff', out: 'ech'}], ['pa', {mat: 'ecaille', out: 'sangle'}]]
];
const melSt = I => Object.assign({}, ST0, {dec: 'base'}, ...I.map((v, b) => ML[b][v][1])), melNom = I => I.map((v, b) => ML[b][v][0]).join('');
function melo(el) {
  el.className += ' ml'; const pt = innerHeight < 700, W = el.clientWidth, sol = pt ? .6 : .62, kk = pt ? .84 : .98; let I = [1, 2, 0], occ = false;
  const pg = st => affiche(st, {sol, k: kk}).replace('<svg ', '<svg class="vif" ');
  el.innerHTML = `<div class="liv">${[0, 1, 2].map(b => `<div class="bd" data-b="${b}"><div class="fil"></div></div>`).join('')}<svg class="cpe" aria-hidden="true"></svg></div><div class="voile"></div>${[0, 1, 2].map(b => ['g', 'd'].map(s => `<button class="fl ${s}" data-b="${b}" data-s="${s}" aria-label="${['Tête', 'Yeux', 'Corps'][b]} ${s === 'g' ? 'd’avant' : 'd’après'}">${PIC()}</button>`).join('')).join('')}<div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span></div><div class="qui omb"><h1></h1><p></p><div class="li"><button class="bt or" data-a="lui">C’est lui</button><button class="bt so" data-a="haz">${ico('de')}Au hasard</button></div></div>`;
  const B = $$('.bd', el), F = $$('.fil', el), N = $('.qui h1', el), tourne = (b, d) => (I[b] + d + ML[b].length * 9) % ML[b].length, avec = (b, v) => { const J = I.slice(); J[b] = v; return J; };
  $('.qui p', el).textContent = `Un Médi sur ${ML[0].length * ML[1].length * ML[2].length}. Glisse sa tête, ses yeux ou son corps.`;
  const nom = b => { N.innerHTML = I.map((v, j) => `<span class="${j === b ? 'nv' : ''}">${ML[j][v][0]}</span>`).join(''); };
  const page = (st, x) => { const d = document.createElement('div'); d.className = 'pag'; d.style.left = x * 100 + '%'; d.innerHTML = pg(st); return d; };
  const pret = d => Promise.all($$('img', d).map(i => i.decode ? i.decode().catch(() => 0) : 0));
  const bande = async (b, garde_) => { const v = page(melSt(I), 0), cs = [page(melSt(avec(b, tourne(b, -1))), -1), page(melSt(avec(b, tourne(b, 1))), 1)]; v.style.opacity = garde_ ? 0 : 1; F[b].append(v, ...cs); await pret(v); v.style.opacity = 1; [...F[b].children].forEach(c => c !== v && !cs.includes(c) && c.remove()); F[b].style.transition = ''; F[b].style.transform = ''; };
  const coupe = () => { const m = $('.af-m', el), r = m.getBoundingClientRect(), o = el.getBoundingClientRect(), k = r.width / 400, H = el.clientHeight, a = -14 * Math.PI / 180, y = (v, X) => { const cx = r.left - o.left + 200 * k, cy = r.top - o.top + 240 * k; return cy + (v - 110) * k * Math.cos(a) + (X - cx - (110 - v) * k * Math.sin(a) * -1) * Math.tan(a); }, l = [y(53, 0), y(53, W), y(113, 0), y(113, W)];
    const c = [[0, 0, l[0], l[1]], [l[0], l[1], l[2], l[3]], [l[2], l[3], H, H]]; B.forEach((e, b) => e.style.clipPath = `polygon(0 ${c[b][0] - (b ? 1 : 0)}px,100% ${c[b][1] - (b ? 1 : 0)}px,100% ${c[b][3]}px,0 ${c[b][2]}px)`); $('.cpe', el).innerHTML = [0, 2].map(i => `<path d="M0 ${l[i]}L${W} ${l[i + 1]}"/>`).join('');
    $$('.fl', el).forEach(e => { const b = +e.dataset.b, d = e.dataset.s === 'd', v = [18, 83, 150][b]; e.style.top = y(v, d ? W - 24 : 24) - 24 + 'px'; }); el._l = l; };
  const rend = async sauf => { await Promise.all([0, 1, 2].map(b => bande(b, 1))); };
  const glisse = async (b, d, cible) => { if (occ) return; occ = true; if (cible != null) { const q = F[b].children[d > 0 ? 2 : 1], n = page(melSt(avec(b, cible)), d); await pret(n); q.replaceWith(n); } F[b].style.transition = CALME ? 'none' : 'transform .34s cubic-bezier(.3,1.25,.5,1)'; F[b].style.transform = `translateX(${-d * 100}%)`; el.classList.add('cou_'); vibre(14); I[b] = cible != null ? cible : tourne(b, d); nom(b); await pause(350); if (!el.isConnected) return; await rend(); el.classList.remove('cou_'); occ = false; };
  const ou = e => { const o = el.getBoundingClientRect(), x = (e.clientX - o.left) / W, y = e.clientY - o.top, l = el._l; return y < l[0] + (l[1] - l[0]) * x ? 0 : y < l[2] + (l[3] - l[2]) * x ? 1 : 2; };
  let g = null; el.addEventListener('pointerdown', e => { if (occ || e.target.closest('button')) return; g = {b: ou(e), x: e.clientX, t: e.timeStamp}; F[g.b].style.transition = 'none'; el.setPointerCapture(e.pointerId); el.classList.add('cou_'); });
  el.addEventListener('pointermove', e => g && (F[g.b].style.transform = `translateX(${borne(e.clientX - g.x, -W, W)}px)`));
  const lache = e => { if (!g) return; const d = e.clientX - g.x, v = Math.abs(d) / Math.max(1, e.timeStamp - g.t), b = g.b; g = null; if (Math.abs(d) < 7) { F[b].style.transform = ''; el.classList.remove('cou_'); return glisse(b, 1); } if (Math.abs(d) > W * .28 || v > .45) return glisse(b, d < 0 ? 1 : -1); F[b].style.transition = 'transform .3s cubic-bezier(.3,1.3,.5,1)'; F[b].style.transform = ''; el.classList.remove('cou_'); }; el.addEventListener('pointerup', lache); el.addEventListener('pointercancel', lache);
  el.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.s) return glisse(+d.b, d.s === 'd' ? 1 : -1); if (d.a === 'ret') return retour();
    if (d.a === 'haz') { if (occ) return; for (const q of melange([0, 1, 2])) { if (!el.isConnected) return; let v = I[q]; while (v === I[q]) v = Math.random() * ML[q].length | 0; await glisse(q, Math.random() < .5 ? 1 : -1, v); } }
    if (d.a === 'lui' && !occ) { const st = melSt(I), n = melNom(I); MELO = {id: 'melo', hab: n, nom: n, mot: 'Fait par toi, en trois morceaux.', st, genre: 'libre', ids: ['dec', 'mat', 'mot', 'out', 'acc', 'hat', 'eye'].filter(k => st[k] && k !== 'dec' && !(k === 'eye' && st[k] === 'cl')).map(k => k + ':' + st[k])}; adopte(MELO); } };
  (async () => { [0, 1, 2].forEach(b => bande(b)); coupe(); nom(-1); if (CALME) return; await pause(700); for (const b of [0, 1, 2]) { if (!el.isConnected || g || occ) return; F[b].style.transition = 'transform .3s ease-in-out'; F[b].style.transform = `translateX(${b === 1 ? 46 : -46}px)`; el.classList.add('cou_'); await pause(300); if (g || occ) return; F[b].style.transform = ''; await pause(180); } el.classList.remove('cou_'); })();
}

/* c'est lui : il est à toi, et trois coffres l'attendent */
function adopte(k) { k.ids.forEach(i => { E.inv[i] = 1; }); E.st = Object.assign({}, k.st); E.premier = false; E.bienv = 1; sauve(); mesure('medi_choisi'); son('medi'); recompte(); va('coffres'); }
ECR.melo = melo;
