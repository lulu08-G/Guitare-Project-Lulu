/* ═══════ « Ton Médi » (maquette validée par Lucas le 10/12/2026), 2/2 : L'ÉTAT, LES ÉCRANS, LES BRANCHEMENTS ═══════
   Maquette : https://claude.ai/artifact/LLepo7qShqCCy3KmmJ49A8 (copie maquettes/11-ton-medi-10-12.html) ; plan relu : docs/ton-medi/PLAN-CODE.md.
   Seulement en mode test (?beta, IS_TEST) : hors du mode test, l'ancien Médi (gms_medi, défis gms_df, ancien éditeur) reste tel quel.
   Tout le code de la maquette vit dans une seule fonction (ses noms ne touchent pas ceux de l'appli) ; ce qui sert ailleurs est rendu
   par window.tm… (tmInit, tmLogeOpen, tmChoixOpen, tmTest…). Les classes CSS sont sous .tm (95-tm-ton-medi.css).
   L'ÉTAT    gms_perso : {premier, medi, cpt, paliers, inv, neuf, attente, cadeau, cadre, vus, joue, accordJour, graines, file, arrivee, migre}
             (l'ancien gms_medi / gms_df / gms_gift reste sur l'appareil, intact : le mode test se coupe sans rien perdre).
   LES JOURS des vrais jours locaux ; « jours joués » : une prise gardée, une corde juste, une fiche lancée (une fois par jour).
   LES PACKS ne s'affichent pas et rien n'est vendu (TM_VENTE faux, pas de prix dans le code) : la vente viendra avec l'appli des stores. */
var TME = null, TM_PRET = false, TM_APRES_LOOK = [];
var TM_ST0 = {col: '#7fe0c0', col2: '#3fa36b', mot: '', eye: 'cl', hat: '', out: '', acc: '', mat: '', aura: 0, dec: ''};
var TM_VENTE = false;
(function () {
if (!IS_TEST) return;

/* ═══════ LES OUTILS (kit de la maquette, adapté à l'appli) ═══════ */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const attendre = ms => new Promise(r => setTimeout(r, ms));
const REDUIT = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const IC = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  retour: '<path d="M15 5l-7 7 7 7"/>',
  suite: '<path d="M9 5l7 7-7 7"/>',
  bas: '<path d="M5 9l7 7 7-7"/>',
  coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  molette: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  stylo: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>'
};
const ic = (n, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;
function plusTard(el, ms, fn) { const t = setTimeout(() => { if (el.isConnected) fn(); }, ms); (el._t = el._t || []).push(t); return t; }
function couper(el) { if (el && el._t) { el._t.forEach(clearTimeout); el._t = []; } }

/* ── les sons : ceux que Lucas a choisis (39-99999995) ; un nom sans recette reste muet ; jamais « bulle » (la bulle le joue déjà) ── */
const SON_NOM = {garder: 'garde', cocher: 'coche', annuler: 'annule'};
function son(nom, k) { const v = SON_NOM[nom] || nom; if (v === 'bulle' || typeof window.son !== 'function') return; try { window.son(v, k); } catch (e) {} }
function sonDans(nom, ms, k) { return setTimeout(() => son(nom, k), ms); }

/* ── la bulle de Médi = la notification de l'appli (toast) ; « Annuler » passe par toast, une autre action ajoute son bouton ── */
function dire(txt, o = {}) {
  if (typeof toast !== 'function') return;
  const ann = o.action && o.action.txt === 'Annuler' ? o.action.fn : null;
  toast(txt, false, ann || undefined);
  const el = document.getElementById('toast'); if (!el) return;
  if (o.action && !ann) {
    const sp = el.querySelector('.tb'), b = document.createElement('button'); b.type = 'button'; b.className = 'tu'; b.textContent = o.action.txt;
    b.onclick = () => { el.classList.remove('show'); o.action.fn(); }; if (sp) sp.appendChild(b);
  }
  if (o.ms || (o.action && !ann)) { clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), o.ms || 4000); }
}
function taire() { const el = document.getElementById('toast'); if (el) el.classList.remove('show'); }

/* ═══════ LES ÉCRANS : une couche plein écran par écran (.tm-pl, id fixe tm-<nom>) ; le Profil reste la vue « plus » de l'appli ═══════ */
const ECRANS = {};
let ECRAN = null;
const TMV = {versProfil: false};
const couchesEcran = () => $$('.tm-pl').filter(x => !x._parti);
function tmBody() {
  const on = !!document.querySelector('.tm-pl,.tm-plein');
  document.body.classList.toggle('tm-on', on);
  if (on) document.body.classList.add('dp-lock'); else if (!document.querySelector('.dp-ov')) document.body.classList.remove('dp-lock');
}
function vueDe(el) { return el && el.querySelector('.tm-vue'); }
function rendre(el, p, garde) {
  const e = ECRANS[el._nom], v = vueDe(el), y = garde ? v.scrollTop : 0; couper(v);
  v.innerHTML = e.rendu(p) || ''; v.scrollTop = y; if (e.apres) e.apres(v, p);
}
function aller(nom, p, o = {}) {
  jourMaj();
  if (nom === 'profil') { allerProfil(p); return; }
  const e = ECRANS[nom]; if (!e) return;
  if (o.racine) couchesEcran().forEach(x => { if (x.id !== 'tm-' + nom) fermeEcran(x, true); });
  let el = document.getElementById('tm-' + nom);
  if (el && !el._parti) { const L = couchesEcran(), i = L.indexOf(el); L.slice(i + 1).forEach(x => fermeEcran(x, true)); }
  else {
    el = document.createElement('div'); el.id = 'tm-' + nom; el.className = 'tm tm-pl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="tm-vue"></div>'; el._nom = nom; document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  }
  el._p = p; ECRAN = nom; rendre(el, p); tmBody(); tabMedi();
}
function fermeEcran(el, vite) {
  if (!el || el._parti) return; el._parti = 1; couper(vueDe(el)); el.classList.remove('on');
  const fin = () => { el.remove(); tmBody(); };
  if (vite) fin(); else setTimeout(fin, 260);
}
// revenir : la couche du dessus se ferme ; s'il n'en reste aucune, on est sur l'écran de l'appli (le Profil, mis à jour)
function retour() {
  const L = couchesEcran(), h = L.pop(); if (h) fermeEcran(h);
  const d = L.pop(); ECRAN = d ? d._nom : null;
  if (d) rendre(d, d._p, true);
  else if (TMV.versProfil) { TMV.versProfil = false; allerProfil(null); }
  else profilMaj();
  tmBody();
}
function redessiner() { const h = couchesEcran().pop(); if (h) rendre(h, h._p, true); profilMaj(); tabMedi(); prfPoint(); }
// le retour du téléphone (et Échap) : la cérémonie d'abord, puis l'écran du dessus (qui peut d'abord enlever un essai)
function retourTel() {
  const c = $$('.tm-plein .plein').filter(x => !x._parti).pop();
  if (c) { if (c._retour) c._retour(); else fermeCouche(c); return true; }
  const h = couchesEcran().pop(); if (!h) return false;
  const e = ECRANS[h._nom]; if (e && e.retour && e.retour() === true) return true;
  retour(); return true;
}
/* ── les couches plein écran (la cérémonie) ── */
function plein(html, o = {}) {
  const w = document.createElement('div'); w.className = 'tm tm-plein';
  const el = document.createElement('div'); el.className = 'plein' + (o.cls ? ' ' + o.cls : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = html; el._ferme = o.onFerme; w.appendChild(el); document.body.appendChild(w); tmBody(); taire();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return el;
}
function fermeCouche(el, vite) {
  if (!el || el._parti) return; el._parti = 1; couper(el); el.classList.remove('on');
  const fin = () => { (el.closest('.tm-plein') || el).remove(); tmBody(); };
  if (vite) fin(); else setTimeout(fin, 360);
  if (el._ferme) el._ferme();
}
function fermerPlein(vite) { $$('.tm-plein .plein').forEach(f => fermeCouche(f, vite)); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('tm-on') && retourTel()) { e.preventDefault(); e.stopPropagation(); } });
if (typeof NAVX !== 'undefined') NAVX.unshift(['body.tm-on', () => retourTel()]);

/* ── l'onglet Profil : ton Médi (tant qu'il est choisi), et le point orange quand une boîte attend ── */
function tabMedi() {
  [['tb-plus', 'tb'], ['nl-plus', 'nl']].forEach(([id, k]) => {
    const b = document.getElementById(id); if (!b) return;
    let i = b.querySelector('.tm-tabm');
    if (!E || E.premier || !E.medi) { if (i) i.remove(); b.classList.remove('tm-tab'); return; }
    if (!i) { i = document.createElement('i'); i.className = 'tm-tabm'; i.setAttribute('aria-hidden', 'true'); b.insertBefore(i, b.firstChild); }
    b.classList.add('tm-tab'); i.innerHTML = mpSVG(Object.assign({}, TM_ST0, E.medi, {aura: 0}), k === 'tb' ? 36 : 30, {anim: 'still'});
  });
}

/* ═══════ L'ÉTAT ET LE CATALOGUE (kit de la maquette) ═══════
   LA RÈGLE : chaque pièce a UNE seule route, écrite dessus. libre (à tous, pour toujours) · defi (un vrai usage compté par le téléphone)
   · cadeau (le cadeau du jour, jamais deux fois la même) · pack (cachées tant que rien n'est vendu) · compte (attendent les comptes).
   Ce qui est gagné reste gagné. Rien de ce qui est libre ne devient fermé. */
const PIECES = [], PAR_ID = {};
function P(k, v, nom, route, x) { const p = Object.assign({id: k + ':' + v, k, v, nom, route: route || 'libre'}, x || {}); PIECES.push(p); PAR_ID[p.id] = p; return p; }
const DEFIS = [
  {id: 'jours', nom: 'Jours joués', quoi: 'Un jour compte quand tu joues vraiment : une prise, un accordage, une fiche jouée.', paliers: [3, 7, 30], u: ['jour joué', 'jours joués']},
  {id: 'fiches', nom: 'Fiches créées', quoi: 'Chaque fiche que tu écris toi-même, avec au moins un accord.', paliers: [1, 10, 25], u: ['fiche', 'fiches']},
  {id: 'prises', nom: 'Prises enregistrées', quoi: 'Chaque prise audio ou vidéo que tu gardes.', paliers: [1, 10, 25], u: ['prise', 'prises']},
  {id: 'accord', nom: 'Guitare accordée', quoi: 'Un accordage complet, les six cordes. Un par jour au plus.', paliers: [1, 5, 20], u: ['accordage', 'accordages']},
  {id: 'capo', nom: 'Première fiche avec capo', quoi: 'Pose un capo sur une de tes fiches.', paliers: [1], u: ['fiche avec capo', 'fiches avec capo']},
  {id: 'glisse', nom: 'Premier glissé', quoi: 'Pose un glissé sur un accord d’une fiche.', paliers: [1], u: ['glissé posé', 'glissés posés']}
];
const DEFI = id => DEFIS.find(d => d.id === id);
// les packs : leurs pièces sont dessinées, mais ni montrées ni vendues tant que TM_VENTE est faux (aucun prix ici)
const PACKS = [
  {id: 'feu', nom: 'Feu de camp', pieces: ['hat:ranger', 'out:vestecamp', 'acc:guimauve', 'dec:camp', 'aura:braises']},
  {id: 'blues', nom: 'Blues', pieces: ['hat:porkpie', 'out:gilet', 'acc:ambre', 'dec:porche', 'aura:lune']},
  {id: 'garage', nom: 'Garage', pieces: ['hat:meche', 'out:perfecto', 'acc:jack', 'dec:amplis', 'aura:larsen']}
];
(function () {
  MP_COLS.forEach(c => P('col', c[1], c[0]));
  P('mat', '', 'Mat', 'libre', {rien: 1});
  P('mat', 'or', 'Doré', 'defi', {defi: 'fiches', palier: 2, mot: 'Il brille comme un médiator neuf.'});
  P('mat', 'neon', 'Néon', 'defi', {defi: 'prises', palier: 2, mot: 'Pour les prises de nuit.'});
  MP_MOT.forEach(m => P('mot', m[1], m[0], 'libre', m[1] ? {} : {rien: 1}));
  MP_EYES.forEach(e => P('eye', e[1], e[0]));
  P('eye', 'rock', 'Sourcils de rockeur', 'cadeau', {mot: 'Le regard de celui qui monte le son.'});
  const dv = {flamme: {route: 'defi', defi: 'jours', palier: 1, mot: 'Sept jours à jouer, ça se voit.'}, cape: {route: 'defi', defi: 'fiches', palier: 1, mot: 'Dix fiches à toi : tu montes sur scène.'}, guit: {route: 'defi', defi: 'prises', palier: 1, mot: 'Tu as enregistré, ça se voit.'}, cour: {route: 'compte'}};
  const tous = (k, L) => L.forEach(x => { const d = dv[x[1]]; P(k, x[1], x[0], d ? d.route : 'libre', Object.assign(x[1] ? {} : {rien: 1}, d || {})); });
  tous('hat', MP_HATS); tous('out', MP_OUTS); tous('acc', MP_ACCS);
  P('acc', 'diapason', 'Diapason', 'defi', {defi: 'accord', palier: 1, mot: 'Cinq fois juste. Tu as l’oreille qui vient.'});
  P('acc', 'capo', 'Capo', 'defi', {defi: 'capo', palier: 0, mot: 'Ton premier capo posé sur une fiche.'});
  P('acc', 'goulot', 'Goulot de slide', 'defi', {defi: 'glisse', palier: 0, mot: 'Ton premier glissé. Le blues n’est pas loin.'});
  P('aura', 0, 'Sans aura', 'libre', {rien: 1});
  P('aura', 'etincelles', 'Étincelles', 'defi', {defi: 'jours', palier: 0, mot: 'Trois jours joués. Elles restent.'});
  P('aura', 'anneau', 'Anneau de feu', 'defi', {defi: 'jours', palier: 2, mot: 'Trente jours joués. Respect.'});
  P('aura', 'notes', 'Notes qui montent', 'defi', {defi: 'fiches', palier: 0, mot: 'Ta première fiche. La musique commence.'});
  P('aura', 'ondes', 'Ondes', 'defi', {defi: 'prises', palier: 0, mot: 'Ta première prise. On t’entend.'});
  P('aura', 'juste', 'La note juste', 'defi', {defi: 'accord', palier: 0, mot: 'Six cordes justes. Ça sonne tout de suite mieux.'});
  P('aura', 'harmoniques', 'Harmoniques', 'defi', {defi: 'accord', palier: 2, mot: 'Vingt accordages. Tu entends ce que les autres ratent.'});
  P('aura', 'lucioles', 'Lucioles', 'cadeau', {mot: 'Elles sortent quand on joue tard.'});
  P('aura', 'poussiere', 'Poussière de scène', 'cadeau', {mot: 'Celle qui danse dans les projecteurs.'});
  P('aura', 'braises', 'Braises', 'pack', {pack: 'feu'});
  P('aura', 'lune', 'Lune bleue', 'pack', {pack: 'blues'});
  P('aura', 'larsen', 'Larsen', 'pack', {pack: 'garage'});
  P('hat', 'feutre', 'Feutre cabossé', 'cadeau', {mot: 'Il a l’air d’avoir vécu.'});
  P('hat', 'gavroche', 'Gavroche', 'cadeau', {mot: 'La casquette des chanteurs de rue.'});
  P('hat', 'paille', 'Chapeau de paille', 'cadeau', {mot: 'Pour jouer dehors, au soleil.'});
  P('out', 'plaid', 'Plaid à carreaux', 'cadeau', {mot: 'Celui qu’on sort quand le feu baisse.'});
  P('out', 'bucheron', 'Chemise de bûcheron', 'cadeau', {mot: 'Carreaux rouges, manches retroussées.'});
  P('acc', 'brin', 'Brin de paille', 'cadeau', {mot: 'À mâchouiller entre deux morceaux.'});
  P('acc', 'pendentif', 'Médiator en pendentif', 'cadeau', {mot: 'Celui de secours, toujours sur toi.'});
  P('hat', 'ranger', 'Chapeau de ranger', 'pack', {pack: 'feu'});
  P('out', 'vestecamp', 'Veste de camp', 'pack', {pack: 'feu'});
  P('acc', 'guimauve', 'Guimauve sur bâton', 'pack', {pack: 'feu'});
  P('hat', 'porkpie', 'Petit chapeau de blues', 'pack', {pack: 'blues'});
  P('out', 'gilet', 'Gilet de velours', 'pack', {pack: 'blues'});
  P('acc', 'ambre', 'Lunettes ambre', 'pack', {pack: 'blues'});
  P('hat', 'meche', 'Mèche rebelle', 'pack', {pack: 'garage'});
  P('out', 'perfecto', 'Blouson clouté', 'pack', {pack: 'garage'});
  P('acc', 'jack', 'Câble jack', 'pack', {pack: 'garage'});
  P('dec', '', 'Sans décor', 'libre', {rien: 1});
  P('dec', 'rideau', 'Rideau de scène', 'libre');
  P('dec', 'camp', 'Nuit de camp', 'pack', {pack: 'feu'});
  P('dec', 'porche', 'Porche au crépuscule', 'pack', {pack: 'blues'});
  P('dec', 'amplis', 'Mur d’amplis', 'pack', {pack: 'garage'});
  P('mat', 'holo', 'Holographique', 'compte'); P('mat', 'nuit', 'Nuit étoilée', 'compte');
})();
const NOM_K = {col: 'Couleur', mat: 'Matière', mot: 'Motif', eye: 'Yeux', hat: 'Chapeau', out: 'Tenue', acc: 'Objet', dec: 'Décor', aura: 'Aura'};
const piece = id => PAR_ID[id];
const cachee = p => (p.route === 'compte' || (p.route === 'pack' && !TM_VENTE)) && !(E && E.inv[p.id]);   // jamais montrée (sauf si déjà à toi)
const pieces = k => PIECES.filter(p => p.k === k && !cachee(p));
const idDe = (k, v) => k + ':' + (v == null ? '' : v);

