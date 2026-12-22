/* ═══════ LA PREMIÈRE FOIS : une fiche gardée, un coffre fait signe dans l'onglet Profil, le méli-mélo, trois coffres, et on est chez soi ═══════ */
const PICK_ = 'M12 20.500c-.9 0-6.500-6.400-6.900-10.100C4.700 6.700 7.900 4 12 4s7.300 2.700 6.900 6.400c-.4 3.700-6 10.100-6.900 10.100z', ORB_ = 'rotate(-20 12 12)';
const ONG = {   // les icônes de la vraie barre
  dec: ['Découvrir', `<g transform="${ORB_}"><path d="M1.600 12A10.400 3.300 0 0 1 22.400 12"/></g><circle cx="12" cy="12" r="6.400" class="bgf"/><g transform="${ORB_}"><path d="M1.600 12A10.400 3.300 0 0 0 22.400 12"/></g><path d="M10.300 9.400v2.200M13.700 9.400v2.200" stroke-width="2.200"/>`],
  fic: ['Fiches', '<path class="fl" d="M7 3h8l4 4v12a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/><path class="ik" d="M15 3v4h4"/><path class="ik" d="M10 11v3M14 11v3" stroke-width="2.400"/>'],
  cre: ['Créer', ''],
  hub: ['Hub', `<g transform="translate(8 11) rotate(-16) scale(.7) translate(-12 -12)"><path class="fl dim" d="${PICK_}"/></g><g transform="translate(15 13) rotate(8) scale(.8) translate(-12 -12)"><path class="fl bgf" d="${PICK_}"/><path class="ik" d="M10.200 9v2.600M14.200 9v2.600" stroke-width="2.700"/></g>`],
  pro: ['Profil', `<g transform="rotate(-14 12 12)"><path class="fl" d="${PICK_}"/><path class="ik" d="M10.200 9v2.600M14.200 9v2.600" stroke-width="2.400"/></g>`]
};
/* le coffre qui appelle, dans l'onglet Profil : le même que ceux de l'écran suivant (C4), plein, posé sur la barre. Trois façons d'appeler.
   1 : il s'entrouvre et une étoile saute ; 2 : il toque ; 3 : quelqu'un regarde dehors. */
const signe = v => { const B = 'M5 25h38v12.500a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z', L = 'M5 25v-5.500a9 9 0 0 1 9-9h20a9 9 0 0 1 9 9V25z', oe = 'M19.500 31.500v5M28.500 31.500v5';
  return `<svg class="sg9 s${v}" viewBox="0 0 48 48" aria-hidden="true"><ellipse class="so" cx="24" cy="44" rx="19" ry="2.600"/><g class="sb"><path class="sn" d="M7 ${v === 3 ? 14 : 19}h34v14H7z"/>${v === 3 ? '<path class="sy" d="M19 17.500v5M29 17.500v5"/>' : ''}<path class="sc9" d="${B}"/><path class="sd9" d="M5 25h38v3H5z"/>${v === 3 ? '<path class="se" d="M24 40.500c-1.700 0-4.300-3.300-4.300-5.500 0-1.700 1.900-2.600 4.300-2.600s4.300.9 4.300 2.600c0 2.200-2.600 5.500-4.300 5.500z"/>' : `<path class="so9" d="${oe}"/>`}<g class="sv"><path class="sw" d="${L}"/><path class="sx" d="M5 24.800h38"/></g></g>${v === 1 ? '<path class="st9" d="M33 4l2.200 5 5.300.6-4 3.600 1.200 5.300L33 15.800l-4.700 2.700 1.200-5.300-4-3.600 5.300-.6z"/>' : ''}${v === 2 ? '<path class="sq" d="M2 14l-3.500-3M1 20h-4.500M46 14l3.500-3M47 20h4.500"/>' : ''}</svg>`; };
const barre = (on, coffre_) => `<nav class="tbb">${Object.keys(ONG).map(k => `<button data-n="${k}" class="${k === on ? 'on' : ''}">${k === 'cre' ? '<span class="cre"><i></i><i></i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg></span>' : k === 'pro' && coffre_ ? signe(coffre_) : `<svg viewBox="0 0 24 24" aria-hidden="true">${ONG[k][1]}</svg>`}<span>${k === 'pro' && coffre_ ? 'Ouvre-moi' : ONG[k][0]}</span></button>`).join('')}</nav>`;
const mediOr = eye => `<span class="mor">${plat(Object.assign({}, ST0, {col: "#ff8a2a", eye}))}</span>`;
function onglet(el, n, ici) { if (n === ici) return; const v = $('.mot_', el); if (v) v.remove(); const b = document.createElement('div'); b.className = 'mot_'; b.innerHTML = `${mediOr('clin')}<p>« ${ONG[n][0]} » est dans l’appli, pas dans cette maquette.</p>`; el.appendChild(b); setTimeout(() => b.classList.add('off'), 2400); }

