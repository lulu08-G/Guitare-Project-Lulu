/* ═══════ LES TROIS DÉBUTS ═══════ */
const PIC = (c = '') => `<svg class="${c}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21C7 21 1 10.500 1 6C1 2.500 5.500 1 10 1S19 2.500 19 6C19 10.500 13 21 10 21Z"/></svg>`;
const IC = {ret: '<path d="M14.500 5L7.500 12l7 7"/>', de: '<rect x="3.500" y="3.500" width="17" height="17" rx="5.500"/><path d="M8.300 9.200c0-1 3-1 3 0S9.900 12 9.800 12 8.300 10.200 8.300 9.200ZM13 13.700c0-1 3-1 3 0s-1.400 2.800-1.500 2.800S13 14.700 13 13.700Z" fill="currentColor"/>', ann: '<path d="M5 9h9.500a5 5 0 0 1 0 10H9M5 9l4.500-4.500M5 9l4.500 4.500"/>', x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'};
const ico = k => `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${IC[k]}</svg>`;
const rond = (a, k, l) => `<button class="rd" data-a="${a}" aria-label="${l}">${ico(k)}</button>`;
const pause = ms => new Promise(r => setTimeout(r, CALME ? Math.min(ms, 60) : ms));
const melange = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
const vibre = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function adopte(k, st) { E = JSON.parse(E0); E.packs = [k.id]; E.st = Object.assign({}, st || k.st); sauve(); va('ouvre', {pack: k.id, st: st || k.st, depart: 1}); }

/* 1. Trois mondes : on glisse d'un monde à l'autre, chacun vit chez lui */
let _ordre = melange(PACKS.map(p => p.id));
function deb1(el) {
  el.className += ' d1'; let i = 1, pos = 1, L = trois(['camp', 'toits', 'stade']);
  function trois(id) { return id.map(PACK); }
  el.innerHTML = `<div class="rideau">${[0, 1, 2].map(() => '<div class="p"><div></div></div>').join('')}<div class="voile"></div></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span></div><div class="qui omb"></div>`;
  const P = $$('.p', el), Q = $('.qui', el); let M = P.map((p, j) => new Monde(p.firstChild, L[j].st, {sol: .6, k: 1.06}));
  const place = () => P.forEach((p, j) => { const d = j - pos, w = el.clientWidth; p.style.transform = `translate3d(${d * w}px,0,0)`; p.style.visibility = Math.abs(d) < 1 ? '' : 'hidden'; M[j].actif = Math.abs(d) < 1; M[j].glis = -d * w; });
  const dit = () => { const k = L[i]; Q.innerHTML = `<div class="ent"><h1>${k.hab}</h1><p>${k.mot}</p></div><div class="pcs" role="tablist">${L.map((q, j) => `<button data-j="${j}" class="${j === i ? 'on' : ''}" aria-label="${q.hab}">${PIC()}</button>`).join('')}</div><div class="li"><button class="bt or" data-a="lui">C’est lui</button><button class="bt so" data-a="autres">${ico('de')}D’autres</button></div>`; };
  let an = 0; const vers = j => { j = Math.max(0, Math.min(2, j)); const neuf = j !== i; i = j; if (neuf) dit(); const t = ++an, f = () => { if (t !== an || !el.isConnected) return; pos += (i - pos) * .2; if (Math.abs(i - pos) < .002) { pos = i; place(); if (neuf) M[i].geste('saut'); return; } place(); requestAnimationFrame(f); }; f(); };
  let g = null; el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; g = {x: e.clientX, y: e.clientY, p: pos, t: e.timeStamp}; an++; });
  el.addEventListener('pointermove', e => { if (!g) return; const d = (e.clientX - g.x) / el.clientWidth; if (!g.ok && Math.abs(e.clientX - g.x) > 7) { g.ok = 1; el.setPointerCapture(e.pointerId); } if (g.ok) { let p = g.p - d; if (p < 0) p *= .3; if (p > 2) p = 2 + (p - 2) * .3; pos = p; place(); } });
  const fin = e => { if (!g) return; const d = (e.clientX - g.x) / el.clientWidth, v = d / Math.max(1, e.timeStamp - g.t) * 1000, ok = g.ok, p = g.p; g = null; if (!ok) { M[i].geste('saut'); vibre(15); vers(i); return; } vers(Math.abs(v) > .7 || Math.abs(d) > .3 ? Math.round(p) - Math.sign(d) : Math.round(p)); };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  el.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.j) return vers(+b.dataset.j); const a = b.dataset.a;
    if (a === 'ret') return va('accueil'); if (a === 'lui') return adopte(L[i]);
    if (a === 'autres') { b.disabled = true; const vus = L.map(k => k.id); _ordre = _ordre.filter(k => !vus.includes(k)).concat(vus); const R = $('.rideau', el); R.classList.remove('iris'); void R.offsetWidth; R.classList.add('iris'); Q.style.opacity = 0; await pause(370); L = trois(_ordre.slice(0, 3)); _ordre = _ordre.slice(3).concat(_ordre.slice(0, 3)); i = 1; pos = 1; M.forEach((m, j) => m.set(L[j].st, {net: 1})); place(); await pause(260); Q.style.opacity = ''; dit(); M[1].geste('saut'); } };
  place(); dit();
}

