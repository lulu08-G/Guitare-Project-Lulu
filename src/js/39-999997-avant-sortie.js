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
