/* 10/12 (choix de Lucas, maquette https://claude.ai/artifact/5dZ1tpxKg6JQgE5da78eUE) : Découvrir, après « Les plus joués à la guitare ».
   « Par envie » : une ligne de tuiles comme Spotify, chaque pochette est Médi habillé dans le décor du thème ; dessous une ligne compacte
   « Thème · Feu de camp · 6 morceaux » puis ses morceaux. Les marques (Netflix, Disney, TikTok) en texte seulement, jamais de logo.
   « Les artistes les plus joués » : un artiste par pochette (celle de son morceau le plus joué), toucher = ses morceaux juste dessous. */
/* les pochettes des thèmes : Médi habillé (ses vrais vêtements) dans un petit décor détaillé. 100 × 100. */
const GK = '#1d1b21', GCR = '#f6f1ea', GOR = '#ff8a2a';
const GP_MED = {   // la tenue de Médi
  noel: {hat: 'bonnet', out: 'ech', eye: 'ri'},
  feu: {acc: 'guit', eye: 'pl', out: 'sangle'},
  tiktok: {hat: 'casq', acc: 'sol', eye: 'cl'},
  netflix: {eye: 'ro', out: 'col'},
  disney: {hat: 'cour', eye: 'et'},
  anime: {hat: 'band', eye: 'et'},
  jeu: {hat: 'audio', eye: 'ro'},
  film: {hat: 'hdf', out: 'noeud', eye: 'clin'},
  fr: {hat: 'beret', mot: 'ray', col2: GCR, acc: 'moust', eye: 'clin'},
  rock: {mot: 'ecl', col2: GK, acc: 'sol', out: 'sangle', eye: 'pl'},
  love: {acc: 'fleur', out: 'noeud', eye: 'ri'}
};
const GP_BG = {noel: '#8fc8ff', feu: '#221c3a', tiktok: '#b9a7ff', netflix: '#2a2630', disney: '#b9a7ff', anime: '#f6f1ea', jeu: '#7fe0c0', film: '#2a2630', fr: '#8fc8ff', rock: '#2a2630', love: '#ffb877'};
const gpStar = (x, y, r, c) => `<path d="M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z" fill="${c}"/>`;
const gpFlake = (x, y, r, o = .9) => `<g stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="${o}"><path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}M${x - r * .7} ${y - r * .7}l${r * 1.4} ${r * 1.4}M${x + r * .7} ${y - r * .7}l-${r * 1.4} ${r * 1.4}"/></g>`;
const gpHeart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6S-7 1.8-7-2.6A3.6 3.6 0 0 1 0-4.2 3.6 3.6 0 0 1 7-2.6C7 1.8 0 6 0 6z" fill="${c}"/>`;
const gpPetal = (x, y, r, rot) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0-3.2C2-3.2 2.6-1 0 1.6-2.6-1-2-3.2 0-3.2z" fill="#ff8fc4" opacity=".9"/>`;
const GP_PROP = {
  noel: {back: `<rect y="78" width="100" height="22" fill="#fff" opacity=".9"/><path d="M0 80q25-6 50 0t50 0v20H0z" fill="#fff"/>
      <g transform="translate(76 34)"><path d="M0 0l-12 18h6l-9 13h7l-8 11h32l-8-11h7l-9-13h6z" fill="#3fa36b"/><rect x="-3" y="42" width="6" height="7" fill="#7a4a2a"/>${gpStar(0, -2, 4, '#ffd84a')}<circle cx="-5" cy="22" r="1.6" fill="#ff5a4e"/><circle cx="5" cy="30" r="1.6" fill="#ffd84a"/><circle cx="-2" cy="36" r="1.6" fill="#ff5a4e"/></g>
      ${gpFlake(14, 14, 3.5)}${gpFlake(34, 8, 2.5, .7)}${gpFlake(60, 16, 3)}${gpFlake(10, 46, 2.5, .7)}${gpFlake(92, 10, 2.5, .7)}`,
    front: `<g transform="translate(14 72)"><rect width="16" height="13" rx="1.5" fill="#ff5a4e"/><rect x="6.5" width="3" height="13" fill="#ffd84a"/><path d="M8 0c-4-5-8-2-4 0M8 0c4-5 8-2 4 0" stroke="#ffd84a" stroke-width="1.6" fill="none"/></g>`},
  feu: {back: `<circle cx="80" cy="18" r="9" fill="${GCR}"/><circle cx="84" cy="15" r="8" fill="#221c3a"/>${gpStar(16, 14, 2.4, GCR)}${gpStar(40, 8, 1.6, GCR)}${gpStar(60, 22, 2, GCR)}${gpStar(30, 30, 1.4, GCR)}
      <path d="M0 84q50-10 100 0v16H0z" fill="#14302a"/>`,
    front: `<g transform="translate(78 76)"><path d="M-14 8l28-8M-14 0l28 8" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>
      <path d="M0-24c-8 6-12 12-8 20 2 4 6 6 8 6s6-2 8-6c3-6 0-12-4-16 0 4-2 6-4 6 1-4 0-7 0-10z" fill="${GOR}"/><path d="M0-10c-3 3-4 6-2 9h4c2-3 1-6-2-9z" fill="#ffd84a"/>
      <circle cx="-6" cy="-30" r=".9" fill="#ffd84a"/><circle cx="5" cy="-34" r=".7" fill="#ffd84a"/></g>`},
  tiktok: {back: `<g transform="translate(70 14)"><rect width="24" height="44" rx="5" fill="${GK}"/><rect x="2.5" y="5" width="19" height="32" rx="2" fill="#8a4fd6"/><path d="M9 16l8 5-8 5z" fill="${GCR}"/><rect x="9" y="40" width="6" height="1.6" rx=".8" fill="${GCR}" opacity=".6"/></g>
      ${gpHeart(60, 30, .9, '#ff5a4e')}${gpHeart(52, 16, .6, '#ff8fc4')}${gpHeart(64, 8, .45, '#ff5a4e')}
      <g fill="${GK}" opacity=".7"><path d="M14 20v12a3 3 0 1 1-2-2.8V20l9-2v10a3 3 0 1 1-2-2.8V20.5z"/></g>`, front: ''},
  netflix: {back: `<g transform="translate(8 10)"><rect width="56" height="38" rx="4" fill="${GK}"/><rect x="3" y="3" width="50" height="30" rx="2" fill="#3a3640"/><path d="M24 12l10 6-10 6z" fill="${GCR}"/><rect x="22" y="38" width="12" height="4" fill="${GK}"/><rect x="14" y="41" width="28" height="3" rx="1.5" fill="${GK}"/></g>
      <path d="M0 82h100v18H0z" fill="#3a3640"/><rect x="4" y="74" width="92" height="12" rx="6" fill="#8a4fd6"/>`,
    front: `<g transform="translate(76 58)"><path d="M-10 6h20l-3 24h-14z" fill="${GCR}"/><path d="M-7 6l2 24M0 6v24M7 6l-2 24" stroke="#ff5a4e" stroke-width="2.4"/>${[[-8, 3], [-3, 0], [3, 1], [8, 4], [0, -4], [-5, -3], [5, -3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff3c2"/>`).join('')}</g>`},
  disney: {back: `${gpStar(80, 18, 6, '#ffd84a')}<path d="M74 22C56 34 34 40 8 42" stroke="#fff" stroke-width="1.2" opacity=".7" fill="none"/><path d="M72 26C56 38 38 46 16 50" stroke="#fff" stroke-width=".8" opacity=".5" fill="none"/>
      ${gpStar(20, 16, 2, '#fff')}${gpStar(44, 10, 1.6, '#fff')}${gpStar(90, 46, 2, '#fff')}${gpStar(12, 66, 1.6, '#fff')}
      <path d="M0 88q25-8 50 0t50 0v12H0z" fill="#8a4fd6"/>`,
    front: `<g transform="translate(80 56) rotate(24)"><rect x="-1.4" y="0" width="2.8" height="30" rx="1.4" fill="${GK}"/><rect x="-1.4" y="24" width="2.8" height="6" fill="${GCR}"/>${gpStar(0, -2, 5, '#ffd84a')}</g>${gpStar(90, 54, 1.4, '#fff')}${gpStar(72, 48, 1.2, '#fff')}`},
  anime: {back: `<circle cx="66" cy="40" r="22" fill="#ff5a4e"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = Math.PI * (1 + i / 8); return `<path d="M${66 + Math.cos(a) * 26} ${40 + Math.sin(a) * 26}L${66 + Math.cos(a) * 44} ${40 + Math.sin(a) * 44}" stroke="#ff5a4e" stroke-width="2.4" opacity=".35"/>`; }).join('')}
      <path d="M0 80h100v20H0z" fill="#e8e0d4"/>${gpPetal(12, 20, 1, 20)}${gpPetal(26, 40, .8, -30)}${gpPetal(90, 70, 1, 60)}${gpPetal(8, 60, .9, 10)}${gpPetal(40, 12, .7, -60)}`,
    front: `<g transform="translate(80 80)"><path d="M-12 -4h24c0 8-5 12-12 12S-12 4-12-4z" fill="${GK}"/><path d="M-12-4h24" stroke="#ff5a4e" stroke-width="1.6"/><path d="M-9-6q4-3 8 0t8 0" stroke="#ffd84a" stroke-width="1.6" fill="none"/><path d="M2-20l10 14M6-21l8 15" stroke="#7a4a2a" stroke-width="1.4" stroke-linecap="round"/></g>`},
  jeu: {back: `${[[10, 12], [16, 12], [22, 12], [10, 18], [22, 18], [10, 24], [16, 24], [22, 24]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="5" fill="#ff5a4e"/>`).join('')}
      <g transform="translate(76 14)"><circle r="6" fill="#ffd84a"/><rect x="-1" y="-3.5" width="2" height="7" fill="#c49a12"/></g>
      <path d="M0 84h22v-8h14v8h28v-12h14v12h22v16H0z" fill="#3fa36b"/><path d="M0 88h100v12H0z" fill="#7a4a2a"/>`,
    front: `<g transform="translate(26 74)"><path d="M-12 0h24a7 7 0 0 1 7 7v1a5 5 0 0 1-9 3l-2-3h-16l-2 3a5 5 0 0 1-9-3V7a7 7 0 0 1 7-7z" fill="${GK}"/><path d="M-9 4v6M-12 7h6" stroke="${GCR}" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="5" r="1.4" fill="#ff5a4e"/><circle cx="11" cy="8.5" r="1.4" fill="#ffd84a"/></g>`},
  film: {back: `<path d="M50 0L18 100h64z" fill="#fff3c2" opacity=".12"/><g transform="translate(18 18)"><circle r="12" fill="${GK}"/>${[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.2; return `<circle cx="${Math.cos(a) * 6.5}" cy="${Math.sin(a) * 6.5}" r="2.6" fill="#3a3640"/>`; }).join('')}<circle r="1.6" fill="#3a3640"/></g>
      <path d="M30 20h40" stroke="${GK}" stroke-width="3"/><path d="M0 86h100v14H0z" fill="#8a1c2a"/>${gpStar(82, 12, 1.6, GCR)}${gpStar(92, 30, 1.2, GCR)}`,
    front: `<g transform="translate(78 66) rotate(-8)"><rect y="5" width="22" height="16" rx="1.5" fill="${GK}"/><path d="M0 5l22-5 1 5z" fill="${GCR}"/><path d="M4 4l3-4.5M11 2.5l3-4.5M18 1l2.5-4" stroke="${GK}" stroke-width="2"/><path d="M3 11h16M3 15h10" stroke="${GCR}" stroke-width="1.2" opacity=".7"/></g>`},
  fr: {back: `<g transform="translate(78 8)" fill="none" stroke="${GK}" stroke-width="1.6" stroke-linejoin="round"><path d="M0 0v8M-3 8h6l1 14h-8zM-7 22h14l3 22H-10zM-14 44h28l6 30h-40zM-6 74c0-8 12-8 12 0"/><path d="M-9 34h18M-12 58h24"/></g>
      <path d="M0 86h100v14H0z" fill="#7a8fa6"/>${[8, 26, 44].map(x => `<rect x="${x}" y="78" width="12" height="9" rx="1" fill="#5a6b80"/>`).join('')}`,
    front: `<g transform="translate(14 54) rotate(-30)"><rect width="30" height="6" rx="3" fill="#e0a65a"/><path d="M6 1.5l3 3M13 1.5l3 3M20 1.5l3 3" stroke="#b07a32" stroke-width="1.2" stroke-linecap="round"/></g>`},
  rock: {back: `<path d="M24 6L12 28h9l-5 18 16-24h-9z" fill="#ffd84a"/>
      <g transform="translate(64 34)"><rect width="32" height="40" rx="3" fill="${GK}"/><rect x="3" y="4" width="26" height="5" rx="1" fill="#3a3640"/><circle cx="8" cy="6.5" r="1.4" fill="${GOR}"/><circle cx="14" cy="6.5" r="1.4" fill="${GCR}"/><circle cx="20" cy="6.5" r="1.4" fill="${GCR}"/><circle cx="16" cy="25" r="11" fill="#3a3640"/><circle cx="16" cy="25" r="7" fill="${GK}"/><circle cx="16" cy="25" r="2.4" fill="#3a3640"/></g>
      <path d="M0 86h100v14H0z" fill="#3a3640"/>${[[40, 12], [50, 22], [6, 60]].map(([x, y]) => `<path d="M${x} ${y}l5-3M${x + 2} ${y + 6}l6 0" stroke="${GCR}" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>`).join('')}`, front: ''},
  love: {back: `${gpHeart(18, 18, 1.4, '#ff5a4e')}${gpHeart(84, 14, .9, '#fff')}${gpHeart(88, 46, 1.2, '#ff5a4e')}${gpHeart(10, 50, .7, '#fff')}${gpHeart(40, 8, .6, '#fff')}
      <path d="M0 86h100v14H0z" fill="#ff8fc4" opacity=".6"/>`,
    front: `<g transform="translate(16 70) rotate(-10)"><rect width="20" height="14" rx="1.5" fill="${GCR}"/><path d="M0 0l10 8 10-8" stroke="#c9b9a6" stroke-width="1.2" fill="none"/>${gpHeart(10, 9, .45, '#ff5a4e')}</g>`}
};
function gpPoch(id, s = 64, r = 10) {
  const st = Object.assign({col: GOR, col2: GK, mot: '', eye: 'cl', hat: '', out: '', acc: ''}, GP_MED[id]), P = GP_PROP[id];
  const me = mpSVG(st, 54).replace('<svg ', '<svg x="22" y="32" ');
  return `<svg class="gp-poch" width="${s}" height="${s}" viewBox="0 0 100 100" style="border-radius:${r}px" aria-hidden="true"><rect width="100" height="100" fill="${GP_BG[id]}"/>${P.back}${me}${P.front}</svg>`;
}

