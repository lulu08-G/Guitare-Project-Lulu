/* ═══════ MON CARNET EN PDF : LA FENÊTRE K1 (08/12, maquette K1 validée par Lucas) ═══════
   Mon carnet = les fiches cochées, puis le format en deux grandes cartes : « Feuilles A4 » (une fiche par page) ou
   « Livret à plier » (pages A5 mises par deux sur des A4 couchés, recto-verso bord court, ck1Impose : 8|1, 2|7, 6|3, 4|5…).
   Options cochées d'entrée : sommaire, noir et blanc, conseils de Médi (une phrase sous la fiche, pTip), rythme en flèches, mes notes ;
   taille Compacte / Grande. L'aperçu = la vraie 1re fiche choisie, dessinée par le PDF lui-même (pSongHTML) selon les options.
   « Le carnet en images » est retiré d'ici (la fiche en image reste dans Partager). Le PDF : 36-print.js. Styles : 81-carnet-k1.css (ck1-). */
const CK1 = {fmt: 'a4', toc: true, bw: true, tips: true, rh: true, notes: true, size: 'compacte', n: 0, tok: 0};
// 09/12 (choix 2C de Lucas, https://claude.ai/artifact/22Zscu1tSM1bVcjiBcTqUq) : les options en tuiles dessinées à cocher, « En grand » = la taille
const CK1_OPT = [['toc', 'Sommaire', '<path d="M7 7h10M7 12h10M7 17h6"/>'], ['bw', 'Noir et blanc', '<circle cx="12" cy="12" r="7"/><path d="M12 5a7 7 0 0 1 0 14z" fill="currentColor"/>'],
  ['tips', 'Conseils de Médi', '<path d="M12 4c-4 0-6.5 2.5-6.5 5.5 0 3.5 4.5 9.5 6.5 10.5 2-1 6.5-7 6.5-10.5C18.5 6.5 16 4 12 4z"/><circle cx="10" cy="10" r="1" fill="currentColor"/><circle cx="14" cy="10" r="1" fill="currentColor"/>'],
  ['rh', 'Rythme', '<path d="M8 5v13M4.5 14.5 8 18l3.5-3.5M16 19V6M12.5 9.5 16 6l3.5 3.5"/>'], ['notes', 'Mes notes', '<path d="M6 5h12v14H6zM9 9h6M9 12.5h6M9 16h3"/>'],
  ['big', 'En grand', '<path d="M4 18 8.5 6h1L14 18M5.8 14h6.4M15 18l2.5-7h1L21 18M15.8 16h4.4"/>']];
