/* ═══════ LES MORCEAUX (bêta, 30/11) : un morceau = une page, on le choisit dans une liste en tapant ═══════
   Maquette validée par Lucas : https://claude.ai/artifact/VQDrm4fpPJnqf5QkmMs1Mu
   - Liste déroulante sous le titre (Créer, Créer avec un tuto, Découvrir) : les 200 morceaux de l'appli (hors ligne,
     docs/catalogue-200.md), mes fiches, puis tous les morceaux du monde (Apple iTunes Search, en JSONP ; Deezer retiré le 10/12).
   - La fiche garde son morceau : s.song = {k, t, a, y, art, url, src} ; k = clé « titre|artiste » normalisée, qui
     regroupe toutes les fiches d'un même morceau. « Mon morceau à moi » : pas de s.song.
   - Page d'un morceau : la version de l'équipe, mes versions ; sans fiche : Médi propose de l'écrire avec un tuto.
     Les morceaux cherchés sans fiche sont notés (gms_mo_miss) : ce sont les prochains à écrire.
   - Fiches de l'équipe de la vague 1 (CATALOG_V1) ajoutées à CATALOG, seulement en bêta.
   Pas de faux chiffres : aucun compteur tant qu'il n'y a pas de comptes. */
const MO_200 = `Wonderwall|Oasis
Hallelujah|Leonard Cohen
Knockin' on Heaven's Door|Bob Dylan
Je l'aime à mourir|Francis Cabrel
Zombie|The Cranberries
Hotel California|Eagles
Let Her Go|Passenger
Perfect|Ed Sheeran
I'm Yours|Jason Mraz
Creep|Radiohead
Stand by Me|Ben E. King
La Corrida|Francis Cabrel
Santiano|Hugues Aufray
Les Copains d'abord|Georges Brassens
Tomber la chemise|Zebda
Mistral gagnant|Renaud
Le vent nous portera|Noir Désir
L'Aventurier|Indochine
Let It Be|The Beatles
Wish You Were Here|Pink Floyd
The House of the Rising Sun|The Animals
Nothing Else Matters|Metallica
Riptide|Vance Joy
Three Little Birds|Bob Marley
Redemption Song|Bob Marley
Take Me Home, Country Roads|John Denver
Sweet Home Alabama|Lynyrd Skynyrd
Petite Marie|Francis Cabrel
Lady Melody|Tom Frager
Jeux interdits (Romance)|Traditionnel
Dès que le vent soufflera|Renaud
Les Champs-Élysées|Joe Dassin
Imagine|John Lennon
Hey There Delilah|Plain White T's
Someone Like You|Adele
Ain't No Sunshine|Bill Withers
Good Riddance (Time of Your Life)|Green Day
Wake Me Up When September Ends|Green Day
Losing My Religion|R.E.M.
Seven Nation Army|The White Stripes
Smells Like Teen Spirit|Nirvana
Come as You Are|Nirvana
Foule sentimentale|Alain Souchon
Le Sud|Nino Ferrer
La Bohème|Charles Aznavour
Papaoutai|Stromae
Je veux|Zaz
Hey Jude|The Beatles
Yellow|Coldplay
Thinking Out Loud|Ed Sheeran
Morgane de toi|Renaud
Laisse béton|Renaud
Manhattan-Kaboul|Renaud & Axelle Red
L'encre de tes yeux|Francis Cabrel
Céline|Hugues Aufray
J'ai demandé à la lune|Indochine
Un autre monde|Téléphone
Cendrillon|Téléphone
La Tribu de Dana|Manau
Tout le bonheur du monde|Sinsemilia
L'Hymne de nos campagnes|Tryo
Il suffira d'un signe|Jean-Jacques Goldman
Quand la musique est bonne|Jean-Jacques Goldman
Encore un matin|Jean-Jacques Goldman
Comme toi|Jean-Jacques Goldman
Mon fils ma bataille|Daniel Balavoine
Les Lacs du Connemara|Michel Sardou
Ma liberté de penser|Florent Pagny
Savoir aimer|Florent Pagny
La Javanaise|Serge Gainsbourg
Le Poinçonneur des Lilas|Serge Gainsbourg
Chanson pour l'Auvergnat|Georges Brassens
La Mauvaise Réputation|Georges Brassens
Ne me quitte pas|Jacques Brel
Amsterdam|Jacques Brel
L'été indien|Joe Dassin
Et si tu n'existais pas|Joe Dassin
Belle-Île-en-Mer, Marie-Galante|Laurent Voulzy
Ultra moderne solitude|Alain Souchon
Je te promets|Johnny Hallyday
Que je t'aime|Johnny Hallyday
Les Mots bleus|Christophe
Aline|Christophe
Né quelque part|Maxime Le Forestier
San Francisco|Maxime Le Forestier
Désenchantée|Mylène Farmer
Jour 1|Louane
Les Yeux de la mama|Kendji Girac
Andalouse|Kendji Girac
Tout oublier|Angèle
La Grenade|Clara Luciani
Ta main|Grégoire
Je dis aime|-M-
Le Chemin|Kyo
Dernière danse|Indila
Formidable|Stromae
Bella|Gims
Sous le vent|Garou & Céline Dion
Pour que tu m'aimes encore|Céline Dion
La Vie en rose|Édith Piaf
Here Comes the Sun|The Beatles
Blackbird|The Beatles
Yesterday|The Beatles
Blowin' in the Wind|Bob Dylan
No Woman, No Cry|Bob Marley
The Sound of Silence|Simon & Garfunkel
Tears in Heaven|Eric Clapton
Wonderful Tonight|Eric Clapton
Have You Ever Seen the Rain|Creedence Clearwater Revival
A Horse with No Name|America
Brown Eyed Girl|Van Morrison
Wild World|Cat Stevens
Heart of Gold|Neil Young
More Than Words|Extreme
Patience|Guns N' Roses
Sweet Child O' Mine|Guns N' Roses
Iris|Goo Goo Dolls
Ho Hey|The Lumineers
Shape of You|Ed Sheeran
Photograph|Ed Sheeran
The A Team|Ed Sheeran
Shallow|Lady Gaga & Bradley Cooper
Someone You Loved|Lewis Capaldi
Say You Won't Let Go|James Arthur
Counting Stars|OneRepublic
Fix You|Coldplay
The Scientist|Coldplay
Viva la Vida|Coldplay
Chasing Cars|Snow Patrol
Use Somebody|Kings of Leon
Mr. Brightside|The Killers
Boulevard of Broken Dreams|Green Day
Californication|Red Hot Chili Peppers
Under the Bridge|Red Hot Chili Peppers
Otherside|Red Hot Chili Peppers
Bitter Sweet Symphony|The Verve
Don't Look Back in Anger|Oasis
Karma Police|Radiohead
High and Dry|Radiohead
Everybody Hurts|R.E.M.
What's Up|4 Non Blondes
Torn|Natalie Imbruglia
Fast Car|Tracy Chapman
Dust in the Wind|Kansas
Wind of Change|Scorpions
Behind Blue Eyes|The Who
Stairway to Heaven|Led Zeppelin
Smoke on the Water|Deep Purple
Johnny B. Goode|Chuck Berry
La Bamba|Ritchie Valens
Twist and Shout|The Beatles
Hit the Road Jack|Ray Charles
(Sittin' On) The Dock of the Bay|Otis Redding
Lean on Me|Bill Withers
Leaving on a Jet Plane|John Denver
Mrs. Robinson|Simon & Garfunkel
Father and Son|Cat Stevens
Harvest Moon|Neil Young
Landslide|Fleetwood Mac
Dreams|Fleetwood Mac
Jolene|Dolly Parton
Ring of Fire|Johnny Cash
Hurt|Johnny Cash
Tennessee Whiskey|Chris Stapleton
Wagon Wheel|Old Crow Medicine Show
Take Me to Church|Hozier
Little Talks|Of Monsters and Men
Budapest|George Ezra
Banana Pancakes|Jack Johnson
Valerie|Amy Winehouse
Somebody That I Used to Know|Gotye
How to Save a Life|The Fray
Bamboléo|Gipsy Kings
Djobi Djoba|Gipsy Kings
Volare|Gipsy Kings
Is This Love|Bob Marley
Alors on danse|Stromae
Je te donne|Jean-Jacques Goldman & Michael Jones
Envole-moi|Jean-Jacques Goldman
Puisque tu pars|Jean-Jacques Goldman
Le Chanteur|Daniel Balavoine
L'Aziza|Daniel Balavoine
La Maladie d'amour|Michel Sardou
Le Lundi au soleil|Claude François
Comme d'habitude|Claude François
Allumer le feu|Johnny Hallyday
Résiste|France Gall
Ella, elle l'a|France Gall
Tous les garçons et les filles|Françoise Hardy
Il est cinq heures, Paris s'éveille|Jacques Dutronc
Les Cactus|Jacques Dutronc
Lettre à France|Michel Polnareff
On ira tous au paradis|Michel Polnareff
Le Métèque|Georges Moustaki
La Montagne|Jean Ferrat
Emmenez-moi|Charles Aznavour
Non, je ne regrette rien|Édith Piaf
Jeune et con|Saez
Place des grands hommes|Patrick Bruel
Highway to Hell|AC/DC`.split('\n').map((l, i) => { const [t, a] = l.split('|'); return {t, a, r: i + 1}; });
const moN = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const moA1 = a => String(a || '').split(/\s*(?:&|,|\bfeat\.?|\bft\.?|\bet\b|\band\b)\s*/i)[0];
const moTk = t => moN(String(t || '').replace(/\s*[([][^)\]]*[)\]]/g, '').replace(/^the /i, ''));   // le titre seul, sans parenthèses : pour ne pas montrer deux fois le même morceau
const moKey = (t, a) => moN(String(t || '').replace(/^the /i, '')) + '|' + moN(moA1(a).replace(/^the /i, ''));
const moClean = t => String(t || '').replace(/\s*[([](?:feat\.?|ft\.?|featuring|with|avec|en duo avec|duet with)\s[^)\]]*[)\]]/gi, '').replace(/\s+[-–]?\s*(?:feat\.?|ft\.)\s.*$/i, '').replace(/\s*[-–]\s*(?:\d{4}\s*)?(?:remaster|live|version|mono|stereo|edit|radio|acoustic|unplugged|single).*$/i, '').replace(/\s*[([][^)\]]*\b(?:remaster|live|version|mono|stereo|edit|bonus|deluxe|radio|unplugged|acoustic|single|in[ée]dit)[^)\]]*[)\]]/gi, '').trim();
const MO = {n: 0, t: null, seq: 0, off: false};
const moArts = () => LS.get('gms_mo_art', {}) || {};
function moArtSave(k, u) { if (!k || !u) return; const m = moArts(); if (m[k] === u) return; m[k] = u; const ks = Object.keys(m); if (ks.length > 400) delete m[ks[0]]; LS.set('gms_mo_art', m); }
const moCat = k => CATALOG.findIndex(x => moKey(x.t, x.a) === k);
const moMine = k => sheets.filter(s => (s.song && s.song.k === k) || moKey(s.title, s.artist) === k);

