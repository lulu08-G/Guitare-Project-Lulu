/* ═══════ LE FLIGHT-CASE : Médi dans le couvercle, six tiroirs dessous ═══════ */
/* poser une pièce : UNE règle. Un seul corps à la fois (couleur, matière ou légende), le motif se peint sur la couleur,
   une légende est déjà habillée. Ce qui est recouvert n'est pas perdu : il attend dessous et revient. */
const NU = {col: {mat: '', leg: ''}, mot: {mat: '', leg: ''}, mat: {leg: ''}, hat: {leg: ''}, out: {leg: ''}, acc: {leg: ''}, aura: {leg: ''}};
const poser = (st, p) => Object.assign({}, st, NU[p.k], p.k === 'leg' && p.v && st.dec !== 'l_' + p.v ? {dec: 'l_' + p.v} : {}, {[p.k]: p.v});
const GESTE = {leg: 'saut', eye: 'hop', col: 'tour', mat: 'tour', mot: 'tour', hat: 'hop', out: 'hop', acc: 'hop', aura: 'saut', dec: 'saut'};
/* ce que la pièce a déplacé, dit en une phrase */
function effet(av, p) { const a = enLeg(av); if (av.leg && NU[p.k]) return `${LEG[av.leg].n} retourne dans sa salle.`; if (p.k === 'leg' && p.v) return 'Ses habits attendent dessous.'; if (av.mat && (p.k === 'col' || p.k === 'mot')) return p.k === 'mot' ? 'Peint sur sa couleur. La matière est rangée.' : 'La matière est rangée.'; if (p.k === 'mat' && a.mot) return 'Son motif attend dessous.'; return ''; }
class Porte {
  constructor(m, dit) { this.m = m; this.dit = dit; this.st = Object.assign({}, E.st); this.ess = null; this.pile = []; }
  vu() { return this.ess ? poser(this.st, this.ess) : this.st; }
  porte(p) { return enLeg(this.vu())[p.k] === p.v && !(p.k === 'col' && enLeg(this.vu()).mat); }
  met(p, g) { const av = this.vu(), deja = this.porte(p), ph = deja ? '' : effet(av, p); if (aMoi(p)) { if (!deja) this.pile.push(this.st); this.st = poser(this.st, p); this.ess = null; E.st = this.st; sauve(); } else this.ess = p; if (!deja || g) this.m.set(this.vu(), {geste: g || GESTE[p.k]}); if (p.k === 'leg' && p.v) { const m = this.m; setTimeout(() => m.el.isConnected && m.pouvoir(), 420); } vibre(aMoi(p) ? 18 : 10); this.dit(p, ph); }
  annule() { if (this.ess) this.ess = null; else if (this.pile.length) { this.st = this.pile.pop(); E.st = this.st; sauve(); } else return; this.m.set(this.vu(), {geste: 'hop'}); this.dit(null); }
  hasard() { const s = {leg: '', mat: '', mot: ''}, a = k => de(k).filter(p => aMoi(p) && !p.rien); s.col = un(a('col')).v; const r = Math.random(); if (r < .3) s.mat = un(a('mat')).v; else if (r < .7) s.mot = un(a('mot')).v; s.eye = un(a('eye')).v; ['hat', 'out', 'acc', 'aura'].forEach(k => s[k] = Math.random() < (k === 'aura' ? .7 : .35) ? (k === 'aura' ? 0 : '') : un(a(k)).v); s.dec = un(a('dec').filter(p => !p.leg)).v; this.pile.push(this.st); this.st = Object.assign({}, this.st, s); this.ess = null; E.st = this.st; sauve(); this.m.set(this.st, {geste: 'tour'}); vibre(25); this.dit(null); }
}
const etq = p => `<span class="rt r-${p.r}">${PIC()}${ROUTE[p.r]}</span>`;
const ptR = p => aMoi(p) ? '' : PIC('pt r-' + p.r);
/* la carte d'une pièce : son nom, sa phrase, comment on l'a */
function carte(p, ph) { if (!p) return ''; const a = aMoi(p), D = defi(p);
  return `<h2>${p.n}</h2>${ph || p.mot ? `<p>${ph || p.mot}</p>` : ''}${a ? '' : `<div class="g">${etq(p)}${D ? `<button class="lk df" data-va="${p.eclat ? 'tournee' : 'defis'}" data-id="${p.leg ? 'leg:' + p.leg : p.id}">${D[0]}<b>${mille(D[1])} / ${mille(D[2])}</b></button>` : p.r === 'cadeau' ? `<button class="lk" data-va="tournee">Dans une boîte de ta tournée</button>` : p.r === 'pack' && LOT(p.pack) ? `<button class="lk" data-va="pack" data-id="${p.pack}">${LOT(p.pack).nom} · ${LOT(p.pack).prix}</button>` : ''}</div>`}`; }