/* ── l'état ── */
const CLE = 'gms_perso';
function etat0() {
  return {v: 1, premier: true, medi: null, jour: 1, cpt: {jours: 0, fiches: 0, prises: 0, accord: 0, capo: 0, glisse: 0}, paliers: {}, inv: {}, neuf: {}, attente: [],
    cadeau: {ouvert: 0, id: null, n: 0, trois: null}, packs: {}, cadre: 'carte', vus: [], joue: 0, accordJour: 0, graines: null, file: null, arrivee: false, migre: 0};
}
let E = null;
function sauver() { if (E) LS.set(CLE, E); }
// les jours : de vrais jours locaux (tmTest.jour décale, pour essayer)
let JOUR_DECAL = 0;
function tmJour() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + JOUR_DECAL; }
function jourMaj() { if (!E) return; E.jour = tmJour(); if (E.cadeau.ouvert > E.jour) E.cadeau.ouvert = E.jour; }

/* ── un état lu (localStorage ou fichier de sauvegarde) n'est jamais cru sur parole : couleurs du catalogue, pièces connues, nombres entiers ── */
const entier = (n, max) => { n = Math.floor(+n); return isFinite(n) && n > 0 ? Math.min(n, max || 1e7) : 0; };
const COULEURS = new Set(MP_COLS.map(c => c[1]).concat(['#121014']));
function mediPropre(m) {
  if (!m || typeof m !== 'object') return null;
  const s = Object.assign({}, TM_ST0);
  s.col = COULEURS.has(m.col) && m.col !== '#121014' ? m.col : MP_PRE[3].col;
  s.col2 = COULEURS.has(m.col2) ? m.col2 : TM_ST0.col2;
  ['mot', 'eye', 'hat', 'out', 'acc', 'mat', 'aura', 'dec'].forEach(k => { const v = m[k]; if (v != null && v !== '' && PAR_ID[idDe(k, v)]) s[k] = v; else s[k] = k === 'eye' ? 'cl' : k === 'aura' ? 0 : ''; });
  if (s.aura === '0') s.aura = 0;
  return s;
}
function tmClean(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const s = etat0();
  s.premier = o.premier !== false; s.medi = mediPropre(o.medi); if (!s.medi) s.premier = true;
  DEFIS.forEach(d => { s.cpt[d.id] = entier(o.cpt && o.cpt[d.id]); });
  const pal = o.paliers || {}; DEFIS.forEach(d => d.paliers.forEach((c, i) => { const k = d.id + ':' + i; if (pal[k]) s.paliers[k] = entier(pal[k]) || 1; }));
  const inv = o.inv || {}; Object.keys(inv).forEach(id => { if (PAR_ID[id] && inv[id]) s.inv[id] = {j: entier(inv[id].j), d: String(inv[id].d || '').slice(0, 40)}; });
  const nf = o.neuf || {}; Object.keys(nf).forEach(id => { if (s.inv[id]) s.neuf[id] = 1; });
  (Array.isArray(o.attente) ? o.attente : []).forEach(a => { const d = a && DEFI(a.defi), i = a && +a.palier; if (d && d.paliers[i] != null && !s.attente.some(x => x.defi === a.defi && x.palier === i)) { const g = PIECES.find(p => p.defi === a.defi && p.palier === i); if (g) s.attente.push({defi: a.defi, palier: i, piece: g.id}); } });
  const c = o.cadeau || {}; s.cadeau = {ouvert: entier(c.ouvert), id: PAR_ID[c.id] && PAR_ID[c.id].route === 'cadeau' ? c.id : null, n: entier(c.n), trois: Array.isArray(c.trois) ? c.trois.filter(id => PAR_ID[id] && PAR_ID[id].route === 'cadeau').slice(0, 3) : null};
  s.cadre = o.cadre === 'scene' ? 'scene' : 'carte';
  s.vus = Array.isArray(o.vus) ? o.vus.map(Number).filter(i => i >= 0 && i < MP_PRE.length && Number.isInteger(i)).filter((i, n, a) => a.indexOf(i) === n) : [];
  s.joue = entier(o.joue); s.accordJour = entier(o.accordJour);
  s.graines = Array.isArray(o.graines) ? o.graines.filter(x => typeof x === 'string').slice(0, 500) : null;
  s.file = typeof o.file === 'string' ? o.file.slice(0, 200) : null; s.arrivee = !!o.arrivee; s.migre = o.migre ? 1 : 0;
  return s;
}

/* ── lire ── */
const possede = id => { const p = piece(id); return !!p && (p.route === 'libre' || !!E.inv[id]); };
const porte = id => { const p = piece(id); return !!p && !!E.medi && idDe(p.k, E.medi[p.k]) === id; };
const estNeuf = id => !!E.neuf[id];
// la collection ne compte que ce qui se trouve (défi, cadeau ; les packs quand ils existeront)
const aTrouver = p => !p.rien && p.route !== 'libre' && !cachee(p);
function compte() { const L = PIECES.filter(aTrouver); return {a: L.filter(p => possede(p.id)).length, sur: L.length}; }
function compteRoute(r) { const L = PIECES.filter(p => aTrouver(p) && p.route === r); return {a: L.filter(p => possede(p.id)).length, sur: L.length}; }
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateJour(j) { const d = new Date(j * 864e5); return d.getUTCDate() + (d.getUTCDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getUTCMonth()]; }
const seuil = (d, i) => d.paliers[i] + ' ' + d.u[d.paliers[i] > 1 ? 1 : 0];
function progres(id) {
  const d = DEFI(id), n = E.cpt[id] || 0; let i = d.paliers.findIndex(c => n < c); const fini = i < 0; if (fini) i = d.paliers.length - 1;
  const g = PIECES.find(p => p.defi === id && p.palier === i);
  return {n: Math.min(n, d.paliers[i]), cible: d.paliers[i], palier: i, fini, gain: g ? g.id : null, txt: Math.min(n, d.paliers[i]) + ' sur ' + seuil(d, i)};
}
function routeCourte(id) {
  const p = piece(id); if (!p) return '';
  if (porte(id)) return 'Porté'; if (possede(id)) return estNeuf(id) ? 'Nouveau' : '';
  if (p.route === 'defi') return seuil(DEFI(p.defi), p.palier);
  if (p.route === 'cadeau') return 'Cadeau';
  return '';
}
// d'où vient une pièce que tu as (une pièce reprise de l'ancien Médi n'a pas de date : jamais de fausse date)
function origineTxt(id) {
  const p = piece(id), o = E.inv[id]; if (!p) return '';
  if (!o) return p.route === 'libre' ? 'À toi depuis le début.' : '';
  const q = o.j ? dateJour(o.j) : '';
  if (o.d === 'cadeau') return q ? 'Trouvé dans le cadeau du ' + q + '.' : 'Trouvé dans un cadeau.';
  if (o.d.startsWith('defi:')) { const [, d, i] = o.d.split(':'), D = DEFI(d); if (!D) return ''; const avec = D.paliers[+i] === 1 ? 'ta première ' + D.u[0] : 'ta ' + D.paliers[+i] + 'e ' + D.u[0]; return q ? 'Gagné le ' + q + ', avec ' + avec + '.' : 'Gagné avec ' + avec + '.'; }
  if (o.d === 'migration') return 'Déjà à toi avant.';
  return '';
}
const stockCadeau = () => PIECES.filter(p => p.route === 'cadeau' && !possede(p.id));
const cadeauPret = () => !E.premier && E.cadeau.ouvert < E.jour && stockCadeau().length > 0;
function boites() { const L = E.attente.map(a => Object.assign({t: 'defi'}, a)); if (cadeauPret()) L.unshift({t: 'cadeau'}); return L; }

/* ── écrire ── */
function donner(id, origine) { const p = piece(id); if (E.inv[id] || !p) return; if (p.route === 'pack' && !TM_VENTE && origine !== 'migration') return; E.inv[id] = {j: E.jour, d: origine}; E.neuf[id] = 1; sauver(); }
// le seul endroit qui change le Médi : il est nettoyé, enregistré, et l'onglet, le Profil, les signatures suivent (TM_APRES_LOOK)
function tmSetMedi(st) { E.medi = mediPropre(st); sauver(); TM_APRES_LOOK.forEach(f => { try { f(); } catch (e) {} }); }
function porter(id) { const p = piece(id); if (!p || !E.medi) return null; const avant = idDe(p.k, E.medi[p.k]); tmSetMedi(Object.assign({}, E.medi, {[p.k]: p.v})); delete E.neuf[id]; sauver(); return avant; }
function vu(id) { if (E.neuf[id]) { delete E.neuf[id]; sauver(); } }
// un vrai geste vient d'être fait : rend les paliers franchis [{defi, palier, piece}] ; une récompense attend dans le cadre du Profil
function defiAvance(id, n) {
  const d = DEFI(id), R = []; E.cpt[id] = (E.cpt[id] || 0) + (n || 1);
  d.paliers.forEach((c, i) => { const k = id + ':' + i; if (E.cpt[id] >= c && !E.paliers[k]) { E.paliers[k] = E.jour; const g = PIECES.find(p => p.defi === id && p.palier === i);
    const r = {defi: id, palier: i, piece: g ? g.id : null}; R.push(r); if (g && !E.inv[g.id]) E.attente.push(r); } });
  sauver(); return R;
}
function ouvrirDefi(a) { E.attente = E.attente.filter(x => !(x.defi === a.defi && x.palier === a.palier)); if (a.piece) donner(a.piece, 'defi:' + a.defi + ':' + a.palier); sauver(); return a.piece; }
function cadeauId() { if (!E.cadeau.id || possede(E.cadeau.id)) { const S = stockCadeau(); E.cadeau.id = S.length ? S[Math.floor(Math.random() * S.length)].id : null; sauver(); } return E.cadeau.id; }
// la semaine de cadeaux : sept cases, une par cadeau OUVERT (rien ne retombe à zéro) ; le 7e, on choisit parmi trois
const cadeauRang = () => (E.cadeau.n || 0) % 7;
const cadeauGrand = () => cadeauRang() === 6 && stockCadeau().length > 1;
function cadeauTrois() {
  const S = stockCadeau().map(p => p.id); let T = (E.cadeau.trois || []).filter(id => S.includes(id));
  if (T.length < Math.min(3, S.length)) { const R = S.filter(id => !T.includes(id)).sort(() => Math.random() - .5); T = T.concat(R).slice(0, 3); E.cadeau.trois = T; sauver(); }
  return T;
}
function ouvrirCadeau(choix) { const id = choix && !possede(choix) ? choix : cadeauId(); if (!id) return null; donner(id, 'cadeau'); E.cadeau.ouvert = E.jour; E.cadeau.id = null; E.cadeau.trois = null; E.cadeau.n = (E.cadeau.n || 0) + 1; sauver(); return id; }

/* ── dessiner (kit de la maquette ; les décors sont dans TM_DECORS, 39-99999997) ── */
function stAvec(st, ids) { const s = Object.assign({}, TM_ST0, st); [].concat(ids || []).forEach(id => { const p = piece(id); if (p) s[p.k] = p.v; }); return s; }
function monMedi(taille, o) { return mpSVG(Object.assign({}, TM_ST0, E.medi), taille, o || {}); }
function mediAvec(ids, taille, o) { return mpSVG(stAvec(E.medi, ids), taille, o || {}); }
const MQ_LOOK = {feutre: 'le bluesman', gavroche: 'le titi', paille: 'le promeneur', ranger: 'le ranger', porkpie: 'le bluesman', meche: 'le rockeur',
  bob: 'le rêveur', bonnet: 'le frileux', beret: 'l’artiste', audio: 'le DJ', casq: 'le cool', hdf: 'le magicien', band: 'le rebelle', cowboy: 'le cow-boy', flamme: 'le champion'};
