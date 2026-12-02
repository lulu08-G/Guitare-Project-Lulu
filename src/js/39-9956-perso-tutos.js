/* ═══════ TUTOS DE LA FICHE (bêta, 29/11, maquette https://claude.ai/artifact/ETZdTxB3okBhnwx4F6MLoP) ═══════
   Le « + » de Tutos ouvre une grande bulle plein écran : la recherche « titre guitare tuto » déjà écrite,
   onglets YouTube · Shorts · TikTok · Instagram. Une vidéo touchée se lit dans la bulle, avec « Ajouter à la fiche » au-dessus.
   YouTube / Shorts : vrais résultats avec une clé YouTube (gms_ytkey), sinon des exemples dessinés.
   TikTok / Instagram : un navigateur intégré, connecté au compte (version des stores) : ici SIMULÉ (exemples), on le branchera à la fin.
   Dans la fiche, les tutos ont le même dessin que les résultats ; en toucher un le relit dans la bulle. */
const FT_SRC = {yt: 'YouTube', sh: 'Shorts', tt: 'TikTok', ig: 'Instagram'};
const FT = {tab: 'yt', q: '', vid: null, from: null, play: false, res: {}, load: '', login: LS.get('gms_ft_login', {})};
// les exemples (sans clé YouTube, et TikTok / Instagram tant que le navigateur intégré n'existe pas)
const FT_DEMO = (t) => ({
  yt: [['tuto guitare facile (accords + rythme)', 'Guitare Facile', '1,2 M de vues', '12:04'], ['à la guitare en 10 min', 'Le Prof de Gratte', '480 k vues', '8:31'],
    ['le rythme expliqué au ralenti', 'Acoustic Lab', '96 k vues', '15:22'], ['cover + tuto', 'Jules Guitare', '51 k vues', '6:10'], ['version simplifiée débutant', 'Gratte au Soleil', '33 k vues', '9:47']],
  sh: [['le rythme en 45 s', '@gratte.facile', '', '0:48'], ['les accords vus de près', '@lucie.guitare', '', '0:59'], ['le petit riff de l’intro', '@riff.minute', '', '0:32'], ['version feu de camp', '@campfire.chords', '', '0:55']],
  tt: [['le strum en 30 s', '@gratte.facile', '214 k'], ['les accords sans barré', '@lucie.guitare', '88 k'], ['main droite au ralenti', '@riff.minute', '61 k'],
    ['au feu de camp', '@campfire.chords', '40 k'], ['l’erreur de débutant', '@prof.gratte', '33 k'], ['tuto express : l’intro', '@intro.express', '12 k']],
  ig: [['le riff, lent puis vite', '@guitare.au.soleil', '52 k'], ['la version simplifiée', '@la.gratte', '31 k'], ['le rythme en 3 étapes', '@rythme.facile', '18 k'],
    ['cover acoustique + accords', '@jules.cover', '9 k'], ['changer d’accord sans casser le rythme', '@prof.gratte', '7 k'], ['la main droite vue d’en haut', '@cam.guitare', '4 k']]
});
const ftDemo = k => FT_DEMO()[k].map(([t, by, n, d], j) => ({id: 'demo-' + k + j, k, demo: true, c: (j + (k === 'sh' ? 1 : k === 'tt' ? 2 : k === 'ig' ? 3 : 0)) % 6,
  t: (cur ? cur.title : 'Ce morceau') + ' : ' + t, by, n: k === 'yt' ? n : '', d: k === 'tt' || k === 'ig' ? n : d, v: k !== 'yt',
  url: k === 'tt' ? 'https://www.tiktok.com/' + by : k === 'ig' ? 'https://www.instagram.com/' + by.slice(1) : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(FT.q)}));
