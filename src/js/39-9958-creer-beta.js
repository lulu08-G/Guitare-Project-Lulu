/* ═══════ « CRÉER » REFAIT (bêta, 29/11) ═══════
   v1 : maquette https://claude.ai/artifact/Afga26URANwjSuj83ksE1Y ; v2 : https://claude.ai/artifact/3Tu1dTtEn5Xtmg8UuwnSBx
   + choix A1 (https://claude.ai/artifact/HcWoy378DcnTbvJGQXESqT) et retours de Lucas.
   - Le choix : le dessin d'avant (Médi qui saute, le titre, deux cartes), icônes Médi posées sans tuile (A1), nouveaux textes.
   - L'éditeur : une partie = ses accords ET son rythme dans la même carte ; le rythme s'enregistre avec l'enregistreur
     de la fiche (prises du rythme, médiator, bulle) ; « Ajouter une partie » est toujours le même bouton, avec Médi ;
     les 6 points (dès 2 parties) servent à réordonner ; pas de « Garder » ; l'écran ne se met pas en veille.
   - « + Accord » : un panneau compact (P1 sans « Souvent après » ni recherche, « Créer mon accord » en haut), un toucher
     ajoute l'accord (il vole) et ferme le panneau, comme « Créer mon accord » ; on le ferme en le glissant vers le bas.
   - Avec un tuto : un écran avant (le morceau, puis le choix de la vidéo), ensuite l'éditeur avec la vidéo en haut,
     qui se réduit en petite barre en descendant. Pas de grille proposée : chaque fiche est unique.
   - Tutos : le bloc de la fiche (pilule « Chercher », la grande bulle des tutos, lignes avec la croix). */
const CR_EYES = '<rect x="62" y="64" width="19" height="40" rx="9.5" fill="#121014"/><rect x="116" y="64" width="19" height="40" rx="9.5" fill="#121014"/>';
const CR_PEN = () => `<svg class="cr-ic" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-4 8) scale(.78)"><g transform="rotate(-14 100 111)"><path fill="#ff8a2a" d="${MEDI_BODY}"/>${CR_EYES}</g></g><g transform="rotate(38 160 120)"><rect x="146" y="40" width="28" height="122" rx="6" fill="#f6f1ea" stroke="#121014" stroke-width="8"/><path d="M146 162l14 30 14-30z" fill="#ff8a2a" stroke="#121014" stroke-width="8" stroke-linejoin="round"/><path d="M146 66h28" stroke="#121014" stroke-width="8"/></g></svg>`;
const CR_TUTO = () => `<svg class="cr-ic" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-6 18) scale(.74)"><g transform="rotate(-14 100 111)"><path fill="#ff8a2a" d="${MEDI_BODY}"/>${CR_EYES}</g></g><rect x="96" y="40" width="108" height="76" rx="12" fill="#f6f1ea" stroke="#121014" stroke-width="8"/><path d="M140 62v32l26-16z" fill="#ff8a2a"/><path d="M150 116v40" stroke="#121014" stroke-width="8" stroke-linecap="round"/></svg>`;
// le choix : le dessin d'avant (choix A1 : Médi posé dans la carte, sans tuile)
function caBetaHTML() {
  return `<div class="ca-box cr-a1" onclick="event.stopPropagation()"><div class="ca-grab"></div>
    <div class="ca-medi">${mediSVG('contente', {size: 84, anim: 'jump'})}</div>
    <div class="ca-hd"><h3>On ajoute quoi à ton carnet ?</h3><p>Tu pourras toujours ajouter un tuto plus tard.</p></div>
    <button type="button" onclick="createAskClose();newSheet()"><span class="ca-i cr">${CR_PEN()}</span><span><b>Créer une fiche</b><small>La fiche-mémoire du morceau : ses accords et son rythme.</small></span></button>
    <button type="button" onclick="createAskClose();newSheetTuto()"><span class="ca-i cr">${CR_TUTO()}</span><span><b>Créer une fiche avec un tuto</b><small>La vidéo en haut, ta fiche se remplit dessous.</small></span></button>
    <button type="button" class="ca-x" onclick="createAskClose()">Annuler</button></div>`;
}

