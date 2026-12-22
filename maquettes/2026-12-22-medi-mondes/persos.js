/* ═══════ LES TROIS PERSONNALISATIONS ═══════ */
/* ce qu'on porte / ce qu'on essaie : une seule pièce pas encore à nous à la fois, elle part quand on en touche une autre */
class Porte {
  constructor(m, dit) { this.m = m; this.dit = dit; this.st = Object.assign({}, E.st); this.ess = null; this.pile = []; }
  vu() { const p = this.ess, s = this.st; return p ? Object.assign({}, s, p.k === 'leg' ? {dec: 'l_' + p.v} : SANS_LEG.has(p.k) ? {leg: ''} : {}, {[p.k]: p.v}) : s; }
  met(p, g) { const av = this.vu(); if (aMoi(p)) { this.pile.push(this.st); this.st = Object.assign({}, this.st, SANS_LEG.has(p.k) ? {leg: ''} : {}, {[p.k]: p.v}); this.ess = null; E.st = this.st; sauve(); } else this.ess = p; if (av[p.k] !== p.v || g) this.m.set(this.vu(), {geste: g || GESTE[p.k]}); if (p.k === 'leg' && p.v) { const m = this.m; setTimeout(() => m.el.isConnected && m.pouvoir(), 420); } vibre(aMoi(p) ? 18 : 10); this.dit(p); }
  annule() { if (this.ess) this.ess = null; else if (this.pile.length) { this.st = this.pile.pop(); E.st = this.st; sauve(); } else return; this.m.set(this.vu(), {geste: 'hop'}); this.dit(null); }
  hasard() { const s = {leg: ''}; K.forEach(([k]) => { if (k === 'dec' || k === 'leg') return; const L = de(k).filter(aMoi), vide = ['mat', 'mot', 'out', 'acc', 'aura'].includes(k) && Math.random() < .45; s[k] = vide ? L[0].v : un(L).v; }); s.dec = un(de('dec').filter(aMoi)).v; this.pile.push(this.st); this.st = Object.assign({}, this.st, s); this.ess = null; E.st = this.st; sauve(); this.m.set(this.st, {geste: 'tour'}); vibre(25); this.dit(null); }
}
const SANS_LEG = new Set(['col', 'mat', 'mot', 'hat', 'out', 'acc', 'aura']);   // une légende est un corps entier : remettre une couleur ou un chapeau la fait descendre
const GESTE = {leg: 'saut', eye: 'hop', col: 'tour', mat: 'tour', mot: 'tour', hat: 'hop', out: 'hop', acc: 'hop', aura: 'saut', dec: 'saut'};
const etq = p => `<span class="rt r-${p.r}">${PIC()}${p.r === 'pack' ? 'Pack ' + PACK(p.pack).nom : ROUTE[p.r]}</span>`;
const ptR = p => aMoi(p) ? '' : PIC('pt r-' + p.r);
/* la carte d'une pièce : son nom, sa phrase, d'où elle vient, quoi faire */
function carte(p) { if (!p) return ''; const a = aMoi(p);
  return `<h2>${p.n}</h2>${p.mot ? `<p>${p.mot}</p>` : ''}<div class="g">${a ? (p.rien || p.r === 'libre' ? '' : etq(p)) : p.r === 'defi' ? `${etq(p)}<span class="jau"><i style="width:${Math.max(6, DEFIS[p.defi][1] / DEFIS[p.defi][2] * 100)}%"></i></span><span style="font:600 13.500px Inter">${DEFIS[p.defi][0]}</span>` : p.r === 'cadeau' ? `${etq(p)}<span style="font:600 13.500px Inter">Dans une boîte de ta tournée</span>` : p.r === 'eclat' ? `<button class="bt or pt" data-va="tournee">Trois éclats : ${E.ecl} sur 3</button>` : p.r === 'vit' ? `<button class="bt or pt" data-pack="${p.cof || p.leg || p.v}">Voir en vitrine</button>` : `<button class="bt or pt" data-pack="${p.pack}">Voir le pack ${PACK(p.pack).nom}</button>`}</div>`; }
