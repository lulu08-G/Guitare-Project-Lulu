/* ═══════ LA SALLE DES LÉGENDES : une par une, vivantes, avec la route écrite dessous ═══════ */
let _leg = 0;
function salle(el, o) {
  const L = de('leg').filter(p => !p.rien); if (o && o.id) _leg = Math.max(0, L.findIndex(p => p.v === o.id)); el.className += ' sal';
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:56%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span><span class="chez">${L.filter(aMoi).length} sur ${L.length}</span></div><div class="b"><div class="q omb"></div><div class="rgl">${L.map((p, i) => `<button data-i="${i}" class="${aMoi(p) ? '' : 'non'}" aria-label="${p.n}">${vignette(p, ST0)}</button>`).join('')}</div></div>`;
  const m = new Monde($('.sc', el), legSt(L[_leg].v), {sol: .535, k: innerHeight < 700 ? .95 : 1.06}), Q = $('.q', el);
  const va_ = (i, sens) => { _leg = (i + L.length) % L.length; const p = L[_leg], a = aMoi(p), d = defi(p), v = d[1];
    Q.innerHTML = `<h1>${p.n}</h1><p>${p.mot}</p><div class="rtl">${a ? '<b>Elle est à toi.</b>' : `<b>${d[0]}</b><em>${mille(v)} / ${mille(d[2])}</em><span class="jau"><i style="width:${Math.max(3, v / d[2] * 100)}%"></i></span>`}</div><div class="li">${a ? '<button class="bt or" data-a="por">La porter</button>' : `<button class="bt so" data-a="ess">L’essayer</button><button class="bt so" data-a="tou">${p.eclat ? 'Ma tournée' : 'Le défi'}</button>`}</div>`;
    $$('.rgl button', el).forEach((b, j) => { b.classList.toggle('on', j === _leg); if (j === _leg) b.parentNode.scrollTo({left: b.offsetLeft - b.parentNode.clientWidth / 2 + 34, behavior: 'smooth'}); });
    if (sens != null) { m.set(legSt(p.v), {geste: 'entre'}); vibre(14); clearTimeout(el._t); el._t = setTimeout(() => el.isConnected && m.pouvoir(), 900); } };
  va_(_leg); el._t = setTimeout(() => el.isConnected && m.pouvoir(), 1500);
  let g = null; const S = $('.sc', el); S.style.touchAction = 'pan-y'; S.addEventListener('pointerdown', e => { g = e.clientX; }); S.addEventListener('pointerup', e => { if (g == null) return; const d = e.clientX - g; g = null; if (Math.abs(d) < 12) { m.pouvoir(); vibre(30); } else if (Math.abs(d) > 40) va_(_leg + (d < 0 ? 1 : -1), 1); }); S.addEventListener('pointercancel', e => { g = null; });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, p = L[_leg]; if (b.dataset.i) return va_(+b.dataset.i, 1); if (a === 'ret') retour(); if (a === 'por') { E.st = Object.assign({}, E.st, {leg: p.v, dec: 'l_' + p.v}); sauve(); ferme(); } if (a === 'tou') p.eclat ? va('tournee') : va('defis', {id: p.id}); if (a === 'ess') va('persB', {ess: p.id}); });
}

ECR.salle = salle;
