/* ═══════ LES VRAIES VIDÉOS TIKTOK / INSTAGRAM (10/12, retour de Lucas : « une vidéo Instagram ajoutée affiche encore l'ancienne maquette ») ═══════
   Un lien Instagram (reel, p, tv) ou TikTok (…/video/<id>) se lit dans les lecteurs officiels de ces sites (iframe, comme YouTube).
   Un lien court de TikTok (vm.tiktok.com/…) n'a pas l'id : on le demande au oEmbed de TikTok, et on le garde dans le lien (l.ttid).
   Si rien ne marche : une carte honnête « Ouvrir dans TikTok / Instagram », plus jamais la fausse vidéo de la maquette.
   Les exemples simulés (anciens liens « demo ») gardent leur dessin. Les sites sont dans la CSP (frame-src, connect-src). */
const vIg = u => { const m = String(u || '').match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]{5,})/i); return m ? {t: /^reels?$/i.test(m[1]) ? 'reel' : m[1].toLowerCase(), c: m[2]} : null; };
const vTt = u => { const m = String(u || '').match(/tiktok\.com\/(?:@[\w.-]+\/(?:video|photo)|v|embed(?:\/v2)?|player\/v1)\/(\d{8,})/i); return m ? m[1] : ''; };
const vKind = u => /tiktok\./i.test(u) ? 'tt' : /instagram\./i.test(u) ? 'ig' : '';
const vUrl = x => x.url || (x.link && x.link.url) || '';
function vEmbedSrc(x) {
  if (x.yt && !x.demo) return 'https://www.youtube.com/embed/' + encodeURIComponent(x.yt) + '?playsinline=1&rel=0&modestbranding=1';
  if (x.demo) return '';
  const u = vUrl(x), ig = vIg(u); if (ig) return `https://www.instagram.com/${ig.t}/${encodeURIComponent(ig.c)}/embed/`;
  const tt = x.ttid || (x.link && x.link.ttid) || vTt(u); if (tt) return `https://www.tiktok.com/player/v1/${tt}?description=1&music_info=0&rel=0&loop=1`;
  return '';
}
function vEmbedHTML(x) {
  const s = vEmbedSrc(x); if (!s) return '';
  const a = `src="${esc(s)}" title="${esc(x.t || 'La vidéo')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"`;
  if (!/^https:\/\/www\.instagram\.com\//.test(s)) return `<iframe ${a}></iframe>`;
  // Instagram (retour de Lucas, 10/12 : « je ne vois que le haut », « à la fin, play m'envoie sur Instagram ») :
  // le lecteur d'Instagram est une carte haute (nom, vidéo, j'aime) : on la réduit pour qu'elle tienne en entier ;
  // il est bridé (sandbox sans popups ni navigation du haut) pour ne plus sortir de l'appli ; « Revoir » le relance.
  requestAnimationFrame(vIgScan);
  return `<div class="vx-ig"><iframe ${a} scrolling="no" sandbox="allow-scripts allow-same-origin allow-presentation" onload="vIgFit(this)"></iframe><button type="button" class="vx-again" onclick="vIgAgain(this)" aria-label="Revoir la vidéo"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 10a5.5 5.5 0 1 0 1.8-4.1"/><path d="M4 3.5v3.2h3.2"/></svg>Revoir</button></div>`;
}
// la carte d'Instagram : largeur fixe, hauteur donnée par Instagram (message MEASURE), sinon estimée
const V_IGW = 360, V_IGH = new WeakMap();
const V_RO = typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => { const f = e.target.querySelector('iframe'); if (f) vIgFit(f); })) : null;
function vIgScan() { document.querySelectorAll('.vx-ig>iframe:not([data-fit])').forEach(vIgFit); }
function vIgFit(f) {
  const w = f && f.parentElement; if (!w || !f.isConnected) return;
  if (!f.dataset.fit) { f.dataset.fit = '1'; if (V_RO) V_RO.observe(w); }
  const cw = w.clientWidth, ch = w.clientHeight; if (!cw || !ch) return;
  const W = V_IGW, H = V_IGH.get(f) || Math.round(W * 16 / 9 + 220), k = Math.min(1, ch / H, cw / W);
  f.style.width = W + 'px'; f.style.height = H + 'px';
  const m = Math.round((cw - W * k) / 2);
  f.style.transform = `translate(${m}px,${Math.round((ch - H * k) / 2)}px) scale(${k.toFixed(4)})`;
  // « Revoir » : à droite de la vidéo s'il y a la place, sinon dans son coin du bas
  const b = w.querySelector('.vx-again'), bw = b && b.offsetWidth; if (bw) b.style.right = (m >= bw + 16 ? m - bw - 8 : m + 8) + 'px';
}
function vIgAgain(b) { const f = b && b.parentElement && b.parentElement.querySelector('iframe'); if (f) f.setAttribute('src', f.getAttribute('src')); }
addEventListener('message', e => {
  if (e.origin !== 'https://www.instagram.com') return;
  let d = e.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (er) { return; } }
  const h = d && d.type === 'MEASURE' && d.details && +d.details.height; if (!(h > 100 && h < 4000)) return;
  document.querySelectorAll('.vx-ig>iframe').forEach(f => { if (f.contentWindow === e.source && V_IGH.get(f) !== h) { V_IGH.set(f, h); vIgFit(f); } });
});
// un lien court de TikTok : on cherche l'id une fois (oEmbed), puis on redessine
const V_TT = {};
function vTtFind(x, done) {
  const u = vUrl(x); if (vKind(u) !== 'tt' || vEmbedSrc(x)) return false;
  if (V_TT[u] === false) return false;
  if (V_TT[u] === 'wait') return true;
  if (V_TT[u]) { x.ttid = V_TT[u]; if (x.link) x.link.ttid = V_TT[u]; return false; }
  V_TT[u] = 'wait';
  fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(u)).then(r => r.ok ? r.json() : null).then(j => {
    const id = j && (j.embed_product_id || vTt(j.html || '') || ((j.html || '').match(/data-video-id="(\d{8,})"/) || [])[1]);
    V_TT[u] = id || false; if (id) { x.ttid = id; if (x.link) x.link.ttid = id; }
  }).catch(() => { V_TT[u] = false; }).finally(() => { try { done(); } catch (e) {} });
  return true;
}
// quand la vidéo ne peut pas se lire ici
function vOutHTML(x, wait) {
  const n = FT_SRC[x.k] || (vKind(vUrl(x)) === 'tt' ? 'TikTok' : 'Instagram'), u = safeUrl(vUrl(x));
  return `<div class="vx-out">${mediSVG('curieuse', {size: 44})}<p>${wait ? 'Je cherche la vidéo…' : `${n} ne la laisse pas lire ici.`}</p>${u && !wait ? `<a class="vx-btn" href="${esc(u)}" target="_blank" rel="noopener">Ouvrir dans ${n}</a>` : ''}</div>`;
}
// la vidéo d'un lien TikTok / Instagram collé (au format d'une vidéo du tuto)
function vSocialV(u) {
  const k = vKind(u); if (!k || !safeUrl(u)) return null;
  const n = FT_SRC[k];
  return {id: 's' + Math.abs([...u].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)), k, v: true, c: k === 'tt' ? 2 : 3, t: 'Vidéo ' + n, by: '', url: safeUrl(u)};
}
// la recherche TikTok / Instagram : ces sites ne laissent pas chercher depuis une autre appli (plus de fausses vidéos)
function vSocialPanel(k, q, pasteFn, pasteId) {
  const n = FT_SRC[k], su = k === 'tt' ? 'https://www.tiktok.com/search?q=' + encodeURIComponent(q) : 'https://www.instagram.com/explore/search/keyword/?q=' + encodeURIComponent(q);
  return `<div class="ft-said">${mediSVG('curieuse', {size: 34})}<p>${n} ne laisse pas chercher ses vidéos depuis une autre appli. Trouve-la dans ${n}, puis Partager › Guitar Memory : elle arrive ici.</p></div>
    <a class="vx-btn" href="${esc(su)}" target="_blank" rel="noopener">Chercher dans ${n}</a>
    <p class="ft-or">Tu as déjà son lien ?</p><div class="ft-key"><input id="${pasteId}" type="url" inputmode="url" placeholder="Colle un lien ${n}" autocomplete="off" onkeydown="if(event.key==='Enter')${pasteFn}()"><button type="button" onclick="${pasteFn}()">Voir</button></div>`;
}