const RANG = ['defi', 'eclat', 'cadeau', 'vit', 'pack'];
const ordre = k => { const L = de(k); return L.filter(aMoi).concat(L.filter(p => !aMoi(p)).sort((a, b) => RANG.indexOf(a.r) - RANG.indexOf(b.r))); };
const pleine = k => de(k).filter(p => !p.rien);
const barre = () => `<div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span>${rond('ann', 'ann', 'Annuler')}${rond('has', 'de', 'Au hasard')}<button class="bt or pt" data-a="fin">Terminé</button></div>`;
function gestesHaut(el, P) { el.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-pack],[data-va]'); if (!b) return; const a = b.dataset.a; if (b.dataset.va) return va(b.dataset.va); if (b.dataset.pack) return va('pack', {id: b.dataset.pack, de: ECRAN}); if (a === 'ret' || a === 'fin') va('accueil'); if (a === 'ann') P.annule(); if (a === 'has') P.hasard(); }); }

/* A. La loge : Médi en grand, le bac en bas */
let _catA = 'eye';
function persA(el, o) {
  el.className += ' pa'; el.innerHTML = `<div class="sc"></div>${barre()}<div class="fic omb"></div><div class="bac"><button class="poi" aria-label="Baisser ou lever le bac"><i></i></button><div class="rail" role="tablist">${K.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div><div class="cpt"></div><div class="gri"></div></div>`;
  const m = new Monde($('.sc', el), E.st, {sol: .405, k: innerHeight < 700 ? .8 : .98}), G = $('.gri', el), F = $('.fic', el);
  const P = new Porte(m, p => { F.innerHTML = carte(p); marque(); $('[data-a=ann]', el).disabled = !P.pile.length && !P.ess; });
  const marque = () => { const v = P.vu(); $$('.tu', G).forEach(b => { const p = PAR[b.dataset.p], on = v[p.k] === p.v; b.classList.toggle('on', on); b.classList.toggle('vu', on); }); const L = pleine(_catA); $('.cpt', el).innerHTML = `<b>${L.filter(aMoi).length}</b><span>sur ${L.length} ${K.find(q => q[0] === _catA)[2]}</span>`; };
  const cat = k => { _catA = k; $$('.rail button', el).forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); if (on) b.parentNode.scrollTo({left: b.offsetLeft - 130, behavior: 'smooth'}); }); G.innerHTML = ordre(k).map(p => `<button class="tu ${k === 'dec' ? 'd' : ''} ${aMoi(p) ? '' : 'non'}" data-p="${p.id}" aria-label="${p.n}">${vignette(p, P.st)}${ptR(p)}</button>`).join(''); G.scrollTop = 0; if (P.ess) { P.ess = null; m.set(P.st); } F.innerHTML = k === 'eye' ? carte(PAR['eye:' + P.st.eye]) : ''; const z = {eye: [0, 0, 1.12], hat: [0, 26, 1.08], dec: [0, 0, 1], aura: [0, 0, 1]}[k] || [0, 0, 1.06]; m.camera(...z); marque(); };
  $('.rail', el).onclick = e => { const b = e.target.closest('button'); if (b) cat(b.dataset.k); };
  G.onclick = e => { const b = e.target.closest('.tu'); if (b) P.met(PAR[b.dataset.p]); };
  const bas = v => { el.classList.toggle('bas', v); m.sol(v ? .66 : .405); m.camera(0, 0, v ? 1 : 1.06); };
  const po = $('.poi', el); let y0 = null; po.addEventListener('pointerdown', e => { y0 = e.clientY; po.setPointerCapture(e.pointerId); }); po.addEventListener('pointerup', e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; bas(Math.abs(d) < 8 ? !el.classList.contains('bas') : d > 0); });
  $('.sc', el).addEventListener('click', () => { if (el.classList.contains('bas')) bas(false); else m.geste('saut'); });
  gestesHaut(el, P); $('[data-a=ann]', el).disabled = true; cat(_catA); if (o && o.ess) P.met(PAR[o.ess]);
}

