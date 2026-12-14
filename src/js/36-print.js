/* ═══════ PRINT ═══════ */
function printOne() { ck1One(cur.id); }   // 09/12 (Lucas) : « Ta fiche en PDF » = la fenêtre du carnet (39-9999992)
let printOpts = null;
function openPrintModal() {
  printOpts = printOpts || {};
  printOpts.mode = printOpts.mode || 1;
  printOpts.fmt = 'a4'; printOpts.tips = false; printOpts.rh = printOpts.notes = true;   // cette fenêtre-ci : une fiche, A4 ; le carnet (livret, conseils) passe par ck1 (39-9999992)
  printOpts.toc = printOpts.toc != null ? printOpts.toc : selIds.size > 2;
  printOpts.num = printOpts.num != null ? printOpts.num : true;
  printOpts.style = printOpts.style || 'fiche';
  printOpts.theme = printOpts.theme || 'app';
  printOpts.size = printOpts.size || 'compacte';   // 'app' : comme l'appli (fond sombre) ; 'nb' : noir et blanc, pour économiser l'encre
  // les accords : toujours les lettres dans les parties et les doigtés une fois en haut (tri de Lucas, 26/11 : pas trop d'options)
  ppSay = null;
  document.querySelector('#m-print .modal').classList.add('wide', 'ppm-modal');
  renderPrintModal();
  $('m-print').classList.remove('hide');
}
/* Médi prépare la fiche à imprimer (26/11, demande de Lucas) : il pose les questions, on choisit sur des cartes,
   sa bulle réagit au dernier choix et l'aperçu suit en direct (sur téléphone : l'aperçu reste visible en bas). */
