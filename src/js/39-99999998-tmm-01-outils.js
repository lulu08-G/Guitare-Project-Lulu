/* ═══════ « MÉDI, SES MONDES » (maquette validée par Lucas le 22/12/2026) : LES OUTILS ═══════
   Maquette : https://claude.ai/artifact/Em1aHb6WtJgCUJZjwcLkv9 ; sources maquettes/2026-12-22-medi-mondes/.
   Pour tout le monde depuis le 22/12 (OUVERT.medi, 39-8) ; l'ancien Médi (gms_medi, défis gms_df) reste sur l'appareil, plus affiché.
   Remplace « Ton Médi » du 10/12 (gms_perso, laissé sur l'appareil).
   UNE SEULE FONCTION sur plusieurs fichiers 39-99999998-tmm-01 à -20 (assemblés à la suite) : elle s'ouvre ici, elle se ferme à la fin de
   tmm-20 ; ses noms courts ne touchent pas ceux de l'appli. Ses écrans vivent dans une ombre (styles : src/html/40-tmm-css.html).
     02-09 dessins · 10 catalogue (258 pièces, une route chacune) · 11 état et vrais compteurs · 12 le monde vivant · 13 méli-mélo ·
     14 coffres · 15 flight-case · 16 défis · 17 tournée · 18 légendes · 18b vitrine et packs · 19 profil · 20 branchements.
   LES PACKS (tmm-18b, la vitrine) : ACHATS D'ESSAI, rien n'est payé (TM_VENTE = OUVERT.vitrine, écrit sur la fenêtre d'achat).
   Avant le Play Store : la vraie facturation du Play Store, et E.packs remplacé par ce que le serveur a vérifié. Aucun faux compteur. */
var TME = null, TM_PRET = false, TM_APRES_LOOK = [];
var TM_ST0 = {col: '#7fe0c0', col2: '#3fa36b', mot: '', eye: 'cl', hat: '', out: '', acc: '', mat: '', aura: 0, dec: ''};
var TM_VENTE = OUVERT.vitrine;
(function () {
if (!OUVERT.medi) return;

/* ── l'ombre : les styles des écrans, partagés par la couche plein écran, le fond du Profil et sa tête ── */
const CSS_ = document.getElementById('tmm-css').content.querySelector('style').textContent;
let FEUILLE = null; try { FEUILLE = new CSSStyleSheet(); FEUILLE.replaceSync(CSS_); } catch (e) { FEUILLE = null; }
function ombre_(hote) {
  const r = hote.attachShadow({mode: 'open'});
  if (FEUILLE && 'adoptedStyleSheets' in r) r.adoptedStyleSheets = [FEUILLE]; else { const s = document.createElement('style'); s.textContent = CSS_; r.appendChild(s); }
  return r;
}
const HOTE = document.createElement('div'); HOTE.id = 'tmm'; HOTE.hidden = true; HOTE.setAttribute('role', 'dialog'); HOTE.setAttribute('aria-modal', 'true'); HOTE.setAttribute('aria-label', 'Ton Médi');
const RAC = ombre_(HOTE); RAC.appendChild(Object.assign(document.createElement('div'), {id: 'tel', innerHTML: '<div id="app"></div>'}));
document.body.appendChild(HOTE);

/* ── les écrans : une pile. va() avance (ou revient si l'écran est déjà dessous), retour() recule, ferme() rend l'appli ── */
const ECR = {}, PASSE = new Set(['melo', 'coffres', 'cadeau', 'palier', 'deballe']);   // les écrans d'un seul moment : on n'y revient pas
let PILE = [];
function dessine() {
  const h = PILE[PILE.length - 1], a = RAC.getElementById('app'); TOUS.forEach(m => { if (RAC.contains(m.el)) TOUS.delete(m); });
  a.innerHTML = '<div class="ec"></div>'; ECR[h.n](a.firstChild, h.o || {});
}
function va(n, o) {
  if (!ECR[n]) return ferme();
  const ouvert = PILE.length; while (PILE.length && PASSE.has(PILE[PILE.length - 1].n)) PILE.pop();
  const i = PILE.findIndex(x => x.n === n); if (i >= 0) PILE.length = i; PILE.push({n, o: o || {}});
  if (!ouvert) { HOTE.hidden = false; document.body.classList.add('tm-on', 'dp-lock'); taire(); profPause(); }
  dessine();
}
function retour() { const f = RAC.querySelector('.feu'); if (f) return f.remove(); PILE.pop(); if (PILE.length) dessine(); else ferme(); }
function ferme(p) {
  PILE = []; HOTE.hidden = true; RAC.getElementById('app').innerHTML = ''; RAC.querySelectorAll('.file').forEach(f => f.remove());
  document.body.classList.remove('tm-on'); if (!document.querySelector('.dp-ov')) document.body.classList.remove('dp-lock');
  TM_APRES_LOOK.forEach(f => { try { f(); } catch (e) {} });
  if (p && p.neuf) { ARRIVE = true; if (curView === 'plus') renderPlus(); else go('plus'); }
  else if (curView === 'plus') { if (aChoisir()) go('home'); else renderPlus(); }
}
// plusieurs écrans d'un coup : le dernier s'affiche, les autres sont dessous
function ouvre(L) { PILE = []; const d = L[L.length - 1]; va(d[0], d[1]); PILE = L.map(([n, o]) => ({n, o: o || {}})); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && PILE.length) { e.preventDefault(); e.stopPropagation(); retour(); } });

/* ── la bulle de Médi = la notification de l'appli, avec un bouton si besoin ── */
function dire(txt, bouton, fn) {
  toast(txt); const el = document.getElementById('toast'); if (!el || !bouton) return;
  const sp = el.querySelector('.tb'), b = document.createElement('button'); b.type = 'button'; b.className = 'tu'; b.textContent = bouton; b.onclick = () => { el.classList.remove('show'); fn(); }; if (sp) sp.appendChild(b);
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 5600);
}
function taire() { const el = document.getElementById('toast'); if (el) el.classList.remove('show'); }
const mesure = (n, d) => { try { mes(n, d); } catch (e) {} };
let DECAL = 0;   // tmTest.jour() : pour essayer demain sans attendre
const tmJour = () => { const d = new Date(); d.setDate(d.getDate() + DECAL); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
