/* ═══════ Découvrir, les versions (bêta, 02/12) : D1, D2, D3 ═══════
   Maquette de Lucas : https://claude.ai/artifact/MNvuyWZrje5GHJjRxqisVQ
   D1 l'accueil (la recherche, une bulle, « Les plus joués », « Les fiches du moment »), D2 la page d'un morceau (toutes les versions dans
   une seule liste : Médi « Officiel » en premier, puis les autres), D3 la version d'un guitariste (auteur, accords, « Dans mon carnet »).
   RÈGLE DE LUCAS : jamais de faux utilisateurs ni de faux chiffres. Sans ?test, seul le vrai : les fiches de l'équipe (Médi « Officiel »),
   tes propres fiches, rien d'inventé (pas de compteur de cœurs d'autres gens). Les versions d'autres guitaristes viendront avec les comptes.
   Avec ?beta&test (adresse seulement, jamais retenu sur l'appareil) : une vingtaine de guitaristes d'exemple pour tester la mise en page
   (noms longs, beaucoup d'accords, zéro cœur, 10 000 cœurs, sans pochette). Un bandeau le dit, et rien n'est jamais écrit dans le carnet. */
const DVV_TEST = (() => { try { return !!IS_TEST && LAB_Q.has('test') && LAB_Q.get('test') !== '0'; } catch (e) { return false; } })();
const dvvTest = () => DVV_TEST;

/* ── les guitaristes d'exemple (?test seulement) : un Médi perso chacun ── */
const DVV_U = [
  ['lea.guitare', 0], ['tom_acoustic', 3], ['nina.joue', 5], ['sam_au_feu_de_camp', 1], ['Camille', 2], ['jb', 4], ['gratte_ciel_93', 6], ['Mathilde Delacroix-Vandenbergh', 7],
  ['paul.cap0', 8], ['la_petite_corde', 9], ['x', 10], ['Zoé', 11], ['rock_en_stock_1987_officiel', 12], ['ines.s', 13], ['Olivier', 0], ['mamie_gratte', 5],
  ['yann_et_sa_guitare_de_voyage', 2], ['Léo', 4], ['nolwenn56', 7], ['capo_quatre', 9]
].map(([n, p]) => ({n, st: MP_PRE[p % MP_PRE.length]}));
// des versions types : titre, accords, cœurs (0, petit, grand, 10 000), prise ou non, petit mot
const DVV_T = [
  {ti: 'Sans barré, pour débuter', ch: ['Em', 'C', 'G', 'D'], lk: 312, pr: 1, no: 'Le Cmaj7 à la place du C, ça passe tout seul.'},
  {ti: 'Avec le riff de l’intro', ch: ['Em', 'C', 'G', 'D', 'Am', 'F', 'Dm', 'E', 'A', 'B7'], lk: 87, pr: 1, no: ''},
  {ti: 'Version feu de camp', ch: ['G', 'C', 'D'], lk: 0, pr: 0, no: 'Trois accords, ça suffit pour chanter fort.'},
  {ti: 'Capo 2, plus facile à chanter', ch: ['Am', 'F', 'C', 'G'], lk: 10000, pr: 0, no: ''},
  {ti: 'Une version avec un titre vraiment très long qui n’en finit plus de continuer', ch: ['A', 'D', 'E'], lk: 4, pr: 1, no: 'Un mot un peu long pour voir comment ça se range sur deux ou trois lignes dans la fiche, sans rien casser.'},
  {ti: 'Arpèges doux', ch: ['Am7', 'Dm', 'G7', 'C'], lk: 1240, pr: 1, no: ''},
  {ti: 'Rapide', ch: ['E', 'A', 'B7'], lk: 23, pr: 0, no: ''}
];
const DVV_I = {check: '<path d="M5 12l4 4 10-10"/>', wave: '<path d="M3 12h2l2-5 3 10 3-12 3 9 2-2h3"/>'};
const dvvIc = (n, z = 15) => `<svg class="ds-i" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${DVV_I[n]}</svg>`;
const dvvH = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function dvvTestVers(sk) {   // 3 versions d'exemple pour un morceau, toujours les mêmes (selon la clé du morceau)
  const h = dvvH(sk), out = [], used = new Set();
  for (let i = 0; i < 3; i++) {
    let t = (h + i * 3) % DVV_T.length, u = (h + i * 7) % DVV_U.length;
    while (used.has(t)) t = (t + 1) % DVV_T.length; used.add(t);
    out.push({kind: 'test', id: sk + '#' + t, u: DVV_U[u], ti: DVV_T[t].ti, ch: DVV_T[t].ch, lk: DVV_T[t].lk, pr: DVV_T[t].pr, no: DVV_T[t].no, nf: 3 + (u * 5) % 40});
  }
  return out;
}

