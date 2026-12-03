/* ═══════ MODIFIER = L'ÉCRAN DE CRÉER (bêta, 03/12, maquette A validée par Lucas) ═══════
   Maquette : https://claude.ai/artifact/Xs6p6VbLygom2bTsdYEjnM (section 1, A).
   Dans la fiche en lecture, « Modifier » ouvre l'éditeur de Créer sur cette fiche (accords avec « + », rythme comme dans Créer,
   Mes prises et Tutos) ; « Terminé » / Enregistrer ramène à la fiche en lecture. Plus de Garder, cœur, Partager, ⋯ ni En rythme ici.
   L'ancien S'entraîner reste dans le Labo (?beta). */
function flrEdit() {
  if (!cur || !fsBeta()) { flrSet('modif'); return; }
  stopPlay(); if (typeof flrHalt === 'function') flrHalt();
  editSheet(cur.id);
  const t = $('ed-title'); if (t) t.textContent = 'Modifier';
}