/* les thèmes : [titre, artiste (sert à chercher la pochette chez Apple), d'où il vient (affiché à la place de l'artiste)] */
const GP = [
  {id: 'noel', n: 'Noël', s: [['Petit Papa Noël', 'Tino Rossi'], ['Last Christmas', 'Wham!'], ['Feliz Navidad', 'José Feliciano'], ['Jingle Bell Rock', 'Bobby Helms'], ['All I Want for Christmas Is You', 'Mariah Carey']]},
  {id: 'feu', n: 'Feu de camp', s: [['Hallelujah', 'Leonard Cohen'], ['Wonderwall', 'Oasis'], ['Knockin’ on Heaven’s Door', 'Bob Dylan'], ['Let It Be', 'The Beatles'], ['Stand By Me', 'Ben E. King'], ['Riptide', 'Vance Joy']]},
  {id: 'tiktok', n: 'TikTok', s: [['blue', 'yung kai'], ['Back to Friends', 'sombr'], ['Sailor Song', 'Gigi Perez'], ['Birds of a Feather', 'Billie Eilish'], ['That’s So True', 'Gracie Abrams']]},
  {id: 'netflix', n: 'Netflix', s: [['Running Up That Hill', 'Kate Bush', 'Kate Bush · Stranger Things'], ['Bella Ciao', 'La Casa de Papel', 'La Casa de Papel'], ['Goo Goo Muck', 'The Cramps', 'The Cramps · Mercredi'], ['Should I Stay or Should I Go', 'The Clash', 'The Clash · Stranger Things'], ['Master of Puppets', 'Metallica', 'Metallica · Stranger Things']]},
  {id: 'disney', n: 'Disney', s: [['Sous l’océan', 'Henri Salvador', 'La Petite Sirène'], ['Ne parlons pas de Bruno', 'Encanto', 'Encanto'], ['Le bleu lumière', 'Vaiana', 'Vaiana'], ['Hakuna Matata', 'Le Roi lion', 'Le Roi lion'], ['Je suis ton ami', 'Toy Story', 'Toy Story'], ['Libérée, délivrée', 'Anaïs Delva', 'La Reine des neiges']]},
  {id: 'anime', n: 'Animés', s: [['Blue Bird', 'Ikimonogakari', 'Naruto Shippuden'], ['We Are!', 'One Piece', 'One Piece'], ['Sadness and Sorrow', 'Naruto', 'Naruto'], ['Merry-Go-Round of Life', 'Joe Hisaishi', 'Le Château ambulant'], ['One Summer’s Day', 'Joe Hisaishi', 'Le Voyage de Chihiro'], ['Orange', '7!!', 'Your Lie in April']]},
  {id: 'jeu', n: 'Jeux vidéo', s: [['Sweden', 'C418', 'Minecraft'], ['Lost Woods', 'Zelda', 'Zelda'], ['Song of Storms', 'Zelda', 'Zelda'], ['Once Upon a Time', 'Toby Fox', 'Undertale'], ['Still Alive', 'Portal', 'Portal']]},
  {id: 'film', n: 'Films', s: [['City of Stars', 'Ryan Gosling', 'La La Land'], ['Shallow', 'Lady Gaga', 'A Star Is Born'], ['My Heart Will Go On', 'Céline Dion', 'Titanic'], ['I’m a Believer', 'Smash Mouth', 'Shrek'], ['Falling Slowly', 'Glen Hansard', 'Once']]},
  {id: 'fr', n: 'Chanson française', s: [['Les copains d’abord', 'Georges Brassens'], ['Petite Marie', 'Francis Cabrel'], ['J’t’emmène au vent', 'Louise Attaque'], ['Santiano', 'Hugues Aufray'], ['Mistral gagnant', 'Renaud'], ['J’ai demandé à la lune', 'Indochine']]},
  {id: 'rock', n: 'Rock', s: [['Creep', 'Radiohead'], ['Hotel California', 'Eagles'], ['Zombie', 'The Cranberries'], ['Seven Nation Army', 'The White Stripes'], ['Come As You Are', 'Nirvana']]},
  {id: 'love', n: 'Love songs', s: [['Perfect', 'Ed Sheeran'], ['Je l’aime à mourir', 'Francis Cabrel'], ['Photograph', 'Ed Sheeran'], ['Can’t Help Falling in Love', 'Elvis Presley'], ['Wonderful Tonight', 'Eric Clapton']]}
];
// Noël : en tête avec « de saison » du 15 novembre au 6 janvier, sinon à la fin
{ const d = new Date(), m = d.getMonth(), j = d.getDate();
  if (m === 11 || (m === 10 && j >= 15) || (m === 0 && j <= 6)) GP[0].saison = 1; else GP.push(GP.shift()); }
