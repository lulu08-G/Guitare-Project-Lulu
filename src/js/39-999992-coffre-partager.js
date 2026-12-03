/* ═══════ Mon coffre : « Partager » en haut à droite (bêta, 03/12, Lucas) ═══════
   À la place de l'ancien accordeur et du son (en haut à droite du Coffre) : un bouton Partager. Il ouvre la même feuille
   que « Partager » dans une fiche, mais on choisit d'abord la prise (audio ou vidéo, du Coffre ou d'une fiche), puis :
   « En vidéo » (l'écran 6B : accords si la prise a une fiche, Médi en signature) ou « Le fichier tel quel ». */
const CSH = {sid: null, mid: null, cur0: null};
const cshOn = () => typeof fsBeta === 'function' && fsBeta();
function cshFind() { const o = cofAll().find(o => o.s.id === CSH.sid && o.m.id === CSH.mid); return o || null; }
function cshOpen(e) {
  if (e) e.stopPropagation();
  const all = cofAll();
  if (!all.length) { toast('Enregistre d’abord une prise : elle se partage ici.'); return; }
  if (!cshFind()) { CSH.sid = all[0].s.id; CSH.mid = all[0].m.id; }
  let m = $('sh-pop');
  if (!m) {
    m = document.createElement('div'); m.id = 'sh-pop'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Partager');
    m.addEventListener('click', ev => { if (ev.target === m) shClose(); });
    document.body.appendChild(m);
  }
  const tile = o => fpPoch(o.m).replace(/^<button type="button" class="fp-po"/, `<button type="button" class="fp-po csh-t${o.s.id === CSH.sid && o.m.id === CSH.mid ? ' sel' : ''}" data-s="${o.s.id}" data-m="${o.m.id}" aria-pressed="${o.s.id === CSH.sid && o.m.id === CSH.mid}"`)
    .replace(/onclick="[^"]*"/, `onclick="cshPick('${o.s.id}','${o.m.id}')"`).replace(/<small>[^<]*<\/small>(?![\s\S]*<small>)/, `<small>${esc(cofLbl(o))}</small>`);
  const opt = (k, b, s, act) => `<button type="button" class="sh-opt" onclick="${act}"><span class="sh-k">${shIc(k)}</span><span class="sh-t"><b>${b}</b><small>${s}</small></span><span class="sh-go" aria-hidden="true">›</span></button>`;
  m.innerHTML = `<div class="sh-box csh-box"><div class="ca-grab"></div><h3>Partager</h3>
    ${mediBulle('contente', 'Choisis la prise à partager.', {size: 34, cls: 'fh-say'})}
    <div class="csh-g">${all.map(tile).join('')}</div>
    ${opt('vid', 'En vidéo', 'Pour TikTok, Reels, Shorts · Médi en signature', 'cshVideo()')}
    ${opt('link', 'Le fichier tel quel', 'L’audio ou la vidéo, sans rien dessus', 'cshFile()')}
    <button type="button" class="sh-x" onclick="shClose()">Fermer</button></div>`;
  m.classList.add('on');
  try { fpHydrate(m); } catch (e) {}
}
function cshPick(sid, mid) {
  CSH.sid = sid; CSH.mid = mid;
  document.querySelectorAll('#sh-pop .csh-t').forEach(b => { const on = b.dataset.s === sid && b.dataset.m === mid; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
}
async function cshVideo() {
  const o = cshFind(); if (!o) return;
  shClose(); CSH.cur0 = cur; cur = o.s;
  await shvOpen();
  const k = (SHV.opts || []).findIndex(x => x.id === o.m.mediaId);
  if (k > 0) { SHV.sel = k; await shvRebuild(); }
}
async function cshFile() {
  const o = cshFind(); if (!o) return;
  try {
    const r = await DB.get('media', o.m.mediaId); if (!r || !r.blob) { toast('Je ne retrouve pas cette prise.', true); return; }
    const ext = /mp4/.test(r.blob.type) ? 'mp4' : /webm/.test(r.blob.type) ? 'webm' : /ogg/.test(r.blob.type) ? 'ogg' : /mpeg|mp3/.test(r.blob.type) ? 'mp3' : o.m.kind === 'video' ? 'webm' : 'webm';
    const base = String(o.m.name || (o.m.kind === 'video' ? 'ma-video' : 'mon-audio')).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'ma-prise';
    shClose(); await shSend(r.blob, base + '.' + ext, o.m.name || 'Ma prise');
  } catch (e) { toast('Je n’ai pas pu partager cette prise.', true); }
}
(function cshInit() {
  if (!cshOn()) return;
  const t = document.querySelector('.nav-tools');
  if (t && !t.querySelector('.csh-btn')) t.insertAdjacentHTML('beforeend', `<button type="button" class="btn-icon csh-btn" onclick="cshOpen(event)" aria-label="Partager une prise" title="Partager">${shIc('share')}</button>`);
  const sync = () => document.body.classList.toggle('csh-cof', typeof curView !== 'undefined' && curView === 'cof');
  const _g = go; go = function () { const r = _g.apply(this, arguments); try { sync(); } catch (e) {} return r; };
  // la vidéo fermée : la fiche d'avant redevient « cur »
  const _c = shvClose; shvClose = function () { const r = _c.apply(this, arguments); if (CSH.cur0 !== null && !(typeof SHV !== 'undefined' && SHV.busy)) { cur = CSH.cur0; CSH.cur0 = null; } return r; };
  sync();
})();
