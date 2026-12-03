/* ═══════ Avant la sortie (bêta, 03/12, choix de Lucas sur https://claude.ai/artifact/8TSBuLrrmDLHpG1ACXnExP) ═══════
   13 : une bulle de Médi (notification) s'efface dès qu'une feuille s'ouvre (réglages, défis, choisir son Médi…).
   11 : l'accordeur n'a plus l'ancien bandeau de Répét' (« Débloque ton jeu », Murs / Suites / Rythmes, ancien bouton).
   15 : « Mes prises » vide dans la fiche en lecture : la carte « Filme-toi » (comme dans Créer). */
{ const _o = dpOpen; dpOpen = function () {
  { const t = $('toast'); if (t) { clearTimeout(t._t); t.classList.remove('show'); } }
  return _o.apply(this, arguments);
}; }
// 11 : l'accordeur et le métronome allument l'onglet Coffre (SPACE_OF = 'train'), mais sans l'ancien bandeau de Répét'
/* ── 03/12, 2e tour (choix de Lucas) : une pochette qui ne vient pas → la pochette de Médi, partout ── */
// image vide ou toute d'une couleur, image cassée sans « error », ou image qui n'arrive pas (réseau lent, hors ligne)
{ const _e = moCvErr; moCvErr = function (el) { if (el && el.parentNode) return _e.apply(this, arguments); }; }
setInterval(() => {
  if (document.hidden) return;
  const now = Date.now(), off = navigator.onLine === false;
  document.querySelectorAll('img.mo-cv').forEach(el => {
    if (el.complete) { if (!el.naturalWidth && el.getAttribute('src')) moCvErr(el); return; }
    if (!el.offsetParent) return;
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;   // pas encore à l'écran (chargement paresseux)
    el._t0 = el._t0 || now;
    if (off || now - el._t0 > 6000) moCvErr(el);
  });
}, 2000);
