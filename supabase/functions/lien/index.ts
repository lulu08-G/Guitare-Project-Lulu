// Fonction « lien » (11/12) : suit un lien court d'Instagram (instagram.com/share/…) et rend le vrai lien de la vidéo
// (https://www.instagram.com/reel/<code>/). Le téléphone ne peut pas le faire lui-même (Instagram l'interdit depuis une page).
// Ne rend qu'une adresse, jamais le contenu de la page ; n'accepte que instagram.com.
// 16/12 : accepte aussi les liens courts de Google (share.google/…, goo.gl/…, partage depuis Google Vidéos) : rend la
// première adresse hors de Google (souvent la vidéo YouTube).
// Publier sans vérification de jeton (l'appli l'appelle avec la clé publique) :
//   supabase functions deploy lien --no-verify-jwt
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};
const ok = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {status, headers: {...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400'}});
const SHARE = /^https:\/\/(www\.)?instagram\.com\/share\/(reels?\/|p\/)?[\w-]{4,40}\/?(\?.*)?$/i;
const HOST = /^https:\/\/(www\.)?instagram\.com\//i;
// le vrai lien, s'il est quelque part dans cette adresse (y compris « next=/reel/… » d'une page de connexion)
function media(u: string): string {
  let d = u; try { d = decodeURIComponent(u); } catch (_) { /* tel quel */ }
  if (/\/share\//i.test(d.split('?')[0])) return '';
  const m = d.match(/\/(reels?|p|tv)\/([\w-]{5,})/i);
  return m ? `https://www.instagram.com/${/^reels?$/i.test(m[1]) ? 'reel' : m[1].toLowerCase()}/${m[2]}/` : '';
}
const GOOG = /^https:\/\/(share\.google|goo\.gl|g\.co)\/[\w\/-]{3,80}(\?.*)?$/i;
const GHOST = /^https:\/\/([\w-]+\.)*(google\.[a-z.]+|share\.google|goo\.gl|g\.co)\//i;
function horsGoogle(u: string): string {
  try {
    const x = new URL(u);
    if (!GHOST.test(u)) return u;
    for (const k of ['q', 'url', 'u', 'link']) { const v = x.searchParams.get(k); if (v && /^https:\/\//.test(v) && !GHOST.test(v)) return v; }
  } catch (_) { /* rien */ }
  return '';
}
async function google(u: string): Promise<{url?: string, error?: string}> {
  let cur = u;
  try {
    for (let i = 0; i < 6; i++) {
      const r = await fetch(cur, {redirect: 'manual', headers: {'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36'}});
      const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400 && loc) {
        cur = new URL(loc, cur).href;
        const h = horsGoogle(cur); if (h) return {url: h};
        continue;
      }
      if (r.ok) {   // une page de Google : la vidéo est dans son lien
        const t = (await r.text()).slice(0, 400000);
        const m = t.match(/https:\/\/(www\.|m\.)?(youtube\.com\/(shorts\/|watch\?v=)|youtu\.be\/)[\w-]{11}/);
        if (m) return {url: m[0]};
      }
      break;
    }
  } catch (_) { /* réseau */ }
  return {error: 'introuvable'};
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, {headers: CORS});
  const u = new URL(req.url).searchParams.get('u') || '';
  if (GOOG.test(u)) return ok(await google(u));
  if (!SHARE.test(u)) return ok({error: 'lien'}, 400);
  let cur = u;
  try {
    for (let i = 0; i < 5; i++) {
      const r = await fetch(cur, {redirect: 'manual', headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',
        'Accept-Language': 'fr-FR,fr;q=0.9',
      }});
      const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400 && loc) {
        cur = new URL(loc, cur).href;
        const m = media(cur); if (m) return ok({url: m});
        if (!HOST.test(cur)) break;
        continue;
      }
      if (r.ok) {   // pas de redirection : le vrai lien est dans la page (og:url, canonical)
        const h = (await r.text()).slice(0, 400000);
        const m = h.match(/https?:\\?\/\\?\/www\.instagram\.com\\?\/(reels?|p|tv)\\?\/[\w-]{5,}/i);
        if (m) { const x = media(m[0].replace(/\\\//g, '/')); if (x) return ok({url: x}); }
      }
      break;
    }
  } catch (_) { /* réseau */ }
  return ok({error: 'introuvable'}, 404);
});