/* ── la vague 1 des fiches de l'équipe, rangées dans l'ordre des recherches (bêta seulement) ── */
{
  const have = new Set(CATALOG.map(x => moKey(x.t, x.a)));
  if (typeof CATALOG_V1 !== 'undefined') CATALOG_V1.forEach(x => { const k = moKey(x.t, x.a); if (!have.has(k)) { have.add(k); CATALOG.push(x); } });
  const rk = new Map(MO_200.map(s => [moKey(s.t, s.a), s.r]));
  CATALOG.sort((x, y) => (rk.get(moKey(x.t, x.a)) || 999) - (rk.get(moKey(y.t, y.a)) || 999));
}

/* ── la pochette : la vraie si on l'a (copie dans la fiche pour le hors ligne), sinon celle de Médi ── */
// les pochettes des morceaux connus (Apple, trouvées une fois pour toutes : src/js/25-6-pochettes.js) ; la taille suit l'affichage
const moPx = s => s > 100 ? 300 : s > 50 ? 200 : 100;
const moBig = (u, px) => String(u || '').replace(/\/\d+x\d+bb\.(?:jpg|png|webp)$/, `/${px}x${px}bb.jpg`);
const moCovU = (k, px) => { const p = typeof MO_COV !== 'undefined' && MO_COV[k]; return p ? `https://is1-ssl.mzstatic.com/image/thumb/${p}/${px}x${px}bb.jpg` : ''; };
const MO_CVT = new Map();   // titre seul → clé (pour les pochettes de Médi qui ne connaissent que le titre)
if (typeof MO_COV !== 'undefined') Object.keys(MO_COV).forEach(k => { const t = k.split('|')[0]; if (!MO_CVT.has(t)) MO_CVT.set(t, k); });
const moPochMedi = dsPoch;
function moImg(u, seed, s, rad, cls = '', ap) {   // l'image ; si elle ne charge pas (hors ligne), la pochette de Médi revient
  const img = `<img class="mo-cv ${cls}" src="${esc(u)}" width="${s}" height="${s}" style="border-radius:${rad}px" alt="" loading="lazy" crossorigin="anonymous" data-t="${esc(seed || '')}"${ap ? ' data-ap="1"' : ''} onload="moCvLoad(this)" onerror="moCvErr(this)">`;
  // 10/12 (L1, choix de Lucas) : une pochette d'Apple porte toujours le petit badge Apple Music, qui mène au morceau chez Apple
  return ap && ap !== 'big' ? `<span class="am-cw" style="width:${s}px;height:${s}px">${img}${amXs(ap.t || seed, ap.a, ap.u, s)}</span>` : img;
}
/* ── Apple Music : ses pochettes ne s'affichent qu'avec son badge (règle d'Apple). Deezer retiré le 10/12. ──
   17/12 : badge officiel d'Apple, posé à côté de la pochette (39-99999999-zzbadge-apple.js), jamais dessus. */
