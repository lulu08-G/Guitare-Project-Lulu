/* ═══════ 5 ESPACES : Fiches · Trouver · Créer · S'entraîner · Plus ═══════ */
const SPACE_OF = {disc:'trouver', home:'fiches', sheet:'fiches', atelier:'plus', tuto:'plus', privacy:'plus', blocs:'train', exo:'train', cours:'train', lib:'plus', metro:'plus', tuner:'plus', plus:'plus', admin:'plus', labo:'plus'};
const SPACE_TITLE = {fiches:'Fiches', trouver:'Découvrir', creer:'Créer', train:'S’entraîner', plus:'Moi'};
const VIEW_TITLE = {labo:'Labo', atelier:'Tutos', tuto:'Recherche de tutos', admin:'Admin', privacy:'Confidentialité', lib:'Accords', metro:'Métronome', tuner:'Accordeur', ed:'Fiche'};
function navMark(v) {
  let sp = SPACE_OF[v] || 'fiches';
  if (v === 'ed') sp = (typeof draft !== 'undefined' && draft && sheets.some(x => x.id === draft.id)) ? 'fiches' : 'creer';
  ['fiches','trouver','creer','train','plus'].forEach(k => ['nl-','tb-'].forEach(p => { const b = $(p + k); if (b) { b.classList.toggle('on', k === sp); if (k === sp) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); } }));
  $('nav-title').textContent = VIEW_TITLE[v] || SPACE_TITLE[sp];
  tbPill(sp);
}
// pastille de la barre du bas : glisse sous l'onglet actif (transform seul)
let tbPillOn = false;
// mesurée à l'image suivante : lire la position juste après avoir changé de page forçait le navigateur à tout recalculer d'un coup
function tbPill(sp) { cancelAnimationFrame(tbPill.r); tbPill.r = requestAnimationFrame(() => tbPillNow(sp)); }
function tbPillNow(sp) {
  const pill = $('tb-pill'), b = $('tb-' + (sp || (typeof curView !== 'undefined' && SPACE_OF[curView]) || 'fiches')); if (!pill || !b || !b.offsetWidth) return;
  const x = b.offsetLeft + b.offsetWidth/2 - 14;
  if (!tbPillOn) { pill.classList.add('nt'); pill.style.transform = `translateX(${x}px)`; void pill.offsetWidth; pill.classList.remove('nt'); tbPillOn = true; }
  else pill.style.transform = `translateX(${x}px)`;
  pill.style.opacity = sp === 'creer' ? 0 : 1;
}
addEventListener('resize', () => { tbPillOn = false; const on = document.querySelector('#tabbar button.on'); if (on) tbPill(on.id.slice(3)); });
function goTrain() { go('cof'); }   // l'onglet Coffre
let curView = 'home';
// 04/12 : plus de sous-navigation « Débloque ton jeu » (l'ancien S'entraîner) : on retient la vue, c'est tout
function renderSubnav(v) { curView = v; }
// Moi : outils, mes fiches, l'appli
const IS_ADMIN = (() => { try { const q = new URLSearchParams(location.search); if (q.has('admin')) LS.set('gms_admin', q.get('admin') !== '0'); } catch (e) {} return !!LS.get('gms_admin', false); })();
// Les réglages du Profil (04/12, Lucas) : Médi, Outils, Mes fiches, L'appli ; « Tests » seulement avec ?beta
const RG_PK = (x, y, s, r) => `<path class="pk" transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-12 -12)" d="M12 20.2c-.8 0-5.8-5.5-6.2-9.4C5.5 7 8.3 4.4 12 4.4s6.5 2.6 6.2 6.4c-.4 3.9-5.4 9.4-6.2 9.4z"/>`;
const RG_IC = {   // les logos de l'appli ; les nouveaux : un médiator orange dans un trait craie
  chords: '<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M9.7 3.5v17M14.3 3.5v17M5 9h14M5 14.5h14"/>' + RG_PK(14.3, 11.8, .42, 0),
  save: '<path d="M4.5 14.5v3.5A2.5 2.5 0 007 20.5h10a2.5 2.5 0 002.5-2.5v-3.5"/><path d="M12 2.4v2.4"/>' + RG_PK(12, 10.4, .62, 0),
  load: '<path d="M4.5 14.5v3.5A2.5 2.5 0 007 20.5h10a2.5 2.5 0 002.5-2.5v-3.5"/><path d="M12 17.4v-2"/>' + RG_PK(12, 7.6, .62, 180),
  privacy: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/>' + RG_PK(12, 11.4, .4, 0),
  labo: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/>'
};
function renderPlus() {
  const CH = '<svg class="chev" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2 L8 8 L2 14"/></svg>';
  const svg = k => `<span class="mo-i rg-i"><svg viewBox="0 0 24 24" aria-hidden="true">${RG_IC[k]}</svg></span>`;
  const row = (act, ic, t, d) => `<button type="button" class="mo-row" onclick="${act}">${ic}<span class="mo-t"><b>${t}</b><small>${d}</small></span>${CH}</button>`;
  const grp = (t, rows) => `<section class="mo-g"><h2>${t}</h2><div class="mo-box">${rows.join('')}</div></section>`;
  const at = LS.get('gms_backup_at', 0), days = at ? Math.floor((Date.now() - at) / 864e5) : -1;
  const bk = days < 0 ? 'Jamais sauvegardé sur cet appareil' : days === 0 ? 'Dernière sauvegarde : aujourd’hui' : `Dernière sauvegarde : il y a ${days} jour${days > 1 ? 's' : ''}`;
  let h = (sbSetHTML()) + (rgmHTML());
  h += grp('Outils', [
    row("go('tuner')", `<span class="mo-i rg-i"><span class="acc-w">${COF_TUN}</span></span>`, 'Accordeur', 'Accorde ta guitare au micro'),
    row("go('metro')", `<span class="mo-i rg-i">${COF_MET()}</span>`, 'Métronome', 'Le tempo, avec Boum et Basile'),
    row("go('lib')", svg('chords'), 'Accords', 'Tous les doigtés')]);
  h += grp('Mes fiches', [
    row('backupAll()', svg('save'), 'Sauvegarder toutes mes fiches', bk),
    row("document.getElementById('json-in').click()", svg('load'), 'Restaurer ou importer', 'Depuis un fichier de sauvegarde')]);
  h += grp('L’appli', [row("go('privacy')", svg('privacy'), 'Confidentialité', 'Ce qui reste sur ton téléphone, ce qui en sort'), snHTML()]);
  if (IS_TEST) h += grp('Tests', [row("go('labo')", svg('labo'), 'Labo de tests', 'Essaie des idées et donne ton avis')]);
  if (IS_ADMIN) h += grp('Admin', [row("go('admin')", svg('labo'), 'Admin', 'Les vidéos des cours')]);
  $('plus-body').innerHTML = h;
}

