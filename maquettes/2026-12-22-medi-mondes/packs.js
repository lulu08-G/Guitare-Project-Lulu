/* ═══════ LES PACKS ═══════ */
function pagePacks(el) {
  el.className += ' pks'; const L = [PACK('neige'), ...PACKS.filter(p => p.id !== 'neige')], G = {neige: 1, volcan: 1, orbite: 1, stade: 0};
  el.innerHTML = `<div class="haut" style="position:fixed">${rond('ret', 'ret', 'Retour')}</div><div class="t"><h1>Douze mondes</h1><p>Chacun a son habitant et ses sept pièces.</p></div><div class="gl">${L.map((k, i) => { const gd = i === 0 || i === 5; return `<button class="aff ${gd ? 'gd' : ''}" data-p="${k.id}">${affiche(k.st, {sol: gd ? .74 : .7, k: gd ? 1 : 1})}${k.saison ? `<span class="sai">${k.saison}</span>` : ''}${E.packs.includes(k.id) ? '<span class="oui">À toi</span>' : ''}<span class="tx omb"><b>${k.nom}</b><span>${gd ? k.hab + '. ' + k.mot : k.hab}</span></span></button>`; }).join('')}</div>`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return va('accueil'); va('pack', {id: b.dataset.p, de: 'packs'}); };
}
function pagePack(el, o) {
  const k = LOT(o.id), ret = () => va(o.de || 'packs'); el.className += ' pk'; let moi = false, seul = null;
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:60%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span><div class="sur"><button data-m="0" class="on">Sur ${k.hab}</button><button data-m="1">Sur le tien</button></div></div><div class="b"><h1 class="omb">${k.nom}</h1><p class="omb"></p><div class="pi p${k.ids.length}">${k.ids.map(i => `<button class="tu ${i[0] === 'd' ? 'd' : ''}" data-p="${i}" aria-label="${PAR[i].n}">${vignette(PAR[i], k.st)}</button>`).join('')}</div><div class="cta"></div><p class="nb"></p></div>`;
  const m = new Monde($('.sc', el), k.st, {sol: innerHeight < 700 ? .5 : .56, k: (k.leg ? 1 : 1.1) * (innerHeight < 700 ? .86 : 1)}), Tx = $('.b>p', el);
  const st = () => { const base = moi ? Object.assign({}, E.st) : null; if (!seul) return moi ? Object.assign(base, k.st, {leg: k.leg || '', col: E.st.col, mat: E.st.mat, mot: E.st.mot}) : k.st; const p = PAR[seul], s = moi ? base : Object.assign({}, ST0, {col: k.st.col, dec: k.st.dec}); return Object.assign(s, SANS_LEG.has(p.k) ? {leg: ''} : {}, {[p.k]: p.v}); };
  const dit = g => { m.set(st(), {geste: g}); Tx.innerHTML = seul ? `<b style="font-weight:700">${PAR[seul].n}.</b> ${PAR[seul].mot}` : k.genre === 'monde' ? `${k.hab}. ${k.mot}` : k.mot; $$('.pi .tu', el).forEach(b => b.classList.toggle('on', b.dataset.p === seul)); $$('.sur button', el).forEach(b => b.classList.toggle('on', !!+b.dataset.m === moi)); };
  const cta = () => { const a = aLot(k); $('.cta', el).innerHTML = a ? '<button class="bt or" data-a="tout">Tout porter</button>' : `<button class="bt or" data-a="ach">Pour moi · ${k.prix}</button><button class="bt so" data-a="off">L’offrir</button>`; $('.nb', el).textContent = a ? 'C’est à toi, pour toujours.' : k.genre === 'monde' ? 'Compris dans Médi+ (prix d’exemple)' : 'Prix d’exemple'; };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) { if (e.target.closest('.sc')) m.pouvoir(); return; } const d = b.dataset;
    if (d.p) { seul = seul === d.p ? null : d.p; vibre(12); return dit(seul ? GESTE[PAR[seul].k] : 'saut'); } if (d.m) { moi = !!+d.m; return dit('tour'); }
    if (d.a === 'ret') return ret(); if (d.a === 'tout') { E.st = Object.assign({}, E.st, k.st, {leg: k.leg || '', col: E.st.col, mat: k.st.mat || E.st.mat}); sauve(); return va('accueil'); }
    if (d.a === 'ach') { const f = document.createElement('div'); f.className = 'feu'; f.innerHTML = `<div><h2>${k.nom}</h2><p>Ici s’ouvrira la fenêtre du Play Store. Dans cet essai, rien n’est payé.</p><div class="px"><span>${k.genre === 'legende' ? 'La légende et sa salle' : k.ids.length + ' pièces, un seul paiement'}</span><span>${k.prix}</span></div><button class="bt or" data-a="ok">Faire comme si</button><button class="bt nu" data-a="non">Non merci</button></div>`; el.appendChild(f); }
    if (d.a === 'off') return va('offrir', {id: k.id}); if (d.a === 'non') $('.feu', el).remove(); if (d.a === 'ok') { prendsLot(k); va('ouvre', {pack: k.id, st: k.st}); } };
  cta(); dit('entre');
}
/* un monde arrive chez toi : le décor se lève, puis chaque pièce tombe sur Médi */
function ouvre(el, o) {
  const k = LOT(o.pack), fin = o.st, dep = o.depart; el.className += ' ouv';
  el.innerHTML = `<div class="sc"></div><div class="voile"></div><div class="nom omb"></div><div class="rg p${k.ids.length}">${k.ids.map(i => `<span data-p="${i}">${vignette(PAR[i], fin)}</span>`).join('')}</div><div class="fin"></div>`;
  let st = Object.assign({}, ST0, {col: dep ? fin.col : E.st.col, mat: dep ? fin.mat : '', eye: 'ro', dec: 'loge'}), vite = false; const m = new Monde($('.sc', el), st, {sol: .62, k: 1.12}), N = $('.nom', el);
  const nom = (a, b) => N.innerHTML = `<b>${a}</b>${b ? `<i>${b}</i>` : ''}`; const att = ms => vite ? pause(30) : pause(ms); el.addEventListener('pointerdown', e => { if (!e.target.closest('button')) vite = true; });
  (async () => {
    nom(dep ? k.hab : k.nom, dep ? 'Son monde arrive avec lui.' : k.leg ? 'Une légende descend.' : k.ids.length + ' pièces rien qu’à toi.'); m.geste('entre'); await att(1300);
    const O = ['dec', 'leg', 'mat', 'out', 'acc', 'hat', 'eye', 'aura'].map(c => k.ids.find(i => i.startsWith(c + ':'))).filter(Boolean);
    for (const i of O) { if (!el.isConnected) return; const p = PAR[i];
      if (!vite && !CALME && ['hat', 'out', 'acc'].includes(p.k)) { const t = document.createElement('div'); t.className = 'tombe'; t.innerHTML = vignette(p, st); el.appendChild(t); const y = {hat: .36, out: .68, acc: .6}[p.k] * m.m + m.solY - m.m * .853 - 95; await t.animate([{transform: 'translateY(-240px) rotate(-30deg) scale(1.1)'}, {transform: `translateY(${y}px) rotate(0) scale(1)`}], {duration: 330, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards'}).finished.catch(() => 0); t.remove(); }
      if (!(dep && p.k === 'mat')) st = Object.assign({}, st, {[p.k]: p.v}); m.set(st, {geste: p.k === 'eye' || p.k === 'hat' ? 'hop' : GESTE[p.k]}); vibre(22); const c = $(`.rg [data-p="${i}"]`, el); if (c) c.classList.add('on'); nom(p.n, p.mot); if (p.k === 'leg') setTimeout(() => m.el.isConnected && m.pouvoir(), 350); await att(p.k === 'leg' ? 2600 : p.k === 'dec' ? 1500 : 1050); }
    if (!el.isConnected) return; m.set(fin, {geste: 'saut'}); nom(dep ? 'Voilà ' + k.hab : k.nom, dep ? 'Son monde est à toi. Les autres t’attendent.' : 'Tout est dans ta collection.');
    const F = $('.fin', el); F.innerHTML = o.ami ? '<button class="bt so" data-a="vit">Revenir à la vitrine</button>' : dep ? '<button class="bt or" data-a="hab">L’habiller</button><button class="bt so" data-a="acc">Plus tard</button>' : '<button class="bt or" data-a="por">Tout porter</button><button class="bt so" data-a="hab">Choisir</button>'; F.classList.add('on');
  })();
  el.onclick = e => { const a = (e.target.closest('[data-a]') || {dataset: {}}).dataset.a; if (a === 'vit') va('vitrine'); if (a === 'hab') va('persA'); if (a === 'acc') va('accueil'); if (a === 'por') { E.st = Object.assign({}, fin, {leg: k.leg || '', col: E.st.col, mat: fin.mat || E.st.mat}); sauve(); va('accueil'); } };
}