const RANG = ['exploit', 'cadeau', 'pack'];
const ordre = k => { const L = de(k).filter(p => !(p.rien && (k === 'mat' || k === 'leg'))); return L.filter(aMoi).concat(L.filter(p => !aMoi(p)).sort((a, b) => RANG.indexOf(a.r) - RANG.indexOf(b.r) || (a.s || 2e3) - (b.s || 2e3))); };
const pleine = k => de(k).filter(p => !p.rien);

const TIROIRS = [['eye', 'Humeur', [['eye', 'Humeur']]], ['corps', 'Corps', [['col', 'Couleur'], ['mot', 'Motif', 'Il se peint sur la couleur.'], ['mat', 'Matière', 'Elle recouvre la couleur et le motif.'], ['leg', 'Légende', 'Elle change tout son corps, habits compris.']]], ['hat', 'Tête', [['hat', 'Chapeaux']]], ['out', 'Tenue', [['out', 'Tenues']]], ['acc', 'Objet', [['acc', 'Objets']]], ['dec', 'Monde', [['dec', 'Mondes'], ['aura', 'Aura', 'Elle flotte autour de lui.']]]];
let _tir = 0; const _sous = {corps: 'col', dec: 'dec'};
const VIDE = {hat: 'bonnet', out: 'ech', acc: 'ronde'};
const TROU = `<svg class="vg" viewBox="-2 -8 222 232" aria-hidden="true"><g transform="${ROT}"><path d="${MP_BODY}" fill="#08070a"/><path d="${MP_BODY}" fill="none" stroke="#2b2831" stroke-width="3"/></g></svg>`;
function persB(el, o) {
  const coin = s => `<svg class="coin" style="${s}" viewBox="0 0 38 38" aria-hidden="true"><path d="M0 27V26A26 26 0 0 1 26 0H38V9H27A18 18 0 0 0 9 27V38H0Z"/><circle cx="31" cy="4.500" r="2"/><circle cx="4.500" cy="31" r="2"/></svg>`;
  if (o && o.ess) { const p = PAR[o.ess], i = TIROIRS.findIndex(t => t[2].some(g => g[0] === p.k)); _tir = i; if (TIROIRS[i][2].length > 1) _sous[TIROIRS[i][0]] = p.k; }
  el.className += ' pb'; el.innerHTML = `<div class="cou"><div class="sc"></div>${coin('left:0;top:0')}${coin('right:0;top:0;transform:scaleX(-1)')}</div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span>${rond('ann', 'ann', 'Annuler')}${rond('has', 'de', 'Au hasard')}<button class="bt or pt" data-a="fin">Terminé</button></div><div class="fic omb"></div>${TM_VENTE ? `<div class="vtz"><button class="vtp" data-va="vitrine">${banne}<b>Vitrine</b></button></div>` : ''}
   <div class="cor"><i class="cha" style="left:56px"></i><i class="cha" style="right:56px"></i><div class="tir">${TIROIRS.map(([id, n, G]) => `<section data-t="${id}"><div class="eti"><span></span></div>${G.length > 1 ? `<div class="sst" role="tablist">${G.map(g => `<button data-s="${g[0]}">${g[1]}</button>`).join('')}</div><p class="rgle"></p>` : ''}<div class="mou"></div></section>`).join('')}</div><div class="poig" role="tablist"><i class="loq"></i>${TIROIRS.map(([id, n], i) => `<button data-i="${i}" role="tab"><span class="vv"></span><b>${n}</b></button>`).join('')}</div></div>`;
  const pt = innerHeight < 700, m = new Monde($('.sc', el), E.st, {sol: pt ? .76 : .7, k: pt ? .7 : .84}), F = $('.fic', el), T = $('.tir', el), W = () => T.children[1].offsetLeft - T.children[0].offsetLeft;
  const P = new Porte(m, (p, ph) => { F.innerHTML = carte(p, ph); marque(); poig(); $('[data-a=ann]', el).disabled = !P.pile.length && !P.ess; });
  const marque = () => $$('.tro', el).forEach(b => { const p = PAR[b.dataset.p], on = P.porte(p), a = aMoi(p); b.classList.toggle('on', on && a); b.classList.toggle('vu', on && !a); });
  /* les poignées des tiroirs montrent ce qu'il porte en ce moment */
  const poig = () => { const v = P.vu(), n = enLeg(v), leg = !!v.leg; $$('.poig button', el).forEach((b, i) => { const id = TIROIRS[i][0], q = $('.vv', b); let h, vide = 0;
    if (id === 'eye') h = vignette(PAR['eye:' + v.eye], v); else if (id === 'corps') h = leg ? vignette(PAR['leg:' + v.leg], v) : `<img class="vg vg-med" src="${garde('c' + cleSt(Object.assign({}, n, {hat: '', out: '', acc: ''})), () => svgArriere(Object.assign({}, n, {hat: '', out: '', acc: ''}), 260).replace(`viewBox="${VB.join(' ')}"`, 'viewBox="10 2 196 208"'))}" alt="">`;
    else if (id === 'dec') h = vignette(PAR['dec:' + v.dec], v); else { vide = !n[id]; h = `<img class="vg" src="${garde('p' + id + ':' + (n[id] || VIDE[id]) + (vide ? 'x' : ''), () => svgPiece(id, n[id] || VIDE[id], 220, {creux: vide}))}" alt="">`; }
    q.innerHTML = h; q.classList.toggle('vide', !!vide); }); };
  const place = p => { const k = p.k, a = aMoi(p), v = vignette(p, P.st); if (p.rien || k === 'dec') return v; if (k === 'leg' || k === 'aura' || k === 'eye') return `<span class="${a ? '' : 'gh'}">${v}</span>`; const trou = ['col', 'mat', 'mot'].includes(k) ? TROU : `<img class="vg" src="${garde('p' + p.id + 'x', () => svgPiece(k, p.v, 220, {creux: 1}))}" alt="">`; return `<span class="fo">${trou}</span>${a ? v : `<span class="gh">${v}</span>`}`; };
  const rempli = (s, force) => { if (s.dataset.ok && !force) return; s.dataset.ok = 1; const t = TIROIRS.find(q => q[0] === s.dataset.t), k = t[2].length > 1 ? _sous[t[0]] : t[2][0][0], g = t[2].find(q => q[0] === k), L = pleine(k); $('.eti span', s).innerHTML = `${g[1]}<i>${L.filter(aMoi).length} / ${L.length}</i>`; if (t[2].length > 1) { $$('.sst button', s).forEach(b => b.classList.toggle('on', b.dataset.s === k)); $('.rgle', s).textContent = g[2] || ''; } $('.mou', s).innerHTML = ordre(k).map(p => `<button class="tro ${k === 'dec' ? 'd' : ''} ${aMoi(p) ? '' : 'non'} r-${p.r}" data-p="${p.id}" aria-label="${p.n}">${place(p)}${ptR(p)}</button>`).join('') + (TM_VENTE && L.some(p => p.r === 'pack') ? `<button class="vtl" data-va="vitrine">${banne}<b>La vitrine</b><span>${PAYANTS.length} mondes, ${COFFRETS.length} costumes</span></button>` : ''); marque(); };
  const quitte = () => { if (P.ess) { P.ess = null; m.set(P.st); marque(); poig(); } F.innerHTML = ''; };
  const allume = () => { $$('.poig button', el).forEach((b, i) => { b.classList.toggle('on', i === _tir); b.setAttribute('aria-selected', i === _tir); }); $('.loq', el).style.transform = `translateX(${_tir * 100}%)`; };
  let pret = false; const voit = () => { const i = Math.max(0, Math.min(5, Math.round(T.scrollLeft / W()))); [i, i + 1, i - 1].forEach(j => { const s = T.children[j]; if (s) rempli(s); }); if (i !== _tir && pret) { _tir = i; vibre(8); quitte(); allume(); } };
  T.addEventListener('scroll', voit, {passive: true});
  const ouvreT = i => T.scrollTo({left: i * W(), behavior: CALME || Math.abs(i - _tir) > 2 ? 'auto' : 'smooth'});
  $('.poig', el).onclick = e => { const b = e.target.closest('button'); if (b) { aide(0); ouvreT(+b.dataset.i); } };
  T.onclick = async e => { const s = e.target.closest('.sst button'); if (s) { const S = s.closest('section'); _sous[S.dataset.t] = s.dataset.s; quitte(); S.scrollTop = 0; vibre(8); return rempli(S, 1); }
    const b = e.target.closest('.tro'); if (!b) return; const p = PAR[b.dataset.p], im = b.querySelector('.vg:not(.fo .vg)'); aide(0);
    if (im && !p.rien && !['dec', 'leg'].includes(p.k) && !CALME && !P.porte(p)) { const r = im.getBoundingClientRect(), t = $('.md-med', el).getBoundingClientRect(), f = document.createElement('div'); f.className = 'file'; f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; f.innerHTML = vignette(p, P.st); RAC.appendChild(f); await f.animate([{transform: 'none'}, {transform: `translate(${(t.left + t.width * .51 - r.left - r.width / 2)}px,${t.top + t.height * .55 - r.top - r.height / 2 - 40}px) scale(1.5)`, offset: .75}, {transform: `translate(${(t.left + t.width * .51 - r.left - r.width / 2)}px,${t.top + t.height * .58 - r.top - r.height / 2}px) scale(1.3)`, opacity: .3}], {duration: 360, easing: 'cubic-bezier(.3,.1,.4,1)'}).finished.catch(() => 0); f.remove(); if (!el.isConnected) return; } P.met(p, 'hop'); };
  $('.sc', el).addEventListener('click', () => m.pouvoir());
  el.addEventListener('click', e => { const b = e.target.closest('[data-a],[data-va]'); if (!b) return; const a = b.dataset.a; if (b.dataset.va) return va(b.dataset.va, b.dataset.id ? {id: b.dataset.id} : 0); if (a === 'ret' || a === 'fin') retour(); if (a === 'ann') P.annule(); if (a === 'has') P.hasard(); });
  /* la première fois : le tiroir d'à côté dépasse, Médi le dit, et ça part au premier geste */
  let bu = null; const aide = v => { if (v) { bu = document.createElement('div'); bu.className = 'aid'; bu.innerHTML = `<span class="me">${svgPlat(Object.assign({}, ST0, {col: '#ff8a2a', eye: 'ri'}), 50)}</span><p>Glisse pour changer de tiroir.<br>Ou touche une poignée en bas.</p>`; $('.cor', el).appendChild(bu); T.classList.add('mont'); setTimeout(() => T.classList.remove('mont'), 2300); } else if (bu) { E.vu = 1; sauve(); bu.classList.add('part'); const b = bu; bu = null; setTimeout(() => b.remove(), 260); } };
  T.addEventListener('pointerdown', () => aide(0));
  $('[data-a=ann]', el).disabled = true; T.style.scrollBehavior = 'auto'; T.scrollLeft = _tir * W(); T.style.scrollBehavior = ''; rempli(T.children[_tir]); voit(); allume(); poig(); requestAnimationFrame(() => { pret = true; voit(); });
  if (o && o.ess) { P.met(PAR[o.ess]); const t = $(`.tro[data-p="${o.ess}"]`, el); if (t) t.closest('section').scrollTop = t.offsetTop - 110; } else if (!E.vu) setTimeout(() => el.isConnected && aide(1), 700);
}

ECR.persB = persB;