const MQ_LOOK2 = {pipe: 'le sage', sol: 'la star', moust: 'le moustachu', micro: 'le chanteur', harmo: 'le bluesman', fleur: 'le rêveur', ronde: 'le savant', badge: 'le fan', guit: 'le musicien', capo: 'le folkeux', jack: 'le branché', diapason: 'l’oreille'};
function nomMedi(st) { st = st || E.medi || TM_ST0; const c = MP_COLS.find(x => x[1] === st.col); return (c ? c[0] : 'Médi') + ' · ' + (MQ_LOOK[st.hat] || MQ_LOOK2[st.acc] || 'le classique'); }
function decorHTML(v, st) { const f = TM_DECORS[v]; return f ? `<svg class="decor" viewBox="0 0 360 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${f(st || E.medi || TM_ST0)}</svg>` : ''; }
/* le cadrage : Médi n'est jamais rogné par son cadre ni ne flotte au-dessus du sol (mesures de la maquette, out/tete/mes.cjs) */
const CADRE_PIED = 210, CADRE_SOL = .09, CADRE_MARGE = .045;
const CADRE_HAUT = {
  hat: {bonnet: -52, casq: -28, cowboy: -37, beret: -29, hdf: -66, bob: -34, band: 6, audio: -6, cour: -37, flamme: -59, feutre: -41, gavroche: -31, paille: -33, ranger: -41, porkpie: -13, meche: -58},
  acc: {guit: -38, guit_: -38}, out: {}
};
const CADRE_BAS = {out: {cape: 257}, acc: {guit: 221, guit_: 221}};
function cadreMedi(st) {
  let haut = 6, bas = CADRE_PIED;
  ['hat', 'acc', 'out'].forEach(k => { const v = st[k]; if (!v) return;
    const h = (CADRE_HAUT[k] || {})[v], b = (CADRE_BAS[k] || {})[v];
    haut = Math.min(haut, h != null ? h : k === 'hat' ? -70 : 6); if (b) bas = Math.max(bas, b); });
  return {haut, bas};
}
// Médi sur son plateau (le décor derrière lui) : cadre du Profil, loge, cérémonies. Tout est posé en % de la hauteur du cadre.
function plateau(st, o = {}) {
  st = Object.assign({}, TM_ST0, st);
  const h = o.h || 220, c = cadreMedi(st);
  const f = Math.min(1.12 * (o.taille || 230) / 330 / h, (1 - CADRE_SOL - CADRE_MARGE) / (CADRE_PIED - c.haut), (1 - .03 - CADRE_MARGE) / (c.bas - c.haut));
  const sol = Math.max(CADRE_SOL, (c.bas - CADRE_PIED) * f + .03);
  return `<div class="plateau${st.dec ? ' a-decor' : ''}${o.cls ? ' ' + o.cls : ''}" style="height:${h}px;--teinte:${st.col}">${decorHTML(st.dec, st)}`
    + `<div class="pl-medi" style="height:${(330 * f * 100).toFixed(2)}%;bottom:${((sol - (250 - CADRE_PIED) * f) * 100).toFixed(2)}%"><i class="pl-ombre" aria-hidden="true"></i>${mpSVG(st, o.taille || 230, {anim: o.anim || 'breathe', style: 'width:auto;height:100%'})}</div>${o.essai ? '<span class="pl-essai">Essai</span>' : ''}${o.plus || ''}</div>`;
}
// la vignette d'une pièce : ton Médi qui la porte (une pastille pour une couleur, un mini-plateau pour un décor)
function vignette(id, taille) {
  const p = piece(id), t = taille || 64; if (!p) return '';
  if (p.k === 'col') return `<i class="vg-col" style="width:${Math.round(t * .62)}px;height:${Math.round(t * .62)}px;background:${p.v}" aria-hidden="true"></i>`;
  if (p.k === 'dec') return `<div class="vg-dec" style="width:${t}px;height:${Math.round(t * .78)}px;--teinte:${(E.medi || TM_ST0).col}">${decorHTML(p.v)}<div>${mpSVG(stAvec(E.medi, id), Math.round(t * .62), {})}</div></div>`;
  return mpSVG(stAvec(E.medi, id), t, {});
}
// la pièce toute seule (une cérémonie) : chapeau, tenue, objet sur un Médi en pointillés ; le reste sur ton Médi
function pieceSeule(id, taille) {
  const p = piece(id), t = taille || 200; if (!p) return '';
  if (p.k === 'hat' || p.k === 'out' || p.k === 'acc') return mpSVG(Object.assign({}, TM_ST0, {col: 'none', col2: 'none', eye: 'cl', [p.k]: p.v}), t, {cls: 'seule'});
  if (p.k === 'dec') return `<div class="vg-dec grand" style="width:${t}px;height:${Math.round(t * .7)}px">${decorHTML(p.v)}</div>`;
  return mpSVG(stAvec(Object.assign({}, E.medi, {hat: '', out: '', acc: ''}), id), t, {anim: p.k === 'aura' ? 'breathe' : ''});
}
/* ═══════ 50 · LA CÉRÉMONIE (préfixe cer) ═══════
   boiteSVG(taille, {ouverte, deco, grand})  la boîte cadeau : orange, ruban craie, les yeux de Médi (réutilisée en petit dans le cadre du Profil)
   cerCal(n, grand)                          la semaine de cadeaux : sept cases, n déjà ouverts, la 7e = l'étoile du grand cadeau
   ceremonie({mode: 'cadeau'|'defi', a, onFin(action)})   (l'achat d'un pack de la maquette n'est pas porté : rien n'est vendu)   action : 'mis' | 'plus-tard' | 'collection'
   Le geste (tour 2, voulu par Lucas) : on TOUCHE la boîte, trois fois (« Encore. », « Une dernière fois. »), elle s'ouvre au troisième.
   T0 = le troisième toucher : la pièce est acquise ICI (ouvrirCadeau / ouvrirDefi), jamais à la fermeture.
   Le grand cadeau (7e) : la boîte s'ouvre sur trois pièces, on en choisit une ; elle est acquise au choix (fermer avant ne perd rien).
   Tous les minuteurs passent par plusTard(el, ms, fn) : ils sont annulés à la fermeture. */
const CER_POP = 'cubic-bezier(.3,1.3,.5,1)', CER_DOUX = 'cubic-bezier(.2,.9,.3,1)';
const CER_ART = {col: 'la couleur', mat: 'la matière', mot: 'le motif', eye: 'les yeux', hat: 'le chapeau', out: 'la tenue', acc: 'l’objet', dec: 'le décor', aura: 'l’aura'};
const CER_FEM = {jours: 0, fiches: 1, prises: 1, accord: 0, capo: 1, glisse: 0};
const CER_ETOILE = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z';

/* ── la boîte cadeau : corps orange aux yeux de Médi, couvercle plus sombre, ruban et nœud craie (une étoile pour le grand cadeau) ── */
function boiteSVG(taille, o = {}) {
  const t = taille || 120, op = !!o.ouverte;
  const boucle = '<path d="M79 53C70 33 47 24 41 37C36 49 60 56 79 53Z" fill="#f6f1ea"/><path d="M72 49.5C65 40 54 35 50 40C47 45.5 60 50.5 72 49.5Z" fill="#dfd8cb"/>';
  const noeud = o.grand
    ? `<g transform="translate(54 14) scale(2.15)"><path d="${CER_ETOILE}" fill="#f6f1ea" stroke="#f6f1ea" stroke-width="1.6" stroke-linejoin="round"/></g>`
    : `${boucle}<g transform="translate(160 0) scale(-1 1)">${boucle}</g><rect x="71" y="42" width="18" height="15" rx="6.5" fill="#f6f1ea"/>`;
  return `<svg class="cer-bx" viewBox="0 0 160 160" width="${t}" height="${t}" style="overflow:visible"${o.deco ? ' aria-hidden="true"' : ' role="img" aria-label="Boîte cadeau"'}>`
    + `<g class="cer-corps"><rect x="24" y="72" width="112" height="78" rx="13" fill="#ff8a2a"/><rect x="24" y="79" width="112" height="7" fill="#e5711a" opacity=".6"/>`
    + `<rect x="71" y="72" width="18" height="78" fill="#f6f1ea"/>`
    + `<g class="cer-yb"><g class="cer-clin"><rect x="44" y="98" width="13" height="27" rx="6.5" fill="#1a0d02"/><rect x="103" y="98" width="13" height="27" rx="6.5" fill="#1a0d02"/></g></g></g>`
    + `<g class="cer-couv"${op ? ' style="transform:translateY(-10px) rotate(-22deg)"' : ''}><rect x="16" y="53" width="128" height="27" rx="10" fill="#e5711a"/>`
    + `<rect x="71" y="53" width="18" height="27" fill="#f6f1ea"/>${noeud}</g></svg>`;
}
/* ── la semaine de cadeaux : n = cadeaux déjà ouverts cette semaine (0 à 6) ; la case du jour est bordée d'orange ── */
function cerCal(n, grand) {
  let s = '';
  for (let i = 0; i < 7; i++) {
    const dans = i === 6 ? `<svg class="cer-et" viewBox="0 0 24 24" aria-hidden="true"><path d="${CER_ETOILE}"/></svg>` : `<b>${i + 1}</b>`;
    s += `<span class="cer-case${i < n ? ' ok' : i === n ? ' now' : ''}${i === 6 ? ' big' : ''}">${i < n ? ic('coche') : `<i>${dans}</i>` + (i === n ? ic('coche', 'cer-ck') : '')}</span>`;
  }
  return `<div class="cer-cal" role="img" aria-label="${grand ? 'Septième cadeau : le grand cadeau' : 'Cadeau ' + (n + 1) + ' sur 7. Le septième est le grand cadeau'}">${s}</div>`;
}
// la phrase sous la pièce : quand vient le prochain, et combien avant le grand
function cerApres() {
  const r = cadeauRang(), reste = stockCadeau().length;
  if (!reste) return 'Tu as trouvé tous les cadeaux.';
  if (r === 0) return 'Prochain cadeau demain.\nUne nouvelle semaine commence.';
  if (r === 6 && reste > 1) return 'Demain : le grand cadeau.';
  return 'Prochain cadeau demain.\nEncore ' + (6 - r) + ' avant le grand cadeau.';
}

