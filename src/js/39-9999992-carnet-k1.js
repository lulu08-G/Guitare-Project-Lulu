/* ═══════ MON CARNET EN PDF : LA FENÊTRE K1 (08/12, maquette K1 validée par Lucas) ═══════
   Mon carnet = les fiches cochées, puis le format en deux grandes cartes : « Feuilles A4 » (une fiche par page) ou
   « Livret à plier » (pages A5 mises par deux sur des A4 couchés, recto-verso bord court, ck1Impose : 8|1, 2|7, 6|3, 4|5…).
   Options cochées d'entrée : sommaire, noir et blanc, conseils de Médi (une phrase sous la fiche, pTip), rythme en flèches, mes notes ;
   taille Compacte / Grande. L'aperçu = la vraie 1re fiche choisie, dessinée par le PDF lui-même (pSongHTML) selon les options.
   « Le carnet en images » est retiré d'ici (la fiche en image reste dans Partager). Le PDF : 36-print.js. Styles : 81-carnet-k1.css (ck1-). */
const CK1 = {fmt: 'a4', toc: true, bw: true, tips: true, rh: true, notes: true, size: 'compacte', n: 0, tok: 0};
const CK1_OPT = [['toc', 'Le sommaire', 'au début du carnet'], ['bw', 'Noir et blanc', 'moins d’encre'], ['tips', 'Les conseils de Médi', 'sous chaque fiche'], ['rh', 'Le rythme en flèches', ''], ['notes', 'Mes notes', '']];
const CK1_CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
// les réglages de la fenêtre passent dans printOpts : le PDF et l'aperçu lisent les mêmes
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
  m.innerHTML = `<div class="sh-box fh-box ck1"><div class="ca-grab"></div>
    <div class="ck1-s1">
      <div class="fh-hd"><h3 id="ck1-t">Mon carnet</h3><button type="button" class="fh-all" onclick="fhAll()"></button></div>
      ${mediBulle('contente', '<span id="ck1-say"></span>', {size: 34, cls: 'fh-say'})}
      <div class="fh-list ck1-list">${sheets.map(s => `<button type="button" class="fh-it" data-id="${s.id}" role="checkbox" aria-checked="false" onclick="fhTog('${s.id}')">${faCover(s, 56, 10)}<span class="tx"><b>${esc(s.title)}</b><small>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</small></span><span class="ck" aria-hidden="true">${CK1_CK}</span></button>`).join('')}</div>
      <button type="button" class="btn btn-primary ck1-go" id="ck1-nx" onclick="ck1Step(2)"></button>
    </div>
    <div class="ck1-s2">
      <div class="fh-hd ck1-h2"><button type="button" class="ck1-bk" onclick="ck1Step(1)" aria-label="Revenir aux fiches"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><h3 id="ck1-t2"></h3></div>
      <div class="ck1-fmt" role="radiogroup" aria-label="Format">
        <button type="button" role="radio" data-fmt="a4" onclick="ck1Fmt('a4')"><span class="ck1-pic">${ck1Pic.a4}</span><b>Feuilles A4</b><small>Une fiche par page</small></button>
        <button type="button" role="radio" data-fmt="liv" onclick="ck1Fmt('liv')"><span class="ck1-pic">${ck1Pic.liv}</span><b>Livret A5</b><small>Plié en deux</small></button>
      </div>
      ${CK1_OPT.map(([k, l]) => `<div class="ck1-opt"><span class="ck1-lb">${l}</span><button type="button" class="ck1-ck" role="switch" data-k="${k}" aria-label="${l}" onclick="ck1Tog('${k}')"><i>${CK1_CK}</i></button></div>`).join('')}
      <div class="ck1-opt"><span class="ck1-lb">Taille</span><div class="ck1-seg" role="radiogroup" aria-label="Taille"><button type="button" role="radio" data-sz="compacte" onclick="ck1Size('compacte')">Compacte</button><button type="button" role="radio" data-sz="grande" onclick="ck1Size('grande')">Grande</button></div></div>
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
  $('ck1-t2').textContent = 'Mon carnet · ' + nf;
  m.querySelectorAll('[data-fmt]').forEach(b => { const on = b.dataset.fmt === CK1.fmt; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  m.querySelectorAll('.ck1-ck').forEach(b => b.setAttribute('aria-checked', !!CK1[b.dataset.k]));
  m.querySelectorAll('[data-sz]').forEach(b => { const on = b.dataset.sz === CK1.size; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  m.querySelector('[data-k="toc"]').closest('.ck1-opt').classList.toggle('off', n < 2);   // pas de sommaire pour une seule fiche
  const go = $('ck1-go'); go.textContent = liv ? 'Faire mon livret' : 'Faire mon carnet'; go.disabled = !n;
  if (CK1.step === 2) ck1Prev();
}
// l'aperçu : la vraie 1re fiche choisie, dessinée par le PDF (accords en doigtés, rythme en flèches), avec les options cochées
function ck1Prev() {
  const box = $('ck1-pv'); if (!box) return;
  const s = fhList()[0];
  if (!s) { box.innerHTML = '<div class="ck1-no">Coche une fiche pour la voir ici.</div>'; $('ck1-info').textContent = ''; return; }
  ck1Apply();
  const th = (pLight() ? 'pf-nb' : 'pf-app') + ' pf2 ck1-pg2' + (CK1.size === 'grande' ? ' pf-big' : '') + (CK1.fmt === 'liv' ? ' pf-a5' : '');
  box.innerHTML = `<div class="pg ${th}">${pSongHTML(s, 0)}</div>`;
  const pg = box.firstElementChild; pg.style.zoom = 1;
  const w = pg.offsetWidth, z = w ? Math.min(1, (box.clientWidth - 2) / w) : 1; pg.style.zoom = z;
  // le nombre de pages, calculé à part (la mise en page se mesure : on ne bloque pas le toucher)
  const tok = ++CK1.tok, info = $('ck1-info'); info.textContent = s.title;
  setTimeout(() => {
    if (tok !== CK1.tok || !$('ck1-info')) return;
    const sv = selIds; selIds = new Set(fhList().map(x => x.id));   // buildPrintPages lit la sélection d'impression
    let np = 0; try { np = (buildPrintPages().match(/class="pg /g) || []).length; } finally { selIds = sv; }
    info.textContent = `${np} page${np > 1 ? 's' : ''}`;
  }, 60);
}
// Créer le PDF : on pose les choix, on ferme la fenêtre, le navigateur ouvre l'impression (A4, ou A4 couché pour le livret)
function fhPdf() {
  const l = fhList(); if (!l.length) return;
  ck1Apply(); fhClose(); selIds = new Set(l.map(s => s.id)); doPrint();
}
// le retour du téléphone, à la 2e étape, revient au choix des fiches
NAVX.unshift(['#fh-pop.on .ck1.st2', () => ck1Step(1)]);