const CR = {tuto: false, tab: 'yt', vid: null, lock: null, pre: null};
function crHint() {
  let h = $('cr-hint'); const ta = document.querySelector('#v-ed .ed-ta');
  if (!ta) { if (h) h.remove(); return; }
  if (!h) { ta.insertAdjacentHTML('afterend', '<div id="cr-hint"></div>'); h = $('cr-hint'); }
  const n = draft ? draft.parts.reduce((a, p) => a + p.chords.length, 0) : 0;
  h.innerHTML = n ? '' : `<div class="cr-said">${mediSVG('curieuse', {size: 40})}<p>Écris le titre, puis touche « + Accord » pour noter les accords dans l’ordre où tu les joues.</p></div>`;
}
// l'écran ne se met pas en veille pendant qu'on note (Lucas, 29/11)
async function crWake() {
  const want = typeof curView !== 'undefined' && curView === 'ed' && !document.hidden;
  try {
    if (want && !CR.lock && navigator.wakeLock) { CR.lock = await navigator.wakeLock.request('screen'); CR.lock.addEventListener('release', () => { CR.lock = null; }); }
    else if (!want && CR.lock) { const l = CR.lock; CR.lock = null; await l.release(); }
  } catch (e) { CR.lock = null; }
}
document.addEventListener('visibilitychange', crWake);
{ const _go = go; go = function (...a) { const r = _go.apply(this, a); try { crWake(); if (a[0] !== 'ed') crTutoOff(); else { crHint(); crTutRender(); } } catch (e) {} return r; }; }
{ const _rp = renderParts; renderParts = function (...a) { const r = _rp.apply(this, a); try { if (curView === 'ed') { crHint(); crTutRender(); } } catch (e) {} return r; }; }
{ const _ns = newSheet; newSheet = function (...a) { CR.tuto = false; CR.vid = null; crTutoRender(); return _ns.apply(this, a); }; }

/* ── la fiche en cours de création utilise les outils de la fiche (enregistreur, prises, bulle des tutos) ──
   Pendant qu'ils sont ouverts, « cur » désigne le brouillon ; rien n'est enregistré avant « Terminé ». */
const CRE = {on: false, cur0: null};
function crEditEnter() {
  if (CRE.on || curView !== 'ed' || !draft) return;
  draft.title = ($('f-title').value || '').trim() || draft.title; draft.artist = ($('f-artist').value || '').trim() || draft.artist;
  CRE.on = true; CRE.cur0 = cur; cur = draft;
}
function crEditEnd() {
  if (!CRE.on) return;
  CRE.on = false; cur = CRE.cur0; CRE.cur0 = null;
  if (curView === 'ed') { renderParts(); crTutRender(); }
}
const crEditLater = () => setTimeout(() => { if (CRE.on && !$('fp-pop') && !$('ft') && !$('fp-cam') && !FP.R) crEditEnd(); }, 0);
{ const _f = fpSave; fpSave = async function (...a) { if (CRE.on) return; return _f.apply(this, a); }; }
{ const _v = viewSheet; viewSheet = function (...a) { if (CRE.on) { crEditEnd(); return; } return _v.apply(this, a); }; }
{ const _c = fpPopClose; fpPopClose = function (quiet) { const r = _c.apply(this, arguments); if (!quiet && CRE.on) crEditLater(); return r; }; }
{ const _c = ftClose; ftClose = function (...a) { const r = _c.apply(this, a); if (CRE.on) setTimeout(crEditLater, 340); return r; }; }
for (const k of ['fpRec', 'fpTakePop']) { const _f = window[k]; window[k] = function (...a) { if (curView === 'ed') crEditEnter(); return _f.apply(this, a); }; }

