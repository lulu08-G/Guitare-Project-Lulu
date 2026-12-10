/* ═══════ JSON EXPORT / IMPORT ═══════ */
function exportSel() {
  const list = sheets.filter(s => selIds.has(s.id)).map(s => {
    const c = clone(s); delete c.media; delete c.tabImage; (c.parts||[]).forEach(p => { delete p.rec; delete p.recAlt; }); return c; // media blobs stay local
  });
  const blob = new Blob([JSON.stringify({app:'gms', v:2, sheets:list}, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `cahier-guitare-${list.length}-fiches.json`;
  a.click(); URL.revokeObjectURL(a.href);
  toast(`${list.length} fiche${list.length > 1 ? 's' : ''} exportée${list.length > 1 ? 's' : ''}, sans les médias`);
}
// un fichier importé peut venir de n'importe où : on n'en garde qu'une fiche bien formée (textes en texte, listes en listes, liens en http(s))
const txtCut = (v, n) => v == null ? '' : String(v).slice(0, n);
function sheetClean(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  try { s = JSON.parse(JSON.stringify(s)); } catch (e) { return null; }
  s.id = txtCut(s.id, 80); s.title = txtCut(s.title, 200); s.artist = txtCut(s.artist, 200); s.memo = txtCut(s.memo, 20000);
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  s.parts = (Array.isArray(s.parts) ? s.parts : []).filter(obj);
  s.parts.forEach(p => { p.name = txtCut(p.name, 200); if (p.note != null) p.note = txtCut(p.note, 20000); p.chords = (Array.isArray(p.chords) ? p.chords : []).filter(obj); p.chords.forEach(c => { c.name = txtCut(c.name, 40); }); });
  s.links = (Array.isArray(s.links) ? s.links : []).filter(l => obj(l) && safeUrl(l.url)).map(l => Object.assign(l, {url: safeUrl(l.url), title: txtCut(l.title, 200)}));
  s.media = (Array.isArray(s.media) ? s.media : []).filter(obj);
  return s;
}
function importJSON(inp) {
  const f = inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const d = JSON.parse(r.result);
      if (d && d.kind === 'backup' && Array.isArray(d.sheets)) { await restoreBackup(d); return; }
      const list = Array.isArray(d) ? d : d.sheets;
      if (!Array.isArray(list)) throw 0;
      let n = 0;
      for (const raw of list) {
        const s = sheetClean({...newSheet_(), ...(raw && typeof raw === 'object' ? raw : {}), id: uid(), updatedAt: Date.now()}); if (!s) continue;
        s.media = []; s.tabImage = null; (s.parts||[]).forEach(p => { delete p.rec; delete p.recAlt; });
        if (titleTaken(s.title)) s.title = uniqueTitle(s.title);
        if (!s.parts || !s.parts.length) s.parts = [newPart('')];
        sheets.push(s); await DB.put('sheets', s); n++;
      }
      renderHome(); toast(`${n} fiche${n > 1 ? 's' : ''} importée${n > 1 ? 's' : ''}`);
    } catch (e) { toast('Fichier illisible', true); }
  };
  r.readAsText(f); inp.value = '';
}

/* Sauvegarde complète : toutes les fiches + leurs médias (prises, images, audios) dans un seul fichier.
   La restauration remplace une fiche du même identifiant et ajoute les autres. */
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
async function backupAll() {
  try {
    const media = [];
    for (const m of await DB.all('media')) media.push({id: m.id, type: m.type || (m.blob && m.blob.type) || '', data: m.blob ? await blobToData(m.blob) : null});
    const data = {app: 'gms', v: 3, kind: 'backup', at: new Date().toISOString(), sheets: sheets.map(clone), media};
    if (TM_PRET && TME) data.perso = TME;   // « Ton Médi » (mode test) : les pièces gagnées suivent la sauvegarde
    const a = document.createElement('a'), d = new Date();
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type: 'application/json'}));
    a.download = `guitare-sauvegarde-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    LS.set('gms_backup_at', Date.now()); LS.set('gms_backup_n', sheets.length);
    toast(`Sauvegarde prête : ${sheets.length} fiche${sheets.length > 1 ? 's' : ''}`); renderHome();
  } catch (e) { toast('La sauvegarde a échoué', true); }
}
async function restoreBackup(d) {
  const ids = new Set(sheets.map(s => s.id));
  for (const m of Array.isArray(d.media) ? d.media : []) if (m && typeof m.id === 'string' && typeof m.data === 'string' && m.data.startsWith('data:')) { const blob = await (await fetch(m.data)).blob(); await DB.put('media', {id: m.id, blob, type: m.type || blob.type}); }
  let add = 0, upd = 0;
  for (const raw of d.sheets) {
    if (!raw || !raw.id) continue;
    const s = sheetClean(raw); if (!s) continue;
    if (ids.has(s.id)) { const k = sheets.findIndex(x => x.id === s.id); sheets[k] = s; upd++; } else { sheets.push(s); add++; }
    await DB.put('sheets', s);
  }
  if (d.perso && typeof tmRestaure === 'function') { try { tmRestaure(d.perso); } catch (e) {} }
  renderHome(); toast(`Sauvegarde restaurée : ${add} ajoutée${add > 1 ? 's' : ''}, ${upd} mise${upd > 1 ? 's' : ''} à jour`);
}
// rappel discret dans Fiches : jamais sauvegardé, ou plus de 14 jours et des fiches ont changé
// demande au navigateur de ne pas effacer les données de l'app quand il manque de place
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()); } catch (e) {}
