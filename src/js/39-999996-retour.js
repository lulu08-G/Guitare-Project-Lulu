/* ═══════ Retour = vraiment retour (03/12, Lucas, avant la sortie) ═══════
   - Le retour du téléphone ferme d'abord, une par une, les feuilles et fenêtres arrivées après le 27/11
     (arpège, partager, vidéo, ranger, Mon carnet, relier une prise, mini-cours, saisir le rythme…), puis l'écran.
   - Filet : toute autre fenêtre ouverte (role="dialog" visible) se ferme par son bouton Fermer / Retour / ×.
   - Toutes les feuilles qui montent du bas se baissent au doigt (quand leur contenu est tout en haut). */
const NAVX = [
  // ce qui se pose devant une prise ouverte (22/12) : à fermer avant elle
  ['.dp-ov.cgu-ov:not(.off)', () => dpClose(document.querySelector('.dp-ov.cgu-ov:not(.off)'))],
  ['#sbm', () => sbmClose()],
  ...['#ko-rules', '#ko-ps', '#ko-log', '#kz-vis'].map(q => [q + ':not(.off)', () => dpClose(document.querySelector(q))]),
  ['#rq-ask.on', () => rqAskClose()],   // l'enregistreur demande avant d'abandonner (11/12) : le retour = Continuer
  ['#fp-cam', () => fpCamX()],
  ['#fp-pop', () => fpXClose()],
  ['#shv.on', () => shvClose()],
  ['#rf-sh', () => rfClose()],
  ['#cof-sh', () => cofLinkClose()],
  ['#fh-ask.on', () => fhAskClose()],
  ['#sh-pop.on', () => shClose()],
  ['#fh-pop.on', () => fhClose()],
  ['.mcr-pop', () => mcrClose()],
  ['#we:not([hidden])', () => weClose(true)],
  ['.lb3-reo.on', () => lb3ReoClose()]
];
const navxVis = el => { if (!el) return false; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
function navxGeneric() {
  const ds = [...document.querySelectorAll('[role="dialog"],[aria-modal="true"]')].filter(navxVis)
    .filter(d => !d.closest('#dbg-p') && !d.matches('.view'));
  const d = ds.pop(); if (!d) return false;
  const b = [...d.querySelectorAll('button')].find(x => navxVis(x) && /^(Fermer|Retour|Annuler)\b|^×$|^OK$/i.test((x.getAttribute('aria-label') || x.textContent || '').trim()));
  if (b) { b.click(); return true; }
  // sinon : son fond sombre (l'élément juste avant, ou la fenêtre elle-même si on la ferme en touchant à côté)
  const bg = d.previousElementSibling;
  if (bg && /(-bg|-dim|-ov)\b/.test(bg.id + ' ' + bg.className) && bg.onclick) { bg.click(); return true; }
  return false;
}
{ const _n = navCloseTop; navCloseTop = function () {
  for (const [sel, fn] of NAVX) { const el = document.querySelector(sel); if (el && navxVis(el)) { try { fn(); } catch (e) {} return true; } }
  if (_n.apply(this, arguments)) return true;
  return navxGeneric();
}; }

/* ── les feuilles du bas se baissent au doigt ── */
const NAVX_SW = [['#rq-ask .sh-box', () => rqAskClose()], ['#sh-pop .sh-box', () => shClose()], ['#fh-pop .sh-box', () => fhClose()], ['#fh-ask .sh-box', () => fhAskClose()],
  ['#fs-grp .fsg-box', () => fsGroupsClose()], ['#cof-sh', () => cofLinkClose()], ['#create-ask .ca-box', () => createAskClose()],
  ['.dp-ov .dp-in', el => dpClose(el.closest('.dp-ov'))]];   // réglages, mes défis, choisir son Médi…
function navxSwipe(el, close) {
  if (el._nsw || el._sw) return; el._nsw = 1;
  let y0 = null, x0 = 0, dy = 0, t0 = 0, moved = false;
  const scrolledUp = t => { for (let n = t; n && n !== document.body; n = n.parentElement) { if (n.scrollTop > 2) return true; if (n === el) break; } return false; };
  el.addEventListener('touchstart', e => {
    const t = e.target; y0 = null;
    if (t.closest('input,textarea,select,.rf-gw,.eg-gw6,.eg-gs,.ce-grid,.csh-g,.fh-thumbs') || scrolledUp(t)) return;
    y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; t0 = performance.now(); moved = false;
  }, {passive: true});
  el.addEventListener('touchmove', e => {
    if (y0 == null) return; const x = e.touches[0].clientX, d = e.touches[0].clientY - y0;
    if (!moved) {
      if (Math.abs(x - x0) > 8 && Math.abs(x - x0) > Math.abs(d)) { y0 = null; return; }
      if (d < -6) { y0 = null; return; }
      if (d > 10) moved = true; else return;
    }
    dy = Math.max(0, d); if (e.cancelable) e.preventDefault();
    el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`;
  }, {passive: false});
  const end = () => {
    if (y0 == null) return; y0 = null; if (!moved) return;
    const fast = dy / Math.max(1, performance.now() - t0) > .6;
    el.style.transition = 'transform .2s cubic-bezier(.2,.9,.3,1)';
    if (dy > 110 || (fast && dy > 30)) { el.style.transform = 'translateY(110%)'; setTimeout(() => { el.style.transition = ''; el.style.transform = ''; close(); }, 180); }
    else { el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 220); }
  };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
(function navxInit() {
  let q = 0;
  const scan = () => { q = 0; NAVX_SW.forEach(([sel, fn]) => document.querySelectorAll(sel).forEach(el => navxSwipe(el, () => fn(el)))); };
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(scan); }).observe(document.body, {childList: true, subtree: true});
  scan();
})();

/* ── 21/12 (Lucas : « sur une fiche, retour quitte l'appli ») : le bouton retour d'Android, dans l'appli des stores.
   Sans ce relais, le navigateur de l'appli (WebView) n'a pas d'historique géré : le retour fermait l'appli tout de suite.
   MainActivity.java appelle gmBack(peutReculer) : true = on s'en occupe, false = on est sur Mes fiches, l'appli peut se fermer. */
function gmBack(canBack) {
  try {
    if (navCloseTop()) return true;                 // une feuille, une fenêtre, une bulle : on la ferme
    if (curView === 'home' && !edDirty()) return false;   // Mes fiches : le retour quitte l'appli, comme partout
    if (canBack) { history.back(); return true; }   // l'écran d'avant (popstate fait le reste, y compris « Garder ma fiche ? »)
    navTo({v: 'home'}, true); return true;           // rien derrière : Mes fiches
  } catch (e) { console.error(e); return false; }
}