/* ── une partie complète : accords puis rythme, dans la même carte ── */
function crRhHTML(p, i) {
  const has = pWay(p) !== 'none';
  return `<div class="cr-rh"><span class="cr-rl">Rythme</span>${has ? rbHTML('draft', i) : ''}${fpTakesRow(p, i)}${has || p.rec ? '' : `<div class="ed-alt b"><button type="button" onclick="weOpen('draft',${i})">Saisir à la main</button><button type="button" onclick="weOpen('draft',${i},'arp')">Arpège</button></div>`}</div>`;
}
// « Ajouter une partie » : toujours le même bouton, avec Médi
function crAddPart() {
  // 03/12 (Lucas) : Partie 1, Partie 2, Partie 3… dans l'ordre d'ajout, renommables au toucher comme avant
  if (draft.parts.length === 1 && !draft.parts[0].name) draft.parts[0].name = 'Partie 1';
  const used = new Set(draft.parts.map(p => p.name)); let k = draft.parts.length + 1; while (used.has('Partie ' + k)) k++;
  const n = 'Partie ' + k;
  draft.parts.push(newPart(n)); edNaming.clear(); renderParts();
  setTimeout(() => { const c = document.querySelectorAll('#parts-ed .part-card'), l = c[c.length - 1]; if (l) l.scrollIntoView({behavior: 'smooth', block: 'center'}); }, 30);
}