const AM_NOTE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M14 3v9.5a2.5 2.5 0 1 1-1.6-2.3V6L8 7v7.5a2.5 2.5 0 1 1-1.6-2.3V4.5z"/></svg>';
const amUrl = (t, a, u) => /^https:\/\/(music|itunes)\.apple\.com\//.test(u || '') ? u : 'https://music.apple.com/fr/search?term=' + encodeURIComponent((t || '') + (a && a !== '—' ? ' ' + a : ''));
function amOpen(el) { try { window.open(amUrl(el.dataset.t, el.dataset.a, el.dataset.u), '_blank', 'noopener'); } catch (e) {} }
const amXs = (t, a, u, s) => `<i class="am-b xs${s < 50 ? ' xxs' : ''}" role="link" tabindex="0" aria-label="Écouter sur Apple Music" data-t="${esc(t || '')}" data-a="${esc(a || '')}" data-u="${esc(u || '')}" onclick="event.stopPropagation();event.preventDefault();amOpen(this)" onpointerdown="event.stopPropagation()">${AM_NOTE}</i>`;
// 17/12 : le badge officiel d'Apple en entier (dessin dans 99-zzbadge-apple.css)
const amBadge = (t, a, u, cls = '') => `<a class="am-b ${cls}" href="${esc(amUrl(t, a, u))}" target="_blank" rel="noopener noreferrer" aria-label="Écouter sur Apple Music" onclick="event.stopPropagation()"></a>`;
const MO_AP = /^https:\/\/[a-z0-9-]+\.mzstatic\.com\//;
// la pochette à montrer et d'où elle vient : {u, ap} (ap = c'est celle d'Apple) ; ta photo reste ta photo ; une pochette de Deezer ne s'affiche plus
function moCvPick(r, px) {
  if (!r) return {u: ''};
  const k = r.k || moKey(r.t, r.a), d = r.artD || '';
  if (d.startsWith('data:')) {
    if (r.ph || !(r.art || r.src)) return {u: d};   // ta photo
    if (MO_AP.test(r.art || '') || r.src === 'it') return {u: d, ap: 1};   // copie hors ligne d'une pochette d'Apple
  } else if (MO_AP.test(d)) return {u: d, ap: 1};
  const c = moCovU(k, px); if (c) return {u: c, ap: 1};
  const a = moBig(r.art || moArts()[k], px); return MO_AP.test(a) ? {u: a, ap: 1} : {u: ''};
}
const moIsAp = r => !!moCvPick(r, 100).ap;
// une pochette au cadre uni (souvent blanc) : on la montre en entier, posée sur un fond de la couleur du cadre,
// pour que les coins arrondis ne coupent que le fond et jamais le cadre de l'image
const MO_FR = new Map();
function moCvLoad(el) {
  if (!el.naturalWidth || el.naturalWidth < 8) return moCvErr(el);
  const u = el.currentSrc || el.src; let f = MO_FR.get(u);
  if (f === undefined) try {   // une seule fois par image : le résultat est gardé (les listes se redessinent souvent)
    const c = document.createElement('canvas'), g = c.getContext('2d', {willReadFrequently: true});
    // une seule couleur (image vide d'un service) : pas une vraie pochette
    c.width = c.height = 16; g.drawImage(el, 0, 0, 16, 16); const q = g.getImageData(0, 0, 16, 16).data; let lo = 765, hi = 0;
    for (let i = 0; i < q.length; i += 4) { const v = q[i] + q[i + 1] + q[i + 2]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (hi - lo < 30) f = null;
    else {
      const n = 120; c.width = c.height = n; g.drawImage(el, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, px = [];
      for (let i = 0; i < n; i++) for (const [x, y] of [[i, 0], [i, n - 1], [0, i], [n - 1, i]]) { const o = (y * n + x) * 4; px.push([d[o], d[o + 1], d[o + 2]]); }
      const lt = px.filter(p => p[0] + p[1] + p[2] > 600);   // pixels clairs du tour
      const m = [0, 1, 2].map(j => lt.reduce((a, p) => a + p[j], 0) / (lt.length || 1));
      f = lt.length / px.length > .85 ? `rgb(${m.map(Math.round).join(',')})` : '';   // tour clair presque partout = un cadre
    }
  } catch (e) { f = ''; }
  MO_FR.set(u, f);
  if (f === null) return moCvErr(el);
  // le cadre : posée sur un fond de sa couleur, avec 7 % de marge (en px : en %, le padding suit la largeur du parent)
  if (f) { el.classList.add('mo-fr'); el.style.backgroundColor = f; el.style.padding = Math.max(2, Math.round((+el.getAttribute('width') || el.clientWidth || 44) * .07)) + 'px'; }
}
function moCvErr(el) { const w = el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('am-cw') ? el.parentNode : null; if (w) { const x = w.querySelector('.am-b'); if (x) { if (x._amq) x._amq.remove(); x.remove(); } }
  else if (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('amq-col')) { const b = el.parentNode.querySelector('.amq-b'); if (b) b.remove(); }
  const s = +el.getAttribute('width') || 44, r = parseFloat(el.style.borderRadius) || 10; el.outerHTML = moPochMedi(el.dataset.t || '', s, r); }
function moCover(r, s = 44, rad = 10, big) {   // big : grande pochette, le badge entier est posé à côté (amBadge) au lieu du petit
  const P = moCvPick(r, moPx(s));
  return P.u ? moImg(P.u, r.t, s, rad, '', P.ap && (big ? 'big' : {t: r.t, a: r.a, u: r.url})) : moPochMedi(r ? r.t : '', s, rad);
}
// en bêta, les pochettes de Médi des morceaux connus deviennent les vraies (Découvrir, Profil…)
dsPoch = function (seed, s = 64, r = 14, joy) {
  const k = MO_CVT.get(moN(String(seed || '').replace(/^the /i, '')));
  const u = k && (moCovU(k, moPx(s)) || (b => MO_AP.test(b) ? b : '')(moBig(moArts()[k], moPx(s))));
  return u ? moImg(u, seed, s, r, 'ds-pc', {t: seed, a: k.split('|')[1]}) : moPochMedi(seed, s, r, joy);
};
async function moArtCopy(song) {   // petite copie de la pochette (≈ 5 Ko) pour qu'elle reste hors ligne
  if (!song || !MO_AP.test(song.art || '') || song.artD) return;   // seulement une pochette d'Apple
  try {
    const b = await (await fetch(song.art, {mode: 'cors'})).blob(); if (b.size > 60000) return;
    song.artD = await new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = ko; f.readAsDataURL(b); });
  } catch (e) {}
}