/* 2. Le lancer : au premier rang, on en attrape un */
function deb2(el) {
  el.className += ' d2'; el.innerHTML = `<div class="sc"></div><div class="voile" style="opacity:0;transition:.4s"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span></div><p class="dit bul">Premier rang. Attrape un médiator&nbsp;!</p><div class="vols"></div><i class="flash"></i><div class="qui omb"></div>`;
  const m = new Monde($('.sc', el), Object.assign({}, ST0, {dec: 'stade'}), {sol: .62, k: 1.06}), V = $('.vols', el), Q = $('.qui', el); m.set(Object.assign({}, ST0, {dec: 'stade'}), {nu: 1, net: 1}); m.camera(0, 0, 1.06);
  let F = [], pris = null, sac = melange(PACKS), n = 0, t0 = 0, prochain = 0, lent = 1, W = el.clientWidth, H = el.clientHeight;
  const lance = t => { const k = sac[n++ % 12], b = document.createElement('button'); b.className = 'vol'; b.setAttribute('aria-label', 'Attraper'); b.innerHTML = `<img src="${garde('nu' + k.id, () => svgArriere(Object.assign({}, k.st, {hat: '', out: '', acc: ''}), 400).replace(`viewBox="${VB.join(' ')}"`, 'viewBox="-2 -8 222 232"'))}" alt="">`; b.addEventListener('pointerdown', () => attrape(o)); b.addEventListener('click', () => attrape(o)); V.appendChild(b); const c = n % 3; const o = {k, b, t, x0: W * entre(.36, .64), x1: W * [.5, .2, .8][c] + entre(-20, 20), s: entre(3, 5) * (Math.random() < .5 ? -1 : 1), h: entre(.1, .24), d: 2.7}; F.push(o); };
  const vole = ms => { if (!el.isConnected || pris) return; const t = ms / 1000; if (!t0) { t0 = t; prochain = t + .5; } if (t > prochain) { lance(t); prochain = t + .95 / lent; if (n === 7) { lent = .7; $('.dit', el).textContent = 'Je relance, plus doucement.'; } }
    F = F.filter(o => { const u = (t - o.t) / o.d * lent; if (u > 1) { o.b.remove(); return false; } const s = .1 + Math.pow(u, 1.7) * 1.05, x = o.x0 + (o.x1 - o.x0) * Math.pow(u, 1.3), y = H * (.5 - o.h * 4 * u * (1 - u)) + H * .72 * Math.pow(u, 3.2); o.pos = [x, y, s, u]; o.b.style.zIndex = 3 + (u * 10 | 0); o.b.style.transform = `translate3d(${x}px,${y}px,0) scale(${s}) rotate(${o.s * u * 90}deg) rotateY(${o.s * u * 300}deg)`; return true; }); requestAnimationFrame(vole); };
  async function attrape(o) { if (pris) return; pris = o.k; vibre(40); const f = $('.flash', el); f.classList.add('on'); F.forEach(q => { if (q !== o) q.b.animate([{opacity: 1}, {opacity: 0}], {duration: 200, fill: 'forwards'}); }); $('.dit', el).remove();
    const [x, y, s] = o.pos, T = [W / 2 - 3, m.solY - m.m * .853 + m.m * .59, m.m / 400 * 222 / 150]; m.set(Object.assign({}, o.k.st, {eye: 'dodo', hat: '', out: '', acc: '', aura: 0}), {nu: 1});
    await o.b.animate([{transform: `translate3d(${x}px,${y}px,0) scale(${s}) rotate(${o.s * 40}deg) rotateY(${o.s * 160}deg)`}, {transform: `translate3d(${W / 2}px,${H * .34}px,0) scale(1.5) rotate(20deg) rotateY(${o.s > 0 ? 720 : -720}deg)`, offset: .6, easing: 'ease-in'}, {transform: `translate3d(${T[0]}px,${T[1]}px,0) scale(${T[2]}) rotate(0deg) rotateY(${o.s > 0 ? 720 : -720}deg)`}], {duration: CALME ? 1 : 1100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'}).finished.catch(() => 0);
    if (!el.isConnected) return; V.innerHTML = ''; F = []; m.set(Object.assign({}, o.k.st, {eye: 'cl', hat: '', out: '', acc: '', aura: 0}), {geste: 'hop'}); $('.voile', el).style.opacity = 1; await pause(480); if (!el.isConnected) return; m.set(o.k.st, {geste: 'saut'}); vibre(20);
    Q.innerHTML = `<div class="ent"><h1>${o.k.hab}</h1><p>${o.k.mot}</p></div><div class="li ent"><button class="bt or" data-a="lui">C’est lui</button><button class="bt so" data-a="re">Relancer</button></div>`; }
  el.onclick = e => { const a = (e.target.closest('[data-a]') || {dataset: {}}).dataset.a; if (a === 'ret') va('accueil'); if (a === 'lui') adopte(pris); if (a === 're') va('deb2'); };
  if (CALME) { [0, 1, 2].forEach(c => { lance(0); const o = F[c]; o.pos = [W * (.22 + .28 * c), H * .5, .8, .7]; o.b.style.transform = `translate3d(${o.pos[0]}px,${o.pos[1]}px,0) scale(.7)`; }); } else requestAnimationFrame(vole);
}

/* 3. Trois questions : il se transforme à chaque réponse (4 × 3 × 3 = 36 Médi) */
const QS = [
  {q: 'Ta guitare, tu la joues où ?', r: [['Dehors, avec des gens', ['camp', 'plage', 'neige']], ['Fort. Très fort.', ['garage', 'volcan', 'stade']], ['Tard, quand tout dort', ['toits', 'club', 'atelier']], ['Dans ma tête, surtout', ['ouest', 'orbite', 'arcade']]]},
  {q: 'Et quand ça sonne faux ?', r: [['Je rejoue, doucement', 'pleure'], ['C’est la faute de la guitare', 'blase'], ['Je fais comme si c’était voulu', 'malin']]},
  {q: 'Ton médiator, il est comment ?', r: [['Neuf, encore brillant', ''], ['Usé jusqu’à l’os', 'ecaille'], ['Perdu. Encore.', 'verre']]}];
function deb3(el) {
  el.className += ' d3'; el.innerHTML = `<div class="sc"></div><div class="voile" style="height:62%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span></div><div class="qs omb"></div><div class="qui omb"></div>`;
  let st = Object.assign({}, ST0, {col: '#f6f1ea', dec: 'chambre'}), n = 0, gr = null, k = null, occ = false; const m = new Monde($('.sc', el), st, {sol: .44, k: .92}), Z = $('.qs', el);
  const pose = () => { Z.innerHTML = `<h2>${QS[n].q}</h2>` + QS[n].r.map((r, j) => `<button class="r" data-r="${j}" style="animation-delay:${.05 + j * .05}s">${r[0]}</button>`).join(''); };
  const met = (o, g) => m.set(st = Object.assign({}, st, o), {geste: g || 'saut'});
  el.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'ret') return va('accueil'); if (a === 're') return va('deb3'); if (a === 'lui') return adopte(k, st);
    if (b.dataset.r == null || occ) return; occ = true; b.classList.add('on'); vibre(20); const j = +b.dataset.r;
    if (n === 0) { gr = QS[0].r[j][1]; const p = PACK(gr[0]).st; met({dec: p.dec, eye: 'ro'}); await pause(850); }
    else if (n === 1) { met({eye: QS[1].r[j][1]}, 'hop'); await pause(1000); k = PACK(gr[j]); met({dec: k.id, col: k.st.col, out: k.st.out, hat: k.st.hat}); await pause(700); }
    else { met({mat: QS[2].r[j][1], acc: k.st.acc}, 'tour'); await pause(620); met({eye: k.st.eye, aura: k.st.aura}); await pause(350); }
    if (!el.isConnected) return; occ = false; if (++n < 3) return pose();
    Z.innerHTML = ''; $('.qui', el).innerHTML = `<div class="ent"><h1>${k.hab}</h1><p>${k.mot}</p></div><div class="li ent"><button class="bt or" data-a="lui">C’est lui</button><button class="bt so" data-a="re">Recommencer</button></div>`; };
  pose();
}
