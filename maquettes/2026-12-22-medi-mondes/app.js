/* ═══════ L'ESSAI : l'accueil et le passage d'un écran à l'autre ═══════ */
let ECRAN = '';
const ECR = {accueil, deb1, deb2, deb3, persA, persB, persC, packs: pagePacks, pack: pagePack, ouvre};
function va(n, o, net) { if (!ECR[n]) n = 'accueil'; TOUS.clear(); ECRAN = n; const a = $('#app'); a.innerHTML = '<div class="ec"></div>'; ECR[n](a.firstChild, o || {}); if (!net) try { history.pushState({n, o}, '', '#' + n + (o && (o.id || o.pack) ? '-' + (o.id || o.pack) : '')); } catch (e) {} }
addEventListener('popstate', e => { const s = e.state; if (s && s.n !== 'ouvre') va(s.n, s.o, 1); else va('accueil', 0, 1); });
function accueil(el) {
  el.className += ' acc'; const T = PIECES.filter(p => !p.rien), S = (d, x) => Object.assign({}, PACK(d).st, x), c = (n, t, s, st) => `<button class="car" data-e="${n}">${affiche(st, {sol: .9, k: .92})}<span class="tx"><b>${t}</b><span>${s}</span></span></button>`;
  el.innerHTML = `<div class="acc-h"><div class="sc"></div></div><h1>Médi, ses mondes</h1><div class="ch"><div><b>${T.length}</b>pièces</div><div><b>${pleine('eye').length}</b>humeurs</div><div><b>${pleine('dec').length}</b>mondes</div><div><b>${T.filter(aMoi).length}</b>à toi</div></div>
  <h2>Le premier choix</h2><div class="acc-l">${c('deb1', 'Trois mondes', 'Tu glisses de l’un à l’autre, chacun vit chez lui.', S('camp'))}${c('deb2', 'Le lancer', 'Au premier rang, tu attrapes un médiator au vol.', S('stade'))}${c('deb3', 'Trois questions', 'Il se transforme à chaque réponse.', S('orbite'))}</div>
  <h2>Le personnaliser</h2><div class="acc-l">${c('persA', 'La loge', 'Lui en grand, tout le reste à portée de pouce.', S('garage'))}${c('persB', 'Le flight-case', 'Chaque pièce a sa place dans la mousse.', S('club'))}${c('persC', 'Touche Médi', 'Pas de menu : tu touches ce que tu veux changer.', S('plage'))}</div>
  <h2>Les packs</h2><div class="acc-l">${c('packs', 'Douze mondes', 'Un habitant, sept pièces, une vraie ouverture.', S('neige')).replace('class="car"', 'class="car gr"')}</div><button class="z" data-e="zero">Remettre l’essai à zéro</button>`;
  const m = new Monde($('.sc', el), E.st, {sol: .8, k: 1}); $('.acc-h', el).onclick = () => m.geste('saut'); el.addEventListener('scroll', () => m.actif = el.scrollTop < 420, {passive: true});
  el.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; if (b.dataset.e === 'zero') { E = JSON.parse(E0); sauve(); return va('accueil'); } va(b.dataset.e); });
}
(() => { const [n, a] = location.hash.slice(1).split('-'); va(n || 'accueil', a ? {id: a, pack: a, st: PACK(a) && PACK(a).st} : 0, 1); try { history.replaceState({n: ECRAN, o: a ? {id: a} : 0}, ''); } catch (e) {} })();