/* B. Le flight-case : chaque pièce a sa place dans la mousse, une pièce manquante laisse un trou */
let _catB = 0;
function persB(el) {
  const coin = (s) => `<svg class="coin" style="${s}" viewBox="0 0 38 38" aria-hidden="true"><path d="M0 27V26A26 26 0 0 1 26 0H38V9H27A18 18 0 0 0 9 27V38H0Z"/><circle cx="31" cy="4.500" r="2"/><circle cx="4.500" cy="31" r="2"/></svg>`;
  el.className += ' pb'; el.innerHTML = `<div class="cou"><div class="sc"></div>${coin('left:0;top:0')}${coin('right:0;top:0;transform:scaleX(-1)')}</div>${barre()}<div class="fic omb"></div><div class="cor"><i class="cha" style="left:56px"></i><i class="cha" style="right:56px"></i><div class="tir">${K.map(([k, n]) => `<section data-k="${k}"><div class="eti"><span></span></div><div class="mou"></div></section>`).join('')}</div></div>`;
  const m = new Monde($('.sc', el), E.st, {sol: .7, k: .84}), F = $('.fic', el), T = $('.tir', el), H = $('.haut', el); H.style.cssText = 'left:22px;right:22px;top:calc(22px + var(--sh))';
  const P = new Porte(m, p => { F.innerHTML = carte(p); marque(); $('[data-a=ann]', el).disabled = !P.pile.length && !P.ess; });
  const marque = () => { const v = P.vu(); $$('.tro', el).forEach(b => { const p = PAR[b.dataset.p], on = v[p.k] === p.v, a = aMoi(p); b.classList.toggle('on', on && a); b.classList.toggle('vu', on && !a); }); };
  const place = p => { const k = p.k, a = aMoi(p), v = vignette(p, P.st); if (p.rien || k === 'dec') return v; if (k === 'leg') return `<span style="display:block;height:100%;${a ? '' : 'filter:brightness(.16)'}">${v}</span>`; if (k === 'aura') return `<span style="opacity:${a ? 1 : .3};display:block;height:100%">${v}</span>`; const trou = ['col', 'mat', 'mot'].includes(k) ? TROU : k === 'eye' ? (a ? TROU : vignette(p, P.st, 1)) : `<img class="vg" src="${garde('p' + p.id + 'x', () => svgPiece(k, p.v, 220, {creux: 1}))}" alt="">`; return `<span class="fo">${trou}</span>${a ? v : ''}`; };
  const rempli = s => { if (s.dataset.ok) return; s.dataset.ok = 1; const k = s.dataset.k, L = pleine(k); $('.eti span', s).innerHTML = `${K.find(q => q[0] === k)[1]}<i>${L.filter(aMoi).length} / ${L.length}</i>`; $('.mou', s).innerHTML = ordre(k).map(p => `<button class="tro ${k === 'dec' ? 'd' : ''} ${aMoi(p) ? '' : 'non'} r-${p.r}" data-p="${p.id}" aria-label="${p.n}">${place(p)}${ptR(p)}</button>`).join(''); marque(); };
  const voit = () => { const i = Math.round(T.scrollLeft / T.clientWidth); [i, i + 1, i - 1].forEach(j => { const s = T.children[j]; if (s) rempli(s); }); if (i !== _catB) { _catB = i; if (P.ess) { P.ess = null; m.set(P.st); marque(); } F.innerHTML = ''; } };
  T.addEventListener('scroll', voit, {passive: true});
  T.onclick = async e => { const b = e.target.closest('.tro'); if (!b) return; const p = PAR[b.dataset.p]; const im = b.querySelector('.vg'); if (im && !p.rien && p.k !== 'dec' && !CALME && P.vu()[p.k] !== p.v) { const r = im.getBoundingClientRect(), t = $('.md-med', el).getBoundingClientRect(), f = document.createElement('div'); f.className = 'file'; f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; f.innerHTML = vignette(p, P.st); document.body.appendChild(f); await f.animate([{transform: 'none'}, {transform: `translate(${(t.left + t.width * .51 - r.left - r.width / 2)}px,${t.top + t.height * .55 - r.top - r.height / 2 - 40}px) scale(1.5)`, offset: .75}, {transform: `translate(${(t.left + t.width * .51 - r.left - r.width / 2)}px,${t.top + t.height * .58 - r.top - r.height / 2}px) scale(1.3)`, opacity: .3}], {duration: 360, easing: 'cubic-bezier(.3,.1,.4,1)'}).finished.catch(() => 0); f.remove(); } P.met(p, 'hop'); };
  $('.sc', el).addEventListener('click', () => m.geste('saut'));
  gestesHaut(el, P); $('[data-a=ann]', el).disabled = true; T.scrollLeft = _catB * T.clientWidth; voit(); rempli(T.children[_catB]);
}
const TROU = `<svg class="vg" viewBox="-2 -8 222 232" aria-hidden="true"><g transform="${ROT}"><path d="${MP_BODY}" fill="#08070a"/><path d="${MP_BODY}" fill="none" stroke="#2b2831" stroke-width="3"/></g></svg>`;

