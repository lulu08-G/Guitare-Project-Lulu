/* ═══════ LA PREMIÈRE FOIS : une fiche gardée, un coffre fait signe dans l'onglet Profil, le méli-mélo, trois coffres, et on est chez soi ═══════ */
const PICK_ = 'M12 20.500c-.9 0-6.500-6.400-6.900-10.100C4.700 6.700 7.900 4 12 4s7.300 2.700 6.900 6.400c-.4 3.700-6 10.100-6.900 10.100z', ORB_ = 'rotate(-20 12 12)';
const ONG = {   // les icônes de la vraie barre
  dec: ['Découvrir', `<g transform="${ORB_}"><path d="M1.600 12A10.400 3.300 0 0 1 22.400 12"/></g><circle cx="12" cy="12" r="6.400" class="bgf"/><g transform="${ORB_}"><path d="M1.600 12A10.400 3.300 0 0 0 22.400 12"/></g><path d="M10.300 9.400v2.200M13.700 9.400v2.200" stroke-width="2.200"/>`],
  fic: ['Fiches', '<path class="fl" d="M7 3h8l4 4v12a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/><path class="ik" d="M15 3v4h4"/><path class="ik" d="M10 11v3M14 11v3" stroke-width="2.400"/>'],
  cre: ['Créer', ''],
  hub: ['Hub', `<g transform="translate(8 11) rotate(-16) scale(.7) translate(-12 -12)"><path class="fl dim" d="${PICK_}"/></g><g transform="translate(15 13) rotate(8) scale(.8) translate(-12 -12)"><path class="fl bgf" d="${PICK_}"/><path class="ik" d="M10.200 9v2.600M14.200 9v2.600" stroke-width="2.700"/></g>`],
  pro: ['Profil', `<g transform="rotate(-14 12 12)"><path class="fl" d="${PICK_}"/><path class="ik" d="M10.200 9v2.600M14.200 9v2.600" stroke-width="2.400"/></g>`]
};
const barre = (on, coffre_) => `<nav class="tbb">${Object.keys(ONG).map(k => `<button data-n="${k}" class="${k === on ? 'on' : ''}">${k === 'cre' ? '<span class="cre"><i></i><i></i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg></span>' : k === 'pro' && coffre_ ? `<span class="sgn">${coffre('parc')}</span>` : `<svg viewBox="0 0 24 24" aria-hidden="true">${ONG[k][1]}</svg>`}<span>${ONG[k][0]}</span></button>`).join('')}</nav>`;
const mediOr = eye => `<span class="mor">${plat(Object.assign({}, ST0, {col: "#ff8a2a", eye}))}</span>`;
function onglet(el, n, ici) { if (n === ici) return; const v = $('.mot_', el); if (v) v.remove(); const b = document.createElement('div'); b.className = 'mot_'; b.innerHTML = `${mediOr('clin')}<p>« ${ONG[n][0]} » est dans l’appli, pas dans cette maquette.</p>`; el.appendChild(b); setTimeout(() => b.classList.add('off'), 2400); }