/* ── les trois coffres : même famille que la boîte (les yeux, le couvercle qui saute), trois caractères ── */
const COFFRES = {
  parc: {n: 'Le coffre du parc', mot: 'Il sent l’herbe coupée.', ids: ['dec:parc', 'aura:pissenlits', 'acc:brin']},
  loge: {n: 'Le coffre de tournée', mot: 'Il a fait toutes les salles.', ids: ['dec:loge', 'aura:ampoules', 'acc:micro']},
  chambre: {n: 'Le coffre de la chambre', mot: 'Il était sous le lit.', ids: ['dec:chambre', 'aura:veilleuse', 'acc:pendentif']}
};
/* le dessin C4 (l'ancien onglet Coffre, choisi par Lucas) : à plat, orange, les yeux de Médi */
const C4_B = 'M3.500 11h17v7.500a2.500 2.500 0 0 1-2.500 2.500h-12a2.500 2.500 0 0 1-2.500-2.500z', C4_L = 'M3.500 11V9c0-2.200 1.800-4 4-4h9c2.200 0 4 1.800 4 4v2z', C4_Y = 'M10.200 14.400v2.200M13.800 14.400v2.200';
const C4_ICO = `<path class="ik" d="${C4_B}"/><path class="ik c4y" d="${C4_Y}" stroke-width="2.200"/><path class="ik c4l" d="${C4_L}"/>`;
const C4_S = {   // un petit signe craie sur le couvercle, le reste est le même coffre
  parc: '<path d="M12 9.700C9.700 9.300 9.300 7.500 9.500 6.300c1.600.1 2.600 1 2.500 3.400ZM12 9.700c0-1.900.8-2.700 2.400-2.800 0 1.500-.9 2.600-2.400 2.800Z" fill="#f6f1ea"/>',
  loge: '<path d="M12 5.900l.7 1.400 1.500.2-1.100 1.100.3 1.500-1.400-.7-1.400.7.3-1.500-1.100-1.100 1.500-.2z" fill="#f6f1ea"/>',
  chambre: '<path d="M13.700 9a2 2 0 1 1-1.500-3.100 1.700 1.700 0 0 0 1.500 3.100Z" fill="#f6f1ea"/>'
};
function coffre(k) {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bo c4" viewBox="-10 -10 220 220" aria-hidden="true"><g transform="translate(-12.800 -14) scale(9.400)"><g class="bo-c"><path d="M4.600 11h14.800v1H4.600z" fill="#121014"/><path d="${C4_B}" fill="#ff8a2a"/><path d="M3.500 11h17v1.700h-17z" fill="#d96a12"/><g class="bo-oe"><path d="${C4_Y}" transform="translate(0 .7)" fill="none" stroke="#121014" stroke-width="1.600" stroke-linecap="round"/></g></g><g class="bo-l"><path d="${C4_L}" fill="#ffa14f"/>${C4_S[k]}<path d="M3.500 11.300h17" stroke="#f6f1ea" stroke-width="1.300" stroke-linecap="round"/></g></g></svg>`;
}

/* 1. la première fiche est gardée : le coffre fait signe dans la barre */
function depart(el, o) {
  el.className += ' dep'; const [a, b, c] = TI.ww;
  const v = o && +o.id || 3, ord = [[3, 'On regarde dehors'], [1, 'Il s’entrouvre'], [2, 'Il toque']];
  el.innerHTML = `<div class="haut">${rond('ret', 'ret', 'Retour')}</div><h1>Mes fiches</h1><div class="fi_"><span class="cv">${affiche(Object.assign({}, ST0, {dec: 'camp'}), {vide: 1})}</span><span class="ft"><b>${a}</b><small>${b}</small><span class="ac">${c.split(' ').map(x => `<i>${x}</i>`).join('')}</span></span></div><div class="esv"><p>Le coffre, en bas à droite : trois façons d’appeler.</p><div>${ord.map(([n, t], i) => `<button data-v="${n}" class="${n === v ? 'on' : ''}">${i + 1}. ${t}</button>`).join('')}</div></div><button class="mot_ fx qpt">${mediOr('ri')}<p>Ta première fiche est gardée. Un cadeau t’attend, juste là.</p></button>${barre('fic', v)}`;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) return va('accueil'); if (b.dataset.v) { vibre(10); return va('depart', {id: b.dataset.v}, 1); } if (b.dataset.n === 'pro' || b.classList.contains('qpt')) { vibre(20); return va('deb5'); } onglet(el, b.dataset.n, 'fic'); };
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
    if (!pris) { pris = b.dataset.k; const r = b.getBoundingClientRect(), R = el.getBoundingClientRect(), s = pt ? 1.45 : 1.6; $$('.grb', el).forEach(x => x.classList.add(x === b ? 'elu' : 'pas')); b.style.transform = `translate(${R.left + R.width / 2 - r.left - r.width / 2}px,${-r.height * (s - 1) / 2}px) scale(${s})`; vibre(20); m.geste('hop'); return dit(COFFRES[pris].n, COFFRES[pris].mot + ' Touche-le.'); }
    if (b.dataset.k !== pris) return; n++; vibre(14 + n * 10); b.classList.remove('t1', 't2', 't3'); void b.offsetWidth; b.classList.add('t' + (n < 2 ? 2 : 3)); m.geste('hop'); if (n < 2) return dit(COFFRES[pris].n, 'Encore, il cède.'); ouvreLe(); };
}
