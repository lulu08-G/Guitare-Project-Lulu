/* ═══════ LES DÉFIS : six cordes, une par geste. On avance dessus, et chaque palier rend un décor, une aura, une légende. ═══════ */
let _pal = null;
const suivantP = f => SEUILS.findIndex(s => E.cpt[f.k] < s);
function defis(el, o) {
  el.className += ' dfi'; const pt = innerHeight < 700;
  el.innerHTML = `<div class="cou"><div class="sc"></div></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span><span class="chez tot"></span></div><div class="fic omb"></div>
   <div class="cds"><p class="aidd">Six gestes, neuf paliers. Ce que tu fais vraiment compte, et rien ne se perd.</p>${FAMS.map(f => `<section data-f="${f.k}" style="--f:${f.c}"><div class="cpt"><b></b><span></span><em></em></div><div class="cde"><div class="cdi"><i class="co0"></i><i class="co1"></i><span class="cur">${PIC()}</span>${f.p.map((i, n) => `<button class="pal" data-p="${i}" style="--n:${n}"><span class="im">${vignette(PAR[i], ST0)}</span><small>${mille(SEUILS[n])}</small></button>`).join('')}</div></div></section>`).join('')}
   <button class="fini" data-p="leg:rappel">${affiche(legSt('rappel'), {sol: .9, k: .74})}<span class="tx omb"><b>Tout fini</b><span></span><span class="jau"><i></i></span></span></button><button class="lk tous" data-a="leg">Voir toutes les légendes</button></div>`;
  const m = new Monde($('.sc', el), E.st, {sol: pt ? .8 : .76, k: pt ? .66 : .78}), F = $('.fic', el);
  /* où tombe le curseur sur la corde : pas régulier d'un palier à l'autre */
  const ou = (f, n) => { const v = E.cpt[f.k]; if (n < 0) return 8.5; const a = n ? SEUILS[n - 1] : 0; return n - .5 + (v - a) / (SEUILS[n] - a) * .72; };
  const maj = () => { $('.tot', el).textContent = `${paliersFaits()} sur ${FAMS.length * 9}`;
    FAMS.forEach(f => { const S = $(`section[data-f=${f.k}]`, el), n = suivantP(f), v = E.cpt[f.k]; $('.cpt b', S).textContent = mille(v); $('.cpt span', S).textContent = v > 1 ? f.des : f.un; $('.cpt em', S).textContent = n < 0 ? 'Fini' : `encore ${mille(SEUILS[n] - v)}`; $('.cdi', S).style.setProperty('--v', Math.max(0, ou(f, n) + .5)); $$('.pal', S).forEach((b, i) => { const p = PAR[b.dataset.p]; b.classList.toggle('a', aMoi(p)); b.classList.toggle('sui', i === n); b.classList.toggle('att', E.att.includes(p.id)); b.setAttribute('aria-label', `${compte(f, SEUILS[i])} : ${p.n}`); }); });
    const L = $('.fini .tx', el); $('span', L).textContent = `Les ${FAMS.length * 9} paliers, sans exception.`; $('.jau i', L).style.width = Math.max(3, paliersFaits() / FAMS.length / 9 * 100) + '%'; };
  const centre = () => FAMS.forEach(f => { const n = suivantP(f), D = $(`section[data-f=${f.k}] .cde`, el), b = D.querySelectorAll('.pal')[n < 0 ? 8 : n]; D.scrollLeft = b.offsetLeft - D.clientWidth / 2 + b.offsetWidth / 2 - 30; });
  const montre = (p, g) => { _pal = p.id; m.set(poser(E.st, p), {geste: g || 'saut'}); const D = defi(p), a = aMoi(p); F.innerHTML = `<h2>${p.n}</h2><p>${p.mot}</p><div class="g">${E.att.includes(p.id) ? '<button class="bt or pt" data-a="ouv">L’ouvrir</button>' : a ? `<button class="bt or pt" data-a="met">Le mettre</button>` : `<span class="de">${D[0]}<b>${mille(D[1])} / ${mille(D[2])}</b></span>`}</div>`; $$('[data-p]', el).forEach(b => b.classList.toggle('on', b.dataset.p === p.id)); if (p.k === 'leg') setTimeout(() => m.el.isConnected && m.pouvoir(), 420); };
  maj(); centre(); const dep = PAR[o && o.id || ''] || PAR[E.att[0] || ''] || PAR[FAMS[0].p[Math.max(0, suivantP(FAMS[0]))]]; montre(dep, 'entre');
  if ((o && o.id || E.att.length) && dep.fam) { const S = $(`section[data-f=${dep.fam}]`, el), b = $(`.pal[data-p="${dep.id}"]`, el); $('.cds', el).scrollTop = S.offsetTop - 60; $('.cde', S).scrollLeft = b.offsetLeft - 120; } else if (dep.fin) $('.cds', el).scrollTop = 9999;
  $('.sc', el).addEventListener('click', () => m.pouvoir());
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a === 'ret') return retour(); if (d.a === 'leg') return va('salle'); if (d.a === 'ouv') return va('palier', {id: _pal}); if (d.a === 'met') { E.st = poser(E.st, PAR[_pal]); sauve(); vibre(20); m.set(E.st, {geste: 'saut'}); b.textContent = 'C’est sur lui'; b.disabled = true; return; }
    if (d.p) { vibre(12); montre(PAR[d.p]); } });
}

