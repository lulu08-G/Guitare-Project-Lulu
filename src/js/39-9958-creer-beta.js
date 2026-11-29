/* ═══════ « CRÉER » REFAIT (bêta, 29/11, maquette https://claude.ai/artifact/Afga26URANwjSuj83ksE1Y + retours de Lucas) ═══════
   Le choix : « Créer une fiche » / « Créer une fiche avec un tuto » (Médi pose la question). L'éditeur ressemble à la fiche :
   pas de « Les plus joués », « + Accord » ouvre le panneau, un toucher ajoute l'accord (il vole) et ferme le panneau,
   « Créer mon accord » fait pareil ; pas de « Garder » ici (on est en train de créer). L'écran ne se met pas en veille.
   Avec un tuto : un seul écran : on écrit le morceau, les tutos arrivent dessous ; la vidéo choisie se met en haut,
   la fiche se remplit dessous ; en descendant, la vidéo se réduit en petite barre et continue de jouer. Pas de grille
   proposée : chaque fiche est unique (Lucas). */
const CR_BODY = () => MEDI_BODY;
const CR_EYES = '<rect x="62" y="64" width="19" height="40" rx="9.5" fill="#121014"/><rect x="116" y="64" width="19" height="40" rx="9.5" fill="#121014"/>';
// « Créer une fiche » : Médi et son crayon (il écrit la fiche) ; « avec un tuto » : Médi devant une vidéo
const CR_PEN = () => `<svg class="cr-ic" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-4 8) scale(.78)"><g transform="rotate(-14 100 111)"><path fill="#ff8a2a" d="${CR_BODY()}"/>${CR_EYES}</g></g><g class="pn" transform="rotate(38 160 120)"><rect x="146" y="40" width="28" height="122" rx="6" fill="#f6f1ea" stroke="#121014" stroke-width="8"/><path d="M146 162l14 30 14-30z" fill="#ff8a2a" stroke="#121014" stroke-width="8" stroke-linejoin="round"/><path d="M146 66h28" stroke="#121014" stroke-width="8"/></g></svg>`;
const CR_TUTO = () => `<svg class="cr-ic" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-6 18) scale(.74)"><g transform="rotate(-14 100 111)"><path fill="#ff8a2a" d="${CR_BODY()}"/>${CR_EYES}</g></g><rect x="96" y="40" width="108" height="76" rx="12" fill="#f6f1ea" stroke="#121014" stroke-width="8"/><path d="M140 62v32l26-16z" fill="#ff8a2a"/><path d="M150 116v40" stroke="#121014" stroke-width="8" stroke-linecap="round"/></svg>`;
function caBetaHTML() {
  return `<div class="ca-box cr-b" onclick="event.stopPropagation()"><div class="ca-grab"></div>
    <div class="cr-said">${mediSVG('contente', {size: 48})}<p>On ajoute quoi à ton carnet ? Tu pourras toujours mettre un tuto plus tard.</p></div>
    <button type="button" class="cr-opt" onclick="createAskClose();newSheet()"><span class="cr-i">${CR_PEN()}</span><span><b>Créer une fiche</b><small>La fiche-mémoire du morceau : ses accords et son rythme.</small></span><i aria-hidden="true">›</i></button>
    <button type="button" class="cr-opt" onclick="createAskClose();newSheetTuto()"><span class="cr-i">${CR_TUTO()}</span><span><b>Créer une fiche avec un tuto</b><small>La vidéo en haut, ta fiche se remplit dessous.</small></span><i aria-hidden="true">›</i></button>
    <button type="button" class="ca-x" onclick="createAskClose()">Annuler</button></div>`;
}

/* ── l'éditeur en bêta : Médi en haut (une seule fois), l'écran reste allumé ── */
const CR = {tuto: false, tab: 'yt', vid: null, lock: null};
function crOn() { return typeof fbOn === 'function' && fbOn(); }
function crHint() {
  let h = $('cr-hint'); const ta = document.querySelector('#v-ed .ed-ta');
  if (!crOn() || !ta) { if (h) h.remove(); return; }
  if (!h) { ta.insertAdjacentHTML('afterend', '<div id="cr-hint"></div>'); h = $('cr-hint'); }
  const n = draft ? draft.parts.reduce((a, p) => a + p.chords.length, 0) : 0;
  const t = CR.tuto && !CR.vid ? 'Écris le morceau : je cherche les tutos. Tu notes ta fiche juste dessous.'
    : n ? '' : 'Écris le titre, puis touche « + Accord » pour noter les accords dans l’ordre où tu les joues.';
  h.innerHTML = t ? `<div class="cr-said">${mediSVG('curieuse', {size: 40})}<p>${t}</p></div>` : '';
}
// l'écran ne se met pas en veille pendant qu'on note (Lucas, 29/11)
async function crWake() {
  const want = crOn() && typeof curView !== 'undefined' && curView === 'ed' && !document.hidden;
  try {
    if (want && !CR.lock && navigator.wakeLock) { CR.lock = await navigator.wakeLock.request('screen'); CR.lock.addEventListener('release', () => { CR.lock = null; }); }
    else if (!want && CR.lock) { const l = CR.lock; CR.lock = null; await l.release(); }
  } catch (e) { CR.lock = null; }
}
document.addEventListener('visibilitychange', crWake);
{ const _go = go; go = function (...a) { const r = _go.apply(this, a); try { crWake(); if (a[0] !== 'ed') crTutoOff(); else crHint(); } catch (e) {} return r; }; }
{ const _rp = renderParts; renderParts = function (...a) { const r = _rp.apply(this, a); try { if (curView === 'ed') crHint(); } catch (e) {} return r; }; }
{ const _ns = newSheet; newSheet = function (...a) { CR.tuto = false; CR.vid = null; crTutoRender(); return _ns.apply(this, a); }; }

