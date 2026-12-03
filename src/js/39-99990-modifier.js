/* ═══════ MODIFIER = L'ÉCRAN DE CRÉER (bêta, 03/12, maquette A validée par Lucas) ═══════
   Maquette : https://claude.ai/artifact/Xs6p6VbLygom2bTsdYEjnM (section 1, A).
   Dans la fiche en lecture, « Modifier » ouvre l'éditeur de Créer sur cette fiche (accords avec « + », rythme comme dans Créer,
   Mes prises et Tutos) ; « Terminé » / Enregistrer ramène à la fiche en lecture. Plus de Garder, cœur, Partager, ⋯ ni En rythme ici.
   Les anciennes pages (l'ancienne fiche « Modifier », l'ancien S'entraîner) restent dans le Labo, « Les anciennes pages ». */
function flrEdit() {
  if (!cur || !fsBeta()) { flrSet('modif'); return; }
  stopPlay(); if (typeof flrHalt === 'function') flrHalt();
  editSheet(cur.id);
  const t = $('ed-title'); if (t) t.textContent = 'Modifier';
}

/* ── Labo : « Les anciennes pages » ── */
const OLD_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/></svg>';
function oldCardHTML() {
  return `<button type="button" class="lsn-card old-card" onclick="oldOpen()"><span class="lsn-ci">${OLD_IC}</span><span class="lsn-cc"><small>À part</small><b>Les anciennes pages</b><small>L’ancienne fiche « Modifier », l’ancien S’entraîner, l’ancien métronome</small></span><i aria-hidden="true">›</i></button>`;
}
function oldOpen() {
  const mine = sheets.slice(0, 30).map(s => `<button type="button" class="lbc-pick" onclick="oldFiche('${s.id}')"><b>${esc(s.title)}</b><small>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</small></button>`).join('');
  dpOpen('old-pages', `<div class="lbc-st"><div class="lbc-hi">${mediSVG('contente', {size: 44, anim: 'still'})}<p>Les pages d’avant, gardées pour comparer. Elles marchent encore.</p></div>
    <button type="button" class="mp-btn dk mo-wide" onclick="dpClose($('old-pages'));go('ent')">L’ancien S’entraîner</button>
    <button type="button" class="mp-btn dk mo-wide" onclick="dpClose($('old-pages'));MET1.old=true;go('metro')">L’ancien métronome</button>
    <b class="lbc-h">L’ancienne fiche « Modifier » : choisis une fiche</b><div class="lbc-list">${mine}</div></div>`, 'mp-full');
}
async function oldFiche(id) {
  dpClose($('old-pages'));
  await viewSheet(id); flrSet('modif');
}
(function oldInit() {
  if (!fsBeta()) return;
  const _home = rpHomeHTML; rpHomeHTML = function () { const h = _home.apply(this, arguments); return h.replace('<div class="rp-tabs"', oldCardHTML() + '<div class="rp-tabs"'); };
})();