/* ── petits outils ── */
function cerYeux(svg) {   // les yeux de Médi dans un groupe à part, pour les diriger sans toucher à son clignement
  const mc = svg && svg.querySelector('.mc'); if (!mc || mc.querySelector(':scope>.cer-oeil')) return;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'cer-oeil');
  while (mc.firstChild) g.appendChild(mc.firstChild); mc.appendChild(g);
}
function cerRayons() {
  let s = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, p = (r, w) => (r * Math.cos(a + w)).toFixed(1) + ',' + (r * Math.sin(a + w)).toFixed(1);
    s += `<polygon points="${p(70, -.035)} ${p(230, -.115)} ${p(230, .115)} ${p(70, .035)}"/>`; }
  return s;
}
function cerMasque(html) {   // la silhouette de la pièce, pour que le reflet ne passe que sur elle
  const s = html.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/(<svg[^>]*>)/, '$1<style>.mc{display:none}</style>');
  return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
}
function cerDefiTxt(defi, palier) {
  const d = DEFI(defi), n = d.paliers[palier], f = CER_FEM[defi];
  return n === 1 ? (f ? 'ta première ' : 'ton premier ') + d.u[0] : (f ? 'ta ' : 'ton ') + n + 'e ' + d.u[0];
}
function cerRoute(p) {
  if (p.route === 'cadeau') return 'trouvé dans le cadeau du jour';
  if (p.route === 'defi') return 'gagné avec ' + cerDefiTxt(p.defi, p.palier);
  return 'à toi depuis le début';
}
/* ═══════ LA CÉRÉMONIE ═══════ */
function ceremonie(o) {
  o = o || {};
  const mode = o.mode === 'defi' ? 'defi' : 'cadeau', six = mode === 'defi';
  const rang0 = mode === 'cadeau' ? cadeauRang() : 0, grand = mode === 'cadeau' && cadeauGrand();   // la semaine de cadeaux, avant d'ouvrir
  if (mode === 'cadeau' && !cadeauId()) { dire('Tu as ouvert tous les cadeaux. D’autres arrivent avec la prochaine mise à jour.', {humeur: 'curieuse', ms: 5200}); return; }
  if (mode === 'defi' && !(o.a && o.a.piece)) { if (o.a) ouvrirDefi(o.a); redessiner(); dire('Défi réussi.', {humeur: 'contente'}); return; }
  try { const ac = audio(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) {}     // réveille le son pendant le toucher

  const petit = !!(window.matchMedia && matchMedia('(max-height:700px)').matches);
  const tM = petit ? 124 : 166, tP = petit ? (six ? 124 : 132) : (six ? 170 : 180), tB = petit ? (six ? 120 : 128) : (six ? 160 : 190);
  let id = null, ids = [], phase = 'init', t0 = 0, sortie = null, avant = [], rappel = 0, vol = null;
  const D0 = six ? 1850 : 0;   // un défi commence par son annonce
  const T = six ? {sil: 60, eclat: 300, piece: 600, nom: 1250, vol: 2000, act: 3100} : {sil: 60, eclat: 300, piece: 600, nom: 1150, vol: 1500, act: 2250};
  const dd = six ? DEFI(o.a.defi) : null, nPal = six ? dd.paliers[o.a.palier] : 0;

  const html = `<div class="cer r-init${grand ? ' cer-grand' : ''}" data-mode="${mode}">
    <div class="cer-fond"></div>
    <button type="button" class="cer-x" aria-label="Fermer. Le cadeau reste dans ton cadre.">${ic('x')}</button>
    <div class="cer-stage">
      ${mode === 'cadeau' ? `<div class="cer-sem"><h2 class="cer-titre">${grand ? 'Le grand cadeau' : 'Le cadeau du jour'}</h2>${cerCal(rang0, grand)}</div>` : ''}
      ${six ? `<div class="cer-tete" aria-hidden="true"><p class="cer-def-l">Défi réussi</p><h2 class="cer-def-n">${esc(dd.nom)}</h2><div class="cer-nb"><div class="cer-nb-v"><span class="cer-nb-r"><b>${Math.max(0, nPal - 1)}</b><b>${nPal}</b></span></div><span class="cer-nb-u">${esc(dd.u[nPal > 1 ? 1 : 0])}</span></div></div>` : ''}
      <div class="cer-ctr" style="pointer-events:none"><svg class="cer-rayons" style="left:-230px;top:-230px" viewBox="-230 -230 460 460" aria-hidden="true">${cerRayons()}</svg></div><div class="cer-ctr cer-ctrb" style="pointer-events:none"><div class="cer-flash" style="left:-140px;top:-140px" aria-hidden="true"></div></div>
      ${`<button type="button" class="cer-boite cer-ctr" aria-label="${six ? 'Ouvrir la récompense' : 'Ouvrir le cadeau'}">${boiteSVG(tB, {deco: true, grand})}</button>
      ${grand ? '<div class="cer-trois"></div>' : ''}
      <div class="cer-piece cer-ctr" aria-hidden="true"></div>`}
      <div class="cer-texte" aria-live="polite"><h2 class="cer-nom"></h2><p class="cer-orig"></p>${six ? '' : '<p class="cer-cpt"></p>'}<div class="cer-prog" hidden><div class="cer-barre"><i></i></div><p></p></div></div>
    </div>
    <div class="cer-medi"><div class="cer-mw"></div></div>
    <div class="cer-bas"><div class="cer-dire"><div class="bulle cer-bulle" role="status"><span></span></div></div>
      <div class="cer-actions"></div></div></div>`;
  const el = plein(html, {cls: 'cer-p', onFerme: () => {
    document.removeEventListener('keydown', touche, true); clearTimeout(rappel);
    if (!sortie) { sortie = 'plus-tard'; redessiner(); if (o.onFin) o.onFin('plus-tard'); }   // fermé avant la fin : rien n'est perdu (la pièce est acquise au geste)
  }});
  el.setAttribute('aria-label', six ? 'Récompense de défi' : 'Cadeau du jour');
  const r = $('.cer', el), q = s => $(s, r), seq = (ms, fn) => plusTard(el, ms, fn), add = c => r.classList.add(c);
  const boite = q('.cer-boite'), svg = boite && $('svg', boite), pieceEl = q('.cer-piece'), mw = q('.cer-mw'), bulleEl = q('.cer-bulle');
  const anim = (n, kf, opt) => (REDUIT || !n || !n.animate) ? null : n.animate(kf, opt);

  /* Médi : toujours le tien, les yeux dirigés */
  const regard = g => { const s = $('svg.medi', mw); if (s) { if (g) s.setAttribute('data-g', g); else s.removeAttribute('data-g'); } };
  const medi = (liste, poke) => {
    mw.innerHTML = liste && liste.length ? mediAvec(liste, tM, {anim: 'blink'}) : monMedi(tM, {anim: 'blink'});
    const s = $('svg.medi', mw); cerYeux(s);
    if (poke && !REDUIT) { s.classList.add('poke'); seq(950, () => s.classList.remove('poke')); }
  };
  const regardDe = k => ({hat: 'haut', aura: 'haut', out: 'bas', dec: 'bas', acc: 'cote', col: 'ferme', mat: 'ferme'}[k] || '');
  const dit = (txt, vite) => {
    const sp = $('span', bulleEl);
    if (txt == null) { bulleEl.classList.remove('on'); return; }
    if (vite || !bulleEl.classList.contains('on')) { sp.textContent = txt; bulleEl.classList.add('on'); return; }
    bulleEl.classList.remove('on'); seq(150, () => { sp.textContent = txt; bulleEl.classList.add('on'); });
  };

  /* ce que la pièce acquise écrit à l'écran (appelé au geste, ou à l'ouverture d'un pack) */
  const acquis = choix => {
    id = mode === 'cadeau' ? ouvrirCadeau(choix) : ouvrirDefi(o.a); ids = id ? [id] : [];
    const p = id && piece(id); if (!p) return null;
    {
      const ph = pieceSeule(id, tP); pieceEl.innerHTML = ph + '<div class="cer-reflet"><i></i></div>';
      const m = cerMasque(ph), rf = $('.cer-reflet', pieceEl); rf.style.webkitMaskImage = m; rf.style.maskImage = m;
      q('.cer-nom').textContent = p.nom; q('.cer-orig').textContent = NOM_K[p.k] + ' · ' + cerRoute(p);
      if (!six) q('.cer-cpt').textContent = cerApres();
      if (six) { const pr = progres(o.a.defi), g = pr.fini ? null : piece(pr.gain);
        if (g) { const bl = q('.cer-prog'); bl.hidden = false; $('p', bl).textContent = pr.txt + ' pour ' + CER_ART[g.k] + ' ' + g.nom; $('i', bl).style.setProperty('--p', Math.min(1, pr.n / pr.cible)); } }
    }
    return id;
  };
  const phrase = () => (piece(id) && piece(id).mot) || 'Il te va bien.';

  /* sortie : « Le mettre », « Plus tard », « Voir ma collection » */
  const sors = action => {
    if (sortie || phase !== 'fin') return; sortie = action; $$('button', q('.cer-actions')).forEach(b => b.disabled = true);
    if (action === 'mis') avant = ids.map(i => { const p = piece(i), a = p ? idDe(p.k, E.medi[p.k]) : null; porter(i); return a; });
    fermerPlein();
    if (action === 'collection' && ECRANS.collection) aller('collection'); else redessiner();
    if (action === 'mis') { const anc = avant; dire('Ton Médi le porte.', {action: {txt: 'Annuler', fn: () => { anc.slice().reverse().forEach(a => a && porter(a)); redessiner(); }}}); }
    else if (action === 'plus-tard') dire('Il t’attend dans ta loge.');
    if (o.onFin) o.onFin(action);
  };
  const actions = vite => {
    add('r-act'); phase = 'fin'; dit(phrase(), vite);
    const a = q('.cer-actions');
    a.innerHTML = `<div class="cer-ligne"><button type="button" class="tmbtn tmbtn-or" data-a="mis">Le mettre</button><button type="button" class="tmbtn tmbtn-gris" data-a="plus-tard">Plus tard</button></div>`
      + '<button type="button" class="tmbtn tmbtn-vide" data-a="collection">Voir ma collection</button>';
    a.onclick = e => { const b = e.target.closest('[data-a]'); if (b) sors(b.dataset.a); };
    $('.tmbtn-or', a).focus({preventScroll: true});
  };
  /* la pièce est arrivée sur Médi (il s'écrase, saute, la porte) */
  const pose = poke => {
    add('r-pose'); if (vol) { vol.cancel(); vol = null; }
    medi([id], poke); const k = piece(id).k; regard(regardDe(k));
    if (k === 'col' || k === 'mat') seq(900, () => regard(''));
    if (poke) son('porter');
  };
  /* un toucher entre l'éclat et les actions : tout de suite à la fin, sans rejouer de son, 150 ms */
  const saute = () => {
    if (phase !== 'seq') return; phase = 'fin'; couper(el); clearTimeout(rappel);
    el.getAnimations({subtree: true}).forEach(a => a.cancel());
    add('r-skip'); ['r-appro', 'r-sil', 'r-eclat', 'r-piece', 'r-nom', 'r-coche', 'r-parti', 'r-roule', 'r-fin-intro'].forEach(add); r.classList.remove('r-choix');
    $$('.cer-it', r).forEach(i => i.classList.add('up'));
    pose(false); actions(true);
    plusTard(el, 260, () => r.classList.remove('r-skip'));
  };
  r.addEventListener('pointerdown', e => { if (phase === 'seq' && performance.now() - t0 > 300 && !e.target.closest('button')) saute(); });
  const ferme = () => { if (!sortie) fermerPlein(); };   // onFerme fait le reste : le cadeau reste dans le cadre
  q('.cer-x').onclick = ferme;
  function touche(e) {
    if (e.key !== 'Escape' || !el.isConnected) return; e.stopImmediatePropagation(); e.preventDefault();
    if (phase === 'seq') saute(); else if (phase === 'fin') sors('plus-tard'); else if (phase !== 'ouvre') ferme();
  }
  document.addEventListener('keydown', touche, true);
  el._retour = () => { if (phase === 'seq') saute(); else if (phase === 'fin') sors('plus-tard'); else if (phase !== 'ouvre') ferme(); };   // le retour du téléphone
  const volePiece = (nodeVol, apres) => {   // arc de 480 ms vers Médi ; le fantôme arrive exactement sur lui
    const s = $('svg.medi', mw), a = nodeVol.getBoundingClientRect(), b = s.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * .5 - (a.top + a.height / 2), sc = b.width / a.width;
    regard('haut');
    vol = anim(nodeVol, [{transform: 'none'}, {transform: `translate(${dx * .55}px,${dy * .4 - 80}px) scale(${(1 + sc) / 2})`, offset: .5}, {transform: `translate(${dx}px,${dy}px) scale(${sc})`}], {duration: 480, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards'});
    seq(470, apres);
  };

  {
    /* ═══ cadeau et défi : on touche la boîte, trois fois ═══ */
    const couv = $('.cer-couv', svg), yb = $('.cer-yb', svg);
    let coups = 0;
    /* la suite, une fois la pièce connue (d = décalage en ms) : elle monte seule, son nom, elle vole sur Médi, les boutons */
    const revele = d => {
      seq(d, () => {
        add('r-piece');
        anim(pieceEl, [{transform: 'translateY(26px) scale(.4)', opacity: 0}, {transform: 'scale(1.15)', opacity: 1, offset: .62}, {transform: 'none', opacity: 1}], {duration: 640, easing: 'cubic-bezier(.3,.9,.4,1)'});
      });
      seq(d + 520, () => anim($('.cer-reflet i', pieceEl), [{transform: 'skewX(-18deg) translateX(0)', opacity: .5}, {transform: 'skewX(-18deg) translateX(520%)', opacity: .5}], {duration: 520, easing: 'ease-in-out'}));
      seq(d + T.nom - T.piece, () => { add('r-nom'); add('r-coche'); if (mode === 'cadeau') son('cocher'); });
      seq(d + T.vol - T.piece, () => volePiece(pieceEl, () => pose(true)));
      seq(d + T.act - T.piece, () => actions(false));
    };
    /* le grand cadeau : trois pièces, on en choisit une */
    const trois = () => {
      const L = cadeauTrois(), box = q('.cer-trois'); if (!L.length) { ferme(); return; }
      box.innerHTML = L.map((i, n) => { const p = piece(i); return `<button type="button" class="cer-ch" data-id="${i}" style="--n:${n}"><span class="cer-chp">${pieceSeule(i, petit ? 70 : 84)}</span><b>${esc(p.nom)}</b><em>${esc(NOM_K[p.k])}</em></button>`; }).join('');
      add('r-choix'); phase = 'choix'; dit('Choisis ta pièce.');
      $$('.cer-ch', box).forEach((b, n) => anim(b, [{transform: 'translateY(30px) scale(.6)', opacity: 0}, {transform: 'scale(1.06)', opacity: 1, offset: .65}, {transform: 'none', opacity: 1}], {duration: 520, delay: n * 110, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'backwards'}));
      L.forEach((i, n) => seq(n * 110 + 60, () => son('harmo', n)));
      const b0 = $('.cer-ch', box); if (b0) b0.focus({preventScroll: true});
      box.onclick = e => {
        const b = e.target.closest('.cer-ch'); if (!b || phase !== 'choix') return;
        phase = 'seq'; t0 = performance.now(); r.classList.remove('r-choix');
        if (!acquis(b.dataset.id)) { ferme(); return; }                 // la pièce choisie est acquise ICI
        b.classList.add('on'); add('r-choisi'); son('porter'); dit(null);
        if (REDUIT) { saute(); return; }
        seq(380, () => add('r-parti'));
        revele(520);
      };
    };
    /* le troisième toucher : la boîte s'ouvre */
    const geste = () => {
      if (phase !== 'attente') return; clearTimeout(rappel); boite.disabled = true;
      if (grand) phase = 'ouvre';
      else { phase = 'seq'; t0 = performance.now(); if (!acquis()) { ferme(); return; } }   // la pièce est acquise ICI
      son('gratte');
      if (REDUIT) { ['r-appro', 'r-sil', 'r-eclat'].forEach(add); if (grand) trois(); else { ['r-piece', 'r-nom', 'r-coche', 'r-roule'].forEach(add); saute(); } return; }
      anim(boite, [{transform: 'none'}, {transform: 'translateY(6px) scale(1.08,.9)', offset: .35}, {transform: 'translateY(-14px) scale(.96,1.06)', offset: .7}, {transform: 'none'}], {duration: 300, easing: 'ease-out'});
      seq(T.sil, () => { add('r-sil'); regard('gros'); dit(null); });                      // le silence : tout se fige, il fait les gros yeux
      seq(T.eclat, () => {                                                                   // l'éclat : le couvercle s'envole
        add('r-eclat'); regard('haut'); son(six ? 'defi' : 'cadeau');
        anim(couv, [{transform: 'none', opacity: 1}, {transform: 'translate(-26px,-120px) rotate(-48deg)', opacity: 0}], {duration: 460, easing: 'cubic-bezier(.4,0,.8,.6)'});
        anim(q('.cer-flash'), [{transform: 'scale(.15)', opacity: .42}, {transform: 'scale(1.5)', opacity: 0}], {duration: 460, easing: CER_DOUX});
        anim(q('.cer-rayons'), [{transform: 'rotate(0deg) scale(.7)', opacity: 0}, {opacity: 1, offset: .12}, {opacity: .9, offset: .55}, {transform: 'rotate(30deg) scale(1.12)', opacity: 0}], {duration: 2300, easing: 'cubic-bezier(.2,.6,.4,1)'});
      });
      if (grand) seq(T.piece, trois); else revele(T.piece);
    };
    /* un toucher : la boîte s'écrase, saute, son couvercle se soulève un peu plus à chaque fois */
    const coup = () => {
      if (phase !== 'attente') return; clearTimeout(rappel);
      coups++;
      if (coups >= 3) { geste(); return; }
      const h = coups === 1 ? 1 : 1.7;
      son(coups === 1 ? 'toc' : 'tocFort'); regard('gros'); seq(420, () => { if (phase === 'attente') regard('haut'); });
      anim(boite, [{transform: 'none'}, {transform: `translateY(${4 * h}px) scale(${1 + .05 * h},${1 - .07 * h})`, offset: .28}, {transform: `translateY(${-12 * h}px) scale(${1 - .02 * h},${1 + .04 * h})`, offset: .6}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)'});
      anim(couv, [{transform: 'none'}, {transform: `translateY(${-7 * h}px) rotate(${-7 * h}deg)`, offset: .5}, {transform: 'translateY(1px) rotate(1deg)', offset: .85}, {transform: 'none'}], {duration: 460, easing: 'ease-out'});
      anim(yb, [{transform: 'none'}, {transform: 'scale(1.25,1.18)', offset: .4}, {transform: 'none'}], {duration: 420});
      dit(coups === 1 ? 'Encore.' : 'Une dernière fois.');
    };
    boite.addEventListener('click', coup);

    const approche = () => {
      add('r-appro'); son('toc');
      anim(boite, [{transform: 'translateY(-70px) scale(.5)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 600, easing: CER_POP});
      seq(120, () => anim(mw, [{transform: 'translateY(80px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, easing: CER_POP}));
      medi(null, false); regard('haut');
      seq(640, () => {                                                         // l'attente : une invitation, un seul rappel
        phase = 'attente'; add('r-att'); dit('Touche la boîte.'); boite.focus({preventScroll: true});
        const hop = () => anim(boite, [{transform: 'none'}, {transform: 'translateY(-9px) rotate(-3deg)', offset: .4}, {transform: 'translateY(0) rotate(2deg)', offset: .75}, {transform: 'none'}], {duration: 520, easing: 'ease-out'});
        rappel = setTimeout(() => { if (phase === 'attente' && el.isConnected && !coups) hop(); }, 2800);
      });
    };
    if (REDUIT) {   // une carte fixe : « Ouvrir », puis la pièce (ou les trois), le nom et les boutons
      ['r-appro', 'r-att', 'r-fixe'].forEach(add); phase = 'attente'; medi(null, false); dit(six ? 'Un objet t’attend.' : grand ? 'Le grand cadeau t’attend.' : 'Un cadeau t’attend.', true);
      const a = q('.cer-actions'); a.innerHTML = `<button type="button" class="tmbtn tmbtn-or">Ouvrir ${six ? 'la récompense' : 'le cadeau'}</button>`;
      a.querySelector('button').onclick = () => { a.innerHTML = ''; r.classList.remove('r-fixe'); geste(); };
    } else {
      if (six) { add('r-intro'); son('tic'); seq(750, () => { add('r-roule'); son('cocher'); }); seq(1650, () => add('r-fin-intro')); }
      seq(D0, approche);
    }
  }
  r.classList.remove('r-init');
  return el;
}

/* ── LE CHOIX DU MÉDI (maquette 60, préfixe dp) : tmChoixOpen(then) remplace l'ancien carrousel (mpPickOpen).
   Trois Médi tirés parmi MP_PRE (trois couleurs si possible), « D'autres » (jamais déjà vus, E.vus), « Les trois d'avant » (pile de 5).
   « C'est lui » / ✕ : le Médi du milieu, puis then() (le Profil) ; « Je l'habille moi-même » : la loge, qui mène ensuite au Profil.
   L'accueil de la maquette n'est pas porté : l'appli a déjà le sien (onbRender). ── */

const DP = {trio: [], cur: 1, pile: [], busy: false, step: 140, taille: 230, stageH: 260, arrive: true};
const DP_DIT = 'J’en ai sorti trois pour toi. Prends celui qui te ressemble.';
const DP_TOUS = Array.from({length: MP_PRE.length}, (_, i) => i);
const dpSt = ix => Object.assign({}, TM_ST0, MP_PRE[ix]);
const dpMel = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* compléter une sélection jusqu'à trois, en préférant des couleurs différentes */
function dpComplete(out, pool) {
  const cols = new Set(out.map(i => MP_PRE[i].col));
  dpMel(pool).forEach(i => { if (out.length < 3 && !out.includes(i) && !cols.has(MP_PRE[i].col)) { out.push(i); cols.add(MP_PRE[i].col); } });
  dpMel(pool).forEach(i => { if (out.length < 3 && !out.includes(i)) out.push(i); });
  return out;
}
/* le tirage : rend {trio, msg} ; E.vus est mis à jour */
function dpTire() {
  const avant = DP.trio.slice(); let msg = null, reste = DP_TOUS.filter(i => !E.vus.includes(i));
  if (!reste.length) { msg = 'Tu les as tous vus. Je les remélange.'; E.vus = []; reste = DP_TOUS.filter(i => !avant.includes(i)); }
  let trio = reste.length >= 3 ? dpComplete([], reste) : dpComplete(reste.slice(), DP_TOUS.filter(i => !avant.includes(i) && !reste.includes(i)));
  trio.forEach(i => { if (!E.vus.includes(i)) E.vus.push(i); });
  sauver(); return {trio, msg};
}

/* ══ choix ══ */
ECRANS.choix = {tab: false, rendu() {
  if (DP.trio.length !== 3) { const t = dpTire(); DP.trio = t.trio; DP.cur = 1; DP.pile = []; }
  return `<div class="tdp${REDUIT ? ' tdp-r' : ''}"><div class="tdp-haut"><h1>Choisis ton Médi</h1><button type="button" class="rond" data-a="x" aria-label="Fermer et garder celui du milieu">${ic('x')}</button></div>
    <div class="tdp-dit"><div class="medi-row">${mediSVG('contente', {size: 40, anim: 'breathe'})}<div class="bulle" id="tdp-dit">${DP_DIT}</div></div></div>
    <div class="tdp-mid"><div class="tdp-stage" role="group" aria-label="Trois Médi, glisse pour changer"></div>
      <div class="tdp-nom" id="tdp-nom" aria-live="polite"></div>
      <div class="tdp-pts" role="group" aria-label="Choisir un des trois"><i></i><i></i><i></i><i class="tdp-cour"></i><button type="button" data-p="0" aria-label="Premier Médi"></button><button type="button" data-p="1" aria-label="Deuxième Médi"></button><button type="button" data-p="2" aria-label="Troisième Médi"></button></div>
      <div class="tdp-vus" id="tdp-vus"></div></div>
    <div class="tdp-bas"><div class="tdp-ligne"><button type="button" class="tmbtn tmbtn-gris" data-a="autres">D’autres</button><button type="button" class="tmbtn tmbtn-or" data-a="lui">C’est lui</button></div>
      <div class="tdp-liens"><button type="button" class="tmbtn tmbtn-vide tdp-av" data-a="avant" hidden>‹ Les trois d’avant</button><button type="button" class="tmbtn tmbtn-vide" data-a="habille">Je l’habille moi-même</button></div></div></div>`;
}, apres(el) {
  const root = el.querySelector('.tdp'), stage = el.querySelector('.tdp-stage'); DP.busy = false; DP.root = root; DP.stage = stage;
  // taille du Médi du centre selon la hauteur disponible (corps ≈ 59 % de la largeur du SVG)
  const mid = el.querySelector('.tdp-mid'), W = el.clientWidth;
  DP.stageH = Math.max(176, Math.min(300, mid.clientHeight - 128)); DP.taille = Math.round(Math.min(256, W * .66, DP.stageH * .86)); DP.step = Math.round(Math.min(150, W * .38));
  stage.style.height = DP.stageH + 'px'; DP.hBas = Math.round(root.clientHeight);
  dpMonte(DP.arrive); DP.arrive = false;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a],[data-i],[data-p]'); if (!b || DP.busy || DP.noClick) return;
    if (b.dataset.i != null) { const i = +b.dataset.i; if (i === DP.cur) dpPoke(i); else dpCur(i); return; }
    if (b.dataset.p != null) { dpCur(+b.dataset.p); return; }
    ({autres: dpAutres, avant: dpAvant, lui: () => dpGarde('lui'), habille: () => dpGarde('habille'), x: () => dpGarde('x')})[b.dataset.a]();
  });
  dpGeste(stage);
}};

/* (re)construit les trois places ; chute si demandé */
function dpMonte(chute) {
  const stage = DP.stage; if (!stage) return;
  stage.className = 'tdp-stage';
  stage.innerHTML = DP.trio.map((ix, i) => `<button type="button" class="tdp-m" data-i="${i}" aria-label="${esc(nomMedi(dpSt(ix)))}" style="width:${DP.taille}px;height:${Math.round(DP.taille * 1.12)}px;margin-left:${-DP.taille / 2}px"><span class="tdp-in" style="--tdp-r:${[-17, 11, -9][i]}deg;--tdp-h:${-(DP.stageH + 90 + Math.round(DP.taille * .5))}px;--tdp-b:${DP.hBas}px;animation-delay:${i * 60}ms">${mpSVG(dpSt(ix), DP.taille, {})}</span><i class="tdp-omb" style="animation-delay:${i * 60}ms"></i></button>`).join('');
  $$('.tdp-in,.tdp-omb', stage).forEach(x => x.style.animationDelay = (x.closest('.tdp-m').dataset.i * 60) + 'ms');
  dpPose(0); dpInfo(true);
  if (chute) {
    stage.classList.add(REDUIT ? 'tdp-fondu' : 'tdp-tombe');
    if (!REDUIT) { sonDans('tocToc', 430); }
    sonDans('medi', REDUIT ? 80 : 820, DP.trio[DP.cur]);
    DP.busy = true; plusTard(stage, REDUIT ? 340 : 1080, () => { DP.busy = false; stage.classList.remove('tdp-tombe', 'tdp-fondu'); dpPoke(DP.cur); });
  }
}
/* place chaque Médi : x = (i - cur) × pas + doigt ; le centre est grand et net, les côtés à 60 %, pâles */
function dpPose(dx) {
  $$('.tdp-m', DP.stage).forEach((m, i) => {
    const x = (i - DP.cur) * DP.step + dx, a = Math.min(1, Math.abs(x) / DP.step), s = 1 - .4 * a;
    m.style.transform = `translateX(${x}px) scale(${s})`; m.style.opacity = (1 - .5 * a).toFixed(3); m.style.zIndex = a < .5 ? 3 : 2;
    const sv = m.querySelector('svg'); sv.classList.toggle('a-breathe', i === DP.cur);
    m.setAttribute('aria-current', i === DP.cur ? 'true' : 'false');
  });
}
/* le nom, les points, le compte, « les trois d'avant » */
function dpInfo(fort) {
  const n = $('#tdp-nom'), t = nomMedi(dpSt(DP.trio[DP.cur])).split(' · ');
  n.innerHTML = `<b>${esc(t[0])}</b><span>${esc(t[1] || '')}</span>`;
  n.classList.remove('tdp-nom-in'); void n.offsetWidth; n.classList.add('tdp-nom-in');
  $('.tdp-cour').style.transform = `translateX(${(DP.cur - 1) * 44}px)`;
  $('#tdp-vus').textContent = 'Tu en as vu ' + E.vus.length + ' sur ' + MP_PRE.length;
  $('.tdp-av').hidden = !DP.pile.length;
}
function dpPoke(i) { const s = $$('.tdp-m svg', DP.stage)[i]; if (!s) return; s.classList.remove('poke'); void s.getBoundingClientRect(); s.classList.add('poke'); clearTimeout(s._p); s._p = setTimeout(() => s.classList.remove('poke'), 920); }
/* un Médi arrive au centre : sa note, un petit saut */
function dpCur(i) {
  i = Math.max(0, Math.min(2, i)); if (i === DP.cur) { dpPose(0); return; }
  DP.cur = i; dpPose(0); dpInfo(); son('medi', DP.trio[i]); dpPoke(i);
}
/* glisser au doigt */
function dpGeste(stage) {
  let g = null;
  stage.addEventListener('pointerdown', e => { if (DP.busy || e.button) return; g = {x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, t: performance.now(), on: false}; });
  stage.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { g.on = true; try { stage.setPointerCapture(g.id); } catch (x) {} stage.classList.add('tdp-drag'); }
    if (!g.on) return;
    const lim = DP.step * 1.15, bord = (DP.cur === 0 && dx > 0) || (DP.cur === 2 && dx < 0);
    g.dx = Math.max(-lim, Math.min(lim, bord ? dx * .35 : dx)); g.raw = dx; dpPose(g.dx);
  });
  const fin = e => {
    if (!g || e.pointerId !== g.id) return; const o = g; g = null; stage.classList.remove('tdp-drag');
    if (!o.on) return; DP.noClick = true; setTimeout(() => DP.noClick = false, 60);
    const v = (o.raw || 0) / Math.max(1, performance.now() - o.t);
    const pas = (o.raw > DP.step * .3 || v > .5) ? -1 : (o.raw < -DP.step * .3 || v < -.5) ? 1 : 0;
    dpCur(DP.cur + pas);
  };
  stage.addEventListener('pointerup', fin); stage.addEventListener('pointercancel', fin);
}
document.addEventListener('keydown', e => {
  if (ECRAN !== 'choix' || DP.busy || $('.tm-plein')) return;
  if (e.key === 'ArrowLeft') dpCur(DP.cur - 1); else if (e.key === 'ArrowRight') dpCur(DP.cur + 1);
});

/* D'autres : les trois d'avant sortent, trois nouveaux tombent */
async function dpAutres() {
  if (DP.busy) return; DP.busy = true;
  const t = dpTire(); DP.pile.push(DP.trio); if (DP.pile.length > 5) DP.pile.shift();
  son('tic'); if (REDUIT) DP.stage.classList.add('tdp-fondu'); DP.stage.classList.add('tdp-sort');
  await attendre(REDUIT ? 260 : 210); if (ECRAN !== 'choix') return;
  DP.trio = t.trio; DP.cur = 1; DP.busy = false; dpBulle(t.msg || DP_DIT); dpMonte(true);
}
function dpAvant() {
  if (DP.busy || !DP.pile.length) return; DP.busy = true; if (REDUIT) DP.stage.classList.add('tdp-fondu'); DP.stage.classList.add('tdp-sort'); son('tic');
  attendre(REDUIT ? 260 : 210).then(() => { if (ECRAN !== 'choix') return; DP.trio = DP.pile.pop(); DP.cur = 1; DP.busy = false; dpBulle(DP_DIT); dpMonte(true); });
}
function dpBulle(txt) { const b = $('#tdp-dit'); if (!b || b.textContent === txt) return; b.classList.add('tdp-chg'); setTimeout(() => { b.textContent = txt; b.classList.remove('tdp-chg'); }, 180); }

/* choisir : le Médi du centre devient le Médi de l'utilisateur */
function dpEnregistre(ix) {
  const nouveau = E.premier;
  E.premier = false;
  if (nouveau) { E.cadeau = {ouvert: 0, id: 'hat:feutre', n: 0, trois: null}; E.arrivee = false; }   // rouvrir le choix plus tard ne rend pas de cadeau
  tmSetMedi(Object.assign({}, MP_PRE[ix], {mat: '', aura: 0, dec: ''}));
}
async function dpGarde(mode) {
  if (DP.busy) return; DP.busy = true; const ix = DP.trio[DP.cur];
  dpEnregistre(ix); DP.trio = [];
  const vite = mode === 'x';
  DP.root.classList.add('tdp-fini');
  if (!REDUIT) $$('.tdp-m', DP.stage).forEach((m, i) => { if (i !== DP.cur) { m.querySelector('.tdp-in').style.animationDelay = (i < DP.cur ? 0 : 70) + 'ms'; } });
  DP.stage.classList.add('tdp-part'); if (REDUIT) DP.stage.classList.add('tdp-fondu');
  $$('.tdp-m', DP.stage).forEach((m, i) => { if (i === DP.cur) m.querySelector('.tdp-in').style.animation = 'none'; });
  if (vite) dire('Je prends celui du milieu. Tu pourras en changer.', {humeur: 'contente'}); else son('garder');
  dpPoke(DP.cur);
  await attendre(vite ? 650 : 950);
  const then = DP.then; DP.then = null;
  if (mode === 'habille') { aller('loge', {depuisChoix: 1}, {racine: true}); return; }
  couchesEcran().forEach(x => fermeEcran(x));
  if (typeof then === 'function') then(); else allerProfil(null);
}


/* ── LE PROFIL (maquette 70, préfixe prf) : le haut du Profil de l'appli (pfRender) devient le cadre de ton Médi ;
   Mes défis et Ma collection sont des couches plein écran. Le bas du Profil (Mes 4 morceaux, Épinglées, onglets) reste celui de l'appli. ── */
let PRF_ARR = false, PRF_P = null;   // vrai juste après allerProfil() : on « arrive » sur le Profil (et pas seulement redessiné)
let PRF_OUV = null;                  // la ligne ouverte de la collection (une seule à la fois)
const prfPl = (n, un, pl) => n + ' ' + (n > 1 ? pl : un);
const prfBadges = () => Object.keys(E.paliers).length;
const prfLoge = p => aller('loge', p);

// aller au Profil de l'appli (vue « plus ») en y « arrivant »
function allerProfil(p) {
  PRF_ARR = true; PRF_P = p || null;
  if (typeof curView !== 'undefined' && curView === 'plus') renderPlus(); else go('plus');
}
// le Profil affiché se met à jour (après un look, un cadeau, une pièce)
function profilMaj() { if (typeof curView !== 'undefined' && curView === 'plus' && !PF.raw) renderPlus(); }

// le point orange sur l'onglet Profil tant qu'une boîte attend
function prfPoint() {
  const n = E && !E.premier ? boites().length : 0;
  ['tb-plus', 'nl-plus'].forEach(id => {
    const b = document.getElementById(id); if (!b) return; let d = b.querySelector('.tprf-pt');
    if (n && !d) { d = document.createElement('b'); d.className = 'tprf-pt'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', n > 1 ? n + ' boîtes t’attendent' : 'Une boîte t’attend'); b.appendChild(d); }
    else if (!n && d) d.remove();
  });
}

/* ── la boîte qui attend dans le cadre ── */
function prfBoiteHTML() {
  const L = boites(); if (!L.length) return '';
  return `<button type="button" class="tprf-boite" aria-label="${L.length > 1 ? L.length + ' boîtes t’attendent : ouvrir la première' : 'Une boîte t’attend : l’ouvrir'}"><span class="bx">${boiteSVG(40, {})}</span>${L.length > 1 ? `<em>${L.length}</em>` : ''}</button>`;
}
function prfBoite() { const b = boites()[0]; if (b) ceremonie(b.t === 'cadeau' ? {mode: 'cadeau'} : {mode: 'defi', a: b}); }
// toucher le cadre : Médi s'écrase, se redresse, puis la loge s'ouvre
let PRF_PORTE = 0;
function prfCadre(cadre) {
  if (PRF_PORTE) return; PRF_PORTE = 1; setTimeout(() => PRF_PORTE = 0, 700);
  son('toc'); const m = $('.pl-medi svg', cadre);
  if (m && !REDUIT) { m.classList.remove('poke'); void m.getBoundingClientRect(); m.classList.add('poke'); plusTard(cadre, 420, () => prfLoge()); }
  else prfLoge();
}

/* ── le haut du Profil ── */
function prfStats() {
  const f = sheets.length, p = sheets.reduce((a, s) => a + (s.media || []).filter(m => /video|audio/.test(m.type || m.kind || '') || m.mediaId).length, 0);
  return `<span>${prfPl(f, 'fiche', 'fiches')}</span> · <span>${prfPl(p, 'prise', 'prises')}</span> · <span>${prfPl(prfBadges(), 'badge', 'badges')}</span>`;
}
function prfHaut() {
  const P = pfGet(), boite = prfBoiteHTML(), scene = E.cadre === 'scene', lbl = 'Ouvrir la loge de ton Médi';
  const id = `<div class="tprf-id${scene ? ' tprf-id-sc' : ''}"><h1 class="tprf-nom${P.n ? '' : ' ph'}">${esc(P.n || 'Ton nom')}</h1>
      <p class="tprf-phrase${P.bio ? '' : ' ph'}"><span>${esc(P.bio || 'Une phrase sur toi et ta guitare')}</span><button type="button" class="tprf-stylo" aria-label="Modifier ma phrase">${ic('stylo')}</button></p>
      <p class="tprf-cpt">${prfStats()}</p></div>`;
  const molette = `<button type="button" class="tprf-molette" aria-label="Réglages"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC.molette}</svg></button>`;
  const c = compte();
  const ligne = `<button type="button" class="tprf-col"><b>Ma collection<span> · ${c.a} sur ${c.sur}</span></b>${ic('suite')}</button>`;
  const past = `<div class="tprf-past"><div class="tprf-jours"><b>${E.cpt.jours}</b> ${E.cpt.jours > 1 ? 'jours joués' : 'jour joué'}</div><button type="button" class="tprf-defis">Mes défis ${ic('suite')}</button></div>`;
  const demain = !boites().length && (E.cadeau.ouvert >= E.jour || !stockCadeau().length) ? `<p class="tprf-demain">${stockCadeau().length ? 'Demain, un nouveau cadeau.' : 'Tu as trouvé tous les cadeaux.'}</p>` : '';
  if (scene) return `<div class="tprf-cadre tprf-scene" role="button" tabindex="0" aria-label="${lbl}">${plateau(E.medi, {h: 236, taille: 184, anim: 'blink', plus:
      `<span class="tprf-sc-nom">${esc(nomMedi())}</span><span class="tprf-sc-loge">La loge ${ic('suite')}</span>${molette}${boite}`})}</div>${id}${ligne}${past}${demain}`;
  return `<div class="tprf-cadre tprf-carte" role="button" tabindex="0" aria-label="${lbl}"><div class="tprf-cd">${plateau(E.medi, {h: 128, taille: 124, anim: 'blink', plus: boite})}</div>${id}${molette}</div>${ligne}${past}${demain}`;
}
// la phrase se modifie sur place (comme pfEdit de l'appli)
function prfPhrase(root) {
  const b = $('.tprf-phrase', root); if (!b) return;
  const P = pfGet(), inp = document.createElement('input');
  inp.className = 'tprf-in'; inp.value = P.bio || ''; inp.maxLength = 80; inp.placeholder = 'Une phrase sur toi et ta guitare'; inp.setAttribute('aria-label', inp.placeholder); inp.enterKeyHint = 'done';
  const fin = () => { const Q = pfGet(); Q.bio = inp.value.trim(); LS.set('gms_prof', Q); renderPlus(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { inp.value = P.bio || ''; inp.blur(); } });
  inp.addEventListener('blur', fin); inp.addEventListener('click', e => e.stopPropagation());
  b.replaceWith(inp); inp.focus();
}
function prfBind(root) {
  const arr = PRF_ARR, p = PRF_P; PRF_ARR = false; PRF_P = null;
  const cadre = $('.tprf-cadre', root);
  cadre.addEventListener('click', ev => {
    if (ev.target.closest('.tprf-boite')) { prfBoite(); return; }
    if (ev.target.closest('.tprf-stylo')) { prfPhrase(root); return; }
    if (ev.target.closest('.tprf-molette')) { pfSettings(); return; }
    if (ev.target.closest('.tprf-id,input')) return;
    prfCadre(cadre);
  });
  cadre.addEventListener('keydown', ev => { if (ev.target === cadre && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); prfCadre(cadre); } });
  $('.tprf-col', root).addEventListener('click', () => aller('collection'));
  $('.tprf-defis', root).addEventListener('click', () => aller('defis'));
  prfPoint();
  if (arr && $('.tprf-boite', root)) {                                  // à l'arrivée : la boîte se balance une fois, Médi la regarde une seconde
    cadre.classList.add('arrive');
    plusTard(root, 500, () => { cadre.classList.add('regarde'); plusTard(root, 1700, () => cadre.classList.remove('regarde')); });
  }
  // la première arrivée après le choix (« C'est lui », ✕ ou la loge) : une seule fois
  if (!E.arrivee && cadeauPret()) { E.arrivee = true; sauver(); plusTard(root, 700, () => dire('C’est ton Médi. Un premier cadeau t’attend : touche la boîte.', {ms: 5200})); }
}

/* ═════════ MES DÉFIS ═════════ */
function prfTop(titre) { return `<div class="tprf-top"><button type="button" class="rond tprf-ret" aria-label="Retour">${ic('retour')}</button><h1>${titre}</h1></div>`; }
ECRANS.defis = {
  rendu() {
    return `<div class="tprf">${prfTop('Mes défis')}<div class="tprf-bulle">${mediBulle('contente', 'Je compte seulement ce que tu joues vraiment.', {size: 48})}</div>`
      + DEFIS.map(d => {
        const pr = progres(d.id), att = E.attente.filter(a => a.defi === d.id), gain = !pr.fini && pr.gain ? pr.gain : null, cible = gain || (att[0] && att[0].piece);
        const fin = pr.fini ? (d.paliers.length > 1 ? 'Les ' + (d.paliers.length === 3 ? 'trois' : d.paliers.length) + ' paliers sont à toi.' : 'Ta récompense est à toi.') : pr.txt;
        const corps = `<div><h3>${esc(d.nom)}</h3><p>${esc(d.quoi)}</p><div class="tprf-barre" aria-hidden="true"><i style="transform:scaleX(${pr.fini ? 1 : Math.max(.03, pr.n / pr.cible)})"></i></div><p class="tprf-txt">${esc(fin)}</p>`
          + (att.length ? '<p class="tprf-aouvrir"><i></i>À ouvrir dans ton profil</p>' : '') + '</div>'
          + (gain ? `<span class="tprf-vg" aria-hidden="true">${vignette(gain, 60)}</span>` : '');
        return cible ? `<button type="button" class="tprf-defi" data-p="${cible}" aria-label="${esc(d.nom)} : ${esc(fin)}">${corps}</button>` : `<div class="tprf-defi">${corps}</div>`;
      }).join('') + '</div>';
  },
  apres(el) {
    $('.tprf-ret', el).addEventListener('click', () => retour());
    $$('.tprf-defi[data-p]', el).forEach(b => b.addEventListener('click', () => { const p = piece(b.dataset.p); prfLoge({k: p.k, id: p.id}); }));
  }
};

/* ═════════ MA COLLECTION ═════════ */
const PRF_LIG = [{k: 'defi', nom: 'À gagner'}, {k: 'cadeau', nom: 'Dans le cadeau du jour'}];
function prfPieceHTML(p) {
  const a = possede(p.id), r = routeCourte(p.id);
  return `<button type="button" class="tprf-pc${a ? '' : ' ferme'}${estNeuf(p.id) ? ' neuf' : ''}" data-p="${p.id}" aria-label="${esc(p.nom)}${a ? '' : ' (fermée)'}${r ? ', ' + esc(r) : ''}"><span class="tprf-vg" aria-hidden="true">${vignette(p.id, 62)}</span><b>${esc(p.nom)}</b>${r ? `<small>${esc(r)}</small>` : ''}</button>`;
}
function prfLigneHTML(L) {
  const ORD = ['hat', 'out', 'acc', 'mat', 'eye', 'dec', 'aura'], c = compteRoute(L.k);
  const ps = PIECES.filter(p => !p.rien && p.route === L.k && !cachee(p)).sort((a, b) => ORD.indexOf(a.k) - ORD.indexOf(b.k)); let k = null, h = '';
  ps.forEach(p => { if (p.k !== k) { k = p.k; h += `<div class="tprf-kt">${NOM_K[k] || k}</div>`; } h += prfPieceHTML(p); });
  return `<div class="tprf-lig${PRF_OUV === L.k ? ' ouv' : ''}" data-k="${L.k}"><button type="button" aria-expanded="${PRF_OUV === L.k}"><b>${L.nom}</b><em>${c.a} sur ${c.sur}</em>${ic('bas')}<div class="tprf-barre" aria-hidden="true"><i style="transform:scaleX(${c.sur ? Math.max(.03, c.a / c.sur) : 0})"></i></div></button><div class="tprf-corps"><div class="tprf-pcs">${h}</div></div></div>`;
}
ECRANS.collection = {
  rendu() {
    const c = compte(), der = Object.keys(E.inv).filter(id => piece(id) && E.inv[id].j > 0).reverse().sort((a, b) => E.inv[b].j - E.inv[a].j);
    return `<div class="tprf">${prfTop('Ma collection')}<p class="tprf-grand"><b>${c.a}</b> sur ${c.sur} pièces à trouver</p>
      <p class="tprf-note">Les couleurs et ta garde-robe de départ ne comptent pas : elles t’attendent dans <button type="button" class="tprf-lien">la loge</button>.</p>
      <div class="tprf-bulle">${mediBulle('curieuse', 'Chaque pièce n’a qu’une route.', {size: 48})}</div>
      ${PRF_LIG.map(prfLigneHTML).join('')}
      <div class="tprf-h2"><h2>Tes dernières pièces</h2></div>
      ${der.length ? der.map(id => `<button type="button" class="tprf-der" data-p="${id}"><span class="tprf-vg" aria-hidden="true">${vignette(id, 52)}</span><div><b>${esc(piece(id).nom)}</b><span>${esc(origineTxt(id))}</span></div></button>`).join('') : '<p class="tprf-vide">Pas encore de pièce gagnée. La première arrive vite.</p>'}</div>`;
  },
  apres(el) {
    $('.tprf-ret', el).addEventListener('click', () => retour());
    $('.tprf-lien', el).addEventListener('click', () => prfLoge());
    $$('.tprf-lig > button', el).forEach(b => b.addEventListener('click', () => {
      const L = b.parentNode, k = L.dataset.k, ouvrir = PRF_OUV !== k; PRF_OUV = ouvrir ? k : null; son('tic');
      $$('.tprf-lig', el).forEach(x => { const o = x === L && ouvrir; x.classList.toggle('ouv', o); x.firstElementChild.setAttribute('aria-expanded', o); });
      if (ouvrir) plusTard(el, 40, () => { const r = L.getBoundingClientRect(), v = el.getBoundingClientRect(); if (r.top < v.top + 8) el.scrollTop += r.top - v.top - 8; });
    }));
    $$('[data-p]', el).forEach(b => b.addEventListener('click', () => { const p = piece(b.dataset.p); prfLoge({k: p.k, id: p.id}); }));
  }
};
/* ── LA LOGE (maquette 80, préfixe lg) : l'habillage de ton Médi. Porter une pièce à toi = enregistré tout de suite ;
   une pièce fermée = ESSAI (rien ne se couvre, sa route dans la bulle sous le plateau). Retour du téléphone = d'abord enlever l'essai.
   Ouverture : aller('loge', {k, id}) → bon onglet, tuile visible, essai si fermée. Les packs de la maquette ne sont pas portés. ── */
const LG_ONG = [
  {id: 'corps', nom: 'Corps', slots: [['col', 'Couleurs'], ['mat', 'Matières'], ['mot', 'Motifs']], bulle: 'Ta couleur, c’est la première chose qu’on voit de toi.'},
  {id: 'yeux', nom: 'Yeux', slots: [['eye', 'Yeux']], bulle: 'Tout passe par les yeux, je n’ai pas de bouche.', ey: 0},
  {id: 'hat', nom: 'Chapeau', slots: [['hat', 'Chapeau']], bulle: 'Un chapeau change tout, mais pas toi.', ey: -7},
  {id: 'out', nom: 'Tenue', slots: [['out', 'Tenue']], bulle: 'Une tenue pour les jours de scène.', ey: 7},
  {id: 'acc', nom: 'Objet', slots: [['acc', 'Objet']], bulle: 'Un petit objet, ça se voit de loin.'},
  {id: 'scene', nom: 'Scène', slots: [['dec', 'Décors']], bulle: 'Un décor, et il vit dans ton profil.'},
  {id: 'aura', nom: 'Aura', slots: [['aura', 'Auras']], bulle: 'Une aura, ça se gagne en jouant.'}
];
const LG_K = {col: 'corps', mat: 'corps', mot: 'corps', eye: 'yeux', hat: 'hat', out: 'out', acc: 'acc', dec: 'scene', aura: 'aura'};
const LG_GRP = [['defi', 'À gagner'], ['cadeau', 'Dans le cadeau du jour']];
const LG_TOUS = ['col', 'mat', 'mot', 'eye', 'hat', 'out', 'acc', 'dec', 'aura'];
let LG = {p: null, tab: 'corps', essai: null, sy: 0};

const lgOng = () => LG_ONG.find(o => o.id === LG.tab) || LG_ONG[0];
const lgSt = () => LG.essai ? stAvec(E.medi, [LG.essai]) : Object.assign({}, TM_ST0, E.medi);
const lgMin = s => s.charAt(0).toLowerCase() + s.slice(1);
const lgPl = (n, un, plus) => n + ' ' + (n > 1 ? plus : un);

/* ── la bulle sous le plateau : conseil de l'onglet, ou (pendant un essai) « Nom · sa route » + une action ── */
function lgRouteTxt(p) {
  if (p.route === 'defi') { const d = DEFI(p.defi), n = Math.min(E.cpt[p.defi] || 0, d.paliers[p.palier]); return `à gagner : ${n} sur ${esc(seuil(d, p.palier))}`; }
  if (p.route === 'cadeau') return `dans le cadeau du jour, encore ${lgPl(stockCadeau().length, 'pièce', 'pièces')} à trouver`;
  return '';
}
function lgBulleHTML() {
  const p = LG.essai && piece(LG.essai);
  if (!p) return lgOng().bulle;
  const act = p.route === 'defi' ? '<button type="button" class="tmbtn tmbtn-or tlg-ba" data-act="defis">Voir le défi</button>' : '';
  return `<span class="tlg-bt"><b>${esc(p.nom)}</b> · ${lgRouteTxt(p)}</span>${act}`;
}
function lgBulle() {
  const r = lgRoot(); if (!r) return; const b = $('.tlg-bulle', r);
  b.classList.toggle('es', !!LG.essai); b.innerHTML = lgBulleHTML();
}

function lgInit(p) {
  LG = {p, tab: 'corps', essai: null, sy: 0};
  if (p && p.k && LG_K[p.k]) LG.tab = LG_K[p.k];
  const q = p && p.id && piece(p.id);
  if (q) { LG.tab = LG_K[q.k] || LG.tab; if (!possede(q.id)) LG.essai = q.id; }
}

/* ── les tuiles ── */
function lgTuile(id) {
  const p = piece(id), ferme = !possede(id), on = porte(id) && !LG.essai || false, neuf = !ferme && estNeuf(id), essai = LG.essai === id;
  const portee = porte(id) && !LG.essai, r = routeCourte(id);
  return `<button type="button" class="tlg-t${portee ? ' on' : ''}${ferme ? ' ferme' : ''}${essai ? ' essai' : ''}${neuf ? ' neuf' : ''}" data-id="${id}" aria-pressed="${portee}" aria-label="${esc(p.nom)}${r ? ', ' + esc(r) : ''}">`
    + `<span class="tlg-v">${vignette(id, 64)}</span><b class="tlg-n">${esc(p.nom)}</b><span class="tlg-r">${esc(r) || '&nbsp;'}</span></button>`;
}
function lgSlot(k, titre, avecTitre) {
  const ps = pieces(k), mien = ps.filter(p => possede(p.id)), clos = ps.filter(p => !possede(p.id));
  const tete = mien.filter(p => p.rien), por = mien.filter(p => !p.rien && porte(p.id)), reste = mien.filter(p => !p.rien && !porte(p.id));
  let h = (avecTitre ? `<h3 class="tlg-st">${esc(titre)}</h3>` : '') + `<div class="tlg-g">${[].concat(tete, por, reste).map(p => lgTuile(p.id)).join('')}</div>`;
  LG_GRP.forEach(([r, nom]) => { const L = clos.filter(p => p.route === r); if (L.length) h += `<h4 class="tlg-gt">${nom}</h4><div class="tlg-g">${L.map(p => lgTuile(p.id)).join('')}</div>`; });
  return `<section class="tlg-sec">${h}</section>`;
}
const lgListeHTML = () => { const o = lgOng(); return o.slots.map(s => lgSlot(s[0], s[1], o.slots.length > 1)).join(''); };
const lgNeufDans = o => o.slots.some(s => pieces(s[0]).some(p => possede(p.id) && estNeuf(p.id)));
const lgOngletsHTML = () => LG_ONG.map(o => `<button type="button" role="tab" class="tlg-o${o.id === LG.tab ? ' on' : ''}" data-onglet="${o.id}" aria-selected="${o.id === LG.tab}"><span>${o.nom}${lgNeufDans(o) ? '<i class="tlg-pt" aria-label="Nouveau"></i>' : ''}</span></button>`).join('');

/* ── l'écran ── */
ECRANS.loge = {
  rendu(p) {
    if (LG.p !== p) lgInit(p);
    if (LG.essai && possede(LG.essai)) LG.essai = null;           // acheté entre-temps : plus un essai
    const c = compte();
    return `<div class="tlg" style="--ey:${lgOng().ey || 0}px">
      <header class="tlg-haut"><button type="button" class="tlg-col" data-act="collection" aria-label="Ma collection : ${c.a} pièces à trouver sur ${c.sur}"><span>Collection · ${c.a} sur ${c.sur}</span>${ic('suite')}</button><h1>La loge</h1><button type="button" class="rond tlg-x" data-act="ferme" aria-label="Fermer">${ic('x')}</button></header>
      <div class="tlg-pl">${plateau(lgSt(), {h: 176, taille: 172, anim: '', essai: !!LG.essai})}</div>
      <p class="bulle tlg-bulle${LG.essai ? ' es' : ''}" aria-live="polite">${lgBulleHTML()}</p>
      <div class="tlg-onglets" role="tablist" aria-label="Ce que Médi porte">${lgOngletsHTML()}</div>
      <div class="tlg-liste" tabindex="-1">${lgListeHTML()}</div>
      <footer class="tlg-pied"><button type="button" class="tmbtn tmbtn-gris" data-act="hasard">Au hasard</button><button type="button" class="tmbtn tmbtn-or" data-act="termine">Terminé</button></footer>
    </div>`;
  },
  retour() { if (LG.essai && lgRoot()) { lgFinEssai(); return true; } if (LG.p && LG.p.depuisChoix) { LG.essai = null; taire(); lgSort(); return true; } return false; },
  apres(v, p) {
    const root = $('.tlg', v), liste = $('.tlg-liste', root);
    liste.addEventListener('scroll', () => { LG.sy = liste.scrollTop; }, {passive: true});
    root.addEventListener('click', e => {
      const o = e.target.closest('[data-onglet]'); if (o) { lgOnglet(o.dataset.onglet); return; }
      const t = e.target.closest('.tlg-t'); if (t) { lgToucheTuile(t.dataset.id); return; }
      const a = e.target.closest('[data-act]'); if (a) lgAct(a.dataset.act, a.dataset.v);
    });
    if (p && p.id && piece(p.id)) plusTard(root, 60, () => lgMontre(p.id));
    else liste.scrollTop = LG.sy;
  }
};

/* ── mises à jour ciblées (le défilement de la liste ne bouge pas) ── */
const lgRoot = () => $('#tm-loge .tlg');
function lgPlateau(geste) {
  const r = lgRoot(); if (!r) return;
  const z = $('.tlg-pl', r); z.innerHTML = plateau(lgSt(), {h: 176, taille: 172, anim: '', essai: !!LG.essai});
  r.style.setProperty('--ey', (lgOng().ey || 0) + 'px');
  const m = $('svg.medi', z); if (m && geste && !REDUIT) { m.classList.add(geste); setTimeout(() => m.classList.remove(geste), 900); }
}
function lgListe() {
  const r = lgRoot(); if (!r) return; const l = $('.tlg-liste', r), y = l.scrollTop;
  l.innerHTML = lgListeHTML(); l.scrollTop = y; $('.tlg-onglets', r).innerHTML = lgOngletsHTML();
  const c = compte(); $('.tlg-col span', r).textContent = 'Collection · ' + c.a + ' sur ' + c.sur;
}
function lgOnglet(id) {
  if (id === LG.tab) return; LG.tab = id; son('tic'); LG.essai = null;
  const r = lgRoot(); lgBulle(); $('.tlg-liste', r).scrollTop = 0; LG.sy = 0;
  lgListe(); lgPlateau();
}
function lgToucheTuile(id) {
  const p = piece(id); if (!p) return;
  if (possede(id)) {
    const etait = LG.essai; LG.essai = null;
    if (porte(id) && !etait) return;                       // déjà portée : rien à faire
    porter(id); son('porter'); lgListe(); lgPlateau('tlg-hop'); lgBulle();
  } else {
    if (LG.essai === id) { lgFinEssai(); return; }          // retoucher la tuile essayée = l'enlever
    LG.essai = id; son('essayer'); lgListe(); lgPlateau('tlg-hop'); lgBulle(); lgMontre(id);
  }
}
function lgFinEssai(muet) { if (!LG.essai) return; LG.essai = null; if (!muet) son('retirer'); lgListe(); lgPlateau(); lgBulle(); }
// la tuile visible dans la liste
function lgMontre(id) {
  const r = lgRoot(); if (!r) return; const l = $('.tlg-liste', r), t = $(`.tlg-t[data-id="${CSS.escape(id)}"]`, l); if (!t) return;
  const L = l.getBoundingClientRect(), T = t.getBoundingClientRect(), bas = L.bottom - 12;
  if (T.bottom > bas) l.scrollTop += T.bottom - bas; else if (T.top < L.top + 4) l.scrollTop -= L.top + 4 - T.top;
  LG.sy = l.scrollTop;
}

/* ── les gestes ── */
function lgAct(a, v) {
  if (a === 'ferme') { LG.essai = null; taire(); lgSort(); }
  else if (a === 'collection') { LG.essai = null; aller('collection'); }
  else if (a === 'defis') { LG.essai = null; aller('defis'); }
  else if (a === 'hasard') lgHasard();
  else if (a === 'termine') lgTermine();
}
const lgSort = () => { if (LG.p && LG.p.depuisChoix) { couchesEcran().forEach(x => fermeEcran(x)); allerProfil(null); } else retour(); };
function lgTermine() {
  const p = LG.essai && piece(LG.essai); LG.essai = null;
  taire(); lgSort();
  if (p) dire(p.id === 'hat:feutre' ? 'Le Feutre se garde une fois à toi. Ton Médi garde l’autre.'
    : p.route === 'defi' ? `« ${esc(p.nom)} » se gagne avec un défi. Ton Médi garde son look.`
    : `« ${esc(p.nom)} » se garde une fois à toi. Ton Médi garde l’autre.`, {humeur: 'curieuse', ms: 4200});
}
// un look tiré uniquement dans ce que tu as ; Annuler rend le look d'avant
function lgHasard() {
  LG.essai = null; const avant = Object.assign({}, E.medi), st = Object.assign({}, E.medi);
  LG_TOUS.forEach(k => { const L = pieces(k).filter(p => possede(p.id)); if (L.length) { const q = L[Math.floor(Math.random() * L.length)]; st[q.k] = q.v; delete E.neuf[q.id]; } });
  tmSetMedi(st); son('porter'); lgListe(); lgPlateau('tlg-tourne'); lgBulle();
  dire('C’est tiré au sort.', {humeur: 'curieuse', action: {txt: 'Annuler', fn() {
    tmSetMedi(avant);
    if (lgRoot()) { lgListe(); lgPlateau('tlg-hop'); lgBulle(); }
  }}});
}

/* ── « OÙ VIT TON MÉDI » (maquette 85, préfixe ov) : Médi orange (mediSVG) parle et fait, jamais habillé ; ton Médi te représente.
   Aucune donnée inventée. La vue « Mon compte » seulement si tu es connecté. ── */
const ov = {
  nom: () => pfGet().n || 'Toi',
  // l'onglet du bas, dessiné comme celui de l'appli (Profil allumé, ton Médi à la place de l'icône)
  tab() {
    const t = (nom, svg) => `<span class="tov-tb">${svg}<span>${nom}</span></span>`;
    return t('Découvrir', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.5"/><ellipse cx="12" cy="12" rx="10.5" ry="3.6" transform="rotate(-20 12 12)"/></svg>')
      + t('Fiches', '<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v12a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z"/><path d="M15 3v4h4"/></svg>')
      + '<span class="tov-tb tov-cr"><span class="carre"></span><span>Créer</span></span>'
      + t('Coffre', '<svg viewBox="0 0 24 24"><path d="M4 11V8a3 3 0 013-3h10a3 3 0 013 3v3"/><rect x="4" y="11" width="16" height="8" rx="1.5"/></svg>')
      + `<span class="tov-tb on"><i style="display:block;height:27px">${monMedi(26, {})}</i><span>Profil</span></span>`;
  },
  rond: (svg, s) => `<span class="tov-rond" style="width:${s}px;height:${s}px">${svg}</span>`,
  // le professeur : Médi orange + lunettes rondes grises (dans le repère du dessin, penchées avec lui)
  prof() {
    const s = mediSVG('neutre', {size: 56, anim: 'none'}), v = '<g fill="none" style="stroke:var(--ink)" stroke-width="8" stroke-linecap="round"><circle cx="80" cy="86" r="27"/><circle cx="136" cy="86" r="27"/><path d="M107 84q1-5 2 0"/></g>';
    const i = s.lastIndexOf('</g></g></svg>'); return s.slice(0, i) + v + s.slice(i);
  }
};

/* ── les six vues « Ton Médi te représente » ── */
function ovVuesMoi() {
  const c = compte(), boitePiece = pieceSeule('hat:feutre', 62);
  return [
    {t: 'L’onglet Profil', large: 1, img: `<div class="tov-tab" aria-hidden="true">${ov.tab()}</div>`},
    {t: 'Le cadre du Profil', large: 1, img: `<div class="tov-cadre" aria-hidden="true"><div class="tov-cd">${plateau(E.medi, {h: 104, taille: 100, anim: 'none'})}</div><div class="tov-id"><b>${esc(ov.nom())}</b><span>Ma collection · ${c.a} sur ${c.sur}</span></div></div>`},
    {t: 'La fête d’un défi', img: `<div class="tov-fete" aria-hidden="true"><i class="tov-piece">${boitePiece}</i>${monMedi(78, {})}<span class="tov-bout">Le mettre</span></div>`},
    {t: 'Ta vidéo partagée', img: `<div class="tov-video" aria-hidden="true"><div class="tov-v9"><div class="tov-poch">${mediSVG('neutre', {size: 34, anim: 'none'})}</div><b>Em</b><div class="tov-sig">${monMedi(18, {})}<span>Guitar Memory</span></div></div></div>`},
    {t: 'À côté de ta version, dans Découvrir', large: 1, img: `<div class="tov-vers" aria-hidden="true">
        <div class="tov-vc"><span class="tov-av">${ov.rond(mediSVG('neutre', {size: 30, anim: 'none'}), 30)}<i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></span><div><em><b>Médi</b><u>Officiel</u></em><span>Wonderwall</span></div></div>
        <div class="tov-vc"><span class="tov-av">${ov.rond(monMedi(34, {}), 30)}</span><div><em><b>Toi</b><small>ta version</small></em><span>Wonderwall</span></div></div></div>`},
    typeof sbUser === 'function' && sbUser() ? {t: 'La ligne « Mon compte »', large: 1, img: `<div class="tov-compte" aria-hidden="true">${ov.rond(monMedi(40, {}), 44)}<div><b>Mon compte</b><span>Connecté</span></div>${ic('suite')}</div>`} : null
  ].filter(Boolean);
}
/* ── les six vues « Médi fait le travail » ── */
function ovVuesMedi() {
  const m = (e, s) => mediSVG(e, {size: s, anim: 'none'});
  return [
    {t: 'Une bulle', img: `<div class="tov-bl" aria-hidden="true">${m('curieuse', 30)}<p>Je te montre.</p></div>`},
    {t: 'Le ▶ du lecteur', img: `<div class="tov-lec" aria-hidden="true"><div class="tov-on"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="tov-pl">${m('neutre', 34)}<u><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg></u></span></div>`},
    {t: 'Le bouton « Garder »', img: `<div class="tov-gar" aria-hidden="true"><span>${m('contente', 22)}Garder</span></div>`},
    {t: 'Le professeur', img: `<div class="tov-prof" aria-hidden="true">${ov.prof()}</div>`},
    {t: 'L’accordeur', img: `<div class="tov-acc" aria-hidden="true"><svg viewBox="0 0 100 56"><path d="M12 50A38 38 0 0 1 88 50" fill="none" style="stroke:var(--cream4)" stroke-width="4" stroke-linecap="round"/><path d="M50 8v8" style="stroke:var(--cream)" stroke-width="3" stroke-linecap="round"/></svg><span>${m('neutre', 30)}</span></div>`},
    {t: 'Une fiche « Officiel »', img: `<div class="tov-off" aria-hidden="true">${m('neutre', 26)}<div><b>Wonderwall</b><u>Officiel</u></div></div>`}
  ];
}
const ovVue = v => `<figure class="tov-vue${v.large ? ' large' : ''}"><div class="tov-img">${v.img}</div><figcaption><b>${v.t}</b></figcaption></figure>`;

ECRANS.ouvit = {
  rendu() {
    return `<div class="tov">
      <div class="tov-top"><button type="button" class="rond tov-ret" aria-label="Retour">${ic('retour')}</button><h1>Où vit ton Médi</h1></div>
      <div class="tov-duo">
        <div class="tov-qui"><div class="tov-fig">${mediSVG('neutre', {size: 78, anim: 'blink'})}</div><b>Médi</b><p>Moi, je parle et je fais.</p></div>
        <div class="tov-qui toi"><div class="tov-fig">${monMedi(78, {anim: 'blink'})}</div><b>Ton Médi</b><p>Lui, c’est toi.</p></div>
      </div>
      <h2>Ton Médi te représente</h2>
      <div class="tov-grille">${ovVuesMoi().map(ovVue).join('')}</div>
      <div class="tov-fin"><button type="button" class="tmbtn tmbtn-or large tov-look">Changer de look</button><p>Les vues du dessus changent avec lui.</p></div>
      <h2>Médi fait le travail</h2>
      <div class="tov-grille tov-pet">${ovVuesMedi().map(ovVue).join('')}</div>
      <p class="tov-jamais"><b>Ton Médi ne va jamais</b> dans Créer, la fiche, le lecteur, les outils, ni les bulles.</p>
    </div>`;
  },
  apres(el) {
    $('.tov-ret', el).addEventListener('click', () => retour());
    $('.tov-look', el).addEventListener('click', () => aller('loge'));
  }
};

/* ═══════ LES SONS DE LA MAQUETTE : les recettes manquantes, avec les extraits choisis par Lucas (coups sur la caisse, harmonique) ═══════ */
if (typeof SN_REC === 'object') Object.assign(SN_REC, {
  tmToc:   {d: .3, v: [25],         r: P => P.c('toc1', 0, .6)},
  tmTocF:  {d: .3, v: [35],         r: P => P.c('toc3', 0, .75)},
  tmHarmo: {d: .6, v: [20],         r: (P, k) => P.c('harmB', 0, .3, {rate: Math.pow(2, [0, 4, 7][k % 3] / 12), dur: .9, fade: .5})},
  tmPorte: {d: .5, v: [20, 40, 30], r: P => { P.c('toc1', 0, .45); P.n(SN_M.G4, .08, .09, .5); }}
});
Object.assign(SON_NOM, {toc: 'tmToc', tocToc: 'tmToc', tic: 'tmToc', tocFort: 'tmTocF', gratte: 'tmTocF', harmo: 'tmHarmo', porter: 'tmPorte'});

/* ═══════ L'ÉTAT AU DÉMARRAGE (temps A : rien n'est écrit) et LA MIGRATION (temps B, dans tmInit) ═══════ */
function migreA() {
  const s = etat0(), old = LS.get('gms_medi', null);
  s.jour = tmJour();
  if (old) {
    s.premier = false; s.medi = mediPropre(old);
    const n = typeof dfStreak === 'function' ? dfStreak() : 0;   // l'ancienne aura venait de la série en cours
    s.medi.aura = n >= 30 ? 'anneau' : n >= 3 ? 'etincelles' : 0;
  }
  s.cadeau = {ouvert: 0, id: 'hat:feutre', n: 0, trois: null};
  s.arrivee = !!old;   // quelqu'un qui avait déjà son Médi n'a pas la bulle « C'est ton Médi »
  return s;
}
// une fiche « à moi » : écrite par toi (pas du catalogue, pas une fiche d'exemple posée au premier lancement), avec au moins un accord
function ficheAMoi(s) { return !!s && !s.fromCat && (s.parts || []).some(p => (p.chords || []).length) && !(E.graines || []).includes(s.id); }
const estPrise = m => !!m && (/video|audio/.test(m.type || m.kind || '') || !!m.mediaId);
// les compteurs dérivés du carnet (ils ne baissent jamais : on garde le plus haut)
function derives() {
  const L = (typeof sheets !== 'undefined' ? sheets : []), M = L.filter(ficheAMoi);
  const cof = typeof COF_BOX !== 'undefined' && COF_BOX && Array.isArray(COF_BOX.media) ? COF_BOX.media.length : 0;
  return {
    fiches: M.length,
    prises: L.reduce((a, s) => a + (s.media || []).filter(estPrise).length + (s.parts || []).reduce((b, p) => b + (p.rec ? 1 : 0) + (Array.isArray(p.recAlt) ? p.recAlt.length : 0), 0), 0) + cof,
    capo: M.filter(s => +s.capo > 0).length,
    glisse: M.reduce((a, s) => a + (s.parts || []).reduce((b, p) => b + (p.chords || []).filter(c => Array.isArray(c && c.emb) && c.emb.some(e => e && e.t === 's')).length, 0), 0)
  };
}
// un palier atteint : sa pièce attend dans le cadre du Profil (jamais de fenêtre ouverte seule)
function franchis(id) {
  const d = DEFI(id), R = [];
  d.paliers.forEach((c, i) => { const k = id + ':' + i; if ((E.cpt[id] || 0) >= c && !E.paliers[k]) { E.paliers[k] = E.jour; const g = PIECES.find(p => p.defi === id && p.palier === i);
    const r = {defi: id, palier: i, piece: g ? g.id : null}; R.push(r); if (g && !E.inv[g.id]) E.attente.push(r); } });
  return R;
}
function migreB() {
  const old = LS.get('gms_df', null) || {}, seen = old.seen || {}, oldM = LS.get('gms_medi', null);
  // les fiches d'exemple posées par 40-boot (titres du catalogue, sans fromCat) ne comptent jamais
  if (!E.graines) E.graines = (typeof sheets !== 'undefined' ? sheets : []).filter(s => !s.fromCat && typeof CATALOG !== 'undefined' && CATALOG.some(x => x.t.toLowerCase() === String(s.title || '').trim().toLowerCase())).map(s => s.id);
  if (E.migre) return;
  const tier = k => { const d = typeof DF !== 'undefined' && DF.find(x => x.k === k); let t = 0; try { t = d ? dfTier(d) : 0; } catch (e) {} return Math.max(t, +seen[k] || 0); };
  const plancher = t => t >= 3 ? 25 : t >= 2 ? 10 : t >= 1 ? 1 : 0;
  const v = derives(), tj = tier('jours'), tf = tier('fiches'), tp = tier('prises');
  let jours = 0; try { jours = dfVal('jours'); } catch (e) {}
  if (oldM) E.cpt.jours = Math.max(E.cpt.jours, jours || 0);   // un nouveau venu part de zéro (l'ancien compteur notait la simple ouverture de l'appli)
  E.cpt.fiches = Math.max(E.cpt.fiches, v.fiches, plancher(tf));
  E.cpt.prises = Math.max(E.cpt.prises, v.prises, plancher(tp));
  E.cpt.capo = Math.max(E.cpt.capo, v.capo); E.cpt.glisse = Math.max(E.cpt.glisse, v.glisse);
  // ce que l'ancien système avait déjà donné passe en silence (pas de boîte, pas de fête)
  const silence = (k, i, id) => { E.paliers[k + ':' + i] = E.paliers[k + ':' + i] || E.jour; if (id && !E.inv[id]) E.inv[id] = {j: 0, d: 'defi:' + k + ':' + i}; };
  if (tj >= 1) silence('jours', 0, 'aura:etincelles'); if (tj >= 2) silence('jours', 1, 'hat:flamme'); if (tj >= 3) silence('jours', 2, 'aura:anneau');
  if (tf >= 2) silence('fiches', 1, 'out:cape'); if (tf >= 3) silence('fiches', 2, 'mat:or');
  if (tp >= 2) silence('prises', 1, 'acc:guit'); if (tp >= 3) silence('prises', 2, 'mat:neon');
  // ce qui était porté reste à toi
  if (oldM && E.medi) ['hat', 'out', 'acc', 'mat', 'eye'].forEach(k => { const id = idDe(k, E.medi[k]), p = piece(id); if (p && !p.rien && p.route !== 'libre' && !E.inv[id]) E.inv[id] = {j: 0, d: 'migration'}; });
  if (E.medi && E.medi.aura) { const id = idDe('aura', E.medi.aura); if (!E.inv[id]) E.inv[id] = {j: 0, d: 'migration'}; }
  // ce que le nouveau système donne en plus : une boîte chacun
  DEFIS.forEach(d => franchis(d.id));
  E.migre = 1;
}

/* ═══════ LES VRAIS GESTES (aucun faux compteur) ═══════ */
let FILE_T = 0;
function annonce(R) {
  const g = (R || []).find(r => r.piece); if (!g) return;
  const d = DEFI(g.defi), n = d.paliers[g.palier];
  E.file = 'Défi réussi : ' + n + ' ' + d.u[n > 1 ? 1 : 0] + '. Ta récompense t’attend dans ton profil.'; sauver();
  clearTimeout(FILE_T); FILE_T = setTimeout(montreFile, 900);
}
// la bulle d'un défi réussi attend un moment calme (pas pendant l'accordeur, le métronome, Créer, une fenêtre ou le micro)
function montreFile() {
  if (!E || !E.file) return;
  const v = typeof curView !== 'undefined' ? curView : '';
  if (['tuner', 'metro', 'm1', 'ed'].includes(v) || document.querySelector('.tm-pl,.tm-plein,.dp-ov') || (typeof sonMuet === 'function' && sonMuet())) return;
  const t = E.file; E.file = null; sauver();
  dire(t, v === 'plus' ? {ms: 5200} : {ms: 5200, action: {txt: 'Voir', fn: () => allerProfil(null)}});
}
function tmRecount() {
  if (!E || E.premier) return;
  const v = derives(); let R = [];
  ['fiches', 'prises', 'capo', 'glisse'].forEach(k => { if (v[k] > (E.cpt[k] || 0)) R = R.concat(defiAvance(k, v[k] - (E.cpt[k] || 0))); });
  if (R.length) { annonce(R); prfPoint(); profilMaj(); }
}
function tmJoue() {
  if (!E || E.premier) return; jourMaj();
  if (E.joue === E.jour) return; E.joue = E.jour; const R = defiAvance('jours'); annonce(R); prfPoint();
}
const enrobe = (n, mk) => { const o = window[n]; if (typeof o === 'function') window[n] = mk(o); };
const apres = f => { try { f(); } catch (e) {} };
enrobe('saveSheet', o => async function () { const r = await o.apply(this, arguments); apres(tmRecount); return r; });
enrobe('fpKeep', o => async function () { const r = await o.apply(this, arguments); apres(tmJoue); apres(tmRecount); return r; });
enrobe('flrStart', o => async function () { apres(tmJoue); return o.apply(this, arguments); });
// l'accordage complet : la 6e corde devient juste (une fois par jour)
enrobe('tnJuste', o => function (si) {
  const t = typeof tn !== 'undefined' && tn.tuned, avant = t ? t.size : 0, deja = t ? t.has(si) : true;
  const r = o.apply(this, arguments);
  apres(() => {
    tmJoue();
    if (!deja && avant === 5 && t.size === 6 && E.accordJour !== E.jour) { E.accordJour = E.jour; annonce(defiAvance('accord')); prfPoint(); }
  });
  return r;
});
enrobe('go', o => function () {
  const r = o.apply(this, arguments);
  setTimeout(() => apres(() => { jourMaj(); tmRecount(); prfPoint(); tabMedi(); montreFile(); }), 700);
  return r;
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !E) return; apres(() => { const j = E.jour; jourMaj(); prfPoint(); if (j !== E.jour) profilMaj(); }); });

/* ═══════ LES BRANCHEMENTS DANS L'APPLI ═══════ */
// l'ancien choix (carrousel) et l'ancien éditeur mènent au choix et à la loge ; l'ancienne fête des défis se tait
window.tmChoixOpen = function (then) { const ouvert = document.getElementById('tm-choix'); if (ouvert && !ouvert._parti) { if (then) DP.then = then; return; } DP.then = then || null; DP.trio = []; DP.pile = []; DP.arrive = true; aller('choix', null, {racine: true}); };
window.tmLogeOpen = function (o) { if (!E || E.premier) { window.tmChoixOpen(); return; } aller('loge', o || null); };
window.tmOuvitOpen = function () { aller('ouvit'); };
ECRANS.choix.retour = () => { dpGarde('x'); return true; };   // le retour du téléphone prend celui du milieu, comme ✕
mpPickOpen = function (then) { window.tmChoixOpen(then); };
mpEdOpen = function (o) { window.tmLogeOpen(o && o.k ? o : null); };
if (typeof dfCheck === 'function') dfCheck = function () { return false; };

// le Profil : le haut devient le cadre de ton Médi ; le reste (Mes 4 morceaux, Épinglées, onglets) ne change pas
enrobe('pfRender', o => function () {
  const body = document.getElementById('plus-body');
  if (!E || E.premier) { if (body) body.innerHTML = ''; window.tmChoixOpen(() => renderPlus()); return; }
  jourMaj();
  const r = o.apply(this, arguments);
  if (!body) return r;
  const cov = body.querySelector('.pf-cover'), ch = body.querySelector('.pf-chips');
  if (cov) { const d = document.createElement('div'); d.className = 'tm tprf tprf-pf'; d.innerHTML = prfHaut(); cov.replaceWith(d); prfBind(d); }
  if (ch) { ch.innerHTML = ''; ch.style.display = 'none'; }   // gardé vide : Épinglées s'accroche après lui (39-9990)
  return r;
});
// Réglages › Médi : le cadre du Profil et « Où vit ton Médi »
window.tmCadre = function (c, b) {
  E.cadre = c === 'scene' ? 'scene' : 'carte'; sauver(); son('cocher');
  const g = b && b.closest('.tm-seg'); if (g) g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x.dataset.c === E.cadre));
  profilMaj();
};
enrobe('rgmHTML', o => function () {
  const h = o.apply(this, arguments); if (!E || E.premier) return h;
  const seg = `<div class="tm-set"><span class="tm-set-t"><b>Cadre du Profil</b><small>Comment ton Médi t’accueille</small></span><div class="tm-seg" role="radiogroup" aria-label="Cadre du Profil">`
    + [['carte', 'La carte'], ['scene', 'La grande scène']].map(([c, t]) => `<button type="button" role="radio" data-c="${c}" aria-checked="${E.cadre === c}" onclick="tmCadre('${c}',this)">${t}</button>`).join('') + '</div></div>';
  const ov = `<button type="button" class="mo-row tm-set-ov" onclick="tmOuvitOpen()"><span class="mo-t"><b>Où vit ton Médi</b><small>Médi parle et fait ; ton Médi, c’est toi</small></span><svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2 L8 8 L2 14"/></svg></button>`;
  const i = h.lastIndexOf('</div></section>'); return i < 0 ? h : h.slice(0, i) + seg + ov + h.slice(i);
});

/* ═══════ LE DÉMARRAGE ═══════ */
E = TME = tmClean(LS.get(CLE, null)) || migreA();
TM_PRET = true;
TM_APRES_LOOK.push(tabMedi, () => { TM_SIG = null; tmSigImg(); }, () => apres(profilMaj));
window.tmInit = function () {
  jourMaj(); migreB(); cadeauId(); sauver();
  tabMedi(); prfPoint(); tmSigImg();
};
// une sauvegarde restaurée : on réunit (rien de ce qui est gagné ne se perd, ton look actuel reste)
window.tmRestaure = function (o) {
  const s = tmClean(o); if (!s || !E) return;
  Object.keys(s.inv).forEach(id => { const a = E.inv[id], b = s.inv[id]; if (!a) E.inv[id] = b; else if (b.j && (!a.j || b.j < a.j)) E.inv[id] = b; });
  DEFIS.forEach(d => { E.cpt[d.id] = Math.max(E.cpt[d.id] || 0, s.cpt[d.id] || 0); });
  Object.keys(s.paliers).forEach(k => { if (!E.paliers[k]) E.paliers[k] = s.paliers[k]; });
  s.attente.forEach(a => { if (!E.inv[a.piece] && !E.attente.some(x => x.defi === a.defi && x.palier === a.palier)) E.attente.push(a); });
  E.cadeau.n = Math.max(E.cadeau.n || 0, s.cadeau.n || 0);
  if (E.premier && s.medi) { E.premier = false; E.arrivee = true; tmSetMedi(s.medi); }
  DEFIS.forEach(d => franchis(d.id)); sauver(); prfPoint(); profilMaj();
};
// pour essayer (console, mode test) : tmTest.jour(1) passe un jour, tmTest.cpt('prises', 10), tmTest.donner('hat:feutre'), tmTest.raz()
window.tmTest = {
  jour(n) { JOUR_DECAL += (n == null ? 1 : n); jourMaj(); sauver(); redessiner(); return E.jour; },
  cpt(k, n) { if (!DEFI(k)) return null; E.cpt[k] = Math.max(0, +n || 0); const R = franchis(k); sauver(); redessiner(); return R; },
  donner(id) { donner(id, 'cadeau'); redessiner(); return possede(id); },
  etat() { return JSON.parse(JSON.stringify(E)); },
  raz() { localStorage.removeItem(CLE); location.reload(); }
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
