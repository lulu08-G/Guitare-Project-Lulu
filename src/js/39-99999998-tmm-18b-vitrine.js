/* ═══════ LA VITRINE ET SES PACKS ═══════
   Un pack = un monde (son décor, son habitant, sept pièces) ou un costume (trois pièces). On voit tout avant, rien au hasard.
   ACHATS D'ESSAI (mode test) : la fenêtre dit que rien n'est payé, les prix sont des exemples, et un pack se rend pour recommencer.
   « L'offrir » (dans la maquette) attend les vrais achats : il faut le serveur. */
const LOT = id => { const k = PACK(id); if (k && PAYANTS.includes(id)) return Object.assign({prix: '1,99 €', genre: 'monde'}, k); const c = COFFRET(id); return c && Object.assign({hab: c.nom, genre: 'costume'}, c); };
const aLot = k => E.packs.includes(k.id) || plsVie(), aPris = k => E.packs.includes(k.id);
const chez = d => aMoi(PAR['dec:' + d]) ? d : E.st.dec;   // un costume ne donne pas le décor où il pose
/* tout porter : ses pièces sur ton Médi, qui garde sa couleur ; puis on le voit sur ton Profil */
function porteLot(k) { E.st = Object.assign({}, E.st, k.st, {leg: '', col: E.st.col, col2: E.st.col2, mat: k.st.mat || '', mot: k.st.mat ? '' : E.st.mot, dec: chez(k.st.dec)}); if (k.genre === 'costume') E.st.eye = aMoi(PAR['eye:' + k.st.eye]) ? k.st.eye : 'cl'; sauve(); tabMedi(); ferme(); if (curView !== 'plus') go('plus'); }
const banne = (() => { let s = ''; for (let i = 0; i < 9; i++) s += `<path d="M${i * 48} 0H${i * 48 + 48}V46a24 22 0 0 1 -48 0Z" fill="${i % 2 ? '#f6f1ea' : '#ff8a2a'}"/>`; return `<svg class="ban" viewBox="0 0 432 72" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52H432V72H0Z" fill="#000" opacity=".22"/>${s}<path d="M0 0H432V9H0Z" fill="#000" opacity=".16"/></svg>`; })();

const plsBande = () => `<button data-pls="1" style="display:flex;align-items:center;gap:12px;width:calc(100% - 28px);box-sizing:border-box;margin:14px 14px 10px;padding:10px 16px 10px 12px;border:0;border-radius:22px;background:#2e1f12;color:#ffe2c6;text-align:left;font:500 14px/1.35 Inter,sans-serif;cursor:pointer;min-height:64px"><style>.pls-v .mb{fill:#ff8a2a}.pls-v .me{fill:#121014}.pls-v .pls-r{fill:#2e1f12}.pls-v .pls-c{fill:#f6f1ea}.pls-v .pls-x{stroke:#ff8a2a;stroke-width:9;stroke-linecap:round;fill:none}</style><span class="pls-v" style="flex:none">${plsMedi(44)}</span><span style="flex:1">${plsVie() ? '<b style="color:#f6f1ea">Tout est à toi.</b> Les 8 packs sont compris dans ton Médi+ à vie.' : '<b style="color:#f6f1ea">Les 8 packs sont compris dans Médi+ à vie.</b> Un seul paiement, pour toujours.'}</span></button>`;
ECR.vitrine = function (el) {
  el.className += ' vit'; window.plsVit = () => { if (el.isConnected) { retour(); setTimeout(() => va('vitrine'), 30); } }; const c = (id, cl) => { const k = LOT(id); return `<button class="vi ${cl}" data-id="${k.id}">${affiche(k.st, {sol: cl === 'cof' ? .78 : cl === 'lar' ? .93 : .72, k: cl === 'cof' ? 1.02 : cl === 'lar' ? .8 : 1})}<span class="tx omb"><b>${k.nom}</b><span>${k.ids.length} pièces</span></span><span class="tk">${aPris(k) ? 'À toi' : plsVie() ? 'Compris' : k.prix}</span></button>`; };
  el.innerHTML = `<div class="haut" style="position:fixed">${rond('ret', 'ret', 'Retour')}</div>${banne}<div class="vin"><div class="t"><h1>La vitrine</h1><p>Ce que tu vois est ce qu’il y a dedans.</p></div>${plsBande()}<h2>Les costumes</h2><div class="ran">${COFFRETS.map(k => c(k.id, 'cof')).join('')}<i class="et"></i></div><h2>Les mondes</h2><div class="ran d">${PAYANTS.slice(0, 2).map(i => c(i, 'leg')).join('')}<i class="et"></i></div><div class="ran d">${PAYANTS.slice(2, 4).map(i => c(i, 'leg')).join('')}<i class="et"></i></div><div class="ran u">${c(PAYANTS[4], 'lar')}<i class="et"></i></div><p class="pt">Prix d’exemple. Les légendes et les autres mondes ne s’achètent pas, ils se débloquent en jouant.</p></div>`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pls) return plsVie() ? plsG() : (PLS.go = null, PLS.form = 'vie', plsP2()); if (b.dataset.a) return retour(); va('pack', {id: b.dataset.id}); };
};

