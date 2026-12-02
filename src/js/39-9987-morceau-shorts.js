/* ═══════ La page d'un morceau, V4a (bêta, 02/12, retour vocal n° 9) ═══════
   Maquette validée par Lucas : V4a sur https://claude.ai/artifact/UEuEy4LsXCygt5VWxYuaTZ
   En haut « Apprendre en 1 minute » : une rangée de Shorts YouTube (titre posé sur l'image, sans le nom de la chaîne), puis les versions,
   et en bas un bloc qui ne bouge pas : Médi + « Créer ma version ».
   D'où viennent les Shorts :
   - avec une clé YouTube (gms_ytkey, la même que les tutos de la fiche) : une recherche « titre artiste guitare tuto #shorts » (vidéos courtes),
     gardée 7 jours par morceau (gms_shorts) pour ne pas user la clé ; la version des stores passera par notre serveur (une recherche par morceau) ;
   - les liens que tu colles sur cette page (gms_shorts_lnk, par morceau) et les tutos YouTube de tes fiches de ce morceau ;
   - sinon : « Chercher sur YouTube » (ouvre la recherche) et « Coller un lien ». Rien d'inventé.
   Toucher un Short : il se lit ici (lecteur officiel de YouTube, sans cookies). Un lien TikTok / Instagram s'ouvre dans son appli. */