const ppMini = {
  toc: '<span class="ppm-v pgt"><i></i><i></i><i></i></span>', num: '<span class="ppm-v pgn"><i>1</i></span>',
  app: '<span class="ppm-v sw sw-a"><i></i></span>', nb: '<span class="ppm-v sw sw-b"><i></i></span>',
  compacte: '<span class="ppm-v pg2"><i></i><i></i><i></i><i></i><i></i></span>', grande: '<span class="ppm-v pg1"><i></i><i></i><i></i></span>',
  fiche: '<span class="ppm-v pg1"><i></i><i></i><i></i></span>', cahier: '<span class="ppm-v pg2"><i></i><i></i><i></i><i></i><i></i></span>',
  1: '<span class="ppm-v n1"><i></i></span>', 2: '<span class="ppm-v n2"><i></i><i></i></span>'
};
// un seul format (Lucas, 26/11 : « entre compact et détaillé », seule la couleur change ; les morceaux se suivent)
const PP_Q = [
  {k: 'theme', q: 'Quelles couleurs ?', o: [['app', 'Comme l’appli', 'fond sombre'], ['nb', 'Noir et blanc', 'moins d’encre']]},
  // même mise en page, la grande est juste plus grosse (Lucas, 26/11) : moins de morceaux par page, accords et rythme mieux lisibles
  {k: 'size', q: 'Quelle taille ?', o: [['compacte', 'Compacte', 'plus de morceaux par page'], ['grande', 'Grande', 'accords et rythme en grand']]}
];
const PP_SAY = {
  start: 'Je te prépare ta fiche. Choisis comment tu la veux, l’aperçu suit.',
  app: 'Comme dans l’appli, sur fond sombre. Ça claque, mais ça boit de l’encre.',
  nb: 'Noir et blanc : ton imprimante te dit merci.',
  fiche: 'La fiche complète, avec la tablature, les notes et les paroles.',
  compacte: 'Compacte : un max de morceaux par page, tout reste lisible.', grande: 'En grand : les accords et le rythme se lisent de loin, au pupitre.',
  cahier: 'Version cahier : une ligne par partie, tout le morceau d’un coup d’œil.',
  1: 'Une fiche par page, bien lisible au pupitre.', 2: 'Deux fiches par page : parfait pour un carnet de poche.',
  toc1: 'Un sommaire au début : tu retrouves ton morceau tout de suite.', toc0: 'Pas de sommaire : on file direct aux fiches.',
  num1: 'Les pages numérotées : rien ne se mélange.', num0: 'Sans numéros : plus épuré.'
};
// les options en plus, en cartes comme les autres choix (on / off)
const PP_T = [{k: 'toc', l: 'Un sommaire', sub: 'au début du carnet', many: 1}];   // les numéros : toujours (on voit que ça vient de l'app)
let ppSay = null;
const ppOn = (k, v) => String(printOpts[k]) === String(v);
function renderPrintModal() {
  const n = selIds.size;
  $('m-print-body').innerHTML = `<div class="ppm">
    <div class="ppm-l">
      <div class="modal-t">${n > 1 ? `Ton PDF · ${n} fiches` : 'Ta fiche en PDF'}</div>
      ${mediBulle(ppSay ? 'contente' : 'clin', `<span id="ppm-say">${PP_SAY[ppSay || 'start']}</span>`, {size: 46, cls: 'ppm-medi'})}
      ${PP_Q.map(q => `<div class="ppm-q"><div class="ppm-os" role="radiogroup" aria-label="${q.q}">${q.o.map(([v, l, sub]) => {
        const m = typeof ppMini[v] === 'function' ? ppMini[v]() : ppMini[v];
        return `<button type="button" class="ppm-o${ppOn(q.k, v) ? ' on' : ''}" role="radio" aria-checked="${ppOn(q.k, v)}" data-pp="${q.k}" data-v="${v}" onclick="ppPick('${q.k}','${v}')">${m}<span class="ppm-ot"><b>${l}</b><small>${sub}</small></span></button>`;
      }).join('')}</div></div>`).join('')}
      ${n < 2 ? '' : `<div class="ppm-q"><div class="ppm-os">${PP_T.filter(t => !t.many || n > 1).map(t =>
        `<button type="button" class="ppm-o ppm-t${printOpts[t.k] ? ' on' : ''}" role="switch" aria-checked="${!!printOpts[t.k]}" data-pt="${t.k}" onclick="ppToggle('${t.k}')">${ppMini[t.k]}<span class="ppm-ot"><b>${t.l}</b><small>${t.sub}</small></span><i class="ppm-tg" aria-hidden="true"></i></button>`).join('')}</div></div>`}
    </div>
    <div class="ppm-r"><div class="ppm-pl"><b>Aperçu</b><span id="pp-count"></span></div><div class="ppm-pv" onclick="ppBig()"><div id="pp-preview"></div></div>
      <p class="pp-tip">Ensuite, choisis « Enregistrer en PDF » (ou imprime).</p></div>
  </div>
  <div class="modal-f">
    <button class="btn btn-ghost btn-sm" onclick="closePrintModal()">Fermer</button>
    <button class="btn btn-primary btn-sm" onclick="doPrint()">Créer le PDF</button>
  </div>`;
  refreshPrintPreview();
}
function ppPick(k, v) {
  printOpts[k] = k === 'mode' ? +v : v; ppSay = v;
  document.querySelectorAll(`#m-print [data-pp="${k}"]`).forEach(b => { const on = ppOn(k, b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  const say = $('ppm-say'); if (say) say.textContent = PP_SAY[v] || '';
  const md = document.querySelector('#m-print .ppm-medi .medi'); if (md && md.animate && !mReduced()) md.animate([{transform: 'none'}, {transform: 'translateY(-8px) rotate(-6deg)'}, {transform: 'none'}], {duration: 380, easing: 'ease-out'});
  refreshPrintPreview();
}
function ppToggle(k) {
  printOpts[k] = !printOpts[k]; ppSay = k + (printOpts[k] ? 1 : 0);
  const b = document.querySelector(`#m-print [data-pt="${k}"]`); if (b) { b.classList.toggle('on', printOpts[k]); b.setAttribute('aria-checked', printOpts[k]); }
  const say = $('ppm-say'); if (say) say.textContent = PP_SAY[ppSay] || '';
  refreshPrintPreview();
}
// sur téléphone, toucher l'aperçu l'agrandit (et le rétrécit)
function ppBig() { if (innerWidth < 900) document.querySelector('#m-print .ppm').classList.toggle('pv-big'); }
function ppFit() {
  const pv = $('pp-preview'), box = pv && pv.parentElement; if (!box || !box.clientWidth) return;
  pv.style.zoom = Math.min(.6, (box.clientWidth - 24) / (210 * MM + 2));
}
addEventListener('resize', () => { if (!$('m-print').classList.contains('hide')) ppFit(); });
function refreshPrintPreview() {
  const pv = $('pp-preview'); pv.innerHTML = buildPrintPages();
  const n = pv.querySelectorAll('.pg').length, c = $('pp-count'); if (c) c.textContent = n + (n > 1 ? ' pages' : ' page');
  // le choix se voit tout de suite : l'aperçu revient en haut et s'allume un instant
  const box = pv.parentElement; box.scrollTop = 0;
  ppFit(); requestAnimationFrame(ppFit);   // la page A4 tient dans la largeur de l'aperçu (une fois la fenêtre affichée)
  if (box.animate && !mReduced()) box.animate([{boxShadow: '0 0 0 2px var(--gold)'}, {boxShadow: '0 0 0 2px transparent'}], {duration: 600, easing: 'ease-out'});
}
/* Fiche imprimée (refaite le 26/11, retours de Lucas : « qu'elle ressemble à l'appli » + option noir et blanc) :
   deux thèmes, printOpts.theme = 'app' (fond sombre, cartes, Grille de rythme et doigtés comme à l'écran, pleine page) ou
   'nb' (papier blanc, noir et gris, Médi au trait). En-tête avec Médi, doigtés une seule fois, chaque partie avec ses accords
   en grand et son rythme, les notes dans la bulle de Médi, pied de page avec Médi. Styles : 26-impression.css. */
const pLight = () => (!printOpts || printOpts.theme === 'nb') && 'nb';   // 'nb' : les doigtés au trait noir (02-, 03-)
// les accords d'une partie : leurs noms en grand (les doigtés sont une fois en haut de la fiche)
const pMedi = (expr, size) => mediSVG(expr, {size, anim: 'still'});
const pFoot = (left, n) => `<div class="pf-foot"><span class="pf-brand">${pMedi('contente', 18)}<b>Médi : carnet de guitare</b>${left ? `<i>${esc(left)}</i>` : ''}</span>${n ? `<span class="pf-n">${n}</span>` : ''}</div>`;
function buildPrintPages() {
  const B = pBuild(); let pages = B.pages;
  if (B.liv) pages = ck1Impose(pages, B.th);
  return (B.th.includes('pf-app') ? '<style>@media print{html,body,#print-root{background:#121014!important}}</style>' : '') + (B.liv ? '<style>@media print{@page{size:A4 landscape;margin:0}}</style>' : '') + pages.join('');
}
/* les pages dans l'ordre de lecture (avant l'imposition du livret). 09/12 (maquette 10 validée par Lucas) : un morceau plus
   haut qu'une page continue sur la suivante (coupé entre deux parties, « (suite) ») ; dans le livret, un morceau de deux pages
   commence sur une page de gauche (paire) pour que les deux soient face à face, quitte à laisser une page blanche avant.
   Rend {pages, th, liv, two: [titres des morceaux sur plusieurs pages], blank: nombre de pages blanches}. */
function pBuild() {
  const {toc} = printOpts;
  const liv = printOpts.fmt === 'liv';   // 08/12 (K1) : livret = pages A5, mises par deux sur des feuilles A4 couchées (ck1Impose)
  const list = sheets.filter(s => selIds.has(s.id)), th = (pLight() ? 'pf-nb' : 'pf-app') + ' pf2' + (printOpts.size === 'grande' ? ' pf-big' : '') + (liv ? ' pf-a5' : '');
  const pages = [], two = []; let blank = 0;
  // le cadre et la phrase sur le côté sur chaque page ; sans sommaire, l'en-tête du sommaire ouvre le carnet (ou la fiche seule)
  const hasToc = toc && list.length > 1;
  const frm = '<div class="pf-frm"></div><div class="pf-side"><b>Médi</b> · Mes morceaux</div>';
  const head = !hasToc ? `<div class="pf-toc-h pf-ov-h"><div><small>${list.length > 1 ? `Mon carnet de guitare · ${list.length} morceaux` : 'Ma fiche de guitare'}</small><h2>${list.length > 1 ? 'Mes morceaux' : 'Mon morceau'}</h2></div>${pMedi('clin', 84)}</div>` : '';
  if (hasToc) {
    pages.push(`<div class="pg ${th} pf-toc">${frm}<div class="pf-toc-h"><div><small>Mon carnet de guitare · ${list.length} morceaux</small><h2>Mes morceaux</h2></div>${pMedi('clin', 84)}</div>
      <ol>${list.map((s, i) => `<li><span class="pf-i">${i + 1}</span><span class="pf-tt"><b>${esc(s.title)}</b><i>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</i></span>${s.capo > 0 ? `<span class="pf-chip o">Capo ${s.capo}</span>` : `<span class="pf-chip">Sans capo</span>`}</li>`).join('')}</ol>
      ${pFoot('Sommaire', 1)}</div>`);
  }
  // les morceaux se suivent : autant par page qu'il en rentre (hauteurs mesurées sur une page cachée) ; un morceau trop haut est coupé entre deux parties
  const pr = document.createElement('div'); pr.className = 'pg ' + th; pr.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
  document.body.appendChild(pr);
  const hOf = h => { pr.innerHTML = h; return pr.firstElementChild.getBoundingClientRect().height; };
  let h0 = 0; if (head) { pr.innerHTML = head; const e = pr.firstElementChild; h0 = e.getBoundingClientRect().height + parseFloat(getComputedStyle(e).marginBottom || 0); }
  const max = (liv ? 182 : 259) * MM, gap = (liv ? 6 : 7) * MM;
  let grp = [], used = h0;
  const flush = () => { if (!grp.length) return; pages.push(`<div class="pg ${th}">${frm}${pages.length || !head ? '' : head}${grp.join('')}${pFoot('', pages.length + 1)}</div>`); grp = []; used = 0; };
  try {
    list.forEach((s, i) => {
      const no = hasToc ? i + 1 : 0, html = pSongHTML(s, no), h = hOf(html);
      if (h <= max - (pages.length ? 0 : h0) || (s.parts || []).length < 2) {   // il tient sur une page (ou ne se coupe pas)
        if (grp.length && used + gap + h > max) flush();
        used += (grp.length ? gap : 0) + h; grp.push(html); return;
      }
      // trop haut : une page par morceau de parties, le titre redit « (suite) », les notes et le conseil à la fin
      flush();
      const P = (s.parts || []).map((p, k) => Object.assign({}, p, {name: p.name || 'Partie ' + (k + 1)})), chunks = [];
      let cu = [];
      const piece = (ps, first, last) => pSongHTML(Object.assign({}, s, {title: first ? s.title : s.title + ' (suite)', parts: ps, memo: last ? s.memo : '', _nt: !last}), first ? no : 0);
      P.forEach(p => { const tr = cu.concat([p]); if (cu.length && hOf(piece(tr, !chunks.length, true)) > max - (pages.length || chunks.length ? 0 : h0)) { chunks.push(cu); cu = [p]; } else cu = tr; });
      if (cu.length) chunks.push(cu);
      if (chunks.length > 1) {
        two.push(s.title);
        if (liv && (pages.length + 1) % 2 === 1 && pages.length) { pages.push(`<div class="pg ${th} pf-blank">${frm}<div class="pf-blank-t">Page laissée blanche</div>${pFoot('', pages.length + 1)}</div>`); blank++; }
      }
      chunks.forEach((c, k) => { if (k) flush(); const hc = piece(c, !k, k === chunks.length - 1); used = (pages.length ? 0 : h0) + hOf(hc); grp = [hc]; });
    });
    flush();
  } finally { pr.remove(); }
  return {pages, th, liv, two, blank};
}
const MM = 96 / 25.4;
// 09/12 (choix 1 de Lucas) : les effets d'un accord (hammer, pull, glissé, tiré, vibrato, arpège) en petit dessin sous son doigté, dans l'ordre
const pFx = c => typeof egList === 'function' && egList(c).length ? `<span class="pf-fx">${eaMini(c, 58)}</span>` : '';
/* un morceau : en-tête, puis une ligne par partie (son nom, ses accords en doigtés avec le nom en gros, son rythme ou son arpège) */
function pSongHTML(s, no) {
  const big = printOpts.size === 'grande', parts = s.parts || [], one = parts.length === 1 && !parts[0].name;
  const chips = [s.capo > 0 ? `<span class="pf-chip o">Capo <b>${s.capo}</b></span>` : `<span class="pf-chip">Sans capo</span>`, s.bpm ? `<span class="pf-chip">Tempo <b>${s.bpm}</b></span>` : '',
    s.tuning && s.tuning !== 'Standard' ? `<span class="pf-chip">${esc(s.tuning)}</span>` : ''].join('');
  return `<div class="pf-song">
    <div class="pf2-h">${no ? `<span class="pf-i">${no}</span>` : ''}<div class="pf2-ht"><b>${esc(s.title)}</b>${s.artist && s.artist !== '—' ? `<i>${esc(s.artist)}</i>` : ''}</div>${chips ? `<div class="pf-chips">${chips}</div>` : ''}</div>
    <div class="pf2-c">${parts.map((p, i) => {
      const rfs = pRfAll(parts), rep = +(p.repeat || p.reps || 0);
      return `<div class="pf2-row">${one ? '' : `<div class="pf2-pn"><b>${esc(p.name || 'Partie ' + (i + 1))}</b>${rep > 1 ? `<span>×${rep}</span>` : ''}</div>`}
        <div class="pf2-b"><div class="pf2-line">${pRfSolo(p) ? '' : `<div class="pf2-chs">${p.chords.map(c => c.rf ? `<div class="pf2-ch rf"><b>${esc(c.name || 'Arpège')}<sup>*${rfs.indexOf(c) + 1}</sup></b></div>` : `<div class="pf2-ch"><b>${esc(c.name)}</b>${chordSVG(c, {size: big ? .9 : .75, light: pLight()})}${pFx(c)}</div>`).join('') || '<span class="pf2-no">—</span>'}</div>`}
        ${pHas(p) && !(printOpts.rh === false && pWay(p) === 'rh') ? `<div class="pf2-way">${pPrintWay(p, 0, true)}</div>` : ''}</div>
        ${pRiffs(p, rfs)}
        ${p.note && printOpts.notes !== false ? `<div class="pf2-note">${esc(p.note)}</div>` : ''}</div></div>`;
    }).join('')}
    ${pTip(s)}
    ${s.memo && printOpts.notes !== false ? `<div class="pf2-row pf2-memo">${pMedi('neutre', 18)}<span>${esc(s.memo)}</span></div>` : ''}</div>
  </div>`;
}
// « Les conseils de Médi » (K1, 08/12) : une phrase sous la fiche, ce que Médi repère par le calcul (doigts qui restent, barré, capo…)
function pTip(s) {
  if (!printOpts.tips || s._nt || typeof mcrScan !== 'function') return '';
  let t; try { t = mcrScan(s)[0]; } catch (e) { return ''; }
  return t ? `<div class="pf2-row pf2-memo pf2-tip">${pMedi('clin', 18)}<span><b>Médi :</b> ${esc(t.d)}.</span></div>` : '';
}
function doPrint() {
  $('print-root').innerHTML = buildPrintPages();
  $('m-print').classList.add('hide');
  const t0 = document.title, one = selIds.size === 1 && sheets.find(x => selIds.has(x.id));
  document.title = printOpts.fmt === 'liv' ? 'Mon livret de guitare' : one ? one.title + (one.artist && one.artist !== '—' ? ' - ' + one.artist : '') : 'Mes fiches de guitare';
  window.addEventListener('afterprint', () => { document.title = t0; }, {once: true});
  setTimeout(() => { window.print(); if (!selMode && selIds.size) { selIds.clear(); renderHome(); } }, 150);
}
/* Façon de jouer imprimée (26/11, choix de Lucas après 4 planches de croquis) :
   le rythme = des blocs là où ça gratte (les pauses les séparent), une flèche par coup, plus haute si le coup
   est fort, le compte dessous ; le premier et le dernier bloc en orange pâle (la fin se relie au début : aide au
   changement d'accord). 08/12 : dans le PDF le rythme est toujours en flèches ↓ ↑ (plus de barres, Lucas), sur ces blocs.
   L'arpège = les six cordes en lignes (1 = Mi aigu en haut … 6 = Mi grave en bas), un point par note, gros point = la basse. */
function pPrintWay(p, h, mini) {
  const w = pWay(p);
  return w === 'rh' ? pRhBlocks(p.rhythm, mini, true) : w === 'arp' ? pArpLines(p, mini) : '';
}
const pF = v => Math.round(v * 10) / 10;
// le compte sous une case : le chiffre sur le temps, « et » au milieu du temps, un point ailleurs (6/8 : 1 à 6)
function pCount(c, per, spb, mes) {
  const k = c % per;
  if (mes === '6/8' && spb === 3) return {t: String(k + 1), b: k % 3 === 0};
  if (k % spb === 0) return {t: String(k / spb + 1), b: true};
  return {t: spb % 2 === 0 && k % spb === spb / 2 ? 'et' : '·', b: false};
}
function pRhBlocks(rh, mini, arrows) {   // arrows : des flèches ↓ ↑ à la place des barres (choix de la fiche à l'écran)
  rh = rhNorm(JSON.parse(JSON.stringify(rh))); if (!rh || !rh.cells.length) return '';
  const per = rhPerBar(rh.mes, rh.res), spb = rhSpb(rh.mes, rh.res), n = rh.cells.length;
  const cw = (spb > 2 ? 20 : 34) * (mini ? .8 : 1), m0 = 4, H = mini ? 28 : 40, cy = mini ? 34 : 50;
  const W = m0 * 2 + n * cw, X = c => m0 + (c + .5) * cw, amp = a => a >= 2 ? 1 : a >= 1 ? .72 : .45;
  // les blocs : les cases jouées qui se suivent (une barre de mesure coupe aussi le bloc)
  const bl = []; let cu = null;
  rh.cells.forEach((c, i) => { if (!c) { cu = null; return; } if (cu && i % per) cu.e = i; else bl.push(cu = {s: i, e: i}); });
  let s = `<svg class="pfr${mini ? ' mini' : ''}" width="${pF(W)}" height="${cy + 4}" viewBox="0 0 ${pF(W)} ${cy + 4}" role="img" aria-label="Le rythme : des blocs là où ça gratte, une barre par coup">`;
  for (let b = 1; b < n / per; b++) s += `<line class="pfr-bar" x1="${pF(m0 + b * per * cw)}" x2="${pF(m0 + b * per * cw)}" y1="0" y2="${H}"/>`;
  bl.forEach((k, j) => {
    const x0 = X(k.s) - cw / 2 + 1.5, x1 = X(k.e) + cw / 2 - 1.5, lk = j === 0 || j === bl.length - 1;
    s += `<rect class="${lk ? 'pfr-lk' : 'pfr-b'}" x="${pF(x0)}" y="0" width="${pF(x1 - x0)}" height="${H}" rx="${mini ? 7 : 10}"/>`;
    for (let c = k.s; c <= k.e; c++) {
      const cell = rh.cells[c], x = X(c), my = H / 2;
      if (cell.d === 'B') { const k2 = mini ? .7 : 1, h = 4 * k2; s += `<circle class="pfr-bd" cx="${pF(x)}" cy="${pF(my - 7 * k2)}" r="${pF(2.6 * k2)}"/><path class="pfr-ar" d="M${pF(x)} ${pF(my - 2 * k2)}V${pF(my + 9 * k2)}M${pF(x - h)} ${pF(my + 9 * k2 - h)}L${pF(x)} ${pF(my + 9 * k2)}L${pF(x + h)} ${pF(my + 9 * k2 - h)}"/>`; continue; }
      if (cell.d === 'X') { const r = mini ? 3.5 : 5; s += `<path class="pfr-x" d="M${pF(x - r)} ${pF(my - r)}L${pF(x + r)} ${pF(my + r)}M${pF(x + r)} ${pF(my - r)}L${pF(x - r)} ${pF(my + r)}"/>`; continue; }
      const a = amp(cell.a), bw = (3.6 + 2.4 * a) * (mini ? .8 : 1), bh = (10 + 22 * a) * (mini ? .7 : 1);
      if (arrows) { const up = cell.d === 'U', y0 = my - bh / 2, y1 = my + bh / 2, tip = up ? y0 : y1, h = (mini ? 3.4 : 4.6), sg = up ? 1 : -1;
        s += `<path class="pfr-ar" style="stroke-width:${pF(1.6 + a * 1.2)}px" d="M${pF(x)} ${pF(up ? y1 : y0)}V${pF(tip)}M${pF(x - h)} ${pF(tip + sg * h)}L${pF(x)} ${pF(tip)}L${pF(x + h)} ${pF(tip + sg * h)}"/>`; continue; }
      s += `<rect class="pfr-c" x="${pF(x - bw / 2)}" y="${pF(my - bh / 2)}" width="${pF(bw)}" height="${pF(bh)}" rx="${pF(bw / 2)}"/>`;
    }
  });
  for (let c = 0; c < n; c++) { const t = pCount(c, per, spb, rh.mes); s += `<text class="pfr-n${t.b ? ' b' : ''}" x="${pF(X(c))}" y="${cy}">${t.t}</text>`; }
  return s + '</svg>';
}
// les notes d'une colonne d'arpège : sur l'accord (corde réelle), ou sans accord, la corde du rôle (la basse sur la 5)
function pArpNotes(roles, ch, bass, i) {
  if (ch && ch.frets) return arpStepNotes(roles, ch, bass, i).map(o => ({n: 6 - o.si, bs: o.bs}));
  return (roles || []).map(r => ({n: r === 'B' ? (+bass || 5) : +r, bs: r === 'B'}));
}
function pArpLines(p, mini) {
  const a = p.arp, chs = p.chords.length ? p.chords : [null], steps = a.steps.length;
  const dx = mini ? 7.5 : 14, gap = mini ? 8 : 13, L = mini ? 14 : 20, top = mini ? 14 : 18, rowN = mini ? 2 : 4;
  let out = '';
  for (let r0 = 0; r0 < chs.length; r0 += rowN) {
    const row = chs.slice(r0, r0 + rowN), W = L + row.length * steps * dx + 6, H = top + 5 * gap + 4;
    let s = `<svg class="pfa${mini ? ' mini' : ''}" width="${pF(W)}" height="${H}" viewBox="0 0 ${pF(W)} ${H}" role="img" aria-label="L'arpège sur les six cordes, un point par note">`;
    for (let k = 0; k < 6; k++) { const y = top + k * gap; s += `<text class="pfa-s" x="2" y="${pF(y + (mini ? 2.6 : 3.5))}">${k + 1}</text><line class="pfa-l" x1="${L - 6}" x2="${pF(W - 2)}" y1="${y}" y2="${y}"/>`; }
    row.forEach((ch, m) => {
      const bx = L + m * steps * dx;
      if (ch) s += `<text class="pfa-c" x="${pF(bx + 2)}" y="${top - (mini ? 5 : 8)}">${esc(ch.name)}</text>`;
      if (m) s += `<line class="pfa-m" x1="${pF(bx - dx / 2 + 4)}" x2="${pF(bx - dx / 2 + 4)}" y1="${top - 2}" y2="${top + 5 * gap + 2}"/>`;
      for (let i = 0; i < steps; i++) pArpNotes(a.steps[i], ch, a.bass, i).forEach(o => {
        s += `<circle class="${o.bs ? 'pfa-bs' : 'pfa-d'}" cx="${pF(bx + i * dx + 6)}" cy="${top + (o.n - 1) * gap}" r="${(o.bs ? 4.2 : 3.2) * (mini ? .8 : 1)}"/>`;
      });
    });
    out += s + '</svg>';
  }
  return `<div class="pfa-w">${out}${mini ? '' : '<div class="pfa-lg">1 = Mi aigu (en haut) … 6 = Mi grave (en bas). Gros point = la basse, au pouce.</div>'}</div>`;
}
// les accords du morceau, une seule fois (dans l'ordre d'apparition)
// 03/12 : un arpège glissé parmi les accords (39-9998) : un astérisque à sa place, ses notes sous la partie
const pRfAll = parts => (parts || []).flatMap(p => (p.chords || []).filter(c => c.rf));
// 14/12 : une partie qui n'est qu'un arpège : pas de nom « Arpège*1 » en gros ni d'étiquette, juste la tab
const pRfSolo = p => (p.chords || []).length > 0 && p.chords.every(c => c.rf);
// la tab d'un arpège coupée mesure par mesure : elle passe à la ligne au lieu de sortir de la page (même taille partout)
function pRfTab(c) {
  const N = c.arpN || [], spm = rfSpm(c), nM = Math.max(1, Math.ceil(N.length / spm));
  return `<div class="pf2-rft">${Array.from({length: nM}, (_, m) => `<span class="pf2-rfm">${rfTabSVG(Object.assign({}, c, {sp: (c.sp || []).filter(k => k >= m * spm && k < (m + 1) * spm).map(k => k - m * spm), arpN: N.slice(m * spm, (m + 1) * spm).concat(Array(Math.max(0, (m + 1) * spm - N.length)).fill([]))}), {num: 1, gx: 18, gy: 10})}</span>`).join('')}</div>`;
}
function pRiffs(p, rfs) {
  const l = (p.chords || []).filter(c => c.rf && Array.isArray(c.arpN) && c.arpN.some(a => a && a.length)); if (!l.length) return '';
  const solo = pRfSolo(p) && l.length === 1;
  return `<div class="pf2-rfs">${l.map(c => `<div class="pf2-rf">${solo ? '' : `<b>*${rfs.indexOf(c) + 1} ${esc(c.name || 'Arpège')}</b>`}${pRfTab(c)}</div>`).join('')}</div>`;
}
// le cahier : une ligne par partie (accords en grand + rythme), les doigtés en petit une seule fois
