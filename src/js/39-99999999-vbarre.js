/* ═══════ LA BARRE DU LECTEUR DES TUTOS (I2, choix de Lucas 11/12, maquette https://claude.ai/artifact/C41AFcfqVnUuHeWL2U5pEq) ═══════
   Sous la vidéo d'un tuto (bulle des tutos et Créer) : le temps, −5 s, Médi ▶ (pastille ▶/⏸, il danse quand ça joue), +5 s, la vitesse, la loupe.
   YouTube et TikTok se pilotent par messages (sans script externe). Instagram ne se laisse pas piloter : reculer, avancer et la vitesse
   y sont pâles, les toucher fait dire à Médi « Désolé, Instagram bloque ça ici. » avec « Voir sur Instagram » ; Médi y devient « Revoir ».
   TikTok ne change pas de vitesse (même bulle). La loupe marche partout : ×2, on glisse pour se déplacer, on la retouche pour sortir.
   Notre appli ne télécharge jamais une vidéo d'Instagram ou de TikTok. */
const VBR_N = {yt: 'YouTube', tt: 'TikTok', ig: 'Instagram'}, VB_RATES = [1, .75, .5], VB = new WeakMap();
const vbKind = s => /youtube\.com\/embed\//.test(s) ? 'yt' : /tiktok\.com\/player\//.test(s) ? 'tt' : /instagram\.com\//.test(s) ? 'ig' : '';
const vbI = d => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">${d}</svg>`;
const VB_BACK = vbI('<path d="M5 4v4h4"/><path d="M5.4 8a6 6 0 1 1-.6 4.5"/><text x="10.6" y="13.6">5</text>');
const VB_FWD = vbI('<path d="M15 4v4h-4"/><path d="M14.6 8a6 6 0 1 0 .6 4.5"/><text x="9.4" y="13.6">5</text>');
const VB_LOUPE = vbI('<circle cx="8.5" cy="8.5" r="5.2"/><path d="M12.4 12.4L17 17M8.5 6.2v4.6M6.2 8.5h4.6"/>');
const VB_LOUPE0 = vbI('<circle cx="8.5" cy="8.5" r="5.2"/><path d="M12.4 12.4L17 17M6.2 8.5h4.6"/>');
const VB_PL = '<svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
const VB_AG = '<svg class="ia" width="12" height="12" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4v4h4"/><path d="M4.4 8a6 6 0 1 1-.4 4.4"/></svg>';
const vbFmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function vBarHTML(x) {
  const k = vbKind(vEmbedSrc(x)); if (!k) return '';
  const ig = k === 'ig', u = safeUrl(vUrl(x)) || (x.yt ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(x.yt) : '');
  requestAnimationFrame(vbScan);
  return `<div class="vbr" data-k="${k}" data-u="${esc(u)}"><span class="vbr-t">${ig ? '' : '0:00'}</span>
    <button type="button" class="vbr-b${ig ? ' off' : ''}" onclick="vbSeek(this,-5)" aria-label="Reculer de 5 secondes">${VB_BACK}</button>
    <button type="button" class="vbr-m${ig ? ' ag' : ''}" onclick="vbPlay(this)" aria-label="${ig ? 'Revoir la vidéo' : 'Lire'}"><span class="gm">${flrMi(36, 'gmi')}</span><span class="bd">${ig ? VB_AG : VB_PL}</span></button>
    <button type="button" class="vbr-b${ig ? ' off' : ''}" onclick="vbSeek(this,5)" aria-label="Avancer de 5 secondes">${VB_FWD}</button>
    <button type="button" class="vbr-r${k !== 'yt' ? ' off' : ''}" onclick="vbRate(this)" aria-label="Vitesse de lecture">1×</button>
    <button type="button" class="vbr-z" onclick="vbZoom(this)" aria-label="Loupe : agrandir un endroit de la vidéo" aria-pressed="false">${VB_LOUPE}</button></div>`;
}
// la vidéo d'une barre : la boîte juste au-dessus
const vbBox = b => b && b.previousElementSibling;
const vbFrame = b => { const x = vbBox(b); return x && x.querySelector('iframe'); };
const vbSt = b => { let s = VB.get(b); if (!s) VB.set(b, s = {t: 0, d: 0, on: false, r: 1}); return s; };
function vbScan() {
  document.querySelectorAll('.vbr:not([data-on])').forEach(b => {
    const f = vbFrame(b); if (!f) return;
    b.dataset.on = '1';
    if (b.dataset.k !== 'yt') return;
    const hi = () => vbListen(b); f.addEventListener('load', hi); [800, 2500, 6000].forEach(ms => setTimeout(hi, ms));
  });
}
function vbListen(b) { const f = vbFrame(b); if (f && f.contentWindow && b.isConnected) f.contentWindow.postMessage(JSON.stringify({event: 'listening', id: 3, channel: 'widget'}), '*'); }
function vbCmd(b, func, args) {
  const f = vbFrame(b); if (!f || !f.contentWindow) return;
  if (b.dataset.k === 'yt') f.contentWindow.postMessage(JSON.stringify({event: 'command', func, args: args || []}), '*');
  else if (b.dataset.k === 'tt') f.contentWindow.postMessage(Object.assign({type: func, 'x-tiktok-player': true}, args != null ? {value: args} : {}), '*');
}
function vbPaint(b) {
  const s = vbSt(b), t = b.querySelector('.vbr-t'), m = b.querySelector('.vbr-m');
  if (t && b.dataset.k !== 'ig') t.textContent = vbFmt(s.t);
  b.classList.toggle('on', s.on);
  if (m && b.dataset.k !== 'ig') m.setAttribute('aria-label', s.on ? 'Mettre en pause' : 'Lire');
}
function vbPlay(el) {
  const b = el.closest('.vbr'), s = vbSt(b);
  if (b.dataset.k === 'ig') { const f = vbFrame(b); if (f) f.setAttribute('src', f.getAttribute('src')); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); return; }
  s.on = !s.on; vbCmd(b, s.on ? (b.dataset.k === 'yt' ? 'playVideo' : 'play') : (b.dataset.k === 'yt' ? 'pauseVideo' : 'pause')); vbPaint(b);
}
function vbSeek(el, dt) {
  const b = el.closest('.vbr'); if (el.classList.contains('off')) { vbSay(b); return; }
  const s = vbSt(b); s.t = Math.max(0, Math.min(s.d || Infinity, s.t + dt));
  if (b.dataset.k === 'yt') vbCmd(b, 'seekTo', [s.t, true]); else vbCmd(b, 'seekTo', s.t);
  vbPaint(b);
}
function vbRate(el) {
  const b = el.closest('.vbr'); if (el.classList.contains('off')) { vbSay(b); return; }
  const s = vbSt(b); s.r = VB_RATES[(VB_RATES.indexOf(s.r) + 1) % VB_RATES.length];
  vbCmd(b, 'setPlaybackRate', [s.r]);
  el.textContent = String(s.r).replace('.', ',') + '×'; el.classList.toggle('lit', s.r !== 1);
}
// Médi s'excuse au-dessus de la barre (4 s), avec le lien vers la vidéo sur son site
function vbSay(b) {
  const n = VBR_N[b.dataset.k] || 'Ce site', u = b.dataset.u;
  let m = b.querySelector('.vbr-say'); if (m) m.remove();
  b.insertAdjacentHTML('beforeend', `<div class="vbr-say" role="status">${mediSVG('curieuse', {size: 34, anim: 'still'})}<p>Désolé, ${n} bloque ça ici.</p>${u ? `<a class="vbr-out" href="${esc(u)}" target="_blank" rel="noopener">Voir sur ${n}<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M4 2h6v6M10 2L3 9"/></svg></a>` : ''}</div>`);
  m = b.querySelector('.vbr-say'); clearTimeout(b._say); b._say = setTimeout(() => { if (m.isConnected) { m.classList.add('out'); setTimeout(() => m.remove(), 250); } }, 4000);
}
// la loupe : la vidéo ×2, un voile par-dessus se glisse au doigt (un toucher ne met plus en pause)
function vbZoom(el) {
  const b = el.closest('.vbr'), x = vbBox(b), c = x && x.firstElementChild; if (!c) return;
  const on = !x.classList.contains('vbz');
  x.classList.toggle('vbz', on); el.classList.toggle('lit', on); el.setAttribute('aria-pressed', on); el.innerHTML = on ? VB_LOUPE0 : VB_LOUPE;
  el.setAttribute('aria-label', on ? 'Sortir de la loupe' : 'Loupe : agrandir un endroit de la vidéo');
  const old = x.querySelector('.vbr-pan'); if (old) old.remove();
  if (!on) { x.style.removeProperty('--zx'); x.style.removeProperty('--zy'); return; }
  const W = x.clientWidth, H = x.clientHeight; let zx = -W / 2, zy = -H / 2;
  const put = () => { zx = Math.min(0, Math.max(-W, zx)); zy = Math.min(0, Math.max(-H, zy)); x.style.setProperty('--zx', zx + 'px'); x.style.setProperty('--zy', zy + 'px'); };
  put();
  const p = document.createElement('div'); p.className = 'vbr-pan'; p.setAttribute('aria-hidden', 'true'); x.appendChild(p);
  let sx = 0, sy = 0, ox = 0, oy = 0, drag = false;
  p.addEventListener('pointerdown', e => { e.preventDefault(); drag = true; sx = e.clientX; sy = e.clientY; ox = zx; oy = zy; try { p.setPointerCapture(e.pointerId); } catch (_) {} });
  p.addEventListener('pointermove', e => { if (!drag) return; zx = ox + e.clientX - sx; zy = oy + e.clientY - sy; put(); });
  const up = () => { drag = false; }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up);
}
// ce que disent les lecteurs : le temps, lecture / pause, la durée
addEventListener('message', e => {
  if (!/^https:\/\/(www\.youtube\.com|www\.tiktok\.com)$/.test(e.origin)) return;
  const b = [...document.querySelectorAll('.vbr[data-on]')].find(b => { const f = vbFrame(b); return f && f.contentWindow === e.source; }); if (!b) return;
  let d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (er) { return; } }
  if (!d) return; const s = vbSt(b);
  if (b.dataset.k === 'yt') {
    const i = d.info; if (!i) return;
    if (typeof i.currentTime === 'number') s.t = i.currentTime;
    if (typeof i.duration === 'number' && i.duration > 0) s.d = i.duration;
    if (typeof i.playerState === 'number') s.on = i.playerState === 1 || i.playerState === 3;
  } else if (d['x-tiktok-player']) {
    const v = d.value;
    if (d.type === 'onCurrentTime' && v) { if (typeof v.currentTime === 'number') s.t = v.currentTime; if (v.duration > 0) s.d = v.duration; }
    else if (d.type === 'onStateChange') s.on = v === 1 || v === 3;
    else return;
  } else return;
  vbPaint(b);
});
