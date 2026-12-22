/* ═══ 22/12 : l'appli dans la vraie vie (tour de l'APK, « corrige les 8 défauts » de Lucas).
   Ici : ce qui sert à plusieurs écrans. Le reste est à sa place : écran allumé (27-sheet-view, wakeSync), fiche en cours gardée
   (23-6, edKeep), écriture vraiment finie (01-debut, DB.put), sauvegarde sans limite (37), mesures et bugs (01-erreurs, erEssai). ═══ */

/* une prise dans la mémoire du téléphone : false si ça n'a pas marché (plein le plus souvent), Médi le dit et rien ne se ferme */
async function mediaPut(o) {
  try { await DB.put('media', o); return true; }
  catch (e) { console.warn('media', e); toast('Pas encore gardée : ton téléphone est plein. Fais un peu de place, puis réessaie.', true); return false; }
}

/* ── micro ou caméra refusés : Médi explique, et ouvre les réglages du téléphone (appli Android) ── */
const micOccupe = e => !!e && /NotReadable|TrackStart|AbortError/.test(e.name || '');   // autorisé, mais une autre appli s'en sert
function micReglages() { natCall('reglages'); }
function micRefus(e, cam) {
  const q = cam ? 'la caméra' : 'le micro';
  if (micOccupe(e)) { toast(`${cam ? 'La caméra est prise' : 'Le micro est pris'} par une autre appli. Ferme-la, puis réessaie.`, true); return; }
  if (!natif()) { toast(cam ? 'Caméra refusée ou indisponible' : 'Micro refusé ou indisponible', true); return; }
  natAsk(`Je n’ai pas accès ${cam ? 'à la caméra ou au micro' : 'au micro'}. Dans les réglages, touche «\u00a0Autorisations\u00a0», puis autorise ${q}${cam ? ' et le micro' : ''}.`, ['Ouvrir les réglages', micReglages], ['Plus tard', () => {}]);
}

/* ── l'appli Android reste debout (l'accordeur et le métronome ne tiennent pas couchés), sauf pour filmer et pour une vidéo en plein écran ── */
{ let libre = false;
  const tourne = () => { const l = !!$('fp-cam') || !!document.fullscreenElement; if (l !== libre) { libre = l; natCall('tourne', {libre: l}); } };
  if (natif()) { new MutationObserver(tourne).observe(document.body, {childList: true}); document.addEventListener('fullscreenchange', tourne); }
}

/* ── texte agrandi dans le téléphone : les noms « Accordeur » et « Métronome » ne tiennent plus, on garde les logos (comme sur les petits écrans).
   La taille du texte ne se lit nulle part : on compare un mot à l'écran avec le même mot dessiné (canvas, jamais agrandi). ── */
function txtGros() {
  const s = document.createElement('span'); s.textContent = 'Accordeur Métronome';
  s.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;font:700 20px sans-serif;letter-spacing:0';
  document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove();
  const c = document.createElement('canvas').getContext('2d'); c.font = '700 20px sans-serif';
  const z = w / c.measureText('Accordeur Métronome').width;
  document.documentElement.classList.toggle('txt-gros', z > 1.03 && innerWidth / z < 390);
}
try { txtGros(); } catch (e) {}
addEventListener('resize', txtGros);
document.addEventListener('visibilitychange', () => { if (!document.hidden) txtGros(); });

/* ── le lien d'invitation d'un ami (…?ami=pseudo) ouvre l'appli Android si elle est là.
   Un lien de site ne peut pas l'ouvrir tout seul tant que le site n'est pas relié à l'appli (fichier assetlinks.json à la racine
   d'un domaine à nous, avec la clé de signature du Play Store) : la page le propose, et Chrome passe par medi://ami/<pseudo>
   (AndroidManifest.xml, MediPlugin.ami). Appli absente : on revient ici, sans reposer la question (&ici=1). ── */
function invAppli(a) {
  if (natif() || !/Android/i.test(navigator.userAgent)) return;
  const ici = encodeURIComponent(KO_URL + '?ami=' + a + '&ici=1');
  natAsk(`<b>${esc(a)}</b> t’invite sur Médi. Tu as déjà l’appli ?`, ['Ouvrir l’appli', () => { location.href = `intent://ami/${a}#Intent;scheme=medi;package=com.mediguitare.app;S.browser_fallback_url=${ici};end`; }], ['Rester ici', () => {}]);
}
async function invNat() {
  const r = await natCall('ami'), a = koPs(String((r && r.ami) || '').toLowerCase());
  if (a) { LS.set('gms_ko_inv', a); koInvGo(); }
}
natOn('ami', invNat);
