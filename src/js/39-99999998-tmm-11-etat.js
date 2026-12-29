/* ═══════ L'ÉTAT, ET LES VRAIS COMPTEURS ═══════
   gms_mondes : {premier : pas encore de Médi ; bienv : les trois coffres attendent ; st : ce qu'il porte ; inv : les pièces gagnées ; packs : les packs pris à la vitrine (achats d'essai) ;
     ecl : éclats de La Foudre ; cpt : les six compteurs (ils ne baissent jamais) ; att : paliers à ouvrir ;
     t : la tournée {n, j : étapes gagnées, vj : étapes déjà montrées, jour : dernière étape, pris : ce que chaque boîte a donné} ;
     pb : badges montrés ; npar : vidéos partagées à Médi ; joue : dernier jour joué ; graines : fiches d'exemple, jamais comptées} */
const CLE = 'gms_mondes', C0 = () => Object.fromEntries(FAMS.map(f => [f.k, 0]));
const neufE = () => ({v: 1, premier: true, bienv: 0, st: Object.assign({}, ST0, {dec: 'base'}), inv: {}, packs: [], ecl: 0, cpt: C0(), att: [], t: {n: 1, j: 0, vj: 0, jour: '', pris: {}}, pb: null, npar: 0, joue: '', vu: 0, migre: 0});
let E = neufE();
const ent = (v, max = 1e6) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
/* remet en forme ce qui vient du téléphone, d'une sauvegarde ou du compte : rien d'inconnu n'entre */
function propreE(o) {
  if (!o || typeof o !== 'object' || !o.st || !o.cpt) return null;
  const e = neufE(), s = o.st, t = o.t && typeof o.t === 'object' ? o.t : {};
  e.premier = !!o.premier; e.bienv = o.bienv ? 1 : 0; e.migre = o.migre ? 1 : 0; e.vu = o.vu ? 1 : 0; e.npar = ent(o.npar); e.ecl = ent(o.ecl, 3);
  if (o.inv && typeof o.inv === 'object') Object.keys(o.inv).forEach(i => { if (PAR[i] && o.inv[i]) e.inv[i] = 1; });
  if (Array.isArray(o.packs)) e.packs = o.packs.filter((i, k, a) => (COFFRET(i) || PAYANTS.includes(i)) && a.indexOf(i) === k);
  FAMS.forEach(f => { e.cpt[f.k] = ent(o.cpt[f.k]); });
  if (Array.isArray(o.att)) e.att = o.att.filter((i, k, a) => PAR[i] && a.indexOf(i) === k).slice(0, 60);
  const jr = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : '';
  e.t = {n: Math.max(1, ent(t.n, 999)), j: ent(t.j, 30), vj: ent(t.vj, 30), jour: jr(t.jour), pris: {}}; if (t.pris && typeof t.pris === 'object') for (let i = 1; i <= 10; i++) if (typeof t.pris[i] === 'string' && (PAR[t.pris[i]] || t.pris[i] === 'rien')) e.t.pris[i] = t.pris[i];
  if (e.t.vj > e.t.j) e.t.vj = e.t.j;
  e.joue = jr(o.joue); if (Array.isArray(o.pb)) e.pb = o.pb.filter(b => /^[a-z]+:[0-8]$/.test(b) && FAM(b.split(':')[0])).slice(0, 5);
  if (Array.isArray(o.graines)) e.graines = o.graines.filter(x => typeof x === 'string').slice(0, 500);
  ['col', 'mot', 'eye', 'hat', 'out', 'acc', 'mat', 'aura', 'dec', 'leg'].forEach(k => { const p = PAR[k + ':' + s[k]]; if (p) e.st[k] = p.v; }); if (/^#[0-9a-f]{6}$/i.test(s.col2 || '')) e.st.col2 = s.col2;
  return e;
}
// ce qu'il porte est à toi (une pièce inconnue ou perdue laisse sa place à rien)
function habille() { ['col', 'mot', 'eye', 'hat', 'out', 'acc', 'mat', 'aura', 'dec', 'leg'].forEach(k => { const p = PAR[k + ':' + (E.st[k] || (k === 'aura' ? 0 : ''))]; if (p && !p.rien && !aMoi(p)) E.st[k] = k === 'dec' ? 'base' : k === 'eye' ? 'cl' : k === 'col' ? ST0.col : k === 'aura' ? 0 : ''; }); }
let _sv = 0;
const ecris = () => { clearTimeout(_sv); _sv = 0; LS.set(CLE, E); };
const sauve = () => { TM_SIG = null; if (!_sv) _sv = setTimeout(ecris, 120); };   // une rafale de touchers = une écriture
addEventListener('pagehide', () => { if (_sv) ecris(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && _sv) ecris(); });

/* il lui faut encore son Médi (ou ses coffres) */
const aChoisir = () => E.premier || !!E.bienv;
const maFiche = s => !!s && !s._ko && !(E.graines || []).includes(s.id);
const cadeauLa = () => aChoisir() && (E.bienv || sheets.some(maFiche));   // le coffre fait signe dès la première fiche gardée

/* ── les six gestes, comptés pour de vrai sur ce téléphone ── */
const ficheAMoi = s => maFiche(s) && !s.fromCat && (s.parts || []).some(p => (p.chords || []).length);
const estPrise = m => !!m && (/video|audio/.test(m.type || m.kind || '') || !!m.mediaId);
function derives() {
  const cof = typeof COF_BOX !== 'undefined' && COF_BOX && Array.isArray(COF_BOX.media) ? COF_BOX.media.length : 0;
  return {
    fiches: sheets.filter(ficheAMoi).length,
    prises: sheets.reduce((a, s) => a + (s.media || []).filter(estPrise).length, 0) + cof,
    rythmes: sheets.reduce((a, s) => a + (s._ko ? [] : s.parts || []).reduce((b, p) => b + (p.rec && !p.rec.de ? 1 : 0) + (Array.isArray(p.recAlt) ? p.recAlt.filter(x => x && !x.de).length : 0), 0), 0),
    partages: E.npar, aimes: (LS.get('gms_likes', []) || []).length
  };
}
/* un compteur monte : les paliers passés attendent dans leur boîte, et Médi avance d'une étape (une par jour au plus) */
function monte(k, n, muet) {
  const f = FAM(k), a = E.cpt[k], fini = toutFini(); if (!(n > a)) return []; E.cpt[k] = n;
  const L = SEUILS.map((s, i) => a < s && n >= s ? f.p[i] : 0).filter(Boolean); if (!fini && toutFini()) L.push('leg:rappel');
  if (!muet) { L.forEach(i => { if (!E.att.includes(i)) E.att.push(i); }); const j = tmJour(); if (!E.premier && E.t.jour !== j && E.t.j < 30) { E.t.j = Math.min(30, E.t.j + 3); E.t.jour = j; } }
  return L;
}
const boitePrete = () => { const a = ARR.find(x => !E.t.pris[x.i]); return !!a && E.t.j >= a.j; };
/* ce qui attend d'être ouvert : les récompenses des défis, et la boîte de la tournée. La boîte du Profil les ouvre toutes. */
const attente = () => { if (aChoisir()) return []; const a = boitePrete() && ARR.find(x => !E.t.pris[x.i]); return (a ? ['b' + E.t.n + '.' + a.i] : []).concat(E.att); };
/* le point de l'onglet : seulement du nouveau. Il s'éteint dès qu'on a vu la boîte sur le Profil. */
const vuCad = () => { const v = LS.get(CLE + '_vu', []); return Array.isArray(v) ? v : []; };
const signes = () => { const L = attente(); if (curView === 'plus') { if (L.join() !== vuCad().join()) LS.set(CLE + '_vu', L); return 0; } const v = vuCad(); return L.filter(i => !v.includes(i)).length; };
function ouvreCadeau() {
  const a = boitePrete() && ARR.find(x => !E.t.pris[x.i]);
  if (a) return a.t === 'fin' ? va('eclat', {neuf: 1}) : va('cadeau', {t: a.t, i: a.i, chez: 1});
  if (E.att.length) va('palier', {id: E.att[0], chez: 1});
}
/* ce qui était déjà fait avant : tout est à toi, et seul le plus haut palier de chaque geste attend qu'on l'ouvre */
function migre() {
  if (!E.graines) E.graines = sheets.filter(s => !s.fromCat && typeof CATALOG !== 'undefined' && CATALOG.some(x => x.t.toLowerCase() === String(s.title || '').trim().toLowerCase())).map(s => s.id);
  if (E.migre) return; const old = LS.get('gms_perso', null) || {}, oc = old.cpt || {};
  Object.keys(old.inv || {}).forEach(i => { if (PAR[i] && PAR[i].r === 'cadeau') E.inv[i] = 1; });
  const v = derives(); v.jours = ent(oc.jours); FAMS.forEach(f => { const L = monte(f.k, v[f.k], true); if (L.length) E.att.push(L[L.length - 1]); });
  E.migre = 1;
}