/* ── chercher : d'abord dans l'appli, puis en ligne ── */
function moLocal(q) {
  const n = moN(q); if (n.length < 2) return [];
  const hit = (t, a) => { const x = moN(t + ' ' + a), y = moN(a + ' ' + t); return x.includes(n) || y.includes(n) || n.split(' ').every(w => x.includes(w)); };
  const out = [], seen = new Set(), add = r => { r.k = r.k || moKey(r.t, r.a); if (seen.has(r.k)) return; seen.add(r.k); out.push(r); };
  sheets.forEach(s => { if (s.song && hit(s.song.t, s.song.a)) add({...s.song}); });
  CATALOG.forEach(x => { if (hit(x.t, x.a)) add({t: x.t, a: x.a, src: 'mo'}); });
  MO_200.forEach(x => { if (hit(x.t, x.a)) add({t: x.t, a: x.a, src: 'mo'}); });
  return out;
}
/* Apple ne répond qu'en JSONP (un script qui s'exécute) : on le fait tourner dans un cadre isolé (sandbox, sans accès à
   l'appli, à ses données ni à la session), qui ne renvoie que du texte JSON. Ainsi un script de ces serveurs ne peut rien lire ici. */
const MO_BOX = {f: null, ready: null, w: new Map()};
function moBox() {
  if (MO_BOX.ready) return MO_BOX.ready;
  return MO_BOX.ready = new Promise(ok => {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'recherche';
    f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    f.srcdoc = `<script>addEventListener('message',e=>{if(e.source!==parent)return;const d=e.data||{},id=d.id,u=String(d.url||'');
if(!u.startsWith('https://itunes.apple.com/'))return;const cb='c'+id,s=document.createElement('script');
const end=r=>{delete window[cb];s.remove();parent.postMessage(r,'*')};window[cb]=j=>{let t='';try{t=JSON.stringify(j)}catch(x){}end({id,j:t})};
s.onerror=()=>end({id,err:1});s.src=u+'&callback='+cb;document.head.appendChild(s)})<\/script>`;
    f.onload = () => ok(f);
    document.body.appendChild(f); MO_BOX.f = f;
  });
}
addEventListener('message', e => {
  if (!MO_BOX.f || e.source !== MO_BOX.f.contentWindow) return;
  const d = e.data || {}, w = MO_BOX.w.get(d.id); if (!w) return;
  MO_BOX.w.delete(d.id);
  if (d.err || typeof d.j !== 'string') w.ko(new Error('net')); else try { w.ok(JSON.parse(d.j)); } catch (x) { w.ko(x); }
});
function moJsonp(url, ms = 4500) {
  return new Promise((ok, ko) => {
    const id = ++MO.n, tm = setTimeout(() => { MO_BOX.w.delete(id); ko(new Error('timeout')); }, ms);
    MO_BOX.w.set(id, {ok: d => { clearTimeout(tm); ok(d); }, ko: x => { clearTimeout(tm); ko(x); }});
    moBox().then(f => f.contentWindow.postMessage({id, url}, '*'));
  });
}
// 10/12 : Apple seulement (Deezer retiré) ; on écarte ce qui n'a rien à voir avec ce qu'on a tapé
const moWords = q => moN(q).split(' ').filter(w => w.length > 1);
function moScore(r, ws) { if (!ws.length) return 1; const hay = moN(r.t + ' ' + r.a).split(' '); return ws.filter(w => hay.some(h => h.startsWith(w))).length / ws.length; }
const moIt = r => ({t: moClean(r.trackName), a: r.artistName, y: (r.releaseDate || '').slice(0, 4), art: r.artworkUrl100, url: r.trackViewUrl, src: 'it'});
const MO_JUNK = /karaok|playback|cover|tribute|originally performed|in the style of|made famous|rendu c[ée]l[èe]bre|instrumental|backing track|lullaby|berceuse|kids|remix|\brmx\b|\bmix\b|sped up|slowed|nightcore|mashup|medley|reverb|lo-?fi|bootleg|a ?cappella|\bclip\b|video|\b8d\b|extended|workout|piano version|guitar version|\bstyle\b/i;
const MO_IT = 'https://itunes.apple.com/';
const moItTop = (id, n) => moJsonp(`${MO_IT}lookup?id=${id}&entity=song&limit=${n}&country=fr`).then(d => (d.results || []).filter(r => r.wrapperType === 'track'));
async function moOnline(q) {
  const e = encodeURIComponent(q), ws = moWords(q);
  // les artistes : avec tout ce qu'on a tapé, et avec ses premiers mots (« django petite lumière » → Django)
  const aq = [...new Set([q, ws[0], ws.slice(0, 2).join(' ')].filter(x => x && x.length > 1))].slice(0, ws.length > 1 ? 3 : 1);
  const [it, ...ars] = await Promise.allSettled([
    moJsonp(`${MO_IT}search?term=${e}&media=music&entity=song&limit=25&country=fr`),
    ...aq.map(x => moJsonp(`${MO_IT}search?term=${encodeURIComponent(x)}&media=music&entity=musicArtist&limit=3&country=fr`))]);
  if (it.status === 'rejected') throw new Error('net');
  const junk = !MO_JUNK.test(q);
  // la popularité : l'ordre d'Apple (le plus écouté d'abord)
  let songs = (it.value.results || []).map((r, i) => ({...moIt(r), rk: 100 - i})).filter(r => r.t && r.a && !(junk && (MO_JUNK.test(r.t) || MO_JUNK.test(r.a))));
  const seenA = new Set(), artists = [];
  for (const R of ars) if (R.status === 'fulfilled') for (const x of R.value.results || []) {
    const nw = moWords(x.artistName || '');
    if (seenA.has(x.artistId) || !nw.length || !nw.every(w => ws.includes(w))) continue;
    seenA.add(x.artistId); artists.push({artist: true, id: x.artistId, t: x.artistName, a: 'Artiste', k: 'artist:' + x.artistId});
  }
  artists.splice(2);
  // 10/12 (Lucas : les artistes n'avaient pas de pochette) : Apple ne donne pas de photo d'artiste, on prend la pochette de son morceau le plus écouté
  await Promise.all(artists.map(async A => {
    const r = (it.value.results || []).find(x => x.artistId === A.id && x.artworkUrl100) || (await moItTop(A.id, 1).catch(() => []))[0];
    if (r && r.artworkUrl100) { A.art = r.artworkUrl100; A.src = 'it'; A.url = r.artistViewUrl || ''; }
  }));
  // titre et artiste tapés ensemble : le reste se cherche dans les morceaux de l'artiste
  for (const A of artists) {
    const rest = ws.filter(w => !moWords(A.t).includes(w)); if (!rest.length) continue;
    try { songs.push(...(await moItTop(A.id, 50)).map((r, i) => ({...moIt(r), rk: 60 - i})).filter(r => moScore({t: r.t, a: ''}, rest) >= .5)); } catch (err) {}
  }
  songs = songs.map(r => ({...r, sc: moScore(r, ws)})).filter(r => r.sc >= (ws.length > 1 ? .5 : 1)).sort((x, y) => (y.sc - x.sc) || (y.rk - x.rk));
  // un même titre chanté par plein de monde : on garde les versions les mieux classées
  const tk = r => moTk(r.t) + '#' + r.sc, seenK = new Set(), nT = new Map();
  songs = songs.filter(r => { const k = moKey(r.t, r.a); if (seenK.has(k)) return false; seenK.add(k); return true; });
  // 10/12 (Lucas : « les doublons, c'est très chiant ») : un même titre une seule fois, la version la plus écoutée (avant : deux, retour n° 13) ;
  // taper l'artiste fait remonter sa version (son score est plus haut, donc une autre clé)
  songs = songs.filter(r => { const k = tk(r), n = (nT.get(k) || 0) + 1; nT.set(k, n); return n <= 1; });
  // un « artiste » qui porte juste le nom du morceau cherché (« Wonderwall », « Chemise ») n'est pas utile
  const top = songs[0];
  const arts = artists.filter(A => !(top && moN(top.t).includes(moN(A.t)) && moN(top.a) !== moN(A.t)));
  return {songs, artists: arts};
}
// un artiste touché : ses morceaux (chez Apple)
async function moArtistOpen(inp, A) {
  const q = inp.value.trim(); inp._modd.innerHTML = `<div class="mo-h">Les morceaux de ${esc(A.t)}…</div>`;
  try {
    const seen = new Set(), list = (await moItTop(A.id, 25)).filter(r => !MO_JUNK.test(r.trackName || '')).map(moIt)
      .filter(r => { r.k = moKey(r.t, r.a); if (seen.has(r.k)) return false; seen.add(r.k); if (r.art) moArtSave(r.k, r.art); return true; });
    moDraw(inp, q, list.slice(0, 10), '', `Les morceaux de ${A.t}`);
  } catch (e) { moDraw(inp, q, [], 'off'); }
}

