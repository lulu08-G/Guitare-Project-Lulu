/* ═══════ LES BRANCHEMENTS DANS L'APPLI (mode test) ═══════ */
/* ton Médi en petit, partout où l'appli dessinait un Médi habillé : à plat (choix de Lucas), d'un seul tenant */
let _uq = 0;
function platSVG(st, size) {
  const n = enLeg(st), q = 'tz' + (++_uq); let s = legDos(st) + svgPlat(n, 100).replace(/^<svg[^>]*>|<\/svg>$/g, '') + legDev(st);
  new Set([...s.matchAll(/ id="([^"]+)"/g)].map(m => m[1])).forEach(i => { s = s.split(`id="${i}"`).join(`id="${q}${i}"`).split(`url(#${i})`).join(`url(#${q}${i})`).split(`href="#${i}"`).join(`href="#${q}${i}"`); });
  return `<svg class="medi mp" width="${size}" height="${Math.round(size * 1.12)}" viewBox="-40 -80 290 330" aria-hidden="true">${s}</svg>`;
}
{ const o = mpSVG; mpSVG = function (st, size, op) { return st && 'dec' in st ? platSVG(st, size) : o(st, size, op); }; }
// ce que voient les autres (leur appli n'a pas forcément les nouvelles pièces) : le même Médi, avec les pièces d'avant
window.tmVieux = st => { const n = enLeg(st), o = Object.assign({}, n); delete o.leg; delete o.dec; o.aura = 0; if (st.leg || !['or', 'neon'].includes(o.mat)) o.mat = ''; if (o.eye === 'etoile') o.eye = 'et'; if (!['cl', 'ri', 'clin', 'ro', 'pl', 'et'].includes(o.eye)) o.eye = 'cl'; return o; };

/* ── l'onglet Profil : le coffre (première fois), puis ton Médi ; un point quand quelque chose t'attend ── */
function tabMedi() {
  const cof = cadeauLa(), moi = !aChoisir();
  [['tb-plus', 36], ['nl-plus', 30]].forEach(([id, z]) => {
    const b = document.getElementById(id); if (!b) return; let i = b.querySelector('.tm-tabm'); const sp = b.querySelector('span');
    if (sp) sp.textContent = cof ? 'Ouvre-moi' : 'Profil';
    b.classList.toggle('tmm-cof', cof); if (!cof && !moi) { if (i) i.remove(); b.classList.remove('tm-tab'); return; }
    if (!i) { i = document.createElement('i'); i.className = 'tm-tabm'; i.setAttribute('aria-hidden', 'true'); b.insertBefore(i, b.firstChild); }
    b.classList.add('tm-tab'); const c = cof ? 'coffre' : cleSt(E.st) + E.st.eye; if (i._c !== c) { i._c = c; i.innerHTML = cof ? signe() : platSVG(E.st, z); }
  });
  const n = signes(); ['tb-plus', 'nl-plus'].forEach(id => { const b = document.getElementById(id); if (!b) return; let d = b.querySelector('.tprf-pt'); if (n && !d) { d = document.createElement('b'); d.className = 'tprf-pt'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Quelque chose t’attend'); b.appendChild(d); } else if (!n && d) d.remove(); });
  appelle();
}
/* la bulle qui montre le coffre : sur Mes fiches seulement, tant qu'on ne l'a ni touchée ni fermée */
let BU = null, BU_NON = false;
function appelle() {
  const oui = cadeauLa() && !BU_NON && curView === 'home' && !PILE.length && !document.querySelector('.dp-ov') && !document.getElementById('toast')?.classList.contains('show') && innerWidth < 900;
  if (!oui) { if (BU) { BU.remove(); BU = null; } return; } if (BU) return;
  BU = document.createElement('div'); BU.id = 'tmm-mot'; BU.innerHTML = `<button type="button" class="go">${mediSVG('contente', {size: 46, anim: 'still'})}<span>${E.bienv ? 'Tes trois coffres t’attendent, juste là.' : sheets.filter(maFiche).length > 1 ? 'Un cadeau t’attend, juste là.' : 'Ta première fiche est gardée. Un cadeau t’attend, juste là.'}</span></button><button type="button" class="non" aria-label="Plus tard"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>`;
  BU.onclick = e => { const n = e.target.closest('.non'); BU_NON = true; BU.remove(); BU = null; if (!n) { vibre(20); go('plus'); } }; document.body.appendChild(BU);
}

/* ── les vrais gestes ── */
let ANN = null, ANT = 0;
function annonce(L) { if (!L.length) return; ANN = L[L.length - 1]; clearTimeout(ANT); ANT = setTimeout(montreAnn, 1400); }
// un défi réussi attend un moment calme : pas pendant l'accordeur, le métronome, Créer, une fenêtre ou le micro
function montreAnn() {
  if (!ANN || !E.att.includes(ANN)) { ANN = null; return; }
  if (['tuner', 'metro', 'm1', 'ed'].includes(curView) || PILE.length || document.querySelector('.dp-ov') || sonMuet()) return;
  const p = PAR[ANN]; ANN = null; const d = p.fam ? compte(FAM(p.fam), p.s) : 'Tout fini'; dire(`${d}. Un défi de plus : ta récompense t’attend.`, 'Voir', () => { ouvre([['defis', {id: p.id}], ['palier', {id: p.id}]]); });
}
function recompte() {
  if (!TM_PRET) return; if (E.premier) { tabMedi(); return; }
  const v = derives(); let L = [], j = E.t.j, b = false; Object.keys(v).forEach(k => { if (v[k] > E.cpt[k]) { b = true; L = L.concat(monte(k, v[k])); } });
  if (b) { sauve(); annonce(L); if (curView === 'plus' && !PROF.arr && !PILE.length) renderPlus(); } tabMedi();
}
function aJoue() { const j = tmJour(); if (E.joue === j) return; E.joue = j; const L = monte('jours', E.cpt.jours + 1, E.premier); if (E.premier) L.length = 0; sauve(); annonce(L); tabMedi(); }
const enrobe = (n, mk) => { const o = window[n]; if (typeof o === 'function') window[n] = mk(o); };
const apres = f => { try { f(); } catch (e) { console.error(e); } };
enrobe('saveSheet', o => async function () { const r = await o.apply(this, arguments); setTimeout(() => apres(recompte), 900); return r; });
enrobe('fpKeep', o => async function () { const r = await o.apply(this, arguments); apres(aJoue); apres(recompte); return r; });
enrobe('flrStart', o => async function () { apres(aJoue); return o.apply(this, arguments); });
enrobe('tnJuste', o => function () { const r = o.apply(this, arguments); apres(aJoue); return r; });
enrobe('go', o => function (v) {
  if (PROF.arr) apres(() => arrange(false)); if (BU) { BU.remove(); BU = null; } const r = o.apply(this, arguments); document.body.classList.toggle('tmm-prof', curView === 'plus' && !!PROF.fond && !aChoisir()); if (curView !== 'plus') profPause();
  setTimeout(() => apres(() => { recompte(); montreAnn(); }), 700); return r;
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => apres(() => { recompte(); montreAnn(); }), 400); });
setInterval(() => { if (!document.hidden) apres(appelle); }, 1500);   // une feuille ou une bulle se ferme : le coffre peut parler

/* ── l'ancien Médi laisse la place ── */
mpPickOpen = function (then) { tabMedi(); if (then && !aChoisir()) then(); };   // plus de choix imposé après la connexion : le coffre attend dans l'onglet Profil
mpEdOpen = function () { if (aChoisir()) return go('plus'); va('persB'); };
dfCheck = function () { return false; };
dfOpen = function () { if (aChoisir()) return go('plus'); va('defis'); };
if (typeof NAVX !== 'undefined') NAVX.unshift(['body.tm-on', () => retour()], ['body.tmm-arr', () => arrange(false)]);
enrobe('pfRender', o => function () {
  if (aChoisir()) { const b = document.getElementById('plus-body'); if (b) b.innerHTML = ''; document.body.classList.remove('tmm-prof'); if (!PILE.length) va(E.premier ? 'melo' : 'coffres'); return; }
  const r = o.apply(this, arguments); apres(profHabille); document.body.classList.toggle('tmm-prof', curView === 'plus'); return r;
});

/* ── le démarrage ── */
{ const s = propreE(LS.get(CLE, null)); if (s) E = s; }
TME = {get premier() { return E.premier; }, get medi() { return E.premier ? null : E.st; }, toJSON() { return E; }};
TM_PRET = true;
TM_APRES_LOOK.push(tabMedi, () => { TM_SIG = null; tmSigImg(); });
window.tmInit = function () {
  migre(); habille(); ecris(); recompte(); tmSigImg();
  ['prcInto', 'prcNew'].forEach(n => enrobe(n, o => async function () { const la = !!(PRC && PRC.sh); const r = await o.apply(this, arguments); if (la) { E.npar++; sauve(); apres(recompte); } return r; }));   // une vidéo partagée à Médi, et rangée
};
/* une sauvegarde restaurée, ou le même compte sur un autre téléphone : on réunit, rien de gagné ne se perd */
function reunit(o, look) {
  const s = propreE(o); if (!s) return; const a = E.t.n * 100 + E.t.j, b = s.t.n * 100 + s.t.j;
  Object.assign(E.inv, s.inv); E.packs = [...new Set(E.packs.concat(s.packs))]; FAMS.forEach(f => { E.cpt[f.k] = Math.max(E.cpt[f.k], s.cpt[f.k]); }); E.ecl = Math.max(E.ecl, s.ecl); E.npar = Math.max(E.npar, s.npar); if (s.joue > E.joue) E.joue = s.joue; if (b > a) E.t = s.t;
  if (s.graines) E.graines = [...new Set((E.graines || []).concat(s.graines))]; if (!s.premier && (E.premier || look)) { E.st = s.st; E.pb = s.pb; E.bienv = s.bienv; E.premier = false; } E.vu = E.vu || s.vu;
  E.att = E.att.filter(i => look ? s.att.includes(i) || !aMoi(PAR[i]) : true); habille(); ecris(); tabMedi(); if (curView === 'plus' && !PILE.length && !PROF.arr) renderPlus();
}
window.tmRestaure = o => reunit(o, false);
window.tmRecu = o => reunit(o, true);
/* pour essayer (console, mode test) : tmTest.jour(1) passe un jour, tmTest.cpt('fiches', 100), tmTest.donner('hat:pirate'), tmTest.raz() */
window.tmTest = {
  jour(n) { DECAL += n == null ? 1 : n; recompte(); return tmJour(); },
  cpt(k, n) { if (!FAM(k)) return null; const L = monte(k, ent(n)); sauve(); annonce(L); tabMedi(); if (curView === 'plus' && !PILE.length) renderPlus(); return L; },
  donner(id) { if (!PAR[id]) return false; E.inv[id] = 1; sauve(); return aMoi(PAR[id]); },
  porter(o) { Object.assign(E.st, o); sauve(); tabMedi(); if (curView === 'plus') renderPlus(); }, va, pieces: () => PIECES.map(p => p.id),
  etat: () => JSON.parse(JSON.stringify(E)), raz() { localStorage.removeItem(CLE); localStorage.removeItem(CLE + '_vu'); clearTimeout(_sv); _sv = 0; location.reload(); }
};
})();

/* ═══════ LA SIGNATURE DES PARTAGES : ton Médi (mode test), sinon le Médi orange de l'appli (shMedi) ═══════ */
var TM_SIG = null;
function tmSigImg() {
  if (!TM_PRET || !TME || !TME.medi) return Promise.resolve(null);
  if (TM_SIG) return TM_SIG.p;
  const svg = mpSVG(Object.assign({}, TM_ST0, TME.medi), 290, {}).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const img = new Image(), p = new Promise(r => { img.onload = () => r(img); img.onerror = () => r(null); });
  TM_SIG = {img, p}; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return p;
}
// mêmes repères que shMedi : (cx, cy) = le milieu du corps, taille = largeur du médiator
function tmSig(x, cx, cy, size) {
  const i = TM_PRET && TM_SIG && TM_SIG.img.complete && TM_SIG.img.naturalWidth ? TM_SIG.img : null;
  if (!i) { if (TM_PRET) tmSigImg(); return shMedi(x, cx, cy, size); }
  const W = size * 1.62, H = W * 330 / 290;   // le corps occupe ~59 % de la largeur du dessin (cadre −40 −80 290 330)
  x.drawImage(i, cx - W * 130 / 290, cy - W * 188 / 290, W, H);
}