/* ── le panneau « + Accord » : compact (P1 retouché) ── */
const CR_FAMS = [['top', 'Courants'], ['maj', 'Majeurs'], ['min', 'Mineurs'], ['7', '7'], ['sus', 'sus'], ['add', 'add9']];
{ const _s = edCpSheet; edCpSheet = function (gy) {
  let host = $('cp-sheet');
  if (!host) { host = document.createElement('div'); host.id = 'cp-sheet'; document.body.appendChild(host); }
  const open = cp.ed && curView === 'ed';
  host.classList.toggle('on', open); host.classList.toggle('cr', open);
  if (!open) { host.innerHTML = ''; return; }
  const mine = cp.tab === 'mine';
  host.innerHTML = `<div class="cp-back" onclick="cpToggle('ed')"></div><div class="cp-sheet-in cr-cp" role="dialog" aria-modal="true" aria-label="Ajouter un accord"><span class="cp-grab" aria-hidden="true"></span>
    <div class="cr-cph"><b>${mine ? 'Mon accord' : 'Touche un accord'}</b><button type="button" class="cr-mine${mine ? ' on' : ''}" onclick="${mine ? "cpTab('ed',cp.last||'top')" : 'cmaOpen(cp.pi,-1)'}">${mine ? '‹ Les accords' : CR_PEN() + 'Créer mon accord'}</button></div>
    ${mine ? ceInlineHTML() : `<div class="cr-fams" role="tablist">${CR_FAMS.map(([k, l]) => `<button type="button" role="tab" aria-selected="${cp.tab === k}" class="${cp.tab === k ? 'on' : ''}" onclick="cpTab('ed','${k}')">${l}</button>`).join('')}</div>
      <div class="cr-g4">${cpList().map(c => `<button type="button" class="cp-cell" onclick="cpPick('ed','${esc(c.n)}')" aria-label="Ajouter ${esc(c.n)}"><b>${esc(c.n)}</b>${chordSVG({frets: c.f, fingers: c.g}, {size: .6})}</button>`).join('')}</div>`}</div>`;
  const inn = host.querySelector('.cp-sheet-in'); if (gy) inn.scrollTop = gy;
  crSwipe(inn, () => cpToggle('ed'));
}; }
// glisser vers le bas pour fermer (Lucas, 29/11 : « quand on swipe vers le bas, ça ne ferme pas »)
function crSwipe(el, close) {
  // au doigt (touch, pour pouvoir bloquer le défilement du navigateur) et à la souris ; seulement quand la liste est en haut
  let y0 = null, x0 = 0, dy = 0, t0 = 0, moved = false;
  const start = (x, y, t) => {
    y0 = null; if (!t || !t.closest || t.closest('input,textarea,.ce-grid,.cma-board,iframe')) return;
    const sc = t.closest('#ft-body,.cr-cp,.cr-pb,#cma'); if (sc && sc.scrollTop > 2) return;
    y0 = y; x0 = x; dy = 0; t0 = performance.now(); moved = false;
  };
  const move = (x, y, e) => {
    if (y0 == null) return; const d = y - y0;
    if (!moved) {
      if (Math.abs(x - x0) > 8 && Math.abs(x - x0) > Math.abs(d)) { y0 = null; return; }   // un glissé de côté (onglets) : on laisse
      if (d < -6) { y0 = null; return; }                                                   // vers le haut : la liste défile
      if (d > 10) moved = true; else return;
    }
    dy = Math.max(0, d); if (e.cancelable) e.preventDefault();
    el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`;
  };
  const end = () => {
    if (y0 == null) return; y0 = null; if (!moved) return;
    el.style.transition = 'transform .2s cubic-bezier(.2,.9,.3,1)'; const fast = dy / Math.max(1, performance.now() - t0) > .6;
    if (dy > 90 || (fast && dy > 30)) { el.style.transform = 'translateY(100%)'; setTimeout(close, 160); } else { el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 220); }
    el._noClick = true; setTimeout(() => el._noClick = false, 0);
  };
  el.addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length === 1) start(t.clientX, t.clientY, e.target); else y0 = null; }, {passive: true});
  el.addEventListener('touchmove', e => { const t = e.touches[0]; move(t.clientX, t.clientY, e); }, {passive: false});
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) start(e.clientX, e.clientY, e.target); });
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY, e); });
  el.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') end(); });
  el.addEventListener('click', e => { if (el._noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
}
// la bulle des tutos se ferme aussi en la glissant vers le bas (Lucas, 30/11)
{ const _m = ftMount; ftMount = function (...a) { const had = !!$('ft'); const r = _m.apply(this, a); const f = $('ft'); if (!had && f) crSwipe(f, ftClose); return r; }; }

/* ── les tutos de la fiche en cours : le bloc de la fiche ── */
function crTutRender() {
  let h = $('cr-tut'); const tl = document.querySelector('#v-ed .ed-tl');
  if (!tl || !draft) { if (h) h.remove(); return; }
  if (!h) { tl.insertAdjacentHTML('afterend', '<section id="cr-tut" class="fp-sec"></section>'); h = $('cr-tut'); }
  const ls = draft.links || [];
  h.innerHTML = `<div class="fp-sh"><div><b>Tutos</b></div>${ls.length ? `<button type="button" class="ft-find" onclick="crTutOpen()">${FT_LOUPE}Chercher</button>` : ''}</div>
    <div class="fp-tlist">${ls.length ? ls.map(l => `<div class="ft-rowx">${ftRow(ftLinkV(l), `crTutOpen('${l.id}')`, true)}<button type="button" class="ft-x" onclick="crTutRm('${l.id}')" aria-label="Retirer ce tuto"></button></div>`).join('')
      : fpDash('Un tuto pour l’apprendre ? Il se lit ici, sans quitter l’appli.', 'crTutOpen()', 'Chercher un tuto')}</div>`;
}
function crTutOpen(id) { crEditEnter(); if (id) ftOpenLink(id); else ftOpen(); }
function crTutRm(id) {
  const ls = draft.links || [], k = ls.findIndex(l => l.id === id); if (k < 0) return;
  const l = ls.splice(k, 1)[0]; if (l.crTuto) { CR.vid = null; crTutoRender(); }
  crTutRender(); toast('Tuto retiré', false, () => { draft.links.splice(k, 0, l); crTutRender(); });
}

/* ── « Créer une fiche avec un tuto » : un écran avant ──
   18/12 (choix de Lucas, maquette https://claude.ai/artifact/JazR9p9e1Nq79N8FyMb4rJ, animation 1) : une seule page, plus de clé YouTube ni de
   liste de résultats. Le morceau (un champ, la liste des vrais morceaux dessous), Médi propose de le chercher sur YouTube / TikTok / Instagram
   (leur propre recherche « <morceau> guitare tuto »), en gros l'animation « Partage-la à Médi » (un petit téléphone joue les trois gestes,
   les étapes s'allument avec lui), puis « ou colle un lien » et « Continuer sans tuto ». Styles : 99-zzztuto-partage.css (tut-). */
const TUT_NET = {
  yt: ['YouTube', q => 'https://www.youtube.com/results?search_query=' + q, '<svg viewBox="0 0 20 20"><rect x="1.5" y="4" width="17" height="12" rx="4" fill="currentColor"/><path class="tut-h" d="M8.3 7.3v5.4l4.6-2.7z"/></svg>'],
  tt: ['TikTok', q => 'https://www.tiktok.com/search?q=' + q, '<svg viewBox="0 0 20 20"><path d="M11 2.5h2.6c.2 2 1.4 3.2 3.4 3.4v2.6c-1.3 0-2.4-.4-3.4-1v5.4a4.8 4.8 0 1 1-4.8-4.8v2.7a2.1 2.1 0 1 0 2.2 2.1z" fill="currentColor"/></svg>'],
  ig: ['Instagram', q => 'https://www.instagram.com/explore/search/keyword/?q=' + q, '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="2.5" width="15" height="15" rx="4.5"/><circle cx="10" cy="10" r="3.4"/><circle cx="14.4" cy="5.6" r=".6" fill="currentColor"/></svg>']};
const TUT_MED = c => `<svg class="${c}" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z"/><rect class="e" x="72" y="64" width="20" height="42" rx="10"/><rect class="e" x="124" y="64" width="20" height="42" rx="10"/></g></svg>`;
const TUT_PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4v12l10-6z" fill="currentColor"/></svg>';
function newSheetTuto() {
  CR.pre = {q: '', a: '', song: null};
  let o = $('cr-pre'); if (!o) { document.body.insertAdjacentHTML('beforeend', '<div id="cr-pre" role="dialog" aria-label="Créer une fiche avec un tuto"></div>'); o = $('cr-pre'); }
  crPreRender(); requestAnimationFrame(() => o.classList.add('on'));
  setTimeout(() => { const t = $('cr-pre-q'); if (t && CR.pre && !CR.pre.q) t.focus(); }, 300);
}
function crPreClose() { const o = $('cr-pre'); if (!o) return; o.classList.remove('on'); setTimeout(() => o.remove(), 260); CR.pre = null; }
const tutQ = () => { const P = CR.pre; return P ? (P.q.trim() + (P.a.trim() ? ' ' + P.a.trim() : '')).trim() : ''; };
function crPreRender() {
  const o = $('cr-pre'), P = CR.pre; if (!o || !P) return;
  o.innerHTML = `<div class="cr-pt"><button type="button" class="ed-x" onclick="crPreClose()" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><span>Avec un tuto</span><i></i></div>
    <div class="cr-pb tut">
      <div class="cr-said">${mediSVG('curieuse', {size: 46})}<p id="tut-say"></p></div>
      <input id="cr-pre-q" class="cr-big" placeholder="Le morceau, l’artiste" aria-label="Le morceau, l’artiste" value="${esc(P.q + (P.a ? ', ' + P.a : ''))}" autocomplete="off" enterkeyhint="done" oninput="tutIn(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}">
      <p class="tut-q" id="tut-q"></p>
      <div class="tut-src">${Object.keys(TUT_NET).map(n => `<button type="button" onclick="tutGo('${n}')">${TUT_NET[n][2]}${TUT_NET[n][0]}</button>`).join('')}</div>
      <section class="tut-how" aria-label="Comment envoyer une vidéo à Médi">
        <h2>Tu as trouvé ta vidéo ?<br><em>Partage-la à Médi.</em></h2>
        <div class="tut-in">
          <div class="tut-ph" aria-hidden="true">
            <div class="tut-pl">${TUT_PLAY}</div><div class="tut-cap"><i></i><i></i></div>
            <div class="tut-col"><i></i><i></i><i class="sh"><svg viewBox="0 0 20 20"><path d="M10 3l5 5h-3.4v6H8.4V8H5zM4 15.5h12v2H4z" fill="currentColor"/></svg></i></div>
            <div class="tut-sheet"><b>Partager</b><div class="tut-apps"><span><i></i>Mess.</span><span><i></i>Mail</span><span class="me"><i>${TUT_MED('tut-md')}</i>Médi</span><span><i></i>Notes</span></div></div>
            <div class="tut-got"><div class="v">${TUT_PLAY}</div>${TUT_MED('tut-mo')}<p>Je l’ai attrapée.</p></div>
            <div class="tut-f"></div>
          </div>
          <ol class="tut-st"><li><i>1</i><span>Sur la vidéo, touche <b>Partager</b>.</span></li><li><i>2</i><span>Choisis <b>Médi</b> dans la liste.</span></li><li><i>3</i><span>Ta fiche s’ouvre, <b>la vidéo en haut</b>.</span></li></ol>
        </div>
        <p class="tut-tip">Médi n’est pas dans la liste ? Glisse la rangée, ou touche « Plus ».</p>
      </section>
      <div class="tut-or">ou colle un lien</div>
      <div class="tut-lnk"><input id="cr-lnk" type="url" inputmode="url" placeholder="Lien YouTube, TikTok ou Instagram" aria-label="Lien de la vidéo" autocomplete="off" onkeydown="if(event.key==='Enter')tutLink()"><button type="button" onclick="tutLink()">Voir</button></div>
      <button type="button" class="cr-skip" onclick="mes('tuto_sans');crPreDone(null)">Continuer sans tuto</button>
    </div>`;
  tutUp();
  // la liste des vrais morceaux sous le champ (comme le titre d'une fiche)
  try { moAttach($('cr-pre-q'), {onPick: (s, r) => { const P = CR.pre, i = $('cr-pre-q'); if (!P || !i) return; P.song = s; P.q = (s || r).t || ''; P.a = (s || r).a || ''; i.value = P.q + (P.a ? ', ' + P.a : ''); i.blur(); tutUp(); }}); } catch (e) {}
}
function tutIn(v) { const P = CR.pre; if (!P) return; P.q = v; P.a = ''; P.song = null; tutUp(); }
function tutUp() {
  const q = tutQ(), a = $('tut-q'), b = $('tut-say'); if (!a || !b) return;
  a.innerHTML = q ? `Je cherche <b>« ${esc(q)} guitare tuto »</b> sur :` : 'Je le cherche pour toi sur :';
  b.textContent = q ? 'Choisis où chercher, je t’attends ici.' : 'Quel morceau tu veux apprendre ?';
}
function tutGo(n) {
  const q = tutQ(), t = $('cr-pre-q');
  if (!q) { if (t) t.focus(); return; }
  mes('tuto_cherche', n);
  window.open(TUT_NET[n][1](encodeURIComponent(q + ' guitare tuto')), '_blank', 'noopener');
}
function tutLink() { if (!($('cr-lnk').value || '').trim()) { $('cr-lnk').focus(); return; } mes('tuto_lien'); crLink(); }
function crPreGo() { crPreRender(); }   // (un morceau choisi dans Découvrir arrive ici déjà écrit : moTuto)
function crLink() {
  const u = ($('cr-lnk').value || '').trim(), id = ytId(u);
  if (!id) { const so = vSocialV(u); if (so) { so.t = CR.pre.q.trim() || so.t; crPreDone(so); return; } toast('Ce lien n’est pas une vidéo YouTube, TikTok ou Instagram', true); return; }
  const sh = /shorts\//.test(u);
  const x = {id, k: sh ? 'sh' : 'yt', yt: id, v: sh, c: 0, t: 'Vidéo YouTube', by: 'YouTube', url: sh ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id};
  crPreDone(x);
  ytMeta(id).then(m => {   // 02/12 : le vrai titre du tuto dès qu'on l'a
    if (!m) return; x.t = m.t; x.by = m.by;
    const l = draft && (draft.links || []).find(l => l.crTuto && l.url === x.url); if (l) { l.title = m.t; l.by = m.by; }
    try { crTutoRender(); crTutRender(); } catch (e) {}
  });
}
// on ouvre l'éditeur : le titre est déjà écrit, la vidéo choisie en haut
function crPreDone(x) {
  const P = CR.pre; if (!P) return;
  const q = P.q.trim(), a = P.a.trim();
  crPreClose();
  newSheet();
  if (q) { $('f-title').value = q; draft.title = q; }
  if (a) { $('f-artist').value = a; draft.artist = a; }
  try { $('f-title').dispatchEvent(new Event('input', {bubbles: true})); edSyncSave(); } catch (e) {}
  if (x) { CR.tuto = true; $('ed-title').textContent = 'Avec un tuto'; crSet(x); }
}
function crTutoOff() { if (!CR.tuto) return; CR.tuto = false; CR.vid = null; crTutoRender(); }
function crTutoRender() {
  let v = $('cr-tuv'); const ta = document.querySelector('#v-ed .ed-ta'); if (!ta) return;
  if (!v) { ta.insertAdjacentHTML('beforebegin', '<div id="cr-tuv"></div><i id="cr-tus"></i>'); v = $('cr-tuv'); }
  document.body.classList.toggle('cr-tuto', CR.tuto);
  if (!CR.tuto || !CR.vid) { v.innerHTML = ''; v.className = ''; v.style.height = ''; delete v.dataset.id; return; }
  const x = CR.vid; if (v.dataset.id === x.id) return;
  v.dataset.id = x.id;
  const emb = x.k === 'file' ? (x.kind === 'audio' ? `<audio src="${esc(x.obj)}" controls preload="metadata"></audio>` : `<video src="${esc(x.obj)}" controls playsinline preload="metadata"></video>`) : vEmbedHTML(x);
  const wait = !emb && vTtFind(x, () => { const w = $('cr-tuv'); if (w && CR.vid === x) { delete w.dataset.id; crTutoRender(); } });
  v.innerHTML = `<div class="cr-v${x.v ? ' vt' : ''}${x.k === 'file' ? ' file' : ''}">${emb || (x.demo ? `<div class="ft-vid drawn ft-c${x.c || 0}" onclick="this.classList.toggle('ft-play')"><span class="ft-gt"></span><span class="ft-big"></span><span class="bar"><i></i></span></div>` : vOutHTML(x, wait))}</div>
${emb && x.k !== 'file' ? vBarHTML(x) : ''}
    <div class="cr-vm"><span><b>${esc(x.t)}</b><small>${esc([x.by, FT_SRC[x.k]].filter(Boolean).join(' · '))}</small></span></div>`;
}
// la vidéo choisie devient le tuto de la fiche (rangé en bas, dans Tutos)
function crSet(x) {
  CR.vid = x; draft.links = (draft.links || []).filter(l => !l.crTuto);
  const l = {id: uid(), url: x.url, title: x.t, kind: 'tuto', src: x.k, by: x.by, d: x.d, c: x.c, crTuto: true};
  if (x.th) l.th = x.th; if (x.demo) { l.demo = true; l.demoId = x.id; }
  draft.links.unshift(l); draft.blocks = draft.blocks || {}; draft.blocks.coffre = true;
  crTutoRender(); crHint(); crTutRender();
}
// en descendant, la vidéo se réduit en petite barre sous la barre du haut (elle continue de jouer) ; un toucher remonte
addEventListener('scroll', () => {
  const v = $('cr-tuv'), s = $('cr-tus'); if (!v || !CR.vid || !s) return;
  document.body.classList.toggle('cr-solid', s.getBoundingClientRect().top < 72);   // la barre du haut flotte sur la vidéo, puis devient pleine (Lucas, 30/11)
  const mini = s.getBoundingClientRect().top < -40;
  if (mini === v.classList.contains('mini')) return;
  if (mini) { v.style.height = v.offsetHeight + 'px'; const tp = document.querySelector('#v-ed .ed-top'); v.style.setProperty('--mt', (tp ? Math.max(0, tp.getBoundingClientRect().bottom) : 0) + 'px'); } else v.style.height = '';
  v.classList.toggle('mini', mini);
}, {passive: true, capture: true});
document.addEventListener('click', e => { const v = e.target.closest && e.target.closest('#cr-tuv.mini'); if (v) scrollTo({top: 0, behavior: 'smooth'}); });
