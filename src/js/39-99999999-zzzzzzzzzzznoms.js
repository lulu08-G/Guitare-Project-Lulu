/* ═══ 31/12 (Lucas : « des titres digestes quand on enregistre sans mettre de titre ») : le nom d'une prise que tu n'as pas nommée.
   Dans une fiche ou reliée à un morceau : le titre du morceau, puis « (2) », « (3) »… ; sans morceau : « Vidéo du 31 déc. ».
   Un montage : « Montage · le titre ». m.auto = 1 : le nom suit le titre de la fiche ; dès que tu écris le tien, m.auto = 0 et on n'y touche plus.
   Les anciens noms donnés par l'appli (« Ma version », « Mon montage »…) et les noms de fichier (Snapchat-968372442) sont repris pareil. ═══ */
const PR_OLD = /^(ma version|(ma vid[ée]o|mon audio)( \d+)?|mon montage|prise \d+|ma prise|import[ée]e)$/i;
const PR_GEN = /^(snap(chat)?|vid(eo)?|img|image|mov|movie|dsc|pxl|mvi|aud(io)?|rec(ording)?|voice|memo|vocal|note|new|nouvel|nouveau|enregistrement|ecran|screen(recorder|recording)?|capture|whatsapp|telegram|messenger|signal|instagram|tiktok|facebook|fb|youtube|received|inshot|capcut|lv|trim|edited?|copy|copie|de|du|at|a|wa|film|clip|file|fichier|download(er)?|ssstik|snaptik|io|net|com|mp4|mov|m4a|mp3|wav|webm|sans|titre|untitled|piste|track|project|projet|final)$/;
// un nom de fichier qui ne dit rien (IMG_1234, Snapchat-968372442, des lettres et des chiffres au hasard) → ''
function prFichier(n) {
  n = String(n || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, ' ').replace(/[_+]+/g, ' ').replace(/\s+/g, ' ').trim();
  const bon = n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/[^\p{L}\p{N}]+/u)
    .filter(w => w && !/^\d+$/.test(w) && !PR_GEN.test(w.replace(/\d+$/, '')) && !(w.length > 7 && /\d/.test(w) && /\p{L}/u.test(w)) && !/^[a-z]?\d+[a-z]?$/.test(w));
  return bon.join('').length < 3 ? '' : n.slice(0, 40).trim();
}
const prMach = n => PR_OLD.test(n) || (/\d{4}|\.[a-z0-9]{3,4}$/i.test(n) && !prFichier(n));   // un nom que personne n'a écrit
// le titre du morceau, court : sans « (2) » de la fiche ni « (Remastered 2009) »
function prTitre(t) {
  t = String(t || '').trim(); if (/^sans titre$/i.test(t)) return '';
  const c = t.replace(/\s*[([](\d+|[^)\]]*\b(remaster(ed)?|version|edit|mix|feat|ft|deluxe|mono|stereo)\b[^)\]]*)[)\]]\s*$/i, '').replace(/\s+-\s+[^-]*\bremaster(ed)?\b.*$/i, '').trim() || t;
  return c.length <= 34 ? c : c.slice(0, 34).replace(/\s+\S*$/, '') + '…';
}
function prBase(s, m) {
  const t = prTitre(cofIsBox(s) ? m.song && m.song.t : s.title);
  if (t) return m.mix ? 'Montage · ' + t : t;
  const k = m.mix ? 'Montage' : m.kind === 'video' ? 'Vidéo' : 'Audio';
  return m.at ? `${k} du ${new Date(m.at).toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'})}` : k;
}
const prLibre = (b, pris) => { let n = b, i = 2; while (pris.has(n)) n = `${b} (${i++})`; return n; };
// le nom proposé pour une prise pas encore gardée
const prNeuf = (s, m) => prLibre(prBase(s, {at: Date.now(), ...m}), new Set((s.media || []).map(x => x.name)));
function prNoms(s) {
  if (!s || s._ko || !Array.isArray(s.media)) return s;
  const L = s.media.filter(m => m && (m.kind === 'video' || m.kind === 'audio')), pris = new Set();
  L.forEach(m => { if (m.auto == null) m.auto = !m.name || prMach(m.name) ? 1 : 0; if (!m.auto) pris.add(m.name); });
  const A = L.filter(m => m.auto).map(m => ({m, b: prBase(s, m)})), suit = o => String(o.m.name || '').startsWith(o.b) && /^( \(\d+\))?$/.test(o.m.name.slice(o.b.length));
  const reste = A.filter(o => { if (!suit(o) || pris.has(o.m.name)) return true; pris.add(o.m.name); return false; });   // un nom déjà bon ne change pas de numéro
  reste.sort((a, b) => (a.m.at || 0) - (b.m.at || 0)).forEach(o => { o.m.name = prLibre(o.b, pris); pris.add(o.m.name); });
  return s;
}
// à chaque fiche gardée : la copie écrite, et celle qui est à l'écran
{ const _p = DB.put; DB.put = function (st, v) {
  if (st === 'sheets' && v && v.id) try { prNoms(v); const s = sheets.find(x => x.id === v.id); if (s && s !== v) prNoms(s); if (cur && cur !== v && cur !== s && cur.id === v.id) prNoms(cur); } catch (e) { console.error(e); }
  return _p.apply(this, arguments);
}; }