/* un pack : on touche chaque pièce, on l'essaie sur son habitant ou sur ton Médi */
ECR.pack = function (el, o) {
  const k = LOT(o.id); el.className += ' pk'; let moi = false, seul = null;
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:60%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span><div class="sur"><button data-m="0" class="on">Sur ${k.hab}</button><button data-m="1">Sur le tien</button></div></div><div class="b"><h1 class="omb">${k.nom}</h1><p class="omb"></p><div class="pi">${k.ids.map(i => `<button class="tu ${i[0] === 'd' ? 'd' : ''}" data-p="${i}" aria-label="${PAR[i].n}">${vignette(PAR[i], k.st)}</button>`).join('')}</div><div class="cta"></div><p class="nb"></p></div>`;
  const m = new Monde($('.sc', el), k.st, {sol: innerHeight < 700 ? .5 : .56, k: 1.1 * (innerHeight < 700 ? .86 : 1)}), Tx = $('.b>p', el);
  const st = () => { const base = moi ? Object.assign({}, E.st) : null; if (!seul) return moi ? Object.assign(base, k.st, {leg: '', col: E.st.col, mat: k.st.mat || E.st.mat, mot: E.st.mot}) : k.st; const p = PAR[seul], s = moi ? base : Object.assign({}, ST0, {col: k.st.col, dec: k.st.dec}); return poser(s, p); };
  const dit = g => { m.set(st(), {geste: g}); Tx.innerHTML = seul ? `<b style="font-weight:700">${PAR[seul].n}.</b> ${PAR[seul].mot}` : k.genre === 'monde' ? `${k.hab}. ${k.mot}` : k.mot; $$('.pi .tu', el).forEach(b => b.classList.toggle('on', b.dataset.p === seul)); $$('.sur button', el).forEach(b => b.classList.toggle('on', !!+b.dataset.m === moi)); };
  const cta = () => { const a = aLot(k); $('.cta', el).innerHTML = a ? '<button class="bt or" data-a="tout">Tout porter</button>' + (aPris(k) ? '<button class="bt so" data-a="rend">Le rendre</button>' : '') : `<button class="bt or" data-a="ach">Le prendre · ${k.prix}</button>`; window.plsVit = () => { if (el.isConnected) cta(); }; $('.nb', el).textContent = aPris(k) ? 'C’est à toi pour toujours.' : a ? 'Compris dans ton Médi+ à vie.' : 'Prix d’exemple. Un seul paiement, à toi pour toujours. Ou compris dans Médi+ à vie.'; };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) { if (e.target.classList.contains('feu')) return e.target.remove(); if (e.target.closest('.sc')) m.pouvoir(); return; } const d = b.dataset;
    if (d.p) { seul = seul === d.p ? null : d.p; vibre(12); return dit(seul ? GESTE[PAR[seul].k] : 'saut'); } if (d.m) { moi = !!+d.m; return dit('tour'); }
    if (d.a === 'ret') return retour(); if (d.a === 'tout') return porteLot(k);
    if (d.a === 'rend') { E.packs = E.packs.filter(i => i !== k.id); habille(); sauve(); tabMedi(); vibre(12); return cta(); }
    if (d.a === 'ach') { const f = document.createElement('div'); f.className = 'feu'; f.innerHTML = `<div role="dialog" aria-label="${k.nom}"><h2>${k.nom}</h2><p>C’est un essai : rien n’est payé. Plus tard, la fenêtre du Play Store s’ouvrira ici.</p><div class="px"><span>${k.ids.length} pièces, un seul paiement</span><span>${k.prix}</span></div><button class="bt or" data-a="ok">Faire comme si</button><button class="bt nu" data-a="non">Non merci</button></div>`; el.appendChild(f); mesure('pack_voir', k.id); }
    if (d.a === 'non') $('.feu', el).remove(); if (d.a === 'ok') { if (!aLot(k)) E.packs.push(k.id); sauve(); mesure('pack_essai', k.id); va('deballe', {id: k.id}); }
  };
  cta(); dit('entre');
};

/* le pack arrive : le décor se lève, puis chaque pièce tombe sur Médi */
ECR.deballe = function (el, o) {
  const k = LOT(o.id), fin = k.st; el.className += ' ouv';
  el.innerHTML = `<div class="sc"></div><div class="voile"></div><div class="nom omb"></div><div class="rg p${k.ids.length}">${k.ids.map(i => `<span data-p="${i}">${vignette(PAR[i], fin)}</span>`).join('')}</div><div class="fin"></div>`;
  let st = Object.assign({}, ST0, {col: E.st.col, eye: 'ro', dec: 'loge'}), vite = false; const m = new Monde($('.sc', el), st, {sol: .62, k: 1.12}), N = $('.nom', el);
  const nom = (a, b) => { N.innerHTML = `<b>${a}</b>${b ? `<i>${b}</i>` : ''}`; }, att = ms => pause(vite ? 30 : ms); el.addEventListener('pointerdown', e => { if (!e.target.closest('button')) vite = true; });   // un toucher : on passe
  (async () => {
    nom(k.nom, k.ids.length + ' pièces rien qu’à toi.'); m.geste('entre'); await att(1300);
    const O = ['dec', 'mat', 'mot', 'out', 'acc', 'hat', 'eye', 'aura'].map(c => k.ids.find(i => i.startsWith(c + ':'))).filter(Boolean);
    for (const i of O) { if (!el.isConnected) return; const p = PAR[i];
      if (!vite && !CALME && ['hat', 'out', 'acc'].includes(p.k)) { const t = document.createElement('div'); t.className = 'tombe'; t.innerHTML = vignette(p, st); el.appendChild(t); const y = {hat: .36, out: .68, acc: .6}[p.k] * m.m + m.solY - m.m * .853 - 95; await t.animate([{transform: 'translateY(-240px) rotate(-30deg) scale(1.1)'}, {transform: `translateY(${y}px) rotate(0) scale(1)`}], {duration: 330, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards'}).finished.catch(() => 0); t.remove(); if (!el.isConnected) return; }
      st = Object.assign({}, st, {[p.k]: p.v}); m.set(st, {geste: p.k === 'eye' || p.k === 'hat' ? 'hop' : GESTE[p.k]}); vibre(22); const c = $(`.rg [data-p="${i}"]`, el); if (c) c.classList.add('on'); nom(p.n, p.mot); await att(p.k === 'dec' ? 1500 : 1050); }
    if (!el.isConnected) return; m.set(fin, {geste: 'saut'}); nom(k.nom, 'Tout est dans ta collection.');
    const F = $('.fin', el); F.innerHTML = '<button class="bt or" data-a="por">Tout porter</button><button class="bt so" data-a="hab">Choisir</button>'; F.classList.add('on');
  })();
  el.onclick = e => { const a = (e.target.closest('[data-a]') || {dataset: {}}).dataset.a; if (a === 'hab') va('persB'); if (a === 'por') porteLot(k); };
};