/* ── les petits morceaux : cœurs, avatar, ligne d'auteur, carte d'une version ── */
const dvvFmt = n => n >= 10000 ? Math.round(n / 1000) + ' k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + ' k' : String(n);
const dvvPrise = s => (s.media || []).some(m => /video|audio/.test(m.type || m.kind || '') || m.mediaId);
const dvvDistinct = a => [...new Set(a)];
const dvvChords = s => dvvDistinct((s.parts || []).flatMap(p => (p.chords || []).map(c => c.name)).filter(Boolean));
const DVV_MEDI = {col: '#ff8a2a', col2: '#121014', mot: '', eye: 'cl', hat: '', out: '', acc: ''};   // le vrai Médi, orange, sans rien sur la tête
function dvvAv(who, s = 26) {   // who : 'medi' | 'me' | {n, st}
  const st = who === 'medi' ? DVV_MEDI : who === 'me' ? mpMe() : who.st;
  return `<span class="dvv-av" style="width:${s}px;height:${s}px">${mpAvatar(st, s)}${who === 'medi' ? `<i class="dvv-bdg" title="Officiel">${dvvIc('check', 9)}</i>` : ''}</span>`;
}
const dvvName = who => who === 'medi' ? 'Médi' : who === 'me' ? ((pfGet().n || '').trim() || 'Toi') : who.n;
const dvvWho = (who, s) => `<span class="dvv-who">${dvvAv(who, s)}<b>${esc(dvvName(who))}</b>${who === 'medi' ? '<span class="dvv-off">Officiel</span>' : who === 'me' ? '<span class="dvv-moi">ta version</span>' : ''}</span>`;
const DVV_REG = new Map();   // les versions affichées, retrouvées au toucher (pas de données dans le HTML)
let DVV_N = 0;
const dvvReg = v => { DVV_REG.set(++DVV_N, v); if (DVV_REG.size > 120) DVV_REG.delete(DVV_REG.keys().next().value); return DVV_N; };
function dvvCard(v, cov) {
  const i = dvvReg(v), ch = v.ch.slice(0, 6), more = v.ch.length - ch.length;
  const lk = v.kind === 'test' ? (v.lk ? `<span>${dsIc('heart', 15)}${dvvFmt(v.lk)}</span>` : `<span class="z">${dsIc('heart', 15)}0</span>`) : (v.liked ? `<span class="on">${dsIc('heart', 15)}</span>` : '');
  const st = (v.pr ? `<span class="dvv-pr">${dvvIc('wave', 15)}prise</span>` : '') + lk;   // 10/12 (Lucas) : les likes toujours tout à droite
  return `<button type="button" class="dvv-vc" onclick="dvvOpen(${i})">${cov ? `<span class="dvv-cv">${cov}</span>` : ''}<span class="dvv-t${v.song ? ' tf' : ''}">${dvvWho(v.who, 26)}<span class="dvv-vt">${esc(v.ti)}</span><span class="dvv-sub">${esc(v.sub || '')}</span>
    <span class="dvv-cns">${ch.map(c => `<span>${esc(c)}</span>`).join('')}${more > 0 ? `<span class="m">+${more}</span>` : ''}</span></span>${st ? `<span class="dvv-st">${st}</span>` : ''}</button>`;
}