/* ── la liste déroulante, accrochée à un champ ── */
function moHl(txt, q) { const n = moN(q), t = String(txt || ''), i = moN(t).indexOf(n); return i < 0 || !n || moN(t).length !== t.length ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + n.length)) + '</mark>' + esc(t.slice(i + n.length)); }
function moRowNote(r) {
  if (moMine(r.k).length) return 'dans ton<br>carnet';
  if (moCat(r.k) >= 0) return 'fiche de<br>l’équipe';
  return '';
}
function moAttach(inp, o = {}) {
  if (!inp || inp._mo) return; inp._mo = o;
  const host = o.after ? o.after(inp) : inp;
  const dd = document.createElement('div'); dd.className = 'mo-dd'; dd.hidden = true; dd.setAttribute('role', 'listbox');
  host.insertAdjacentElement('afterend', dd); inp._modd = dd;
  inp.setAttribute('autocomplete', 'off'); inp.setAttribute('aria-autocomplete', 'list');
  dd.addEventListener('pointerdown', e => e.preventDefault());   // le champ garde le clavier
  dd.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) moPick(inp, +b.dataset.i); });
  inp.addEventListener('input', () => moRun(inp));
  inp.addEventListener('focus', () => { if (moN(inp.value).length >= 2 && !inp._mopicked) moRun(inp); });
  inp.addEventListener('blur', () => setTimeout(() => { dd.hidden = true; }, 120));
  inp.addEventListener('keydown', e => {
    if (dd.hidden || !inp._mor) return;
    const n = inp._mor.length; let a = inp._moa ?? -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); a = (a + (e.key === 'ArrowDown' ? 1 : n - 1 + (a < 0 ? 1 : 0))) % n; inp._moa = a; dd.querySelectorAll('[data-i]').forEach((b, j) => b.classList.toggle('on', j === a)); }
    else if (e.key === 'Enter' && a >= 0) { e.preventDefault(); e.stopImmediatePropagation(); moPick(inp, a); }
    else if (e.key === 'Escape') dd.hidden = true;
  }, true);
}
function moRun(inp) {
  const q = inp.value.trim(), dd = inp._modd; inp._mopicked = false; inp._moa = -1;
  if (moN(q).length < 2) { dd.hidden = true; inp._mor = null; return; }
  const loc = moLocal(q).slice(0, 6); moDraw(inp, q, loc, navigator.onLine === false ? 'off' : 'load');
  clearTimeout(MO.t); const seq = ++MO.seq;
  if (navigator.onLine === false) return;
  MO.t = setTimeout(async () => {
    let on = [], ar = [], st = '';
    try { const R = await moOnline(q); on = R.songs; ar = R.artists; MO.off = false; } catch (e) { st = 'off'; MO.off = true; }
    if (seq !== MO.seq || inp.value.trim() !== q) return;
    const seen = new Set(loc.map(r => r.k)), all = loc.slice(), qw = moWords(q);
    for (const r of on) { if (!r.t || !r.a) continue; r.k = moKey(r.t, r.a); if (r.art) moArtSave(r.k, r.art);
      const j = all.findIndex(x => x.k === r.k); if (j >= 0) { if (!all[j].art) Object.assign(all[j], {art: r.art, y: r.y, url: r.url, src: all[j].src === 'mo' ? r.src : all[j].src}); continue; }
      if (seen.has(r.k) || (all.some(x => !x.artist && moTk(x.t) === moTk(r.t)) && !moWords(moA1(r.a)).some(w => qw.includes(w)))) continue; seen.add(r.k); all.push(r); }
    moDraw(inp, q, [...all.slice(0, 10 - ar.length), ...ar], st);   // 10 au plus
  }, 260);
}
function moDraw(inp, q, list, st, title) {
  const dd = inp._modd; inp._mor = [...list, {own: true, t: q}];
  const head = st === 'off' ? `<div class="mo-off"><i></i>Hors ligne : je cherche dans les morceaux de l’appli</div>` : title ? `<div class="mo-h">${esc(title)}</div>` : (!list.length && st === 'load' ? `<div class="mo-h">Je cherche…</div>` : '');
  dd.innerHTML = head + list.map((r, i) => r.artist
    ? `<button type="button" class="mo-r mo-art" role="option" data-i="${i}">${r.art ? moCover({t: r.t, a: '', art: r.art, src: 'it', url: r.url}, 40, 8) : `<span class="mo-plus mo-ini">${esc((r.t || '?').trim().charAt(0).toUpperCase())}</span>`}<span class="mo-tx"><b>${moHl(r.t, q)}</b><small>Artiste · voir ses morceaux</small></span><span class="mo-n">›</span></button>`
    : `<button type="button" class="mo-r" role="option" data-i="${i}">${moCover(r, 40, 8)}<span class="mo-tx"><b>${moHl(r.t, q)}</b><small>${moHl(r.a, q)}${r.y ? ' · ' + esc(r.y) : ''}</small></span><span class="mo-n">${moRowNote(r)}</span></button>`).join('')
    + (o => o.own === false ? '' : `<button type="button" class="mo-r mo-own" role="option" data-i="${list.length}"><span class="mo-plus">+</span><span class="mo-tx"><b>${esc(o.ownLabel || 'Mon morceau à moi')}</b><small>« ${esc(q)} » ${st === 'off' ? 'je le rangerai quand tu auras du réseau' : 'n’est pas dans la liste'}</small></span></button>`)(inp._mo);
  if (inp._mo.own === false) inp._mor.pop();
  dd.hidden = document.activeElement !== inp;
}
function moPick(inp, i) {
  const r = inp._mor && inp._mor[i]; if (!r) return;
  if (r.artist) { moArtistOpen(inp, r); return; }
  inp._modd.hidden = true; inp._mopicked = true;
  const song = r.own ? null : {k: r.k, t: r.t, a: r.a, y: r.y || '', art: r.art || moArts()[r.k] || '', url: r.url || '', src: r.src || 'mo'};
  if (inp._mo.onPick) inp._mo.onPick(song, r);
}