/* ── les trois coffres : même famille que la boîte (les yeux, le couvercle qui saute), trois caractères ── */
const COFFRES = {
  parc: {n: 'Le coffre du parc', mot: 'Il sent l’herbe coupée.', c: '#5fae6a', b: '#ffe2a8', ids: ['dec:parc', 'aura:pissenlits', 'acc:brin']},
  loge: {n: 'Le coffre de tournée', mot: 'Il a fait toutes les salles.', c: '#4a3a86', b: '#d9dcea', ids: ['dec:loge', 'aura:ampoules', 'acc:micro']},
  chambre: {n: 'Le coffre de la chambre', mot: 'Il était sous le lit.', c: '#3f7fd0', b: '#ffd84a', ids: ['dec:chambre', 'aura:veilleuse', 'acc:pendentif']}
};
function coffre(k) {
  const o = COFFRES[k], c = o.c, b = o.b, id = 'cf' + (coffre.n = (coffre.n || 0) + 1), LID = 'M12 98V82Q12 34 60 34H140Q188 34 188 82V98Z', f_ = ombre(c, .62);
  const deco = {parc: `<path d="M22 126H178M22 158H178" stroke="${f_}" stroke-width="3" opacity=".6"/><path d="M40 176Q46 160 58 158Q58 172 40 176ZM160 176Q154 160 142 158Q142 172 160 176Z" fill="#d6f2b0"/>`, loge: [[38, 120], [160, 122], [36, 172], [163, 170]].map(([x, y]) => `<path d="${mpStar(x, y, 9)}" fill="#ffd84a"/>`).join(''), chambre: `<circle cx="38" cy="166" r="8" fill="#fff" opacity=".85"/><circle cx="162" cy="124" r="6" fill="#fff" opacity=".85"/><path d="M168 176a12 12 0 1 1 -8 -20a9 9 0 0 0 8 20Z" fill="${b}"/>`}[k];
  const lid = {parc: `<path d="M12 66H188" stroke="${f_}" stroke-width="3" opacity=".6"/>`, loge: `<path d="${mpStar(100, 62, 13)}" fill="#ffd84a"/>`, chambre: '<circle cx="82" cy="60" r="6" fill="#fff" opacity=".85"/><circle cx="118" cy="74" r="5" fill="#fff" opacity=".85"/>'}[k];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bo" viewBox="-10 -10 220 220" aria-hidden="true"><defs>${vol(id + 'v', {k: 1.1, op: .42, hi: .4})}<clipPath id="${id}c"><rect x="20" y="84" width="160" height="108" rx="14"/></clipPath><clipPath id="${id}d"><path d="${LID}"/></clipPath></defs>
  <g class="bo-c"><ellipse cx="100" cy="88" rx="78" ry="13" fill="#1c0f16"/><g filter="url(#${id}v)"><rect x="20" y="86" width="160" height="106" rx="14" fill="${c}"/><g clip-path="url(#${id}c)">${deco}<rect x="48" y="80" width="15" height="120" fill="${b}"/><rect x="137" y="80" width="15" height="120" fill="${b}"/></g></g>
  <g class="bo-oe"><rect x="79" y="128" width="13" height="27" rx="6.500" fill="#16101c"/><rect x="108" y="128" width="13" height="27" rx="6.500" fill="#16101c"/><circle cx="83.500" cy="134" r="3" fill="#fff"/><circle cx="112.500" cy="134" r="3" fill="#fff"/></g></g>
  <g class="bo-l"><g filter="url(#${id}v)"><path d="${LID}" fill="${clair(c, .35)}"/><g clip-path="url(#${id}d)">${lid}<rect x="48" y="30" width="15" height="74" fill="${b}"/><rect x="137" y="30" width="15" height="74" fill="${b}"/><rect x="8" y="88" width="184" height="12" fill="${b}"/></g><path transform="translate(100 97) scale(2.2) translate(-12 -12)" d="${PICK_}" fill="#ff8a2a" stroke="#fff4e4" stroke-width="1.700"/></g></g></svg>`;
}

/* 1. la première fiche est gardée : le coffre fait signe dans la barre */
function depart(el) {
  el.className += ' dep'; const [a, b, c] = TI.ww;
  el.innerHTML = `<div class="haut">${rond('ret', 'ret', 'Retour')}</div><h1>Mes fiches</h1><div class="fi_"><span class="cv">${affiche(Object.assign({}, ST0, {dec: 'camp'}), {vide: 1})}</span><span class="ft"><b>${a}</b><small>${b}</small><span class="ac">${c.split(' ').map(x => `<i>${x}</i>`).join('')}</span></span></div><div class="mot_ fx">${mediOr('ri')}<p>Ta première fiche est gardée. Un cadeau t’attend dans ton profil.</p></div>${barre('fic', 1)}`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return va('accueil'); if (b.dataset.n === 'pro') { vibre(20); return va('deb5'); } onglet(el, b.dataset.n, 'fic'); };
}

/* 2. les coffres : on en choisit un, il saute, son monde prend tout l'écran */
function coffres(el) {
  el.className += ' cad cfs'; const K = Object.keys(COFFRES), nom = MELO ? ', ' + MELO.hab : ''; let pris = null, n = 0, fini = false;
  el.innerHTML = `<div class="sc"></div><div class="lum_"></div><div class="nom omb"><b>Bienvenue${nom}</b><i>Prends un coffre. Ce qu’il y a dedans est à toi.</i></div><div class="cfl">${K.map((k, i) => `<button class="grb" data-k="${k}" style="--i:${i}" aria-label="${COFFRES[k].n}"><span class="lu"></span>${coffre(k)}</button>`).join('')}</div><div class="cgn"></div><div class="fin"></div>`;
  const pt = el.clientHeight < 700, m = new Monde($('.sc', el), Object.assign({}, E.st, {dec: 'base'}), {sol: pt ? .55 : .56, k: pt ? .8 : .9}), N = $('.nom', el), dit = (a, b) => { N.innerHTML = `<b>${a}</b><i>${b || ''}</i>`; N.classList.remove('nv_'); void N.offsetWidth; N.classList.add('nv_'); }; m.geste('entre');
  const ouvreLe = async () => {
    const o = COFFRES[pris], B = $(`[data-k="${pris}"]`, el); fini = true; const oeil = E.st.eye; await pause(260); $('.lum_', el).classList.add('on'); vibre(50); await pause(240); if (!el.isConnected) return; let st = Object.assign({}, E.st); B.classList.add('parti');
    for (const i of o.ids) { const p = PAR[i], porte = p.k !== 'acc' || !st.acc; E.inv[i] = 1; if (porte) st = Object.assign({}, st, {[p.k]: p.v}); m.set(Object.assign({}, st, {eye: 'etoile'}), {geste: p.k === 'dec' ? 'saut' : 'hop'}); const g = document.createElement('span'); g.innerHTML = vignette(p, st); $('.cgn', el).appendChild(g); dit(p.n, porte ? p.mot : 'Il a déjà ses lunettes : celui-là attend dans ton flight-case.'); vibre(24); await pause(p.k === 'dec' ? 1500 : 1300); if (!el.isConnected) return; }
    st.eye = oeil; E.st = st; sauve(); m.set(st, {geste: 'saut'}); dit('Tout est à toi', 'Les deux autres coffres t’attendent dans ta tournée.'); const F = $('.fin', el); F.innerHTML = '<button class="bt or" data-a="moi">Voir mon profil</button>'; F.classList.add('on'); };
  el.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'moi') return va('profil', {id: 'toi', neuf: 1}); if (fini || !b.dataset.k) return;
    if (!pris) { pris = b.dataset.k; const r = b.getBoundingClientRect(), R = el.getBoundingClientRect(), s = pt ? 1.7 : 2; $$('.grb', el).forEach(x => x.classList.add(x === b ? 'elu' : 'pas')); b.style.transform = `translate(${R.left + R.width / 2 - r.left - r.width / 2}px,${-r.height * (s - 1) / 2}px) scale(${s})`; vibre(20); m.geste('hop'); return dit(COFFRES[pris].n, COFFRES[pris].mot + ' Touche-le.'); }
    if (b.dataset.k !== pris) return; n++; vibre(14 + n * 10); b.classList.remove('t1', 't2', 't3'); void b.offsetWidth; b.classList.add('t' + (n < 2 ? 2 : 3)); m.geste('hop'); if (n < 2) return dit(COFFRES[pris].n, 'Encore, il cède.'); ouvreLe(); };
}