/* ── toutes les versions d'un morceau (sk = moKey) : Médi d'abord, puis la tienne, puis (?test) les exemples ── */
function dvvSub(x) { return `${x.capo ? 'capo ' + x.capo : 'sans capo'} · tempo ${x.bpm}${x.d ? ' · ' + dispDiff(x.d).toLowerCase() : ''}`; }
function dvvVersions(sk) {
  const out = [], ci = moCat(sk), x = CATALOG[ci];
  if (x) out.push({kind: 'medi', k: ci, who: 'medi', ti: 'La version de l’appli', sub: dvvSub(x), ch: dvvDistinct(x.ch), liked: dsLikes().includes('cat:' + x.t), lk: dsLikes().includes('cat:' + x.t) ? 1 : 0, pr: 0});
  moMine(sk).forEach(s => out.push({kind: 'me', who: 'me', id: s.id, ti: s.title || 'Ma version', sub: `${s.capo ? 'capo ' + s.capo : 'sans capo'}${s.bpm ? ' · tempo ' + s.bpm : ''}`, ch: dvvChords(s), lk: 0, pr: dvvPrise(s) ? 1 : 0}));
  if (dvvTest()) dvvTestVers(sk).forEach(t => out.push({...t, who: t.u, sub: `capo ${(dvvH(t.id) % 4)} · ${t.ch.length > 5 ? 'plus long' : 'simple'}`}));
  return out;
}
function dvvOpen(i) {   // toucher une version : la tienne ouvre ta fiche, celle de Médi et les exemples ouvrent D3
  const v = DVV_REG.get(i); if (!v) return;
  if (v.kind === 'me') dsGoSheet(v.id); else if (v.kind === 'medi') dvvVerMedi(v.k); else dvvVerTest(v);
}

