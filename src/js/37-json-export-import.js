/* ═══════ JSON EXPORT / IMPORT ═══════ */
function exportSel() {
  const list = sheets.filter(s => selIds.has(s.id)).map(s => {
    const c = clone(s); delete c.media; delete c.stu; delete c.tabImage; (c.parts||[]).forEach(p => { delete p.rec; delete p.recAlt; }); return c; // media blobs stay local
  });
  const blob = new Blob([JSON.stringify({app:'gms', v:2, sheets:list}, null, 2)], {type:'application/json'});
  gmSave(blob, `cahier-guitare-${list.length}-fiches.json`);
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
async function importJSON(inp) {
  const f = inp.files[0]; if (!f) return;
  inp.value = '';
  try {
    const d = await readBackup(f) || JSON.parse(await f.text());
    if (d && d.kind === 'backup' && Array.isArray(d.sheets)) { await restoreBackup(d); return; }
    const list = Array.isArray(d) ? d : d.sheets;
    if (!Array.isArray(list)) throw 0;
    let n = 0;
    for (const raw of list) {
      const s = sheetClean({...newSheet_(), ...(raw && typeof raw === 'object' ? raw : {}), id: uid(), updatedAt: Date.now()}); if (!s) continue;
      s.media = []; delete s.stu; s.tabImage = null; (s.parts||[]).forEach(p => { delete p.rec; delete p.recAlt; });
      if (titleTaken(s.title)) s.title = uniqueTitle(s.title);
      if (!s.parts || !s.parts.length) s.parts = [newPart('')];
      sheets.push(s); await DB.put('sheets', s); n++;
    }
    renderHome(); toast(`${n} fiche${n > 1 ? 's' : ''} importée${n > 1 ? 's' : ''}`);
  } catch (e) { toast(e && e.name === 'QuotaExceededError' ? 'Ton téléphone est plein : je n’ai pas pu tout remettre.' : 'Fichier illisible', true); }
}

/* Sauvegarde complète : toutes les fiches + leurs médias (prises, images, audios) dans un seul fichier.
   La restauration remplace une fiche du même identifiant et ajoute les autres.
   22/12 : fichier « .medi » = « MEDI4 <taille> », puis les fiches en JSON, puis les prises telles quelles, bout à bout. Avant, tout
   passait dans un seul texte en base64 : au-delà d'environ 20 minutes de vidéo, le téléphone refusait. Les prises ne passent plus en
   mémoire, à l'aller comme au retour. Les anciennes sauvegardes .json se restaurent toujours. Les prises libres du Hub
   (gms_coffre) en font partie. */
async function backupAll() {
  try {
    const M = (await DB.all('media')).filter(m => m.blob);
    const data = {app: 'gms', v: 4, kind: 'backup', at: new Date().toISOString(), sheets: sheets.map(clone), coffre: COF_BOX.media,
      media: M.map(m => ({id: m.id, type: m.type || m.blob.type || '', size: m.blob.size}))};
    if (TM_PRET && TME) data.perso = TME;   // « Ton Médi » (mode test) : les pièces gagnées suivent la sauvegarde
    const tete = new Blob([JSON.stringify(data)]), poids = M.reduce((n, m) => n + m.blob.size, 0);
    if (poids > 3e7) toast('Je prépare ta sauvegarde. Reste là un instant.');
    const d = new Date();
    const ok = await gmSave(new Blob([`MEDI4 ${tete.size}\n`, tete, ...M.map(m => m.blob)], {type: 'application/octet-stream'}), `medi-sauvegarde-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.medi`);
    if (ok === false) throw new Error('envoi');
    LS.set('gms_backup_at', Date.now()); LS.set('gms_backup_n', sheets.length);
    toast(`Sauvegarde prête : ${sheets.length} fiche${sheets.length > 1 ? 's' : ''}${M.length ? `, ${M.length} prise${M.length > 1 ? 's' : ''}` : ''}`); renderHome();
  } catch (e) { toast('La sauvegarde n’a pas pu se faire. Vérifie qu’il reste de la place sur ton téléphone.', true); }
}
// un fichier « .medi » : l'en-tête, et chaque prise comme un morceau du fichier (rien n'est chargé en mémoire) ; null si ce n'en est pas un
async function readBackup(f) {
  const m = (await f.slice(0, 40).text()).match(/^MEDI4 (\d{1,12})\n/); if (!m) return null;
  let at = m[0].length + +m[1];
  const d = JSON.parse(await f.slice(m[0].length, at).text());
  d.perdu = 0;
  d.media = (Array.isArray(d.media) ? d.media : []).map(x => {
    const n = Math.max(0, Math.floor(+(x && x.size) || 0)), o = {id: x && x.id, type: txtCut(x && x.type, 80)};
    if (at + n > f.size) d.perdu++; else o.blob = f.slice(at, at + n, o.type);   // fichier coupé en route : on remet ce qui est entier
    at += n; return o;
  }).filter(o => o.blob);
  return d;
}
async function restoreBackup(d) {
  const ids = new Set(sheets.map(s => s.id));
  for (const m of Array.isArray(d.media) ? d.media : []) {
    if (!m || typeof m.id !== 'string') continue;
    const blob = m.blob || (typeof m.data === 'string' && m.data.startsWith('data:') ? await (await fetch(m.data)).blob() : null);
    if (blob) await DB.put('media', {id: m.id, blob, type: m.type || blob.type});
  }
  if (Array.isArray(d.coffre)) {   // les prises libres du Hub : on ajoute celles qui manquent
    const id = x => typeof x === 'string' && /^[\w-]{1,80}$/.test(x);
    for (const m of d.coffre) if (m && id(m.id) && id(m.mediaId) && !COF_BOX.media.some(x => x.id === m.id)) {
      const o = {id: m.id, mediaId: m.mediaId, name: txtCut(m.name, 40), kind: m.kind === 'video' ? 'video' : 'audio', at: +m.at || 0, dur: +m.dur || 0};
      for (const k of ['a', 'b', 'tt']) if (m[k] != null) o[k] = +m[k] || 0;
      if (m.song && m.song.t) o.song = {t: txtCut(m.song.t, 200), a: txtCut(m.song.a, 200)};
      if (m.auto != null) o.auto = m.auto ? 1 : 0;
      COF_BOX.media.push(o);
    }
    cofSave();
  }
  let add = 0, upd = 0;
  for (const raw of d.sheets) {
    if (!raw || !raw.id) continue;
    const s = sheetClean(raw); if (!s) continue;
    if (ids.has(s.id)) { const k = sheets.findIndex(x => x.id === s.id); sheets[k] = s; upd++; } else { sheets.push(s); add++; }
    await DB.put('sheets', s);
  }
  if (d.perso && typeof tmRestaure === 'function') { try { tmRestaure(d.perso); } catch (e) {} }
  renderHome(); toast(`Sauvegarde restaurée : ${add} ajoutée${add > 1 ? 's' : ''}, ${upd} mise${upd > 1 ? 's' : ''} à jour${d.perdu ? `. Il manque ${d.perdu} prise${d.perdu > 1 ? 's' : ''} : le fichier est incomplet` : ''}`);
}
// rappel discret dans Fiches : jamais sauvegardé, ou plus de 14 jours et des fiches ont changé
// demande au navigateur de ne pas effacer les données de l'app quand il manque de place
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()); } catch (e) {}