/* C. Touche Médi : pas d'onglets, on touche ce qu'on veut changer */
const ZONES = {hat: ['Tête', ['hat'], 0, .3], fond: ['Monde', ['dec', 'aura', 'leg'], 1, .3], eye: ['Yeux', ['eye'], 0, .52], corps: ['Matière', ['col', 'mat', 'mot'], 1, .52], acc: ['Objet', ['acc'], 0, .74], out: ['Tenue', ['out'], 1, .74]};
let _zone = 'eye', _sz = 'eye';
function persC(el) {
  el.className += ' pc'; el.innerHTML = `<div class="sc"></div><div class="voile" style="height:54%"></div>${barre()}<div class="zs"></div><div class="bas_"><div class="ti omb"></div><div class="sous omb"></div><div class="bob"></div></div>`;
  const m = new Monde($('.sc', el), E.st, {sol: .56, k: 1.05}), B = $('.bob', el), T = $('.ti', el); let mute = 0;
  const P = new Porte(m, p => { T.innerHTML = p ? carte(p) : ''; $('[data-a=ann]', el).disabled = !P.pile.length && !P.ess; if (!p) centre(); });
  const L0 = () => { const r = m.m, y = m.solY - r * .853; $('.zs', el).innerHTML = Object.entries(ZONES).map(([k, z]) => `<button class="zo ${z[2] ? 'dr' : ''} ${k === _zone ? 'on' : ''}" data-z="${k}" style="top:${y + r * z[3]}px"><span>${PIC()}${z[0]}</span></button>`).join(''); };
  const centre = () => { const v = P.vu(), b = $$('button', B).find(q => PAR[q.dataset.p].v === v[_sz]); if (b) { mute = performance.now() + 250; B.scrollLeft = b.offsetLeft - B.clientWidth / 2 + 41; $$('button', B).forEach(q => q.classList.toggle('on', q === b)); T.innerHTML = carte(PAR[b.dataset.p]); } };
  const zone = (z, s) => { if (P.ess) { P.ess = null; m.set(P.st); } _zone = z; _sz = s || ZONES[z][1][0]; L0(); const S = ZONES[z][1]; $('.sous', el).innerHTML = S.length > 1 ? S.map(k => `<button data-s="${k}" class="${k === _sz ? 'on' : ''}">${K.find(q => q[0] === k)[1]}</button>`).join('') : ''; B.innerHTML = ordre(_sz).map(p => `<button data-p="${p.id}" class="${_sz === 'dec' ? 'd' : ''} ${aMoi(p) ? '' : 'non'}" aria-label="${p.n}">${vignette(p, P.st)}${ptR(p)}</button>`).join(''); m.camera(...({hat: [0, 34, 1.14], eye: [0, 0, 1.2], fond: [0, 0, 1]}[z] || [0, 0, 1.08])); m.geste('hop'); centre(); };
  let tm = 0; const lit = () => { if (performance.now() < mute) return; const c = B.scrollLeft + B.clientWidth / 2, L = $$('button', B); let b = L[0], d = 1e9; L.forEach(q => { const e = Math.abs(q.offsetLeft + 41 - c); if (e < d) { d = e; b = q; } }); if (!b.classList.contains('on')) { L.forEach(q => q.classList.toggle('on', q === b)); clearTimeout(tm); tm = setTimeout(() => P.met(PAR[b.dataset.p]), 60); } };
  B.addEventListener('scroll', lit, {passive: true}); B.onclick = e => { const b = e.target.closest('button'); if (b) B.scrollTo({left: b.offsetLeft - B.clientWidth / 2 + 41, behavior: CALME ? 'auto' : 'smooth'}); };
  $('.zs', el).onclick = e => { const b = e.target.closest('.zo'); if (b) zone(b.dataset.z); }; $('.sous', el).onclick = e => { const b = e.target.closest('button'); if (b) zone(_zone, b.dataset.s); };
  $('.sc', el).addEventListener('click', e => { const r = $('.md-med', el).getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (x < .24 || x > .8 || y < .16 || y > .9) return zone('fond'); zone(y < .42 ? 'hat' : y < .62 ? (x > .68 ? 'corps' : 'eye') : y < .72 ? 'corps' : 'out'); });
  gestesHaut(el, P); $('[data-a=ann]', el).disabled = true; zone(_zone, _sz);
}