const GPS = {i: 0}, GPF = {};   // GPF : ce qu'Apple a trouvé pour un morceau d'un thème (pochette, lien)
const gpSz = g => g.saison ? '<span class="gp-sz">de saison</span>' : '';
const gpHas = t => CATALOG.some(x => moN(x.t) === moN(t)) || sheets.some(s => moN(s.title) === moN(t));
const gpRec = (t, a) => { const k = moKey(t, a); return Object.assign({t, a, k}, GPF[k] || {}); };
function gpSong(gi, si) { const [t, a] = GP[gi].s[si], k = CATALOG.findIndex(x => moN(x.t) === moN(t)); if (k >= 0) dsSong(k); else moSong(gpRec(t, a)); }
const gpRow = gi => `<div class="ds-row gp-row" id="gp-l">${GP[gi].s.map(([t, a, f], si) => `<button type="button" style="--i:${si}" onclick="gpSong(${gi},${si})">${moCover(gpRec(t, a), 96, 14)}<b>${esc(t)}</b><small>${esc(f || a)}</small>${gpHas(t) ? '<span class="gp-tag">fiche de l’équipe</span>' : ''}</button>`).join('')}</div>`;
function gpHTML() {
  const g = GP[GPS.i];
  return `<section class="ds-sec gp" id="gp"><div class="ds-sh"><h2>Par envie</h2></div>
    <div class="gp2">${GP.map((x, i) => `<button type="button" class="gp2-t${i === GPS.i ? ' on' : ''}" aria-pressed="${i === GPS.i}" onclick="gpGo(${i})"><b>${esc(x.n)}</b>${gpSz(x)}<span class="gp2-cv">${gpPoch(x.id, 70, 8)}</span></button>`).join('')}</div>
    <p class="gp2-ln"><span>Thème</span> · <b>${esc(g.n)}</b> · ${g.s.length} morceaux${gpSz(g)}</p>${gpRow(GPS.i)}</section>`;
}
// les pochettes qu'on ne connaît pas encore : une recherche chez Apple par morceau du thème ouvert (une fois), gardée avec moArtSave
function gpFetch(gi) {
  if (navigator.onLine === false) return;
  const todo = GP[gi].s.filter(([t, a]) => { const k = moKey(t, a); return !(k in GPF) && !moCvPick(gpRec(t, a), 192).u; });
  if (!todo.length) return;
  Promise.all(todo.map(([t, a]) => { const k = moKey(t, a); GPF[k] = {};
    return moJsonp(`${MO_IT}search?term=${encodeURIComponent(t + ' ' + a)}&media=music&entity=song&limit=1&country=fr`).then(d => {
      const r = (d.results || [])[0]; if (!r || !r.artworkUrl100) return 0;
      GPF[k] = {art: r.artworkUrl100, url: r.trackViewUrl || '', src: 'it'}; moArtSave(k, r.artworkUrl100); return 1;
    }).catch(() => { delete GPF[k]; return 0; }); }))
    .then(ok => { const l = $('gp-l'); if (ok.some(Boolean) && l && GPS.i === gi) { const x = l.scrollLeft; l.outerHTML = gpRow(gi); $('gp-l').scrollLeft = x; } });
}
function gpGo(i) {
  GPS.i = i; const s = $('gp'); if (!s) return;
  const y = window.scrollY, sc = s.querySelector('.gp2').scrollLeft;
  s.outerHTML = gpHTML(); window.scrollTo(0, y);
  const n = $('gp'), t = n.querySelector('.gp2'); t.scrollLeft = sc;
  const on = t.querySelector('.on'); if (on) on.scrollIntoView({inline: 'nearest', block: 'nearest', behavior: 'smooth'});
  n.querySelectorAll('.gp-row>button').forEach(b => b.classList.add('in'));
  gpFetch(i);
}

