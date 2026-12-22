/* ═══════ LA VITRINE : on voit tout avant. Pour soi, ou pour un ami. ═══════ */
/* un lot : un monde, un coffret ou une légende, vendus de la même façon */
const LOT = id => { const k = PACK(id); if (k) return Object.assign({prix: '1,99 €', genre: 'monde'}, k); const c = COFFRET(id); if (c) return Object.assign({hab: c.nom, genre: 'coffret'}, c); const l = LEG[id]; return l && {id, nom: l.n, hab: l.n, mot: l.mot, prix: '2,99 €', genre: 'legende', leg: id, ids: ['leg:' + id, 'dec:l_' + id], st: legSt(id)}; };
const aLot = k => k.genre === 'monde' ? E.packs.includes(k.id) : k.genre === 'coffret' ? E.cof.includes(k.id) : !!E.inv['leg:' + k.id];
const prendsLot = k => { if (k.genre === 'monde') E.packs.push(k.id); else if (k.genre === 'coffret') E.cof.push(k.id); else k.ids.forEach(i => E.inv[i] = 1); sauve(); };
const banne = (() => { let s = ''; for (let i = 0; i < 9; i++) s += `<path d="M${i * 48} 0H${i * 48 + 48}V46a24 22 0 0 1 -48 0Z" fill="${i % 2 ? '#f6f1ea' : '#ff8a2a'}"/>`; return `<svg class="ban" viewBox="0 0 432 72" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52H432V72H0Z" fill="#000" opacity=".22"/>${s}<path d="M0 0H432V9H0Z" fill="#000" opacity=".16"/></svg>`; })();
function vitrine(el) {
  el.className += ' vit'; const carte_ = (k, c) => `<button class="vi ${c}" data-id="${k.id}">${affiche(k.st, {sol: c === 'leg' ? .72 : .78, k: c === 'leg' ? .92 : 1.02})}<span class="tx omb"><b>${k.nom}</b><span>${k.genre === 'legende' ? 'Légende' : k.ids.length + ' pièces'}</span></span><span class="tk">${aLot(k) ? 'À toi' : k.prix}</span></button>`;
  el.innerHTML = `<div class="haut" style="position:fixed">${rond('ret', 'ret', 'Retour')}</div>${banne}<div class="t"><h1>La vitrine</h1><p>Ce que tu vois est ce qu’il y a dedans. Garde-le, ou offre-le.</p></div><div class="ran">${COFFRETS.map(c => carte_(LOT(c.id), 'cof')).join('')}<i class="et"></i></div><div class="ran d">${['dragon', 'vitrail'].map(l => carte_(LOT(l), 'leg')).join('')}<i class="et"></i></div><button class="car" data-e="packs" style="margin:4px 16px 0;width:calc(100% - 32px)">${affiche(PACK('neige').st, {sol: .9, k: .92})}<span class="tx"><b>Douze mondes</b><span>Un habitant et sept pièces.</span></span></button><p class="pt">Prix d’exemple. Rien n’est vendu ici.</p>`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return va('accueil'); if (b.dataset.e) return va('packs'); va('pack', {id: b.dataset.id, de: 'vitrine'}); };
}
/* offrir : le papier, le mot, puis ce que l'ami reçoit */
const PAPIERS = [['', '#ff8a2a', '#f6f1ea', ''], ['etl', '#3d4fa8', '#ffd84a', '#ffd84a'], ['coeurs', '#ff8fc4', '#ffffff', '#ff5a4e'], ['tartan', '#d23c48', '#f6f1ea', '#1f5a46'], ['croches', '#7fe0c0', '#2a2433', '#1d6f63'], ['arc', '#f6f1ea', '#ff8a2a', '#fff']];
const MOTS_AMI = ['Pour ton premier barré.', 'Joyeux anniversaire !', 'On répète quand ?'];
function offrir(el, o) {
  const k = LOT(o.id); let pa = 1, mot = MOTS_AMI[0]; el.className += ' off';
  el.innerHTML = `<div class="haut">${rond('ret', 'ret', 'Retour')}</div><h1>${k.nom}<br>pour un ami</h1><div class="pq"></div><div class="pap">${PAPIERS.map((p, i) => `<button data-i="${i}" aria-label="Papier ${i + 1}">${boite({mot: p[0], c: p[1], r: p[2], c2: p[3]})}</button>`).join('')}</div><label class="mt"><span>Ton mot</span><input maxlength="48" value="${mot}" aria-label="Ton mot"></label><div class="chi">${MOTS_AMI.map(t => `<button data-t="${t}">${t}</button>`).join('')}</div><button class="bt or" data-a="env">L’offrir · ${k.prix}</button><p class="nb">Il recevra un lien, et l’ouvrira lui-même.</p>`;
  const Q = $('.pq', el), I = $('input', el), des = g => { const p = PAPIERS[pa]; Q.innerHTML = boite({mot: p[0], c: p[1], r: p[2], c2: p[3]}); $$('.pap button', el).forEach(b => b.classList.toggle('on', +b.dataset.i === pa)); if (g) { Q.classList.remove('pop'); void Q.offsetWidth; Q.classList.add('pop'); } }; des();
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.i) { pa = +d.i; vibre(12); des(1); } if (d.t) { I.value = d.t; vibre(8); } if (d.a === 'ret') va('pack', {id: k.id, de: 'vitrine'}); if (d.a === 'env') va('recu', {id: k.id, pa, mot: I.value.trim()}); };
}
function recu(el, o) {
  const k = LOT(o.id), p = PAPIERS[o.pa || 0]; let n = 0; el.className += ' cad rec';
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:60%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}<span class="pl"></span><span class="chez">Chez ton ami</span></div><div class="nom omb"><b>Un cadeau pour toi</b><i></i></div><button class="grb" aria-label="Ouvrir le cadeau"><span class="lu"></span>${boite({mot: p[0], c: p[1], r: p[2], c2: p[3]})}</button><div class="etk"></div>`; $('.etk', el).textContent = o.mot || 'Pour toi.';
  const m = new Monde($('.sc', el), Object.assign({}, ST0, {col: '#7fe0c0', eye: 'ro', hat: 'bonnet', dec: 'chambre'}), {sol: .47, k: .72}), G0 = $('.grb', el);
  G0.onclick = async () => { if (n >= 3) return; n++; vibre(12 + n * 8); G0.classList.remove('t1', 't2', 't3'); void G0.offsetWidth; G0.classList.add('t' + n); m.geste('hop'); if (n === 3) { await pause(CALME ? 10 : 430); if (el.isConnected) va('ouvre', {pack: k.id, st: k.st, ami: 1}); } };
  $('[data-a=ret]', el).onclick = () => va('offrir', {id: k.id});
}