const ftQ0 = () => ((cur && cur.title) || '') + ' guitare tuto';
const ftLinkV = l => {   // un tuto de la fiche, au format d'une vidéo
  const id = ytId(l.url), k = l.src || (id ? (/shorts\//.test(l.url) ? 'sh' : 'yt') : /tiktok\.com/.test(l.url) ? 'tt' : /instagram\.com/.test(l.url) ? 'ig' : 'web');
  let host = ''; try { host = new URL(l.url).hostname.replace(/^www\./, ''); } catch (e) {}
  return {id: 'l' + l.id, link: l, k, yt: id, t: l.title && l.title !== 'Video' ? l.title : id ? 'Tuto YouTube' : host || l.url, by: l.by || host, d: l.d || '', c: l.c != null ? l.c : 0, v: k !== 'yt' && k !== 'web', demo: l.demo, th: l.th};
};
// la vignette : la vraie image YouTube si on l'a, sinon un fond dessiné
const ftTh = v => v.k === 'web' ? `<span class="ft-th w">${fpI('link')}</span>` : `<span class="ft-th ft-c${v.c || 0}${v.v ? ' v' : ''}"${v.yt || v.th ? ` style="background-image:url('${esc(v.th || 'https://i.ytimg.com/vi/' + v.yt + '/mqdefault.jpg')}')"` : ''}><span class="ft-gt"></span>${v.d ? `<em>${esc(v.d)}</em>` : ''}</span>`;
const ftRow = (v, fn, src) => `<button type="button" class="ft-it" onclick="${fn}">${ftTh(v)}<span class="tx">${src ? `<span class="src">${FT_SRC[v.k] || 'Lien'}</span>` : ''}<b>${esc(v.t)}</b><small>${esc(v.by || '')}${v.n ? ' · ' + esc(v.n) : ''}</small></span></button>`;

// la loupe façon Médi (choix 3 de Lucas, 29/11) : un œil de Médi devient la loupe
const FT_LOUPE = `<svg class="ft-ico ft-loupe" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(10 8) scale(.85)"><g transform="rotate(-14 100 111)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="62" y="64" width="19" height="40" rx="9.5"/><g class="lp"><circle class="v" cx="128" cy="82" r="30"/><circle class="e" cx="128" cy="82" r="9"/><path class="h" d="M150 106l34 36"/><path class="gl" d="M112 70a18 18 0 0 1 12-8"/></g></g></g></svg>`;
// « Enregistrer » (choix R3, 29/11) : Médi tient un petit téléphone qui filme, il le lève de temps en temps
const FT_REC = `<svg class="ft-ico ft-rec" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-6 4) scale(.8)"><g transform="rotate(-14 100 111)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="62" y="64" width="19" height="40" rx="9.5"/><rect class="e" x="116" y="64" width="19" height="40" rx="9.5"/></g></g><g class="tl"><rect class="e" x="118" y="92" width="62" height="104" rx="14"/><rect class="sc" x="126" y="104" width="46" height="72" rx="6"/><circle class="lt" cx="149" cy="140" r="12"/></g></svg>`;
const ftToast = (msg, joy, undo) => toast(msg, false, undo);   // la notif de Médi est celle de toute l'appli (toast)
// « Enregistre ton rythme » (Lucas, 29/11 : pas la même icône qu'Enregistrer, redondant) : Médi tient un micro (R1 de la maquette), le rythme c'est du son
const FT_MIC = `<svg class="ft-ico ft-mic" viewBox="0 0 210 210" aria-hidden="true"><g transform="translate(-6 4) scale(.8)"><g transform="rotate(-14 100 111)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="62" y="64" width="19" height="40" rx="9.5"/><rect class="e" x="116" y="64" width="19" height="40" rx="9.5"/></g></g><g class="mc"><rect class="e" x="146" y="118" width="16" height="70" rx="8"/><rect class="mg" x="128" y="62" width="52" height="68" rx="26"/><path class="ml" d="M140 84h28M140 100h28M140 116h28"/></g></svg>`;
/* ── dans la fiche ── */
function ftList() {
  const h = $('fp-tlist'), s = cur; if (!h || !s) return;
  if (!YT_TRIED.has(s.id) && (s.links || []).some(l => ytNoName(l) && ytId(l.url))) { YT_TRIED.add(s.id); ytFixLinks(s, () => { DB.put('sheets', s); if (cur === s) ftList(); }); }
  const links = s.links || [], sh = document.querySelector('#fp-tutos .fp-sh');
  // la pilule « Chercher » seulement s'il y a déjà des tutos ; sinon la carte en pointillés reste (inchangée)
  if (sh) { const pl = sh.querySelector('.ft-find'); if (links.length && !pl) sh.insertAdjacentHTML('beforeend', `<button type="button" class="ft-find" onclick="ftOpen()">${FT_LOUPE}Chercher</button>`); else if (!links.length && pl) pl.remove(); }
  if (!links.length) { h.innerHTML = fpDash('Un tuto pour l’apprendre ? Il se lit ici, sans quitter l’appli.', 'ftOpen()', 'Chercher un tuto'); return; }
  h.innerHTML = links.map(l => `<div class="ft-rowx" data-id="${l.id}">${ftRow(ftLinkV(l), `ftOpenLink('${l.id}')`, true)}<button type="button" class="ft-x" onclick="ftRemove('${l.id}',this)" aria-label="Retirer ce tuto de la fiche"></button></div>`).join('');
  if (FT.fresh) { const e = h.querySelector(`[data-id="${FT.fresh}"] .ft-it`); if (e) e.classList.add('new'); FT.fresh = null; }
}
// retirer un tuto : il part, « Annuler » le remet à sa place
async function ftRemove(id, btn) {
  const s = cur, ls = s && s.links || [], k = ls.findIndex(l => l.id === id); if (k < 0) return;
  const l = ls[k], row = btn && btn.closest('.ft-rowx');
  if (row) { row.classList.add('out'); await new Promise(r => setTimeout(r, 220)); }
  ls.splice(k, 1); await fpSave(); ftList();
  if ($('ft') && FT.vid && ftHave(FT.vid) === false) ftDraw();
  ftToast('Tuto retiré', false, async () => { if (cur !== s) return; s.links = s.links || []; s.links.splice(Math.min(k, s.links.length), 0, l); await fpSave(); ftList(); if ($('ft')) ftDraw(); });
}
/* ── la grande bulle ── */
function ftOpen() {
  stopPlay(); fpPopClose(true);
  FT.q = ftQ0(); FT.vid = null; FT.from = null; FT.res = {};
  ftMount(); ftDraw(); ftSearch();
}
function ftOpenLink(id) {
  const l = (cur.links || []).find(x => x.id === id); if (!l) return;
  if (ftLinkV(l).k === 'web') { window.open(l.url, '_blank', 'noopener'); return; }
  stopPlay(); fpPopClose(true);
  FT.q = ftQ0(); FT.vid = ftLinkV(l); FT.from = 'fiche'; FT.play = false;
  ftMount(); ftDraw();
}
function ftMount() {
  if ($('ft')) return;
  document.body.insertAdjacentHTML('beforeend', `<div id="ft-dim" onclick="ftClose()"></div><div id="ft" role="dialog" aria-label="Chercher un tuto"><i class="ft-grab"></i>
    <button type="button" class="fp-px" onclick="ftClose()" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><div id="ft-top"></div><div id="ft-body"></div></div>`);
  requestAnimationFrame(() => document.body.classList.add('ft-on'));
}
function ftClose() {
  const a = $('ft'), d = $('ft-dim'); document.body.classList.remove('ft-on');
  setTimeout(() => { if (a) a.remove(); if (d) d.remove(); }, 320);
}
function ftDraw() {
  const top = $('ft-top'), b = $('ft-body'); if (!top || !b) return;
  top.innerHTML = FT.vid ? '' : `<label class="ft-sb">${fpI('find')}<input id="ft-q" aria-label="Recherche" value="${esc(FT.q)}" enterkeyhint="search" onkeydown="if(event.key==='Enter'){this.blur();ftGo()}" oninput="FT.q=this.value"></label>
    <div class="ft-tabs" role="tablist">${Object.keys(FT_SRC).map(k => `<button type="button" role="tab" aria-selected="${FT.tab === k}" class="${FT.tab === k ? 'on' : ''}" onclick="ftTab('${k}')">${FT_SRC[k]}</button>`).join('')}</div>`;
  b.innerHTML = FT.vid ? ftVidHTML(FT.vid) : ftResHTML();
  $('ft').classList.toggle('vid', !!FT.vid);
  b.scrollTop = 0;
}
function ftTab(k) { FT.tab = k; ftDraw(); ftSearch(); }
function ftGo() { FT.res = {}; ftSearch(); }
// YouTube / Shorts : la recherche (clé YouTube) ; sinon les exemples
async function ftSearch() {
  const k = FT.tab; if (FT.res[k] || k === 'tt' || k === 'ig') { ftDraw(); return; }
  const key = LS.get('gms_ytkey', '');
  if (!key) { FT.res[k] = {nokey: true}; ftDraw(); return; }   // pour de vrai (29/11) : plus d'exemples pour YouTube, il faut la clé
  FT.load = k; ftDraw();
  try {
    const q = FT.q + (k === 'sh' ? ' #shorts' : '');
    const u = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&videoEmbeddable=true&relevanceLanguage=fr${k === 'sh' ? '&videoDuration=short' : ''}&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`;
    const j = await (await fetch(u)).json(); if (j.error) throw new Error(j.error.message);
    const un = x => { const t = document.createElement('textarea'); t.innerHTML = x; return t.value; };
    FT.res[k] = {list: (j.items || []).map((it, n) => ({id: it.id.videoId, k, yt: it.id.videoId, c: n % 6, v: k === 'sh', t: un(it.snippet.title), by: un(it.snippet.channelTitle),
      th: (it.snippet.thumbnails.medium || it.snippet.thumbnails.default || {}).url, url: k === 'sh' ? 'https://www.youtube.com/shorts/' + it.id.videoId : 'https://www.youtube.com/watch?v=' + it.id.videoId}))};
  } catch (e) { FT.res[k] = {nokey: !navigator.onLine ? false : /key|API|permission|forbidden/i.test(e.message || ''), off: !navigator.onLine, err: e.message || 'réseau', list: []}; }
  if (FT.load === k) FT.load = '';
  if (FT.tab === k && !FT.vid) ftDraw();
}
const ftSaid = (t, sz) => `<div class="ft-said">${mediSVG('curieuse', {size: sz || 34})}<p>${t}</p></div>`;
function ftResHTML() {
  const k = FT.tab;
  if (k === 'tt' || k === 'ig') return ftSocialHTML(k);
  if (FT.load === k) return ftSaid('Je cherche…');
  const r = FT.res[k]; if (!r) return '';
  const paste = `<p class="ft-or">Tu as déjà le lien d’une vidéo ?</p><div class="ft-key"><input id="ft-lnk" type="url" inputmode="url" placeholder="Colle un lien YouTube" autocomplete="off" onkeydown="if(event.key==='Enter')ftLink()"><button type="button" onclick="ftLink()">Voir</button></div>`;
  if (r.nokey) return ftSaid(r.err ? 'YouTube refuse la clé. Vérifie-la, ou colles-en une autre.' : 'Pour chercher sur YouTube ici, il me faut ta clé YouTube (gratuite). Tu la colles une fois, je m’en souviens.')
    + `<div class="ft-key"><input id="ft-key" placeholder="Ta clé YouTube (AIza…)" autocomplete="off" spellcheck="false" value="${esc(LS.get('gms_ytkey', ''))}" onkeydown="if(event.key==='Enter')ftKey()"><button type="button" onclick="ftKey()">OK</button></div>
    <a class="ft-how" href="https://developers.google.com/youtube/v3/getting-started" target="_blank" rel="noopener">Comment avoir une clé YouTube ?</a>` + paste;
  if (r.off) return ftSaid('Pas de réseau : je ne peux pas chercher sur YouTube.') + paste;
  if (r.err) return ftSaid('YouTube ne répond pas (' + esc(r.err) + '). Réessaie dans un instant.') + paste;
  FT.list = r.list;
  const note = paste;
  if (!r.list.length) return ftSaid('Rien trouvé. Essaie avec moins de mots.') + paste;
  if (k === 'sh') return `<div class="ft-grid">${r.list.map((v, j) => `<button type="button" class="ft-gi" onclick="ftPick(${j})">${ftTh(v)}<span>${esc(v.t)}</span></button>`).join('')}</div>` + note;
  return r.list.map((v, j) => ftRow(v, `ftPick(${j})`)).join('') + note;
}
function ftKey() { const v = ($('ft-key').value || '').trim(); if (!v) return; LS.set('gms_ytkey', v); FT.res = {}; ftSearch(); }
/* 02/12 (testeurs) : un lien collé s'appelait « Vidéo YouTube · YouTube ». On demande le vrai titre et la chaîne à YouTube
   (oEmbed, sans clé), puis à noembed.com en secours ; sans réseau, on garde l'ancien nom. */
const YT_META = {}, YT_TRIED = new Set();
async function ytMeta(id) {
  if (YT_META[id]) return YT_META[id];
  const u = encodeURIComponent('https://www.youtube.com/watch?v=' + id);
  for (const url of ['https://www.youtube.com/oembed?format=json&url=' + u, 'https://noembed.com/embed?url=' + u]) {
    try { const r = await fetch(url); if (!r.ok) continue; const j = await r.json(); if (j && j.title) return YT_META[id] = {t: String(j.title).slice(0, 120), by: String(j.author_name || 'YouTube').slice(0, 60)}; } catch (e) {}
  }
  return null;
}
const ytNoName = l => !!l && (l.title === 'Vidéo YouTube' || l.t === 'Vidéo YouTube');
// les tutos déjà enregistrés sous « Vidéo YouTube » : on retrouve leur titre à l'ouverture de la fiche
async function ytFixLinks(s, after) {
  let n = 0;
  for (const l of (s && s.links) || []) { const id = ytNoName(l) && ytId(l.url); if (!id) continue; const m = await ytMeta(id); if (m) { l.title = m.t; l.by = m.by; n++; } }
  if (n && after) after();
  return n;
}
// un lien YouTube collé : on le lit tout de suite dans la bulle
function ftLink() {
  const u = ($('ft-lnk').value || '').trim(), id = ytId(u);
  if (!id) { toast('Ce n’est pas un lien YouTube', true); return; }
  const sh = /shorts\//.test(u);
  FT.vid = {id, k: sh ? 'sh' : 'yt', yt: id, v: sh, c: 0, t: 'Vidéo YouTube', by: 'YouTube', url: sh ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id};
  FT.from = null; ftDraw();
  const v = FT.vid; ytMeta(id).then(m => { if (m && FT.vid === v) { v.t = m.t; v.by = m.by; ftDraw(); } });
}
function ftPick(j) { const v = FT.list && FT.list[j]; if (!v) return; FT.vid = v; FT.from = null; FT.play = false; ftDraw(); }
function ftBack() { if (FT.from === 'fiche') { ftClose(); return; } FT.vid = null; FT.play = false; ftDraw(); }
// TikTok / Instagram : le navigateur intégré (simulé)
const ftBrowser = (k, inner, u) => `<div class="ft-br ${k}"><div class="ft-url">${fpI('lock')}<span>${esc(u)}</span><em>dans l’appli</em></div>
  <div class="ft-site"><i class="lg"></i>${FT_SRC[k]}${FT.login[k] ? '<small>connecté</small>' : ''}</div>${inner}</div>`;
function ftSocialHTML(k) {
  const n = FT_SRC[k];
  if (!FT.login[k]) return ftSaid(`Connecte-toi une fois à ${n} : tu le vois ici comme dans son appli, et tu m’envoies la vidéo qui te plaît.`)
    + ftBrowser(k, `<div class="ft-login"><i class="lg"></i><b>Se connecter à ${n}</b><p>Ton compte reste chez ${n}. Guitar Memory voit seulement la vidéo que tu ajoutes.</p>
      <button type="button" class="ft-lb" onclick="ftLogin('${k}')">Se connecter</button><button type="button" class="ft-la" onclick="ftLogin('${k}')">Continuer sans compte</button></div>`, k === 'tt' ? 'tiktok.com/login' : 'instagram.com/accounts/login')
      + `<p class="ft-demo">Simulé : dans l’appli des stores, ce sera la vraie page de ${n}.</p>`;
  FT.list = ftDemo(k);
  return ftBrowser(k, `<div class="ft-g3">${FT.list.map((v, j) => `<button type="button" class="ft-c${v.c}" onclick="ftPick(${j})" aria-label="${esc(v.t)}"><span class="ft-gt"></span><em>▶ ${esc(v.d)}</em></button>`).join('')}</div>`,
    (k === 'tt' ? 'tiktok.com/search?q=' : 'instagram.com/explore/search/?q=') + encodeURIComponent(FT.q))
    + ftSaid('Touche une vidéo : l’encart orange apparaît pour l’ajouter.', 28) + `<p class="ft-demo">Simulé : exemples de la maquette.</p>`;
}
function ftLogin(k) { FT.login[k] = true; LS.set('gms_ft_login', FT.login); ftDraw(); }
// une vidéo : « Ajouter à la fiche » au-dessus, le lecteur dessous
function ftHave(v) { return (cur.links || []).some(l => (v.link && l === v.link) || l.url === v.url && !v.demo || l.demoId === v.id); }
function ftVidHTML(v) {
  const have = ftHave(v), lk = have && (cur.links || []).find(l => (v.link && l === v.link) || l.url === v.url && !v.demo || l.demoId === v.id);
  // la languette accrochée sous la vidéo (choix A3), Médi passe la tête par-dessus
  // « Ajouter à ma fiche » : discret, EN HAUT de la bulle à côté de la croix (Lucas, 29/11 : la notif arrivait dessus en bas), Médi dedans ; rien ne cache la vidéo
  const tab = `<div class="ft-tab${have ? ' done' : ''}"${have ? '' : ' role="button" tabindex="0" onclick="ftAdd()" onkeydown="if(event.key===\'Enter\')ftAdd()"'}><span class="md">${mediSVG(have ? 'contente' : 'curieuse', {size: 24})}</span>
    <span class="tx"><b>${have ? 'Dans ta fiche' : 'Ajouter à ma fiche'}</b><small>${esc(cur.title || 'ta fiche')}</small></span>${have
    ? `<button type="button" class="rm" onclick="ftRemove('${lk.id}')">Retirer</button>`
    : `<span class="pl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></span>`}</div>`;
  const back = `<button type="button" class="ft-back" onclick="ftBack()">‹ ${FT.from === 'fiche' ? 'Retour à la fiche' : 'Les autres vidéos'}</button>`;
  const meta = `<div class="ft-meta"><b>${esc(v.t)}</b><small>${esc(v.by || '')} · ${FT_SRC[v.k] || ''}</small></div>`;
  if (v.k === 'tt' || v.k === 'ig') return tab + `<div class="ft-full">` + ftBrowser(v.k, `<div class="ft-pv ft-c${v.c}" onclick="this.classList.toggle('ft-play')"><span class="ft-gt"></span><span class="ft-big"></span>
      <span class="side"><i></i>${esc(v.d || '')}<i></i>2,1 k<i></i>Partager</span><span class="cap"><b>${esc(v.by || '')}</b>${esc(v.t)} #guitare #tuto</span></div>`,
    (v.k === 'tt' ? 'tiktok.com/' : 'instagram.com/reel/') + (v.by || '').replace(/^@/, '')) + `</div>` + back;
  const player = v.yt && !v.demo
    ? `<div class="ft-vid${v.v ? ' v' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${v.yt}?playsinline=1&rel=0&modestbranding=1" title="${esc(v.t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
    : `<div class="ft-vid${v.v ? ' v' : ''} ft-c${v.c} drawn" onclick="if(!event.target.closest('.ft-tab'))this.classList.toggle('ft-play')"><span class="ft-gt"></span><span class="ft-big"></span><span class="bar"><i></i></span></div>`;
  return tab + player + (v.v ? '' : meta) + back;
}
async function ftAdd() {
  const v = FT.vid, s = cur; if (!v || !s) return;
  s.links = s.links || [];
  const l = {id: uid(), url: v.url, title: v.t, kind: 'tuto', src: v.k, by: v.by, d: v.d, c: v.c};
  if (v.th) l.th = v.th;
  if (v.demo) { l.demo = true; l.demoId = v.id; }
  s.links.push(l); s.blocks = s.blocks || {}; s.blocks.coffre = true;
  await fpSave();
  FT.fresh = l.id; ftList(); ftDraw();
  ftToast('Rangé dans ta fiche !', true);
}
