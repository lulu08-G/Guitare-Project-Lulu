/* ═══════ 08/12, choix de Lucas (https://claude.ai/artifact/S84Ji14oBfdfHUfSPZ42S8 et https://claude.ai/artifact/WZbmJB1fxEvCoKG72ub17g)
   O1  : une version déjà dans le carnet = un bouton en deux, « Ouvrir » + « Retirer » ; la bulle de Médi passe au-dessus du bandeau (elle cachait le bouton qui venait d'apparaître).
   T1  : métronome et accordeur sur une seule ligne (‹ · le nom · le logo de l'autre outil) ; (« Auto » de l'accordeur : l'interrupteur reste, demande de Lucas.)
   VC1 : une vidéo prend la forme de la vidéo (en hauteur : cadre en hauteur, centré).
   S1  : une couleur spéciale de Médi s'essaie : Médi la porte (« Essai »), sa bulle dit le défi et où on en est ; elle ne se garde qu'une fois gagnée.
   Et : le lecteur fixe (sans prise) n'a plus le petit Médi aux deux flèches, puisqu'il n'y a rien à changer. */

/* ── O1 ── */
{ const _sy = dsVerSync; dsVerSync = function (k) { _sy.apply(this, arguments); o1Sync(k); }; }
function o1Sync(k) {   // un seul bouton en deux (maquette O1) : « Ouvrir » et « Retirer » dans la même pilule, séparés par un trait
  const a = $('ds-add'); if (!a || !a.closest('.dvv-b2')) return;
  const done = a.classList.contains('done'); let w = a.closest('.o1-sp');
  a.classList.toggle('o1-o', done);
  if (done) {
    a.innerHTML = a.innerHTML.replace('Dans ton carnet · Ouvrir', 'Ouvrir');
    if (!w) { w = document.createElement('div'); w.className = 'o1-sp'; a.before(w); w.append(a); w.insertAdjacentHTML('beforeend', `<button type="button" class="o1-x" onclick="o1Rm(${k})">Retirer</button>`); }
  } else if (w) { w.before(a); w.remove(); }
}
async function o1Rm(k) {
  const x = CATALOG[k], mine = x && dsMine(x); if (!mine) return;
  const hasTk = (mine.media || []).length || (mine.parts || []).some(p => p.rec || (p.recAlt || []).length);
  if (hasTk) { O1K = k; fhDelAsk(mine.id); return; }   // des prises : Médi demande d'abord (elles partent avec)
  const copy = JSON.parse(JSON.stringify(mine));
  sheets = sheets.filter(z => z.id !== mine.id); await DB.del('sheets', mine.id);
  dsVerSync(k); if (curView === 'home' && typeof renderHome === 'function') renderHome();
  toast('Retirée de ton carnet.', false, async () => { sheets.push(copy); await DB.put('sheets', copy); dsVerSync(k); if (curView === 'home' && typeof renderHome === 'function') renderHome(); });
}
let O1K = null;
{ const _fd = fhDel; fhDel = async function (id) { await _fd.apply(this, arguments); if (O1K != null) { const k = O1K; O1K = null; dsVerSync(k); } }; }
// la bulle de Médi ne couvre pas le bandeau du bas d'une version
{ const _t = toast; toast = function () {
  _t.apply(this, arguments);
  const el = $('toast'), d = [...document.querySelectorAll('.dvv-ver .dvv-dock, .kz-gdock')].pop();
  if (!el) return;
  const r = d && d.getBoundingClientRect();
  el.style.bottom = r && r.height && r.top < innerHeight ? Math.round(innerHeight - r.top + 10) + 'px' : '';
}; }

/* ── T1 ── */
function t1Bar() {
  const nav = document.querySelector('#app-shell > nav'); if (!nav || nav.querySelector('.t1-back')) return;
  const t = $('nav-title'); if (t) t.insertAdjacentHTML('beforebegin', '<button type="button" class="t1-back" onclick="go(\'cof\')" aria-label="Retour au coffre"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>');
}
{ const _g = go; go = function (v) { const r = _g.apply(this, arguments); t1Bar(); return r; }; }
document.addEventListener('DOMContentLoaded', () => { t1Bar(); });

/* ── VC1 : le cadre prend la forme de la vidéo ── */
document.addEventListener('loadedmetadata', e => {
  const v = e.target; if (!v || v.tagName !== 'VIDEO' || !v.videoWidth) return;
  const b = v.closest('.fp-vid'); if (!b) return;
  const r = v.videoWidth / v.videoHeight;
  b.style.aspectRatio = `${v.videoWidth} / ${v.videoHeight}`;
  b.classList.add('vc1'); b.classList.toggle('vc1-h', r < 1);
  b.style.setProperty('--vr', r.toFixed(4));
}, true);

