/* ═══════ LE PREMIER CHOIX ═══════ */
const PIC = (c = '') => `<svg class="${c}" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21C7 21 1 10.500 1 6C1 2.500 5.500 1 10 1S19 2.500 19 6C19 10.500 13 21 10 21Z"/></svg>`;
const IC = {ret: '<path d="M14.500 5L7.500 12l7 7"/>', de: '<rect x="3.500" y="3.500" width="17" height="17" rx="5.500"/><path d="M8.300 9.200c0-1 3-1 3 0S9.900 12 9.800 12 8.300 10.200 8.300 9.200ZM13 13.700c0-1 3-1 3 0s-1.400 2.800-1.500 2.800S13 14.700 13 13.700Z" fill="currentColor"/>', ann: '<path d="M5 9h9.500a5 5 0 0 1 0 10H9M5 9l4.500-4.500M5 9l4.500 4.500"/>', x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'};
const ico = k => `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${IC[k]}</svg>`;
const rond = (a, k, l) => `<button class="rd" data-a="${a}" aria-label="${l}">${ico(k)}</button>`;
const pause = ms => new Promise(r => setTimeout(r, CALME ? Math.min(ms, 60) : ms));
const melange = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
const vibre = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
function adopte(k, st) { E = JSON.parse(E0); Object.assign(E, {packs: [k.id], inv: {}, ecl: 0, t: {n: 1, j: 0, pris: {}, gr: {}}, vu: 0}); E.st = Object.assign({}, st || k.st); sauve(); va('ouvre', {pack: k.id, st: st || k.st, depart: 1}); }

/* Trois mondes : on glisse d'un monde à l'autre, chacun vit chez lui */
let _ordre = melange(PACKS.map(p => p.id).filter(i => !PAYANTS.includes(i)));
function deb1(el) {
  el.className += ' d1'; let i = 1, pos = 1, L = trois(['camp', 'toits', 'plage']);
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

