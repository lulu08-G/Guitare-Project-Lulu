/* ═══ 14/12 : le pont vers l'appli des stores (Capacitor). natif() est vrai seulement dans l'appli Android / iPhone ;
   dans le navigateur, tout reste comme avant. Les fonctions du téléphone (rappels, note, place…) passeront par ici. ═══ */
const natif = () => { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };
if (natif()) document.documentElement.classList.add('natif');

/* 15/12 : le navigateur de l'appli Android n'a ni menu Partager, ni téléchargement, ni impression. Tout fichier qui sort
   de l'appli (image ou vidéo d'une fiche, sauvegarde) passe par le menu Partager du téléphone (MediPlugin fichier / envoyer). */
async function natEnvoi(blob, name, title) {
  try {
    const P = (m, o) => window.Capacitor.nativePromise('Medi', m, o), N = 524286;   // multiple de 3 : les morceaux de base64 se recollent
    for (let i = 0; i === 0 || i < blob.size; i += N) {
      const u = new Uint8Array(await blob.slice(i, i + N).arrayBuffer()); let b = '';
      for (let j = 0; j < u.length; j += 32768) b += String.fromCharCode.apply(null, u.subarray(j, j + 32768));
      await P('fichier', {nom: name, b64: btoa(b), debut: i === 0});
    }
    await P('envoyer', {nom: name, type: blob.type || 'application/octet-stream', titre: title || ''});
    return true;
  } catch (e) { return false; }
}
// enregistrer un fichier : un téléchargement dans le navigateur, le menu Partager dans l'appli
function gmSave(blob, name) {
  if (natif()) return natEnvoi(blob, name);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return Promise.resolve(true);
}
// imprimer (PDF) : la fenêtre du navigateur, ou celle du téléphone dans l'appli
function gmPrint() { if (natif()) return window.Capacitor.nativePromise('Medi', 'imprimer', {nom: document.title}).catch(() => {}); window.print(); }