/* ── S1 : essayer une couleur spéciale ── */
const S1 = {try: null};
function s1Prog(v) {   // [défi, niveau à atteindre, où on en est, en attente des comptes]
  for (const d of DF) for (let i = 0; i < 3; i++) if (d.rw[i] && d.rw[i][1] === v) return {d, need: d.t[i], now: d.wait ? 0 : dfVal(d.k), wait: !!d.wait};
  return null;
}
mpLock = function (v) {
  const mat = MP_MATS.find(m => m[1] === v);
  if (!mat) { const r = dfRewardOf(v); $('mp-say').textContent = r ? `Celui-là se gagne avec un défi : ${r}.` : 'Celui-là se gagne avec un défi.'; return; }
  if (!S1.try) S1.prev = MP.st.mat || '';
  S1.try = v; MP.st.mat = v; mpEdRender();
};
{ const _r = mpEdRender; mpEdRender = function () {
  if (S1.try && MP.st.mat !== S1.try) S1.try = null;   // une autre couleur choisie : l'essai s'arrête
  _r.apply(this, arguments);
  const st = $('mp-stage'), ed = st && st.closest('.mp-ed'); if (!ed) return;
  let tag = st.querySelector('.s1-tag'), bar = ed.querySelector('.s1-bar');
  if (!S1.try) { if (tag) tag.remove(); if (bar) bar.remove(); return; }
  const m = MP_MATS.find(x => x[1] === S1.try), p = s1Prog(S1.try);
  if (!tag) st.insertAdjacentHTML('afterbegin', '<span class="s1-tag">Essai</span>');
  $('mp-say').textContent = !p ? `${m[0]} se gagne avec un défi.`
    : p.wait ? `${m[0]} se gagne : ${p.d.n.toLowerCase()}, ${p.need}${p.d.u}. Ça arrive avec les comptes.`
    : `${m[0]} se gagne : ${p.d.n.toLowerCase()}, ${p.need}${p.d.u}. Tu en es à ${Math.min(p.now, p.need)} sur ${p.need}.`;
  if (!bar) { ed.querySelector('.mp-say').insertAdjacentHTML('afterend', `<div class="s1-bar"><button type="button" class="mp-btn dk" onclick="s1Off()">Enlever</button><button type="button" class="mp-btn or" onclick="s1Defi()">Voir le défi</button></div>`); }
}; }
function s1Off() { MP.st.mat = S1.prev || ''; S1.try = null; mpEdRender(); }
function s1Defi() { s1Off(); if (typeof dfOpen === 'function') dfOpen(); }
{ const _o = mpEdOpen; mpEdOpen = function () { S1.try = null; return _o.apply(this, arguments); }; }
{ const _s = mpEdSave; mpEdSave = function () {
  if (S1.try) { const m = MP_MATS.find(x => x[1] === S1.try); MP.st.mat = S1.prev || ''; S1.try = null; _s.apply(this, arguments); toast(`${m ? m[0] : 'Cette couleur'} se garde une fois gagnée : ton Médi garde l’autre.`); return; }
  return _s.apply(this, arguments);
}; }

/* ── 08/12 (Lucas) : aimer une version se voit tout de suite dans Découvrir (cartes et page du morceau), sans attendre de rouvrir.
   Le cœur de Découvrir = « J'aime » (gms_likes) ; il n'a rien à voir avec Favoris, qui est un groupe de rangement de tes fiches. */
{ const _l = dsLike; dsLike = function (k) {
  _l.apply(this, arguments);
  const on = dsLikes().includes('cat:' + CATALOG[k].t);
  document.querySelectorAll('.dvv-vc').forEach(c => {
    const m = /dvvOpen\((\d+)\)/.exec(c.getAttribute('onclick') || ''), v = m && DVV_REG.get(+m[1]);
    if (!v || v.kind !== 'medi' || v.k !== k) return;
    v.liked = on; v.lk = on ? 1 : 0;
    const cv = c.querySelector('.dvv-cv'); c.outerHTML = dvvCard(v, cv ? cv.innerHTML : '');
  });
  document.querySelectorAll('.ds-best .ds-bs > span:first-child').forEach(s => { if (s.closest('.ds-best').querySelector(`[onclick="dvvVerMedi(${k})"]`)) s.innerHTML = `${dsIc('heart', 14)}${on ? 1 : 0}`; });
}; }

/* ── 08/12, vérification : le retour du téléphone ferme aussi la fête d'un défi ── */
NAVX.unshift(['#df-win', () => dpClose($('df-win'))]);