const CK1_CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// les réglages de la fenêtre passent dans printOpts : le PDF et l'aperçu lisent les mêmes
const ck1On = k => k === 'big' ? CK1.size === 'grande' : !!CK1[k];
function ck1Apply() {
  printOpts = printOpts || {};
  Object.assign(printOpts, {mode: 1, num: true, style: 'fiche', fmt: CK1.fmt, toc: CK1.toc, theme: CK1.bw ? 'nb' : 'app', tips: CK1.tips, rh: CK1.rh, notes: CK1.notes, size: CK1.size});
}
// l'imposition du livret : N pages (multiple de 4, des blanches à la fin) → feuille k : recto N-2k | 1+2k, verso 2+2k | N-1-2k
function ck1Order(count) {
  const n = Math.max(4, Math.ceil(count / 4) * 4), out = [];
  for (let k = 0; k < n / 4; k++) out.push([n - 2 * k, 1 + 2 * k], [2 + 2 * k, n - 1 - 2 * k]);
  return out;
}
function ck1Impose(pages, th) {
  const blank = `<div class="pg ${th} pf-blank"></div>`, P = i => pages[i - 1] || blank;
  return ck1Order(pages.length).map(([a, b]) => `<div class="ck1-sh">${P(a)}${P(b)}</div>`);
}
const ck1Pic = {
  a4: '<span class="ck1-pg"><i></i><i></i><i></i></span><span class="ck1-pg g"><i></i><i></i><i></i></span>',
  liv: '<span class="ck1-pg l"><i></i><i></i><i></i></span><span class="ck1-pg r"><i></i><i></i><i></i></span>'
};
function fhRender() {   // 08/12 (Lucas) : en deux temps. 1. choisir les fiches ; 2. que faire (format, options, aperçu)
  const m = $('fh-pop'); if (!m) return;
  CK1.step = 1;
  m.innerHTML = `<div class="sh-box fh-box ck1${CK1.one ? ' one' : ''}"><div class="ca-grab"></div>
    <div class="ck1-s1">
      <div class="fh-hd"><h3 id="ck1-t">Mon carnet</h3><button type="button" class="fh-all" onclick="fhAll()"></button></div>
      ${mediBulle('contente', '<span id="ck1-say"></span>', {size: 34, cls: 'fh-say'})}
      <label class="ck1-srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input type="search" placeholder="Titre ou artiste" oninput="ck1Find(this.value)" aria-label="Chercher une fiche"></label>
      <div class="fh-list ck1-list">${sheets.map(s => `<button type="button" class="fh-it" data-id="${s.id}" role="checkbox" aria-checked="false" onclick="fhTog('${s.id}')">${faCover(s, 56, 10)}<span class="tx"><b>${esc(s.title)}</b><small>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</small></span><span class="ck" aria-hidden="true">${CK1_CK}</span></button>`).join('')}</div>
      <button type="button" class="btn btn-primary ck1-go" id="ck1-nx" onclick="ck1Step(2)"></button>
    </div>
    <div class="ck1-s2">
      <div class="fh-hd ck1-h2"><button type="button" class="ck1-bk" onclick="ck1Step(1)" aria-label="Revenir aux fiches"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h3 id="ck1-t2"></h3><button type="button" class="ck1-more" onclick="ck1More()">+ d’autres fiches</button></div>
      <div class="ck1-fmt" role="radiogroup" aria-label="Format">
        <button type="button" role="radio" data-fmt="a4" onclick="ck1Fmt('a4')"><span class="ck1-pic">${ck1Pic.a4}</span><b>Feuilles A4</b><small>Une fiche par page</small></button>
        <button type="button" role="radio" data-fmt="liv" onclick="ck1Fmt('liv')"><span class="ck1-pic">${ck1Pic.liv}</span><b>Livret A5</b><small>Plié en deux</small></button>
      </div>
      <div class="ck1-tiles">${CK1_OPT.map(([k, l, ic]) => `<button type="button" class="ck1-tile" data-k="${k}" aria-pressed="false" onclick="${k === 'big' ? "ck1Size(CK1.size==='grande'?'compacte':'grande')" : `ck1Tog('${k}')`}"><i class="ck1-tk">${CK1_CK}</i><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span></button>`).join('')}</div>
      <div class="ck1-pvh"><b>Aperçu</b><span id="ck1-info"></span></div>
      <div class="ck1-pv" id="ck1-pv"></div>
      <button type="button" class="btn btn-primary ck1-go" id="ck1-go" onclick="fhPdf()"></button>
    </div>
    <button type="button" class="sh-x" onclick="fhClose()">Fermer</button></div>`;
  fhSync();
}
function ck1Step(n) {
  if (n === 2 && !FH.sel.size) return;
  CK1.step = n; const b = document.querySelector('#fh-pop .ck1'); if (!b) return;
  b.classList.toggle('st2', n === 2); fhSync();
  const sc = b.closest('.sh-box') || b; sc.scrollTop = 0;
}
function ck1Find(q) {   // 09/12 (choix 1A) : chercher une fiche par titre ou artiste (sans accents ni majuscules)
  const k = hmN(q || '');
  document.querySelectorAll('#fh-pop .ck1-list .fh-it').forEach(it => { const s = sheets.find(x => x.id === it.dataset.id); it.hidden = !!k && !hmN(s ? s.title + ' ' + (s.artist || '') : '').includes(k); });
}
// « Ta fiche en PDF » (09/12, choix 9 de Lucas) : la même fenêtre, ouverte sur l'étape 2 avec la fiche seule ; « + d’autres fiches » revient au choix
function ck1One(id) { fhCarnet(1); FH.sel = new Set([id]); ck1Step(2); }
function ck1More() { CK1.one = 0; const b = document.querySelector('#fh-pop .ck1'); if (b) b.classList.remove('one'); ck1Step(1); }
function ck1Fmt(f) { CK1.fmt = f; fhSync(); }
function ck1Tog(k) { CK1[k] = !CK1[k]; fhSync(); }
function ck1Size(z) { CK1.size = z; fhSync(); }
// cocher / changer un choix : on met à jour sur place (rien n'est redessiné, sauf l'aperçu)
function fhSync() {
  const m = $('fh-pop'); if (!m || !m.querySelector('.ck1')) return;
  const n = FH.sel.size, all = sheets.length && sheets.every(s => FH.sel.has(s.id)), liv = CK1.fmt === 'liv', nf = `${n} fiche${n > 1 ? 's' : ''}`;
  CK1.n = n;
  m.querySelectorAll('.fh-it').forEach(b => { const on = FH.sel.has(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  m.querySelector('.fh-all').textContent = all ? 'Aucune' : 'Toutes';
  $('ck1-t').textContent = 'Mon carnet';
  $('ck1-say').textContent = n ? `${nf} dans ton carnet.` : 'Choisis les fiches de ton carnet.';
  const nx = $('ck1-nx'); nx.textContent = n ? `Suivant · ${nf}` : 'Suivant'; nx.disabled = !n;
  $('ck1-t2').textContent = CK1.one ? 'Ta fiche en PDF' : 'Mon carnet · ' + nf;
  m.querySelectorAll('[data-fmt]').forEach(b => { const on = b.dataset.fmt === CK1.fmt; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  m.querySelectorAll('.ck1-tile').forEach(b => { const on = ck1On(b.dataset.k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  m.querySelector('.ck1-tile[data-k="toc"]').classList.toggle('off', n < 2);   // pas de sommaire pour une seule fiche
  const go = $('ck1-go'); go.textContent = liv ? 'Faire mon livret' : CK1.one || n === 1 ? 'Faire mon PDF' : 'Faire mon carnet'; go.disabled = !n;
  if (CK1.step === 2) ck1Prev();
}
// l'aperçu : la vraie 1re fiche choisie, dessinée par le PDF (accords en doigtés, rythme en flèches), avec les options cochées
function ck1Prev() {
  const box = $('ck1-pv'); if (!box) return;
  box.classList.remove('liv');
  const s = fhList()[0];
  if (!s) { box.innerHTML = '<div class="ck1-no">Coche une fiche pour la voir ici.</div>'; $('ck1-info').textContent = ''; return; }
  ck1Apply();
  const th = (pLight() ? 'pf-nb' : 'pf-app') + ' pf2 ck1-pg2' + (CK1.size === 'grande' ? ' pf-big' : '') + (CK1.fmt === 'liv' ? ' pf-a5' : '');
  box.innerHTML = `<div class="pg ${th}">${pSongHTML(s, 0)}</div>`;
  const pg = box.firstElementChild; pg.style.zoom = 1;
  const w = pg.offsetWidth, z = w ? Math.min(1, (box.clientWidth - 2) / w) : 1; pg.style.zoom = z;
  // le nombre de pages, calculé à part (la mise en page se mesure : on ne bloque pas le toucher) ; le livret montre ses doubles pages
  const tok = ++CK1.tok, info = $('ck1-info'); info.textContent = s.title;
  setTimeout(() => {
    if (tok !== CK1.tok || !$('ck1-info')) return;
    const sv = selIds; selIds = new Set(fhList().map(x => x.id));   // pBuild lit la sélection d'impression
    let B; try { B = pBuild(); } finally { selIds = sv; }
    const np = B.liv ? ck1Order(B.pages.length).length * 2 : B.pages.length;
    info.textContent = `${np} page${np > 1 ? 's' : ''}`;
    if (B.liv) ck1Spreads(box, B);
  }, 60);
}
/* l'aperçu du livret (09/12, maquette 10 validée) : les pages comme dans le livret plié, par doubles pages (la 1re seule à droite) ;
   Médi dit quand un morceau tient sur deux pages face à face, et s'il a laissé une page blanche avant */
function ck1Spreads(box, B) {
  const P = B.pages, sp = [[null, P[0]]]; for (let i = 1; i < P.length; i += 2) sp.push([P[i], P[i + 1]]);
  const two = B.two[0], say = two ? (B.two.length > 1 ? `${B.two.length} morceaux tiennent sur deux pages : je les mets face à face` : `${esc(two)} tient sur deux pages : je les mets face à face`) + (B.blank ? ', avec une page blanche juste avant.' : '.') : '';
  box.classList.add('liv');
  box.innerHTML = `${say ? `<div class="ck1-lsay">${mediBulle('contente', say, {size: 28, anim: 'still'})}</div>` : ''}
    <div class="ck1-sprs">${sp.map(([a, b]) => `<div class="ck1-spr">${a ? `<div class="ck1-lp">${a}</div>` : '<div class="ck1-lp no"></div>'}${b ? `<div class="ck1-lp">${b}</div>` : ''}</div>`).join('')}</div>
    <p class="ck1-lh">Les pages comme dans ton livret plié. À l’impression, je les range pour que le pliage tombe juste.</p>`;
  const pg = box.querySelector('.ck1-lp .pg'); if (!pg) return;
  const z = 150 / pg.offsetWidth;
  box.querySelectorAll('.ck1-lp .pg').forEach(p => p.style.zoom = z);
  box.querySelectorAll('.ck1-lp.no').forEach(n => n.style.width = Math.round(pg.offsetWidth * z) + 'px');
}
// Créer le PDF : on pose les choix, on ferme la fenêtre, le navigateur ouvre l'impression (A4, ou A4 couché pour le livret)
function fhPdf() {
  const l = fhList(); if (!l.length) return;
  ck1Apply(); fhClose(); selIds = new Set(l.map(s => s.id)); doPrint();
}
// le retour du téléphone, à la 2e étape, revient au choix des fiches
NAVX.unshift(['#fh-pop.on .ck1.st2', () => ck1Step(1)]);
NAVX.unshift(['#fh-pop.on .ck1.one.st2', () => fhClose()]);   // « Ta fiche en PDF » : le retour ferme
