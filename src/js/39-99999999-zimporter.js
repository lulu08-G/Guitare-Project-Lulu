/* ═══ 14/12 (Lucas : « super important ») : importer un audio ou une vidéo déjà sur le téléphone.
   Dans la fenêtre des prises (fiche, Créer, Modifier, coffre) : un 3e choix « Importer » à côté d'Audio et Vidéo
   (Médi tient une flèche à la place du rond rouge). Le fichier choisi passe par le même écran qu'une prise
   qu'on vient de faire (Médi joue, rogner, nom, Recommencer = un autre fichier, Garder).
   Coffre : toucher n'importe où sur « M'enregistrer / Importer » ouvre ce même choix. ═══ */
const FP_IMPM = `<svg class="fp-recm fp-impm" viewBox="-20 -10 240 250" aria-hidden="true"><g class="pk"><path class="mb" d="${MEDI_BODY}"/><path class="ar" d="M134 92H70M94 68L70 92l24 24"/></g></svg>`;
const impColHTML = () => `<i class="sep" aria-hidden="true"></i><button type="button" class="imp-col" onclick="impPick()">${FP_IMPM}<b>Importer</b><small>de mon tel</small></button>`;
{ const _o = fpPopOpen; fpPopOpen = function (el, html) {
  if (typeof html === 'string' && html.includes("fpRecGo('video')") && !html.includes('imp-col'))
    arguments[1] = html.replace(/(fpRecGo\('video'\)[\s\S]*?<\/button>)(\s*<\/div>)/, (m, a, b) => a + impColHTML() + b);
  return _o.apply(this, arguments);
}; }
function impPick(where) {
  if (where !== 'cof' && curView === 'cof') where = 'cof';
  let inp = $('imp-in');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*,video/*'; inp.id = 'imp-in'; inp.hidden = true; document.body.appendChild(inp); }
  const a = FP.anchor;
  inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; if (f) impFile(f, where, a).catch(e => { console.error(e); toast('Ce fichier ne passe pas', true); }); };
  inp.click();
}
// le fichier passe par l'écran « après une prise » (fpAfter) : on l'écoute, on le rogne, on le nomme, puis Garder
async function impFile(f, where, anchor) {
  const t = f.type || '', kind = t.startsWith('video') ? 'video' : t.startsWith('audio') ? 'audio' : /\.(mp4|mov|webm|m4v|3gp)$/i.test(f.name) ? 'video' : 'audio';
  if (where === 'cof') { stopPlay(); if (!cofIsBox(cur)) COF.cur0 = cur; cur = COF_BOX; COF.rec = true; }
  if (!cur) return;
  fpPopClose(true);
  toast(kind === 'video' ? 'J’ouvre ta vidéo' : 'J’ouvre ton audio');
  const R = FP.R = {kind, stage: 'after', blob: f, imp: true};
  if (anchor && anchor.isConnected) FP.anchor = anchor; else if (where === 'cof') FP.anchor = $('cof-rb');
  if (kind === 'audio') { try { R.buf = await recDecode(f); R.dur = R.buf.duration; } catch (e) { R.dur = await impDur(f); } }
  else R.dur = await impDur(f);
  if (FP.R !== R) return;
  await fpAfter(R);
}
function impDur(f) {
  return new Promise(res => {
    const m = document.createElement(f.type.startsWith('video') ? 'video' : 'audio'), u = URL.createObjectURL(f); let done = false;
    const end = d => { if (done) return; done = true; URL.revokeObjectURL(u); res(isFinite(d) ? d : 0); };
    m.preload = 'metadata'; m.onloadedmetadata = () => end(m.duration); m.onerror = () => end(0); setTimeout(() => end(0), 4000); m.src = u;
  });
}
// « Recommencer » sur un fichier importé : en choisir un autre
{ const _a = fpAgain; fpAgain = function () { const R = FP.R; if (R && R.imp) { const w = curView === 'cof' ? 'cof' : ''; fpPopClose(true); FP.R = null; impPick(w); return; } return _a.apply(this, arguments); }; }
{ const _f = fpAfter; fpAfter = async function (R) {
  const r = await _f.apply(this, arguments);
  if (R && R.imp) { const b = document.querySelector('#fp-pop .fp-btns .ghost'); if (b) b.textContent = 'Un autre fichier'; }
  return r;
}; }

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