/* ── Créer : le titre choisit le morceau ── */
function moEdLink() {
  let h = $('mo-link'); const ta = $('f-artist');
  if (!ta || typeof draft === 'undefined' || !draft) { if (h) h.remove(); return; }
  if (!h) { (ta.closest('.ed-ta') || ta).insertAdjacentHTML('afterend', '<div id="mo-link"></div>'); h = $('mo-link'); }
  const s = draft.song;
  document.body.classList.remove('mo-said');
  if (!s) { h.innerHTML = ''; return; }
  const k = moCat(s.k), x = CATALOG[k], empty = !draft.parts.some(p => p.chords.length);
  h.innerHTML = `<div class="mo-chosen">${moCover(s, 44, 9)}<span class="mo-tx"><small>Rangée avec</small><b>${esc(s.t)}</b><small>${esc(s.a)}${s.y ? ' · ' + esc(s.y) : ''}</small></span><button type="button" class="mo-chg" onclick="moUnlink()">Changer</button></div>`
    + (x && !draft._moSaid ? `<div class="mo-say cc1-say">${mediSVG('neutre', {size: 34})}<div><div class="cc1-hd"><p>${empty ? 'L’équipe a déjà une fiche pour ce morceau.' : 'L’équipe a une fiche pour ce morceau : son rythme ?'}</p><button type="button" class="cc1-x" onclick="draft._moSaid=1;moEdLink()" aria-label="Non merci, je fais la mienne"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>
      <div class="mo-say-b">${empty ? `<button type="button" class="mo-b or" onclick="moFromTeam(${k})">Partir d’elle</button>` : ''}<button type="button" class="mo-b" onclick="moTeamRhythm(${k})">Son rythme</button></div></div></div>` : '');
  document.body.classList.toggle('mo-said', !!h.querySelector('.mo-say'));   // Médi une seule fois à l'écran
}
function moSetSong(song) {
  if (!draft) return;
  if (song) { draft.song = song; $('f-title').value = song.t; draft.title = song.t; if (song.a) { $('f-artist').value = song.a; draft.artist = song.a; } moArtCopy(song).then(() => { try { edSyncSave(); } catch (e) {} moEdLink(); }); }
  else delete draft.song;
  delete draft._moSaid;
  try { edSyncSave(); edTlSugg(); } catch (e) {}
  moEdLink();
}
function moUnlink() { delete draft.song; delete draft._moSaid; moEdLink(); const t = $('f-title'); t.focus(); t.select(); }
function moFromTeam(k) {
  const x = CATALOG[k]; if (!x || !draft) return;
  const pt = newPart(''); pt.chords = x.ch.map(newChord); pt.rhythm = rhFromPat(x.pat); draft.parts = [pt];
  draft.capo = x.capo; draft.bpm = x.bpm; draft.difficulty = x.d; draft.memo = draft.memo || (x.m + CAT_NOTE);
  draft.blocks = Object.assign(draft.blocks || {}, {capo: x.capo > 0, tempo: true});
  try { $('f-bpm').value = x.bpm; $('f-capo').value = x.capo; edCapoSync(); } catch (e) {}
  draft._moSaid = 1; renderParts(); moEdLink(); toast('C’est ta fiche maintenant : change ce que tu veux.');
}
function moTeamRhythm(k) {
  const x = CATALOG[k]; if (!x || !draft) return;
  const p = draft.parts[0] || (draft.parts[0] = newPart('')); p.rhythm = rhFromPat(x.pat); delete p.way;
  if (!draft.bpm) { draft.bpm = x.bpm; try { $('f-bpm').value = x.bpm; } catch (e) {} }
  draft._moSaid = 1; renderParts(); moEdLink(); toast('Le rythme de la fiche de l’équipe est sur ta partie.');
}
function moEdAttach() {
  moAttach($('f-title'), {after: el => el, onPick: s => moSetSong(s)});
  const t = $('f-title'); if (t && !t._moIn) { t._moIn = 1; t.addEventListener('input', () => { if (draft && draft.song && moN(t.value) !== moN(draft.song.t)) { delete draft.song; delete draft._moSaid; moEdLink(); } }); }
}
{ const _rp = renderParts; renderParts = function (...a) { const r = _rp.apply(this, a); try { if (curView === 'ed') { moEdAttach(); moEdLink(); } } catch (e) {} return r; }; }
{ const _oe = openEditor; openEditor = function (...a) { const r = _oe.apply(this, a); try { moEdAttach(); moEdLink(); } catch (e) {} return r; }; }
// une fiche tapée sans choisir dans la liste : si le titre est un morceau connu de l'appli, elle se range avec lui
{ const _sv = saveSheet; saveSheet = async function (...a) {
  try { if (draft && !draft.song) { const t = $('f-title').value, ar = $('f-artist').value, n = moN(t);
    const m = CATALOG.find(x => moN(x.t) === n && (!ar.trim() || moKey(x.t, x.a) === moKey(t, ar))) || MO_200.find(x => moN(x.t) === n && (!ar.trim() || moKey(x.t, x.a) === moKey(t, ar)));
    if (m) draft.song = {k: moKey(m.t, m.a), t: m.t, a: m.a, src: 'mo', art: moArts()[moKey(m.t, m.a)] || ''}; } } catch (e) {}
  if (draft) delete draft._moSaid;
  return _sv.apply(this, a);
}; }
// les fiches de l'équipe ajoutées au carnet gardent leur morceau
{ const _ca = catAdd; catAdd = async function (x) { const sh = await _ca(x); try { { const k = moKey(x.t, x.a); sh.song = {k, t: x.t, a: x.a, src: 'cat', art: moArts()[k] || ''}; await DB.put('sheets', sh); } } catch (e) {} return sh; }; }

