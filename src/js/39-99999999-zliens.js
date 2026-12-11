/* ═══════ LIENS COURTS D'INSTAGRAM + VRAIES VIGNETTES DES TUTOS (11/12, retours de Lucas) ═══════
   « Avant ça marchait » : Instagram partage maintenant des liens courts (instagram.com/share/_qSyb0JPe) qui ne disent pas
   quelle vidéo c'est. Le téléphone ne peut pas suivre ce lien lui-même (Instagram l'interdit depuis une autre page) :
   notre petite fonction Supabase « lien » le suit et rend le vrai lien (…/reel/<code>/). Gardé ensuite dans gms_igr
   et dans la fiche. Tant que la fonction n'est pas en ligne : « Ouvrir dans Instagram », comme avant.
   Vignettes des tutos (« ça va pas, encore la maquette ») : TikTok = sa vraie image (oEmbed), Instagram = son lecteur
   en tout petit, plus jamais le fond dessiné de la maquette. */
const vIgShort = u => /instagram\.com\/share\//i.test(String(u || ''));
const V_IGR = (() => { try { return JSON.parse(localStorage.getItem('gms_igr') || '{}'); } catch (e) { return {}; } })();
const V_IGW8 = {};
const igR = u => V_IGR[u] || '';
// le vrai lien d'une vidéo, une fois le lien court suivi
const _vEmbedSrc0 = vEmbedSrc;
vEmbedSrc = function (x) {
  const u = vUrl(x);
  if (vIgShort(u)) { const r = igR(u); return r ? _vEmbedSrc0(Object.assign({}, x, {url: r, link: null})) : ''; }
  return _vEmbedSrc0(x);
};
// suivre un lien court (une fois), puis redessiner ; rend true tant qu'on cherche
function vIgFind(x, done) {
  const u = vUrl(x); if (!vIgShort(u) || igR(u)) return false;
  if (V_IGW8[u] === false) return false;
  if (V_IGW8[u]) { V_IGW8[u].push(done); return true; }
  V_IGW8[u] = [done];
  fetch(SB_URL + '/functions/v1/lien?u=' + encodeURIComponent(u), {headers: {apikey: SB_KEY}})
    .then(r => r.ok ? r.json() : null).then(j => {
      const r = j && safeUrl(j.url || '');
      if (r && vIg(r) && !vIgShort(r)) { V_IGR[u] = r; try { localStorage.setItem('gms_igr', JSON.stringify(V_IGR)); } catch (e) {} vIgKeep(u, r); }
    }).catch(() => {}).finally(() => { const fs = V_IGW8[u] || []; V_IGW8[u] = igR(u) ? null : false; fs.forEach(f => { try { f(); } catch (e) {} }); });
  return true;
}
// la fiche garde le vrai lien (l'ancien reste dans l.share)
function vIgKeep(u, r) {
  (sheets || []).forEach(s => {
    let ch = false;
    (s.links || []).forEach(l => { if (l.url === u) { l.share = u; l.url = r; ch = true; } });
    if (ch) DB.put('sheets', clone(s));
  });
}
const _vTtFind0 = vTtFind;
vTtFind = function (x, done) { return vIgShort(vUrl(x)) ? vIgFind(x, done) : _vTtFind0(x, done); };
// l'écran du partage : l'aperçu attend le vrai lien
const _prcOpen0 = prcOpen;
prcOpen = async function (sh) {
  await _prcOpen0(sh);
  const u = sh && sh.link; if (!u || !vIgShort(u)) return;
  vIgFind({url: u}, () => { const r = igR(u); if (r && PRC.sh === sh) { sh.link = r; prcThumb(); } });
};
/* ── la vignette d'un tuto TikTok / Instagram (liste de la fiche, recherche) ── */
const V_TTH = {};   // images TikTok (signées, elles expirent : gardées le temps de la session)
function vThumbHTML(v) {
  const u = vUrl(v), cls = `ft-th v vth${v.k === 'ig' ? ' ig' : ''}`;
  if (v.k === 'tt') {
    const th = V_TTH[u];
    if (th === undefined && safeUrl(u)) {
      V_TTH[u] = '';
      fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(u)).then(r => r.ok ? r.json() : null).then(j => {
        const t = j && /^https:\/\//.test(j.thumbnail_url || '') ? j.thumbnail_url : '';
        if (!t) return; V_TTH[u] = t;
        document.querySelectorAll('.vth[data-u]').forEach(e => { if (e.dataset.u === u) { e.style.backgroundImage = `url('${t.replace(/'/g, '%27')}')`; e.classList.add('on'); } });
      }).catch(() => {});
    }
    return `<span class="${cls}${th ? ' on' : ''}" data-u="${esc(u)}"${th ? ` style="background-image:url('${esc(th)}')"` : ''}></span>`;
  }
  const s = vEmbedSrc(v);
  if (!s) {
    if (vIgFind(v, () => { if (typeof ftList === 'function') ftList(); if ($('ft') && typeof ftDraw === 'function') ftDraw(); })) {}
    return `<span class="${cls}" data-u="${esc(u)}"></span>`;
  }
  requestAnimationFrame(vIgScan);
  return `<span class="${cls} on" aria-hidden="true"><span class="vx-ig"><iframe src="${esc(s)}" title="Aperçu" tabindex="-1"${/\/reel\//.test(s) ? ' data-ig="reel"' : ''} scrolling="no" sandbox="allow-scripts allow-same-origin" loading="lazy" onload="vIgFit(this)"></iframe></span></span>`;
}
