/* ═══════ Tutos d'essai sur la page d'un morceau (mode test seulement, 08/12) ═══════
   Demande de Lucas : voir le rendu final de « Apprendre en 1 minute » avec de vrais liens.
   Vrais tutos trouvés à la main (YouTube + TikTok) ; aucun Instagram trouvable par recherche.
   Seulement avec ?beta (IS_TEST) : hors mode test, rien ne change. */
const DVS_TEST = [
  ['Wonderwall', 'Oasis', [
    ['https://www.youtube.com/shorts/IJ6B6VB9jwc', 'How to play Wonderwall from Oasis'],
    ['https://www.youtube.com/shorts/RoHQXEhETHk', 'Wonderwall sans capo, débutant'],
    ['https://www.tiktok.com/@martymusicofficial/video/7055057572625370415', 'How to play Wonderwall · Marty Schwartz']]],
  ['Let It Be', 'The Beatles', [
    ['https://www.youtube.com/shorts/dIbTOrcbx_o', 'Let It Be, accords faciles'],
    ['https://www.youtube.com/shorts/lb2oJivf1qs', 'Let It Be en 4 accords · Andy Guitar'],
    ['https://www.tiktok.com/@musique_facile/video/7284247849582284065', 'Let It Be, le tuto play along · Musique Facile']]],
  ["Wish You Were Here", 'Pink Floyd', [
    ['https://www.youtube.com/shorts/kNXCpUHi_Tg', 'Wish You Were Here, l’intro · Andy Guitar'],
    ['https://www.youtube.com/shorts/WUX16VFCCPM', 'Wish You Were Here, tuto facile'],
    ['https://www.tiktok.com/@martymusicofficial/video/7236515972373400878', 'Wish You Were Here · Marty Schwartz']]],
  ['The House of the Rising Sun', 'The Animals', [
    ['https://www.youtube.com/shorts/UrXuGTnsW8M', 'Accords et rythme'],
    ['https://www.youtube.com/shorts/dztBqwOnojk', 'House of the Rising Sun, tuto facile'],
    ['https://www.tiktok.com/@_guitar_dave/video/7306341380887121198', 'How to play House of the Rising Sun · Guitar Dave']]],
  ['Mistral gagnant', 'Renaud', [
    ['https://www.youtube.com/watch?v=hCz7tBIWy_g', 'Tuto guitare, Mistral gagnant'],
    ['https://www.youtube.com/watch?v=Q6J5NO27QSg', 'TUTO GUITARE : Mistral gagnant'],
    ['https://www.tiktok.com/@adlaneguitare/video/7213413044691422470', 'Mistral gagnant · Adlane Guitare']]],
  ['Dès que le vent soufflera', 'Renaud', [
    ['https://www.youtube.com/shorts/oByt3Iw1DHY', 'Dès que le vent soufflera · Guitalaya'],
    ['https://www.youtube.com/watch?v=KYS7Vl8asSo', 'Tuto express débutants']]],
];
if (typeof IS_TEST !== 'undefined' && IS_TEST) {
  const seed = new Map(DVS_TEST.map(([t, a, l]) => [moKey(t, a), l.map(([url, t2]) => ({url, id: ytId(url) || '', t: t2}))]));
  const _dl = dvsList;
  dvsList = function (sk) {
    const out = _dl.apply(this, arguments), have = new Set(out.map(v => v.id || v.url));
    return [...(seed.get(sk) || []).filter(v => !have.has(v.id || v.url)), ...out];
  };
}