/* ── Créer avec un tuto : le premier écran aussi ── */
{ const _pr = crPreRender; crPreRender = function (...a) { const r = _pr.apply(this, a); try { if (CR.pre && CR.pre.step !== 2) moAttach($('cr-pre-q'), {onPick: s => { if (!CR.pre) return; CR.pre.song = s; if (s) { CR.pre.q = s.t; CR.pre.a = s.a || ''; $('cr-pre-q').value = s.t; $('cr-pre-a').value = s.a || ''; crPreGo(); } else $('cr-pre-a').focus(); }}); } catch (e) {} return r; }; }
{ const _pd = crPreDone; crPreDone = function (...a) { const s = CR.pre && CR.pre.song; const r = _pd.apply(this, a); try { if (s && draft) moSetSong(s); } catch (e) {} return r; }; }

/* ── Découvrir : la recherche ouvre la page du morceau ── */
function moDiscAttach() {
  const q = $('disc-q'); if (!q) return;
  moAttach(q, {after: el => el.closest('.search-bar') || el, ownLabel: 'Chercher les tutos', onPick: (s, r) => { q.blur(); if (s) moSong(s); else discGo(r.t, ''); }});
}
{ const _dr = dsRender; dsRender = function (...a) { const r = _dr.apply(this, a); try { moDiscAttach();
  document.querySelectorAll('#disc-body .ds-sh h2').forEach(h => { if (/plus gardés/.test(h.textContent)) h.textContent = 'Les plus joués à la guitare'; });
  const b = document.querySelector('#disc-body .ds-say .bulle'); if (b) b.textContent = 'Ce soir, on joue quoi ? Voilà les morceaux les plus joués à la guitare.'; } catch (e) {} return r; }; }