/* les artistes les plus joués : l'ordre du catalogue (le plus joué d'abord), les artistes qui ont le plus de fiches en tête */
const GA = {a: ''};
const gaN = n => `${n} morceau${n > 1 ? 'x' : ''}`;
function gaList() {
  const m = new Map(); CATALOG.forEach((x, k) => { if (!x.a || x.a === '—' || /^tradition/i.test(x.a)) return; const e = m.get(x.a) || {a: x.a, k: [], n: m.size}; e.k.push(k); m.set(x.a, e); });
  return [...m.values()].sort((x, y) => (y.k.length - x.k.length) || (x.n - y.n)).slice(0, 16);
}
function gaHTML() {
  const L = gaList(), o = L.find(e => e.a === GA.a);
  const songs = o ? `<p class="gp2-ln ga-ln"><span>Artiste</span> · <b>${esc(o.a)}</b> · ${gaN(o.k.length)}</p><div class="ds-row gp-row">${o.k.map((k, si) => `<button type="button" class="in" style="--i:${si}" onclick="dsSong(${k})">${dsPoch(CATALOG[k].t, 96, 14)}<b>${esc(CATALOG[k].t)}</b><small>${esc(CATALOG[k].a)}</small></button>`).join('')}</div>` : '';
  return `<section class="ds-sec ga" id="ga"><div class="ds-sh"><h2>Les artistes les plus joués</h2></div>
    <div class="ds-row">${L.map(e => `<button type="button" class="ds-top ga-t${e.a === GA.a ? ' on' : ''}" aria-pressed="${e.a === GA.a}" onclick="gaGo(this.dataset.a)" data-a="${esc(e.a)}">${dsPoch(CATALOG[e.k[0]].t, 124, 18)}<b>${esc(e.a)}</b><small>${gaN(e.k.length)}</small></button>`).join('')}</div>${songs}</section>`;
}
function gaGo(a) {
  GA.a = GA.a === a ? '' : a; const s = $('ga'); if (!s) return;
  const y = window.scrollY, r = s.querySelector('.ds-row').scrollLeft;
  s.outerHTML = gaHTML(); window.scrollTo(0, y); $('ga').querySelector('.ds-row').scrollLeft = r;
}
{ const _dr = dsRender; dsRender = function (...a) {
  const r = _dr.apply(this, a);
  try { const b = $('disc-body'), m = b && b.querySelector('.dvv-sec');
    if (m && !$('gp')) { m.insertAdjacentHTML('beforebegin', gpHTML() + gaHTML()); gpFetch(GPS.i); } } catch (e) { console.error(e); }
  return r;
}; }
