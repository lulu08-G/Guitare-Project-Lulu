/* ═══ 16/12, PARTAGER › MÉDI DANS L'APPLI ANDROID + LE VRAI TITRE D'UNE VIDÉO INSTAGRAM (retour de Lucas) ═══
   « J'ai juste une nouvelle fiche, pas le tuto comme avant, et le titre s'appelle Découvrez cette vidéo. »
   1. Instagram partage « Découvrez cette vidéo » + un lien court (instagram.com/share/…) : cette phrase n'est jamais un titre.
   2. Dans l'appli Android (le partage arrive par prcNat, 39-99999999-zstores.js), le lien court est suivi
      depuis le téléphone (MediPlugin.lien({u})) : Instagram refuse nos serveurs, pas un téléphone. On récupère aussi la légende
      de la vidéo, d'où Médi devine le morceau. Sur le web, rien ne change (fonction Supabase « lien »). ═══ */
const PRC_BLA = /d[ée]couvre[zs]? cette (vid[ée]o|publication|reel)|regarde[zs]? cette|voici une vid[ée]o|check out this|see this (video|reel|post)|watch this|shared a (post|reel|video)|a partag[ée]|sur instagram$|on instagram$/i;
const _prcGuess0 = prcGuess;
prcGuess = function (t) {
  const s = String(t || '').replace(/https?:\/\/\S+/g, ' ').trim();
  if (PRC_BLA.test(s)) {
    // « pseudo sur Instagram : "Wonderwall - Oasis tuto" » : garder seulement la légende entre guillemets
    const q = s.match(/[«"“]([^»"”]{2,})[»"”]/);
    return q ? _prcGuess0(q[1]) : '';
  }
  // légende d'Instagram vue par le téléphone : « 1 234 J'aime, 12 commentaires - pseudo le 3 décembre 2026: "…" »
  const q = s.match(/^[^"“]*?:\s*[«"“]([\s\S]{2,})[»"”]\s*\.?$/);
  return _prcGuess0(q ? q[1] : s);
};

/* le lien court suivi depuis le téléphone (une seule fois par lien) */
const PRC_NAT = {};
const igNat = u => PRC_NAT[u] || (PRC_NAT[u] = natCall('lien', {u}).then(o => o || {}).catch(() => ({})));
const _vIgFind0 = vIgFind;
vIgFind = function (x, done) {
  if (!natif()) return _vIgFind0(x, done);
  const u = vUrl(x); if (!vIgShort(u) || igR(u)) return false;
  if (V_IGW8[u] === false) return false;
  if (V_IGW8[u]) { V_IGW8[u].push(done); return true; }
  V_IGW8[u] = [done];
  igNat(u).then(o => {
    const r = o && safeUrl(o.url || '');
    if (r && vIg(r) && !vIgShort(r)) { V_IGR[u] = r; try { localStorage.setItem('gms_igr', JSON.stringify(V_IGR)); } catch (e) {} vIgKeep(u, r); }
  }).finally(() => { const fs = V_IGW8[u] || []; V_IGW8[u] = igR(u) ? null : false; fs.forEach(f => { try { f(); } catch (e) {} }); });
  return true;
};
// l'écran du partage : la légende de la vidéo donne le titre (si on n'a pas déjà écrit soi-même)
// 16/12 (Lucas : un Short trouvé dans Google Vidéos) : Google partage son propre lien (google.com/url?q=…, share.google/…)
// qui cache celui de YouTube : on le sort, et dans l'appli Android le lien court de Google est suivi depuis le téléphone.
function prcUnwrap(u) {
  try {
    const x = new URL(u);
    if (/(^|\.)google\.[a-z.]+$|^share\.google$|^goo\.gl$/i.test(x.hostname)) {
      for (const k of ['q', 'url', 'u', 'imgrefurl', 'link']) { const v = x.searchParams.get(k); if (v && /^https?:\/\//.test(v)) return v; }
      const d = decodeURIComponent(u), id = ytId(d); if (id) return 'https://www.youtube.com/shorts/' + id;
    }
  } catch (e) {}
  return u;
}
const prcGoogle = u => { try { return /(^|\.)google\.[a-z.]+$|^share\.google$|^goo\.gl$/i.test(new URL(u).hostname); } catch (e) { return false; } };
const _prcOpenN0 = prcOpen;
prcOpen = async function (sh) {
  if (sh && !sh.file) {
    const m = [sh.url, sh.text, sh.title].filter(Boolean).join(' ').match(/https?:\/\/[^\s"'<>]+/);
    if (m) {
      let u = prcUnwrap(m[0]);
      if (prcGoogle(u)) {   // lien court de Google : suivi par le téléphone (appli), sinon par notre fonction Supabase « lien »
        const o = natif() ? await natCall('lien', {u})
          : await Promise.race([fetch(SB_URL + '/functions/v1/lien?u=' + encodeURIComponent(u), {headers: {apikey: SB_KEY}}).then(r => r.json()).catch(() => null), new Promise(ok => setTimeout(() => ok(null), 6000))]);
        if (o && o.url && safeUrl(o.url)) u = prcUnwrap(o.url);
      }
      if (u !== m[0]) sh.url = u;
    }
  }
  await _prcOpenN0(sh);
  if (sh && sh.vt && PRC_BLA.test(sh.vt) && !prcGuess(sh.vt)) sh.vt = '';   // « Découvrez cette vidéo » n'est pas le nom du tuto
  const u = sh && sh.link; if (!u || !natif() || !/instagram\./i.test(u)) return;
  const o = await igNat(u); const t = String((o && o.titre) || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!t || PRC.sh !== sh) return;
  sh.vt = t.slice(0, 140);
  const g = prcGuess(t), i = $('prc-t');
  if (g && i && !i.dataset.touched) { sh.guess = g; delete i.dataset.auto; i.value = g; prcHint(); }
  const c = document.querySelector('#prc .prc-cd .t'); if (c) c.textContent = sh.vt;
};

/* 16/12 (Lucas : « il a bien capté Thank You, mais pas Dido : dans la liste il n'y avait pas Thank You de Dido ») :
   le titre d'une vidéo donne souvent « Titre - Artiste » (ou « Artiste - Titre »). Médi cherche les deux ensemble chez
   Apple et, si un morceau a ce titre ET cet artiste, il le prend tout de suite (l'artiste s'affiche dessous). */
function prcParts(t) {
  t = String(t || '').replace(/https?:\/\/\S+/g, ' ').replace(/[#@][\p{L}\p{N}_.]+/gu, ' ');
  const q = t.match(/[«"“]([^»"”]{2,})[»"”]/); if (PRC_BLA.test(t) && q) t = q[1];
  return t.split(/\s[-–—|:]\s|[|(\[]/).map(x => _prcGuess0(x) || '').filter(Boolean).slice(0, 3);
}
const PRC_TRY = new Set();
async function prcFindSong(sh) {
  const ps = prcParts(sh.vt || sh.title || sh.text); if (ps.length < 2) return;
  const k = ps.join('|'); if (PRC_TRY.has(k)) return; PRC_TRY.add(k);
  let R; try { R = await moOnline(ps.slice(0, 2).join(' ')); } catch (e) { return; }
  const n = hmN, has = (a, b) => n(a) && n(b) && (n(a) === n(b) || n(a).includes(n(b)) || n(b).includes(n(a)));
  const s = (R.songs || []).find(r => ps.some(x => has(r.t, x)) && ps.some(x => has(r.a, x) && !has(r.t, x)));
  const i = $('prc-t');
  if (!s || PRC.sh !== sh || !i || i.dataset.touched || PRC.song) return;
  PRC.song = s; i.value = s.t; sh.guess = s.t; delete i.dataset.auto; prcHint();
}
const _prcHintN0 = prcHint;
prcHint = function () { _prcHintN0(); if (PRC.sh && !PRC.song) prcFindSong(PRC.sh); };