/* ── un palier : la corde est tendue, on la gratte, et le cadeau arrive ── */
function palier(el, o) {
  const p = PAR[o.id], f = p.fam ? FAM(p.fam) : {c: '#ffd84a'}, D = defi(p); el.className += ' cad plr'; el.style.setProperty('--f', f.c); let fait = false;
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:60%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}</div><div class="nom omb"><b>${p.fin ? 'Tout est fini.' : D[0]}</b><i>Gratte la corde.</i></div><button class="cdg" aria-label="Gratter la corde"><svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path class="om_" d="M-10 66H410"/><path class="cc" d="M-10 60H410"/><path class="cb" d="M-10 57H410"/></svg></button><div class="fin"></div>`;
  const m = new Monde($('.sc', el), Object.assign({}, E.st, {eye: E.st.leg ? E.st.eye : 'ro'}), {sol: .7, k: innerHeight < 700 ? .86 : 1.02}), N = $('.nom', el), C_ = $$('.cdg path', el);
  const vibreC = (A, ms) => { const t0 = performance.now(), pas = t => { const u = (t - t0) / ms, a = u >= 1 ? 0 : A * Math.pow(1 - u, 2) * Math.sin((t - t0) * .055); C_.forEach((q, i) => { const y = [66, 60, 57][i], k = i ? 1 : .6; q.setAttribute('d', `M-10 ${y}Q100 ${(y + a * k).toFixed(1)} 200 ${(y + a * .5 * k).toFixed(1)}T410 ${y}`); }); if (u < 1 && el.isConnected) requestAnimationFrame(pas); }; requestAnimationFrame(pas); };
  if (!CALME) setTimeout(() => el.isConnected && !fait && vibreC(12, 700), 700);
  const tire = async () => { if (fait) return; fait = true; E.att = E.att.filter(i => i !== p.id); sauve(); son('defi'); mesure('medi_palier', p.id); vibre(60); vibreC(60, 1100); el.classList.add('joue'); m.geste('hop'); await pause(430); if (!el.isConnected) return;
    const S = $('.sc', el), st = poser(E.st, p); if (['dec', 'leg'].includes(p.k) && !CALME) { S.classList.add('irs'); await pause(330); m.set(st, {net: 1}); await pause(120); } else m.set(st); m.geste('saut'); vibre(30); if (p.k === 'leg') setTimeout(() => m.el.isConnected && m.pouvoir(), 500);
    el.classList.add('lib'); N.innerHTML = `<b>${p.n}</b><i>${p.mot}</i>`; const F = $('.fin', el); await pause(620); if (!el.isConnected) return; F.innerHTML = '<button class="bt or" data-a="mettre">Le garder sur lui</button><button class="bt so" data-a="plus">Plus tard</button>'; F.classList.add('on'); };
  el.addEventListener('click', e => { const a = (e.target.closest('[data-a]') || {dataset: {}}).dataset.a, ret = () => fait ? (E.att.length ? va('palier', {id: E.att[0], chez: o.chez}) : o.chez ? ferme() : va('defis', {id: p.id})) : retour(); if (a === 'mettre') { E.st = poser(E.st, p); sauve(); return ret(); } if (a) return ret(); if (e.target.closest('.cdg,.sc')) tire(); });
}

Object.assign(ECR, {defis, palier});
