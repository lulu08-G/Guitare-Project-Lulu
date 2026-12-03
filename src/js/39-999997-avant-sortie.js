/* ═══════ Avant la sortie (bêta, 03/12, choix de Lucas sur https://claude.ai/artifact/8TSBuLrrmDLHpG1ACXnExP) ═══════
   13 : une bulle de Médi (notification) s'efface dès qu'une feuille s'ouvre (réglages, défis, choisir son Médi…).
   11 : l'accordeur n'a plus l'ancien bandeau de Répét' (« Débloque ton jeu », Murs / Suites / Rythmes, ancien bouton).
   15 : « Mes prises » vide dans la fiche en lecture : la carte « Filme-toi » (comme dans Créer). */
{ const _o = dpOpen; dpOpen = function () {
  if (fsBeta()) { const t = $('toast'); if (t) { clearTimeout(t._t); t.classList.remove('show'); } }
  return _o.apply(this, arguments);
}; }
// 11 : l'accordeur et le métronome allument l'onglet Coffre (SPACE_OF = 'train'), mais sans l'ancien bandeau de Répét'
{ const _r = renderSubnav; renderSubnav = function (v) {
  if (fsBeta() && (v === 'tuner' || v === 'metro' || v === 'm1')) { curView = v; document.querySelectorAll('.subnav,.tr-head').forEach(e => e.remove()); return; }
  return _r.apply(this, arguments);
}; }

/* ── 03/12, 2e tour (choix de Lucas) : une pochette qui ne vient pas → la pochette de Médi, partout ── */
// image vide ou toute d'une couleur, image cassée sans « error », ou image qui n'arrive pas (réseau lent, hors ligne)
{ const _e = moCvErr; moCvErr = function (el) { if (el && el.parentNode) return _e.apply(this, arguments); }; }
{ const _l = moCvLoad; moCvLoad = function (el) {
  if (!el.naturalWidth || el.naturalWidth < 8) return moCvErr(el);
  try {
    const n = 16, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(el, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; let lo = 765, hi = 0;
    for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (hi - lo < 30) return moCvErr(el);   // une seule couleur : pas une vraie pochette
  } catch (e) {}
  const r = _l.apply(this, arguments);
  // le cadre : 7 % de la pochette elle-même (en %, le padding suit la largeur du parent : dans Mon carnet l'image disparaissait)
  if (el.classList.contains('mo-fr')) el.style.padding = Math.max(2, Math.round((+el.getAttribute('width') || el.clientWidth || 44) * .07)) + 'px';
  return r;
}; }
setInterval(() => {
  const now = Date.now(), off = navigator.onLine === false;
  document.querySelectorAll('img.mo-cv').forEach(el => {
    if (el.complete) { if (!el.naturalWidth && el.getAttribute('src')) moCvErr(el); return; }
    if (!el.offsetParent) return;
    const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;   // pas encore à l'écran (chargement paresseux)
    el._t0 = el._t0 || now;
    if (off || now - el._t0 > 6000) moCvErr(el);
  });
}, 2000);
