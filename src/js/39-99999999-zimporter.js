/* ═══ 14/12 (Lucas : « super important ») : importer un audio ou une vidéo déjà sur le téléphone.
   Dans la fenêtre Audio / Vidéo des prises (fiche, Créer, Modifier) : une ligne « Importer de mon téléphone ».
   Dans le coffre : « M'enregistrer / Importer ». Le fichier va dans Mes prises (ou le coffre), comme une prise faite dans l'appli. ═══ */
const IMP_IC = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="1.8" width="10" height="16.4" rx="2.4"/><path d="M10 5.6v6.6M7.2 9.6l2.8 2.8 2.8-2.8M8.6 15.6h2.8"/></svg>';
const impRowHTML = () => `<button type="button" class="imp-row" onclick="impPick()"><span class="ic">${IMP_IC}</span><span><b>Importer de mon téléphone</b><small>un audio ou une vidéo que tu as déjà</small></span></button>`;
{ const _o = fpPopOpen; fpPopOpen = function (el, html) {
  if (typeof html === 'string' && html.includes("fpRecGo('video')") && !html.includes('imp-row')) arguments[1] = html + impRowHTML();
  return _o.apply(this, arguments);
}; }
function impPick(where) {
  let inp = $('imp-in');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*,video/*'; inp.id = 'imp-in'; inp.hidden = true; document.body.appendChild(inp); }
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; if (f) impFile(f, where).catch(e => { console.error(e); toast('Ce fichier ne passe pas', true); }); };
  inp.click();
}
function impDur(f) {
  return new Promise(res => {
    const m = document.createElement(f.type.startsWith('video') ? 'video' : 'audio'), u = URL.createObjectURL(f), end = d => { URL.revokeObjectURL(u); res(isFinite(d) ? d : 0); };
    m.preload = 'metadata'; m.onloadedmetadata = () => end(m.duration); m.onerror = () => end(0); setTimeout(() => end(0), 4000); m.src = u;
  });
}
async function impFile(f, where) {
  const kind = (f.type || '').startsWith('video') ? 'video' : (f.type || '').startsWith('audio') ? 'audio' : /\.(mp4|mov|webm|m4v|3gp)$/i.test(f.name) ? 'video' : 'audio';
  if (where === 'cof') { stopPlay(); if (!cofIsBox(cur)) COF.cur0 = cur; cur = COF_BOX; COF.rec = true; }
  if (!cur) return;
  const dur = await impDur(f), mediaId = uid();
  await DB.put('media', {id: mediaId, blob: f, type: f.type || (kind === 'video' ? 'video/mp4' : 'audio/mp4')});
  cur.media = cur.media || [];
  cur.media.push({id: uid(), mediaId, name: (f.name || '').replace(/\.[^.]+$/, '').slice(0, 40) || (kind === 'video' ? 'Ma vidéo' : 'Mon audio'), kind, at: Date.now(), dur: +dur.toFixed(1)});
  if (typeof FP !== 'undefined') FP.all = false;
  if ($('fp-pop')) fpPopClose();
  await fpSave(); toast(kind === 'video' ? 'Ta vidéo est dans tes prises' : 'Ton audio est dans tes prises');
  viewSheet(cur.id, typeof svAll !== 'undefined' && svAll ? null : svPart);
}
function cofImp() { impPick('cof'); }
// le coffre : « M'enregistrer / Importer »
{ const _h = cofHTML; cofHTML = function () {
  return _h.apply(this, arguments).replace('<b>M’enregistrer</b>', '<b>M’enregistrer <span class="imp-sl">/</span> <span class="imp-cof" role="button" tabindex="0" onclick="event.stopPropagation();cofImp()" onkeydown="if(event.key===\'Enter\'){event.stopPropagation();cofImp()}">Importer</span></b>');
}; }