const DVS = {sk: '', s: null};
const dvsOn = () => typeof dvvOn === 'function' && dvvOn();
const dvsCache = () => LS.get('gms_shorts', {});
const dvsLnk = () => LS.get('gms_shorts_lnk', {});
const dvsQ = s => `${s.t} ${typeof moA1 === 'function' ? moA1(s.a) : s.a || ''} guitare tuto`;
function dvsList(sk) {
  const out = [], seen = new Set(), add = v => { const k = v.id || v.url; if (k && !seen.has(k)) { seen.add(k); out.push(v); } };
  (dvsLnk()[sk] || []).forEach(add);
  moMine(sk).forEach(s => (s.links || []).forEach(l => { const id = ytId(l.url); if (id) add({id, url: l.url, t: l.title && l.title !== 'Vidéo YouTube' && l.title !== 'Video' ? l.title : ''}); }));
  const c = dvsCache()[sk]; if (c && c.l) c.l.forEach(add);
  return out;
}
const dvsTh = v => v.id ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : '';
const DVS_C = ['#3b2a1f', '#1f2e38', '#2f2438', '#263322', '#38251f'];
function dvsTile(v, j) {
  const th = dvsTh(v), src = v.id ? '' : /tiktok\.com/.test(v.url) ? 'TikTok' : /instagram\.com/.test(v.url) ? 'Instagram' : 'Lien';
  return `<button type="button" class="dvs-t" style="background-color:${DVS_C[j % DVS_C.length]}${th ? `;background-image:url('${esc(th)}')` : ''}" onclick="dvsPlay(${j})" aria-label="${esc(v.t || 'Vidéo')}">
    ${src ? `<span class="dvs-src">${src}</span>` : ''}<span class="dvs-pl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></span>${v.t ? `<b>${esc(v.t)}</b>` : ''}</button>`;
}
function dvsRow() {
  const r = $('dvs-row'); if (!r || !DVS.s) return;
  const l = DVS.l = dvsList(DVS.sk), key = LS.get('gms_ytkey', '');
  const find = `<button type="button" class="dvs-t dvs-x" onclick="dvsYT()">${mediSVG('curieuse', {size: 34})}<span>Chercher des Shorts sur YouTube</span></button>`;
  const paste = `<button type="button" class="dvs-t dvs-x dvs-p" onclick="dvsPaste()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Coller un lien</span></button>`;
  r.innerHTML = l.map(dvsTile).join('') + (l.length && key ? '' : find) + paste;
  const t = DVS.s; if (key && !(dvsCache()[DVS.sk] && Date.now() - dvsCache()[DVS.sk].at < 7 * 864e5)) dvsFetch(DVS.sk, t, key);
}
async function dvsFetch(sk, s, key) {
  if (!navigator.onLine || DVS.busy === sk) return; DVS.busy = sk;
  try {
    const u = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=8&videoEmbeddable=true&videoDuration=short&relevanceLanguage=fr&q=${encodeURIComponent(dvsQ(s) + ' #shorts')}&key=${encodeURIComponent(key)}`;
    const j = await (await fetch(u)).json(); if (j.error) throw new Error(j.error.message);
    const un = x => { const t = document.createElement('textarea'); t.innerHTML = x; return t.value; };
    const c = dvsCache(); c[sk] = {at: Date.now(), l: (j.items || []).map(it => ({id: it.id.videoId, t: un(it.snippet.title).replace(/\s*#\S+/g, '').trim().slice(0, 80)}))};
    const ks = Object.keys(c); if (ks.length > 80) ks.sort((a, b) => c[a].at - c[b].at).slice(0, ks.length - 80).forEach(k => delete c[k]);
    LS.set('gms_shorts', c);
  } catch (e) { console.warn('Shorts :', e.message || e); }
  DVS.busy = '';
  if (DVS.sk === sk) dvsRow();
}
function dvsYT() { const s = DVS.s; if (!s) return; window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(dvsQ(s) + ' #shorts'), '_blank', 'noopener'); }
function dvsPlay(j) {
  const v = DVS.l && DVS.l[j]; if (!v) return;
  if (!v.id) { window.open(v.url, '_blank', 'noopener'); return; }
  dpOpen('dvs-play', `<div class="dvs-vid"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1" title="${esc(v.t || 'Short YouTube')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>${v.t ? `<p class="dvs-vt">${esc(v.t)}</p>` : ''}`, 'mp-full dvs-pov');
}
function dvsPaste() {
  dpOpen('dvs-lk', `<div class="mo-say">${mediSVG('curieuse', {size: 40})}<div><p>Colle le lien d’un Short, d’un TikTok ou d’un Instagram : il restera sur la page de ce morceau.</p></div></div>
    <input id="dvs-in" type="url" inputmode="url" placeholder="https://…" autocomplete="off" onkeydown="if(event.key==='Enter')dvsAdd()" class="dvs-in">
    <button type="button" class="mp-btn or mo-wide" onclick="dvsAdd()">Ajouter</button>`);
  setTimeout(() => { const i = $('dvs-in'); if (i) i.focus(); }, 300);
}
async function dvsAdd() {
  const u = (($('dvs-in') || {}).value || '').trim();
  if (!/^https?:\/\//.test(u)) { toast('Ce n’est pas un lien', true); return; }
  const id = ytId(u), L = dvsLnk(), a = L[DVS.sk] = L[DVS.sk] || [];
  if (a.some(x => x.url === u || (id && x.id === id))) { toast('Déjà sur la page'); dpClose($('dvs-lk')); return; }
  const v = {url: u, id: id || '', t: ''}; a.unshift(v); LS.set('gms_shorts_lnk', L);
  dpClose($('dvs-lk')); dvsRow(); toast('Ajouté au morceau.');
  if (id && typeof ytMeta === 'function') { const m = await ytMeta(id); if (m && m.t) { v.t = m.t; LS.set('gms_shorts_lnk', L); dvsRow(); } }
}
(function dvsInit() {
  if (!dvsOn() || typeof dvvSong !== 'function') return;
  const _ds = dvvSong;
  dvvSong = function (s) {
    const r = _ds.apply(this, arguments);
    try {
      const ov = $('ds-song'), db = ov && ov.querySelector('.dp-b'), sec = db && db.querySelector('.dvv-sec'); if (!sec) return r;
      DVS.s = s; DVS.sk = s.k || moKey(s.t, s.a);
      ov.classList.add('dvs-on');
      db.querySelectorAll('.mo-wide, .ds-last').forEach(e => e.remove());   // « Créer ma version » passe dans le bloc du bas ; les tutos, dans la rangée du haut
      sec.insertAdjacentHTML('beforebegin', `<section class="ds-sec dvs-sec"><div class="ds-sh"><h2>Apprendre en 1 minute</h2><small>Shorts YouTube</small></div><div class="dvs-row" id="dvs-row"></div></section>`);
      ov.querySelector('.dp-in').insertAdjacentHTML('beforeend', `<div class="dvs-dock"><span class="dvs-md">${mediSVG('contente', {size: 46})}</span><button type="button" class="dvs-cr" onclick="moCreate(${moArg({...s, k: DVS.sk})})"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7z"/></svg>Créer ma version</button></div>`);
      const LB = {lk: 'Les plus aimées', si: 'Simples', pr: 'Avec prise'};   // V4a : des puces plus courtes
      db.querySelectorAll('.dvv-chips button').forEach(b => { if (LB[b.dataset.m]) b.textContent = LB[b.dataset.m]; });
      dvsRow();
    } catch (e) { console.error(e); }
    return r;
  };
})();
