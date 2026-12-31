/* ═══ 14/12 (Lucas : « super important ») : importer un audio ou une vidéo déjà sur le téléphone.
   Dans la fenêtre des prises (fiche, Créer, Modifier, coffre) : une ligne « Importer de mon téléphone » (Lucas : « l'ancien, c'est très bien »).
   Le fichier va directement dans Mes prises (ou le coffre). Coffre : toucher n'importe où sur « M'enregistrer / Importer » ouvre ce même choix. ═══ */
const IMP_IC = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="1.8" width="10" height="16.4" rx="2.4"/><path d="M10 5.6v6.6M7.2 9.6l2.8 2.8 2.8-2.8M8.6 15.6h2.8"/></svg>';
const impRowHTML = () => `<button type="button" class="imp-row" onclick="impPick()"><span class="ic">${IMP_IC}</span><span><b>Importer de mon téléphone</b><small>un audio ou une vidéo que tu as déjà</small></span></button>`;
{ const _o = fpPopOpen; fpPopOpen = function (el, html) {
  if (typeof html === 'string' && html.includes("fpRecGo('video')") && !html.includes('imp-row')) arguments[1] = html + impRowHTML();
  return _o.apply(this, arguments);
}; }
function impPick(where) {
  if (where !== 'cof' && curView === 'cof') where = 'cof';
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
  if (!await mediaPut({id: mediaId, blob: f, type: f.type || (kind === 'video' ? 'video/mp4' : 'audio/mp4')})) return;
  cur.media = cur.media || [];
  const nom = prFichier(f.name);   // un nom de fichier qui dit quelque chose reste ; sinon le titre du morceau
  cur.media.push({id: uid(), mediaId, name: nom || prNeuf(cur, {kind}), auto: nom ? 0 : 1, kind, at: Date.now(), dur: +dur.toFixed(1)});
  if (typeof FP !== 'undefined') FP.all = false;
  if ($('fp-pop')) fpPopClose();
  await fpSave(); toast(kind === 'video' ? 'Ta vidéo est dans tes prises' : 'Ton audio est dans tes prises');
  viewSheet(cur.id, typeof svAll !== 'undefined' && svAll ? null : svPart);
}
/* ── le coffre : toucher n'importe où sur la ligne = le même choix que dans une fiche (Audio, Vidéo, Importer) ── */
function cofPick(el) {
  stopPlay();
  if (!cofIsBox(cur)) COF.cur0 = cur;
  cur = COF_BOX; COF.rec = true; COF.live = false;
  const a = $('cof-rb') || el;
  const mk = document.querySelector('#cc1-sw .ccm .mk'); if (mk) { mk.classList.remove('hop'); void mk.offsetWidth; mk.classList.add('hop'); }
  fpPopOpen(a, `<div class="fp-rr top">${fpMedi('fp-idle')}<p class="fp-said">Un audio ou une vidéo, sans créer de fiche. Tu la relies à un morceau ensuite.</p></div>
    <div class="fp-three two"><button type="button" onclick="fpRecGo('audio')">${FP_RECM}<b>${fpI('mic')}Audio</b><small>m’enregistrer</small></button><i class="sep" aria-hidden="true"></i>
    <button type="button" onclick="fpRecGo('video')">${FP_RECM}<b>${fpI('cam')}Vidéo</b><small>me filmer</small></button></div>`, 'fp-rp fp-pick');
}
{ const _h = cofHTML; cofHTML = function () {
  return _h.apply(this, arguments)
    .replace('<b>M’enregistrer</b>', '<b>M’enregistrer <span class="imp-sl">/</span> Importer</b>')
    .replace(/(id="ccm-sub">)[^<]*/, '$1audio, vidéo ou un fichier de ton tel')
    .replace(/onclick="cofRec\(\)"/g, 'onclick="cofPick(this)"')
    .replace(/onclick="cofKind\([^"]*\)" aria-label="[^"]*"/, 'onclick="cofPick(this)" aria-label="M’enregistrer ou importer"');
}; }