/* ── « Créer une fiche avec un tuto » : un seul écran ── */
function newSheetTuto() {
  newSheet(); CR.tuto = true; CR.vid = null; CR.tab = 'yt';
  $('ed-title').textContent = 'Avec un tuto';
  crTutoRender(); crHint();
  const t = $('f-title'); if (t) { t.placeholder = 'Quel morceau ?'; t.addEventListener('input', crTutoTyped); t.addEventListener('keydown', crTutoEnter); }
}
function crTutoOff() { if (!CR.tuto) return; CR.tuto = false; CR.vid = null; crTutoRender(); const t = $('f-title'); if (t) { t.placeholder = 'Titre du morceau'; t.removeEventListener('input', crTutoTyped); t.removeEventListener('keydown', crTutoEnter); } }
let crT = null;
function crTutoTyped() { clearTimeout(crT); crT = setTimeout(crTutoSearch, 900); }
function crTutoEnter(e) { if (e.key === 'Enter') { clearTimeout(crT); crTutoSearch(); } }
async function crTutoSearch() {
  const q = ($('f-title').value || '').trim(); if (!CR.tuto || CR.vid || !q) { crTutoRender(); return; }
  const a = ($('f-artist').value || '').trim();
  FT.q = q + (a ? ' ' + a : '') + ' guitare tuto'; FT.res = {}; FT.tab = CR.tab;
  if (CR.tab === 'tt' || CR.tab === 'ig') { crTutoRender(); return; }
  CR.load = true; crTutoRender();
  try { await ftSearch(); } catch (e) {}
  CR.load = false; crTutoRender();
}
function crTab(k) { CR.tab = k; crTutoSearch(); }
function crTutoRender() {
  let r = $('cr-tu'), v = $('cr-tuv');
  const ta = document.querySelector('#v-ed .ed-ta'); if (!ta) return;
  if (!r) { ta.insertAdjacentHTML('afterend', '<div id="cr-tu"></div>'); r = $('cr-tu'); }
  if (!v) { ta.insertAdjacentHTML('beforebegin', '<div id="cr-tuv"></div><i id="cr-tus"></i>'); v = $('cr-tuv'); }
  document.body.classList.toggle('cr-tuto', CR.tuto);
  if (!CR.tuto) { r.innerHTML = ''; v.innerHTML = ''; v.className = ''; return; }
  // la vidéo choisie : en haut, bord à bord
  if (CR.vid) {
    const x = CR.vid;
    if (!v.dataset.id || v.dataset.id !== x.id) {
      v.dataset.id = x.id;
      v.innerHTML = `<div class="cr-v${x.v ? ' vt' : ''}">${x.yt && !x.demo ? `<iframe src="https://www.youtube-nocookie.com/embed/${x.yt}?playsinline=1&rel=0&modestbranding=1" title="${esc(x.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` : `<div class="ft-vid drawn ft-c${x.c || 0}" onclick="this.classList.toggle('ft-play')"><span class="ft-gt"></span><span class="ft-big"></span><span class="bar"><i></i></span></div>`}</div>
        <div class="cr-vm"><span><b>${esc(x.t)}</b><small>${esc(x.by || '')} · ${FT_SRC[x.k] || ''}</small></span><button type="button" class="cr-chg" onclick="crTutoChange()">Changer</button></div>`;
    }
    r.innerHTML = '';
    return;
  }
  v.innerHTML = ''; delete v.dataset.id;
  const q = ($('f-title') && $('f-title').value || '').trim();
  const tabs = `<div class="ft-tabs" role="tablist">${Object.keys(FT_SRC).map(k => `<button type="button" role="tab" aria-selected="${CR.tab === k}" class="${CR.tab === k ? 'on' : ''}" onclick="crTab('${k}')">${FT_SRC[k]}</button>`).join('')}</div>`;
  if (!q) { r.innerHTML = ''; return; }
  let list = '', k = CR.tab, res = FT.res[k];
  const paste = `<p class="ft-or">Tu as déjà le lien d’une vidéo ?</p><div class="ft-key"><input id="cr-lnk" type="url" inputmode="url" placeholder="Colle un lien YouTube" autocomplete="off" onkeydown="if(event.key==='Enter')crLink()"><button type="button" onclick="crLink()">Voir</button></div>`;
  if (k === 'tt' || k === 'ig') { CR.list = ftDemo(k).map(x => Object.assign(x, {t: x.t.replace(/^[^:]+ :/, q + ' :')})); list = `<div class="ft-grid">${CR.list.map((x, j) => `<button type="button" class="ft-gi" onclick="crPick(${j})">${ftTh(x)}<span>${esc(x.t)}</span></button>`).join('')}</div><p class="ft-demo">Simulé : dans l’appli des stores, ce sera la vraie page de ${FT_SRC[k]}.</p>`; }
  else if (CR.load) list = '<p class="ft-demo">Je cherche…</p>';
  else if (!res) list = '';
  else if (res.nokey) list = `<p class="ft-demo">Pour chercher sur YouTube ici, il me faut ta clé YouTube (gratuite).</p><div class="ft-key"><input id="cr-key" placeholder="Ta clé YouTube (AIza…)" autocomplete="off" spellcheck="false"><button type="button" onclick="crKey()">OK</button></div>` + paste;
  else if (!res.list || !res.list.length) list = `<p class="ft-demo">${res.err ? 'YouTube ne répond pas.' : 'Rien trouvé.'}</p>` + paste;
  else { CR.list = res.list; list = (k === 'sh' ? `<div class="ft-grid">${res.list.map((x, j) => `<button type="button" class="ft-gi" onclick="crPick(${j})">${ftTh(x)}<span>${esc(x.t)}</span></button>`).join('')}</div>` : res.list.map((x, j) => ftRow(x, `crPick(${j})`)).join('')) + paste; }
  r.innerHTML = `<div class="cr-res">${tabs}${list}</div>`;
}
function crKey() { const v = ($('cr-key').value || '').trim(); if (!v) return; LS.set('gms_ytkey', v); crTutoSearch(); }
function crLink() {
  const u = ($('cr-lnk').value || '').trim(), id = ytId(u);
  if (!id) { toast('Ce n’est pas un lien YouTube', true); return; }
  const sh = /shorts\//.test(u);
  crSet({id, k: sh ? 'sh' : 'yt', yt: id, v: sh, c: 0, t: 'Vidéo YouTube', by: 'YouTube', url: sh ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id});
}
function crPick(j) { const x = CR.list && CR.list[j]; if (x) crSet(x); }
// la vidéo choisie devient le tuto de la fiche (rangé en bas de la fiche, dans Tutos)
function crSet(x) {
  CR.vid = x; draft.links = (draft.links || []).filter(l => !l.crTuto);
  const l = {id: uid(), url: x.url, title: x.t, kind: 'tuto', src: x.k, by: x.by, d: x.d, c: x.c, crTuto: true};
  if (x.th) l.th = x.th; if (x.demo) { l.demo = true; l.demoId = x.id; }
  draft.links.unshift(l); draft.blocks = draft.blocks || {}; draft.blocks.coffre = true;
  crTutoRender(); crHint(); try { edLinksRender(); } catch (e) {}
  scrollTo({top: 0, behavior: 'smooth'});
}
function crTutoChange() { CR.vid = null; draft.links = (draft.links || []).filter(l => !l.crTuto); crTutoRender(); crHint(); try { edLinksRender(); } catch (e) {} }
// en descendant, la vidéo se réduit en petite barre en haut (elle continue de jouer) ; un toucher la rouvre
addEventListener('scroll', () => {
  const v = $('cr-tuv'), s = $('cr-tus'); if (!v || !CR.vid || !s) return;
  const mini = s.getBoundingClientRect().top < -40;
  if (mini === v.classList.contains('mini')) return;
  if (mini) { v.style.height = v.offsetHeight + 'px'; const tp = document.querySelector('#v-ed .ed-top'); v.style.setProperty('--mt', (tp ? Math.max(0, tp.getBoundingClientRect().bottom) : 0) + 'px'); } else v.style.height = '';   // la place reste : rien ne saute dans la page ; la barre se pose sous la barre du haut
  v.classList.toggle('mini', mini);
}, {passive: true, capture: true});
document.addEventListener('click', e => { const v = e.target.closest && e.target.closest('#cr-tuv.mini'); if (v && !e.target.closest('.cr-chg')) scrollTo({top: 0, behavior: 'smooth'}); });