// la page d'un morceau de l'appli passe par la même page
function dsSong(k) { const x = CATALOG[k]; if (x) moSong({k: moKey(x.t, x.a), t: x.t, a: x.a, src: 'cat'}); }

/* ── la page d'un morceau ── */
async function moSong(s) {
  s = {...s, k: s.k || moKey(s.t, s.a)};
  const k = moCat(s.k), x = CATALOG[k], mine = moMine(s.k), lk = x && dsLikes().includes('cat:' + x.t);
  const st = moCovU(s.k, 300);   // pochette d'Apple connue : le lien va chez Apple Music (c'est leur image)
  if (st && !s.artD) { s.art = st; if (s.src !== 'it' || !s.url) { s.url = 'https://music.apple.com/fr/search?term=' + encodeURIComponent(s.t + ' ' + moA1(s.a)); s.src = 'it'; } }
  if (!MO_AP.test(s.art || '')) s.art = moArts()[s.k] || '';
  if (!MO_AP.test(s.art || '')) { s.art = ''; if (s.src === 'dz') { s.url = ''; s.src = ''; } }   // 10/12 : plus rien de Deezer
  const lis = '';   // 10/12 (Lucas) : le petit badge d'Apple sur la pochette, comme partout
  let h = `<div class="ds-head mo-head"><span id="mo-hcv">${moCover(s, 96, 16)}</span><div><h2>${esc(s.t)}</h2><small>${esc(s.a)}${s.y ? ' · ' + esc(s.y) : ''}${x ? (x.capo ? ` · capo ${x.capo}` : ' · sans capo') : ''}</small>${lis}</div></div>`;
  if (x) h += `<div class="ds-best"><div class="ds-bh">${mediSVG('contente', {size: 26})}<b>La version de l’équipe</b><small>préparée par Médi</small></div>
      <div class="ds-bc">${[...new Set(x.ch)].map(esc).join(' · ')}</div>
      <div class="ds-bs"><span>${dsIc('heart', 14)}${lk ? 1 : 0}</span><span>${dsIc('carnet', 14)}${mine.length ? 'dans ton carnet' : 'pas encore dans ton carnet'}</span><button type="button" class="mp-btn cr" onclick="dvvVerMedi(${k})">Ouvrir</button></div></div>`;
  h += mine.map(m => `<button type="button" class="ds-last" onclick="dsGoSheet('${m.id}')">${moCover(m.song || {t: m.title}, 42, 10)}<span class="t"><small>Ta version</small><b>${esc(m.title)}</b></span>${dsIc('rt', 16)}</button>`).join('');
  if (!x && !mine.length) {
    h += `<div class="mo-say">${mediSVG('curieuse', {size: 42})}<div><p>Personne ne l’a encore écrite. On la fait ensemble avec un tuto ? Tu notes les accords pendant qu’il joue.</p></div></div>
      <button type="button" class="mp-btn or mo-wide" onclick="moTuto(${moArg(s)})">Créer la fiche avec un tuto</button>
      <button type="button" class="mp-btn dk mo-wide" id="mo-watch" onclick="moWatch(${moArg(s)})">${moWatched(s.k) ? 'Je te préviendrai' : 'Me prévenir quand une version arrive'}</button>`;
    moMiss(s);
  } else {
    h += `<button type="button" class="mp-btn dk mo-wide" onclick="moCreate(${moArg(s)})">Créer ma version</button>`;
    h += `<button type="button" class="ds-last" onclick="dpClose($('ds-song'));discGo('${dsQ(s.t)}','${dsQ(s.a)}')"><span class="ds-mur">${dsIc('play', 18)}</span><span class="t"><small>Les tutos</small><b>Apprendre ${esc(s.t)} en vidéo</b></span>${dsIc('rt', 16)}</button>`;
  }
  if (x || mine.length) h += `<div class="ds-soon">${mediSVG('clin', {size: 30})}<span>Les versions des autres guitaristes arriveront ici avec les comptes.</span></div>`;
  dpOpen('ds-song', h, 'mp-full mo-song');
  if (!s.art && navigator.onLine !== false) try {   // la vraie pochette, si on la trouve
    const r = (await moOnline(s.t + ' ' + moA1(s.a))).songs.find(r => moKey(r.t, r.a) === s.k);
    if (r && r.art) { moArtSave(s.k, r.art); const c = $('mo-hcv'); if (c) c.innerHTML = moCover({...s, art: r.art, url: r.url}, 96, 16); }
  } catch (e) {}
}
const MO_ARGS = [];
const moArg = s => { MO_ARGS.push(s); if (MO_ARGS.length > 50) MO_ARGS.shift(); return `MO_ARGS[${MO_ARGS.length - 1}]`; };
function moCreate(s) {
  document.querySelectorAll('.dp-ov').forEach(dpClose); newSheet();
  setTimeout(() => { try { moSetSong({...s, art: s.art || moArts()[s.k] || ''}); } catch (e) {} }, 60);
}
function moTuto(s) {
  document.querySelectorAll('.dp-ov').forEach(dpClose);
  newSheetTuto();
  setTimeout(() => { if (!CR.pre) return; CR.pre.q = s.t; CR.pre.a = s.a || ''; CR.pre.song = {...s, art: s.art || moArts()[s.k] || ''}; crPreGo(); }, 80);
}
// les morceaux cherchés sans fiche : la liste des prochaines fiches à écrire
function moMiss(s) { const l = LS.get('gms_mo_miss', []) || [], o = l.find(z => z.k === s.k); if (o) { o.n++; o.at = Date.now(); } else l.push({k: s.k, t: s.t, a: s.a, n: 1, at: Date.now()}); LS.set('gms_mo_miss', l.slice(-300)); }
const moWatched = k => (LS.get('gms_mo_watch', []) || []).includes(k);
function moWatch(s) {
  const l = LS.get('gms_mo_watch', []) || [];
  if (!l.includes(s.k)) l.push(s.k); LS.set('gms_mo_watch', l);
  const b = $('mo-watch'); if (b) b.textContent = 'Je te préviendrai';
  toast('C’est noté : je te préviens dès que les versions des autres arrivent dans l’appli.');
}
