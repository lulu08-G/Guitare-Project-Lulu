/* ═══ 15/12 : remontée des erreurs (bugs JavaScript) vers notre Supabase, table « erreurs ».
   Rien de personnel : le message, la pile (sans les adresses complètes), l'écran, la version, « android » ou le navigateur.
   Au plus 5 envois par ouverture, une même erreur une seule fois, envoyés après le démarrage. Personne ne lit depuis l'appli. ═══ */
const GM_VER = '__GM_VER__';
const ER = {vu: new Set(), n: 0, file: []};
function erNet(s) { return String(s || '').replace(/(https?:|blob:|file:)\/\/[^\s)]*\/([^\/\s)?#]*)[^\s)]*/g, '$2').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '@'); }
// nos essais : un serveur local, ou l'émulateur de GitHub. L'appli Android aussi s'appelle « localhost » : elle, elle envoie (22/12)
const erEssai = () => natif() ? /sdk_gphone|Android SDK built for|Emulator/i.test(navigator.userAgent) : /^(localhost|127\.)/.test(location.hostname);
function erApp() {
  try { if (natif()) return 'android'; } catch (e) {}
  const u = navigator.userAgent, b = /Edg\//.test(u) ? 'edge' : /Firefox\//.test(u) ? 'firefox' : /Chrome\//.test(u) ? 'chrome' : /Safari\//.test(u) ? 'safari' : 'autre';
  return b + (/Mobi|Android|iPhone/.test(u) ? ' mobile' : ' pc');
}
function erNote(msg, pile) {
  msg = erNet(msg).slice(0, 300);
  if (!msg || ER.vu.has(msg) || ER.n >= 5) return;
  if (/^Script error\.?$|ResizeObserver loop/.test(msg)) return;   // bruit des navigateurs, sans intérêt
  ER.vu.add(msg); ER.n++;
  const ou = (document.querySelector('.view.on')?.id || '').replace(/^v-/, '');
  ER.file.push({v: GM_VER, o: ou, m: msg, p: erNet(pile).slice(0, 1500), a: erApp()});
  clearTimeout(ER.t); ER.t = setTimeout(erEnvoi, 3000);
}
async function erEnvoi() {
  if (typeof SB_URL === 'undefined' || !SB_URL || !navigator.onLine || location.protocol === 'file:') return;
  if (erEssai()) return;
  while (ER.file.length) {
    const b = ER.file.shift();
    try { await fetch(SB_URL + '/rest/v1/rpc/erreur_envoyer', {method: 'POST', headers: {apikey: SB_KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(b), keepalive: true}); } catch (e) { return; }
  }
}
window.addEventListener('error', e => { if (e && e.message) erNote(e.message, e.error && e.error.stack); });
window.addEventListener('unhandledrejection', e => { const r = e && e.reason; if (r) erNote(r.message || String(r), r.stack); });