/* ── D1 : l'accueil, plus rangé ── */
function dvvMomentList() {
  const n = CATALOG.length, wk = Math.floor(Date.now() / 604800000), mine = sheets.filter(s => !s.fromCat && (s.parts || []).some(p => (p.chords || []).length)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  const pick = (a, b) => Array.from({length: a}, (_, j) => CATALOG[(wk * 4 + j + b) % n]);
  const items = [];
  const mv = x => { const k = moKey(x.t, x.a), ci = moCat(k); return {kind: 'medi', k: ci, who: 'medi', ti: x.t, sub: `${x.a} · ${x.capo ? 'capo ' + x.capo : 'sans capo'}`, ch: dvvDistinct(x.ch), liked: dsLikes().includes('cat:' + x.t), pr: 0, song: {k, t: x.t, a: x.a}}; };
  if (dvvTest()) {   // Médi au même niveau que les exemples : il passe en premier, le reste se mêle
    const m = pick(3, 0).map(mv);
    const fk = [...pick(3, 5), {t: 'Une chanson sans pochette du test', a: 'Artiste inconnu'}];
    const fv = fk.map((x, j) => { const k = moKey(x.t, x.a), t = dvvTestVers(k)[j % 3]; return {...t, who: t.u, ti: t.ti, sub: `${x.t} · ${x.a}`, song: {k, t: x.t, a: x.a}}; });
    items.push(m[0], fv[0], fv[1], m[1], fv[3], fv[2], m[2]);
  } else {
    pick(3, 0).forEach(x => items.push(mv(x)));
    if (mine) items.push({kind: 'me', who: 'me', id: mine.id, ti: mine.title || 'Ma fiche', sub: `${mine.artist || ''}${mine.capo ? ' · capo ' + mine.capo : ''}`, ch: dvvChords(mine), pr: dvvPrise(mine) ? 1 : 0, song: {k: moKey(mine.title, mine.artist), t: mine.title || '', a: mine.artist || ''}});
  }
  return items;
}
function dvvHome() {
  const b = $('disc-body'); if (!b) return;
  const secs = [...b.children];
  secs.forEach(el => { if (!el.classList.contains('ds-say') && el !== b.querySelector('.ds-sec')) el.remove(); });   // un seul rang de pochettes : plus de cartes en pointillés, de mur au milieu
  const say = b.querySelector('.ds-say');
  if (dvvTest() && say) say.insertAdjacentHTML('afterend', '<div class="dvv-test" role="status">Mode test : les guitaristes de cette page sont des exemples, ils n’existent pas.</div>');
  const items = dvvMomentList();
  b.insertAdjacentHTML('beforeend', `<section class="ds-sec dvv-sec"><div class="ds-sh"><h2>Les fiches du moment</h2></div>
    <div class="dvv-list">${items.map(v => dvvCard(v, v.song ? moCover(v.song, 56, 12) : '')).join('')}</div>
    ${dvvTest() ? '' : '<p class="dvv-soon">Les fiches des autres guitaristes arriveront ici avec les comptes.</p>'}</section>`);
}
{ const _dr = dsRender; dsRender = function (...a) { const r = _dr.apply(this, a); try { dvvHome(); } catch (e) { console.error(e); } return r; }; }

/* ── D2 : la page d'un morceau ── */
const DVV = {mode: 'lk', vers: [], sk: ''};
function dvvSorted() {
  const v = DVV.vers.slice(), medi = v.filter(z => z.kind === 'medi'), rest = v.filter(z => z.kind !== 'medi');
  if (DVV.mode === 'pr') return rest.filter(z => z.pr).concat(medi.filter(z => z.pr));
  if (DVV.mode === 'si') rest.sort((a, b) => a.ch.length - b.ch.length);
  else rest.sort((a, b) => (b.lk || 0) - (a.lk || 0));
  return medi.concat(rest);   // Médi est toujours en premier
}
function dvvList() {
  const l = $('dvv-list'); if (!l) return;
  const v = dvvSorted();
  l.innerHTML = v.length ? v.map(z => dvvCard(z)).join('') : '<p class="dvv-soon">Aucune version avec une prise pour l’instant.</p>';
  document.querySelectorAll('#ds-song .dvv-chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === DVV.mode));
}
function dvvMode(m) { DVV.mode = m; dvvList(); }
function dvvSong(s) {
  const sk = s.k || moKey(s.t, s.a), ov = $('ds-song'), db = ov && ov.querySelector('.dp-b'); if (!db) return;
  DVV.vers = dvvVersions(sk); DVV.sk = sk; DVV.mode = 'lk';
  if (!DVV.vers.length) return;   // personne n'a écrit ce morceau : la page d'origine (créer avec un tuto, me prévenir) reste telle quelle
  [...db.children].forEach(el => { if (!el.classList.contains('ds-head')) el.remove(); });
  const n = DVV.vers.length, arg = moArg({...s, k: sk});
  db.insertAdjacentHTML('beforeend', `<section class="ds-sec dvv-sec"><div class="ds-sh"><h2>${n > 1 ? 'Les versions · ' + n : 'La version'}</h2></div>
    ${n > 1 ? `<div class="dvv-chips" role="group" aria-label="Trier les versions">${[['lk', 'Les plus aimées'], ['si', 'Les plus simples'], ['pr', 'Avec une prise']].map(([m, t]) => `<button type="button" data-m="${m}" aria-pressed="${m === 'lk'}" onclick="dvvMode('${m}')">${t}</button>`).join('')}</div>` : ''}
    <div class="dvv-list" id="dvv-list"></div>
    ${dvvTest() ? '<div class="dvv-test" role="status">Mode test : les guitaristes de cette liste sont des exemples.</div>' : `<p class="dvv-soon">${mediSVG('clin', {size: 28})}<span>Les versions des autres guitaristes arriveront ici avec les comptes.</span></p>`}</section>
    <button type="button" class="mp-btn dk mo-wide" onclick="moCreate(${arg})">Créer ma version</button>
    <button type="button" class="ds-last" onclick="dpClose($('ds-song'));discGo('${dsQ(s.t)}','${dsQ(s.a)}')"><span class="ds-mur">${dsIc('play', 18)}</span><span class="t"><small>Les tutos</small><b>Apprendre ${esc(s.t)} en vidéo</b></span>${dsIc('rt', 16)}</button>`);
  dvvList();
}
{ const _ms = moSong; moSong = function (s) {
  const p = _ms.apply(this, arguments);   // la grande bulle s'ouvre tout de suite, avant la recherche de la pochette
  try { dvvSong(s); } catch (e) { console.error(e); }
  return p;
}; }

/* ── D3 : la version d'un guitariste (Médi « Officiel » ou, en ?test, un exemple) ── */
function dvvVerHTML(v, o) {
  const x = o.x, ch = v.ch, song = o.song;
  const rh = o.rh || '';
  // 17/12 : sous la pochette d'Apple, le badge officiel (16 px)
  const cv = moCover(song, 64, 12, true), ap = moIsAp(song);
  const head = `<div class="dvv-vh">${ap ? `<span class="amq-col">${cv}<i class="amq-b big" role="link" tabindex="0" aria-label="Écouter sur Apple Music" data-t="${esc(song.t)}" data-a="${esc(song.a || '')}" data-u="" onclick="event.stopPropagation();amOpen(this)"></i></span>` : cv}<span class="dvv-vht"><b>${esc(v.ti)}</b><small>${esc(song.t)} · ${esc(song.a || '')}${o.meta ? ' · ' + esc(o.meta) : ''}</small></span></div>`;
  const au = `<div class="dvv-au">${dvvAv(v.who, 40)}<span class="dvv-aut"><b>${esc(dvvName(v.who))}${v.who === 'medi' ? ' <span class="dvv-off">Officiel</span>' : ''}</b><small>${esc(o.auSub)}</small></span>${o.suivre ? '<button type="button" class="dvv-fol" onclick="this.setAttribute(\'aria-pressed\',this.getAttribute(\'aria-pressed\')!==\'true\');this.textContent=this.getAttribute(\'aria-pressed\')===\'true\'?\'Suivi\':\'Suivre\'" aria-pressed="false">Suivre</button>' : ''}</div>`;
  const pl = v.pr ? `<button type="button" class="dvv-pl" onclick="toast('Prise d’exemple : le mode test ne joue pas de son.')" aria-label="Lire la prise"><span class="dvv-pb"></span><span class="dvv-tr"><i style="width:28%"></i><u style="left:28%"></u></span><span class="dvv-tm">0:31 / 1:52</span></button>` : '';
  const part = `<div class="ds-part dvv-part"><div class="dvv-pn">Les accords${o.rep ? `<span>${esc(o.rep)}</span>` : ''}</div>
    <div class="ds-dgs${ch.length > 4 ? ' dvv-many' : ''}">${ch.map(n => `<div class="ds-dg"><b>${esc(n)}</b>${chordSVG(newChord(n), {size: .72})}</div>`).join('')}</div>${rh ? `<div class="ds-rh">${rh}</div>` : ''}${pl}${o.note && typeof flrNoteHTML === 'function' ? `<div class="flr-pn">${flrNoteHTML(o.note)}</div>` : o.note ? `<div class="dvv-note">${esc(o.note)}</div>` : ''}</div>`;
  setTimeout(() => flrNoteFit($('ds-ver')), 60);
  return head + au + part;
}
function dvvVerMedi(k) {
  const x = CATALOG[k]; if (!x) return;
  const song = {k: moKey(x.t, x.a), t: x.t, a: x.a}, rh = flrFixHTML({chords: dvvDistinct(x.ch).map(n => newChord(n)), rhythm: rhFromPat(x.pat)});   // 02/12 : le lecteur, face flèches
  const v = {who: 'medi', ti: 'La version de l’appli', ch: dvvDistinct(x.ch), pr: 0};
  const o = dpOpen('ds-ver', dvvVerHTML(v, {x, song, rh, meta: dvvSub(x), auSub: 'Préparée par Médi, à vérifier à l’oreille', note: x.m}) +
    dvvDock(`id="ds-like" onclick="dsLike(${k})"`, `id="ds-add" onclick="dsAdd(${k})"`, ''), 'mp-full ds-ver dvv-ver');
  dsVerSync(k); return o;
}
function dvvVerTest(v) {
  const sk = v.id.split('#')[0], ci = moCat(sk), x = CATALOG[ci], song = x ? {k: sk, t: x.t, a: x.a} : {k: sk, t: sk.split('|')[0], a: ''};
  dpOpen('ds-ver', dvvVerHTML(v, {song, meta: 'exemple', auSub: `${v.nf} fiches · ${dvvFmt(v.lk)} cœurs sur celle-ci`, suivre: 1, note: v.no && `« ${v.no} » · ${dvvName(v.who)}`}) +
    dvvDock(`onclick="dvvLikeT(this)"`, `onclick="toast('Version d’exemple (mode test) : rien n’est ajouté à ton carnet.')"`, `${DVV_CARNET}Ajouter à mon carnet`), 'mp-full ds-ver dvv-ver');
}

/* 03/12 (Lucas, bandeau 2 + carnet E) : Médi est le bouton cœur (pastille cœur, yeux en cœur et un cœur qui s'envole),
   « Ajouter à mon carnet » porte le carnet au marque-page Médi, puis le tampon ✓ une fois dans le carnet */
const DVV_CARNET = '<svg class="ds-i dvv-cn" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="5.5" width="12" height="12.5" rx="2.2"/><path d="M7 5.5v12.5"/><path d="M11.8 8c-.5 0-3.3-2.9-3.4-4.6-.1-1.6 1.4-2.6 3.4-2.6s3.5 1 3.4 2.6c-.1 1.7-2.9 4.6-3.4 4.6z" fill="currentColor" stroke="none"/></svg>';
const DVV_OK = '<span class="dvv-stamp"><svg class="ds-i" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 6.8" stroke-width="2.6"/></svg></span>';
const DVV_HEY = '<g class="mh"><path d="M82 100c-12-9-17-14-17-21a8 8 0 0117-2 8 8 0 0117 2c0 7-5 12-17 21z"/><path d="M134 100c-12-9-17-14-17-21a8 8 0 0117-2 8 8 0 0117 2c0 7-5 12-17 21z"/></g>';
const DVV_HP = 'M10 17s-6.5-3.9-6.5-8.6A3.6 3.6 0 0110 6.3a3.6 3.6 0 016.5 2.1C16.5 13.1 10 17 10 17z';
function dvvDock(like, add, label) {
  const m = mediSVG('neutre', {size: 40, anim: 'still', label: 'J’aime'}).replace('</g></g></g></svg>', `</g>${DVV_HEY}</g></g></svg>`);
  return `<div class="ds-act dvv-dock dvv-b2"><button type="button" class="ds-like dvv-hm" aria-label="J’aime" aria-pressed="false" ${like}>${m}<span class="dvv-bh"><svg width="12" height="12" viewBox="0 0 20 20" aria-hidden="true"><path d="${DVV_HP}"/></svg></span><i class="dvv-fl"><svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="${DVV_HP}"/></svg></i></button><button type="button" class="ds-add" ${add}>${label}</button></div>`;
}
function dvvLikeT(b) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
{ const _sy = dsVerSync; dsVerSync = function (k) {
  _sy.apply(this, arguments);
  const a = $('ds-add'); if (!a || !a.closest('.dvv-b2')) return;
  const done = a.classList.contains('done');
  a.innerHTML = done ? DVV_OK.replace('dvv-stamp', 'dvv-stamp' + (a.dataset.dn === 'false' ? ' go' : '')) + 'Dans ton carnet · Ouvrir' : `${DVV_CARNET}Ajouter à mon carnet`; a.dataset.dn = done;
}; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dvv-hm'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } });
