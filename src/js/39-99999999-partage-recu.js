/* ═══════ RECEVOIR UNE VIDÉO PARTAGÉE (10/12, choix de Lucas : B + F1, https://claude.ai/artifact/6jE36pzYh9xy9sgyVExLxr) ═══════
   Android, appli installée : TikTok, Instagram, YouTube (un lien) ou la galerie (le fichier) › Partager › Guitar Memory.
   Le manifeste envoie un POST (share_target) ; sw.js le range dans le cache « gm-share » et ouvre ./?partage=1.
   B : Médi attrape la vidéo ; « Le morceau » (deviné, ou à écrire quand Médi ne le reconnaît pas) ; puis
   la mettre dans une fiche, une nouvelle fiche avec, ou une nouvelle fiche vide (F1 : étiquette « À finir » dans Mes fiches,
   retirée quand on garde la fiche dans Modifier). Un lien va dans les tutos de la fiche, un fichier dans Mes prises.
   L'ancien partage en GET (?url=…, avant ce manifeste) passe aussi par ici. */
const PRC = {sh: null, scr: 'b', q: ''};
const PRC_IC = {
  into: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="15" rx="2.5"/><path d="M10 6.5v6M7.5 10 10 12.5l2.5-2.5"/></svg>',
  plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="15" rx="2.5"/><path d="M10 7.5v6M7 10.5h6"/></svg>',
  later: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="15" rx="2.5" stroke-dasharray="2.4 2.2"/><circle cx="10" cy="10.5" r="3"/><path d="M10 9.2v1.5l1 .7"/></svg>',
  play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5.5v9l7-4.5z" fill="currentColor" stroke="none"/></svg>',
  mic: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.2" y="2.2" width="5.6" height="9.6" rx="2.8"/><path d="M4.4 9.6a5.6 5.6 0 0 0 11.2 0M10 15.2v2.6"/></svg>',
  back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
  x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>',
  loupe: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.3 3.3"/></svg>'};
const prcSrc = u => /tiktok\./i.test(u) ? 'TikTok' : /instagram\./i.test(u) ? 'Instagram' : ytId(u) ? 'YouTube' : /facebook\.|fb\.watch/i.test(u) ? 'Facebook' : '';
const prcDur = s => s ? Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0') : '';
const prcWhere = () => PRC.sh && PRC.sh.file ? 'Mes prises' : 'les tutos';
// le titre du morceau, deviné à partir du titre de la vidéo (« Wonderwall - Oasis | tuto guitare » › « Wonderwall »)
function prcGuess(t) {
  t = String(t || '').replace(/https?:\/\/\S+/g, ' ').replace(/[#@][\p{L}\p{N}_.]+/gu, ' ');
  if (/regarde|check (this|out)|watch|vidéo de|video by|sur tiktok|on tiktok/i.test(t)) return '';
  t = t.replace(/\b(tuto(rial)?s?|guitare?|cover|lesson|cours|facile|easy|how to play|comment jouer|accords?|chords?|d[ée]butants?|beginners?|acoustique|acoustic|fingerstyle|tabs?|tablature|en \d+ ?(s|min)|part(ie)? ?\d)\b/gi, ' ');
  t = t.replace(/ギター|弾いてみた|弾き語り|ソロギター|コード|タブ譜?|簡単|初心者|講座|기타|강좌/g, ' ');   // les mots « tuto, guitare » en japonais et en coréen
  t = t.split(/\s[-–—|:]\s|[|(\[]/)[0].replace(/[\s,.!?:;–—-]+$/g, '').replace(/^[\s,.!?:;–—-]+/g, '').replace(/\s+/g, ' ').trim();
  return t.length >= 2 && t.length <= 60 ? t : '';
}
const prcMatch = t => { const n = hmN(t); return n ? sheets.find(s => hmN(s.title) === n) || sheets.find(s => n.length > 3 && hmN(s.title).startsWith(n)) : null; };

/* ── à l'ouverture de l'appli : ce que le service hors ligne a gardé (POST), ou l'ancien partage en GET ── */
gmsShareIn = async function () {
  const q = new URLSearchParams(location.search);
  if (!q.has('partage') && !q.has('url') && !q.has('text')) return;
  let sh = null;
  if (q.has('partage')) {
    try {
      const c = await caches.open('gm-share'), m = await c.match('./partage'), f = await c.match('./partage-fichier');
      if (m) { sh = await m.json(); if (f) { sh.file = await f.blob(); if (sh.type && !sh.file.type) sh.file = new Blob([sh.file], {type: sh.type}); } }
      await c.delete('./partage'); await c.delete('./partage-fichier');
    } catch (e) {}
  } else sh = {url: q.get('url') || '', text: q.get('text') || '', title: q.get('title') || ''};
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  if (sh) prcOpen(sh);
};

async function prcOpen(sh) {
  if (sh.file && !sh.file.size) sh.file = null;
  if (!sh.file) {
    const m = [sh.url, sh.text, sh.title].filter(Boolean).join(' ').match(/https?:\/\/[^\s"'<>]+/), u = m ? safeUrl(m[0]) : '';
    if (!u) { toast('Je n’ai rien reçu : partage la vidéo, ou son lien.', true); return; }
    sh.link = u;
  }
  sh.kind = sh.file && /^audio/.test(sh.file.type || '') ? 'audio' : 'video';
  sh.vt = String((sh.title || sh.text || '').replace(/https?:\/\/\S+/g, '').trim()).slice(0, 140);
  sh.guess = prcGuess(sh.vt);
  if (sh.file) sh.vt = '';
  if (sh.file) { sh.obj = URL.createObjectURL(sh.file); sh.dur = await new Promise(ok => { const v = document.createElement(sh.kind === 'audio' ? 'audio' : 'video'); v.preload = 'metadata'; v.onloadedmetadata = () => ok(isFinite(v.duration) ? v.duration : 0); v.onerror = () => ok(0); setTimeout(() => ok(0), 4000); v.src = sh.obj; }); }
  PRC.sh = sh; PRC.scr = 'b'; PRC.q = ''; PRC.title = null; PRC.song = null;
  prcDraw();
  const id = sh.link && ytId(sh.link);
  const meta = r => { if (!r || PRC.sh !== sh) return; if (r.t) sh.vt = r.t; if (r.by) sh.by = r.by; const g = prcGuess(r.t); const i = $('prc-t');
    if (i && !i.dataset.touched) { if (g) { sh.guess = g; delete i.dataset.auto; i.value = g; } else i.value = i.dataset.auto = sh.auto = prcAuto(sh); prcHint(); }
    const t = document.querySelector('#prc .prc-cd .t'); if (t && r.t) t.textContent = r.t; if (r.th) prcThumb(); };
  if (id) ytMeta(id).then(meta);
  // 11/12 (Lucas : « on n'a pas l'aperçu, c'est dommage ») : TikTok donne l'image, la légende et l'auteur (oEmbed)
  else if (sh.link && vKind(sh.link) === 'tt') fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(sh.link)).then(r => r.ok ? r.json() : null).then(j => {
    if (!j) return; const tid = j.embed_product_id || vTt(j.html || ''); if (tid) sh.ttid = tid;
    sh.th = /^https:\/\//.test(j.thumbnail_url || '') ? j.thumbnail_url : '';
    meta({t: String(j.title || '').slice(0, 140), by: j.author_name ? '@' + String(j.author_name).replace(/^@/, '') : '', th: 1});
  }).catch(() => {});
}
// 11/12 (Lucas) : un morceau pas reconnu a quand même un nom, qui se voit comme un nom à toi (pas un vrai titre)
function prcAuto(sh) {
  const d = new Date().toLocaleDateString('fr-FR', {day: 'numeric', month: 'short'}).replace(/\.$/, '');
  if (sh.file) return (sh.kind === 'audio' ? 'Mon audio du ' : 'Ma vidéo du ') + d;
  return sh.by ? 'Vidéo de ' + sh.by : 'Vidéo ' + (prcSrc(sh.link) || 'partagée') + ' du ' + d;
}
// l'aperçu de la vidéo dans la carte : l'image (YouTube, TikTok) ou le lecteur d'Instagram en tout petit
function prcThHTML(sh) {
  const id = sh.link && ytId(sh.link);
  if (id) return `<img src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg" alt="" onerror="this.remove()">`;
  if (sh.th) return `<img src="${esc(sh.th)}" alt="" onerror="this.remove()">`;
  // (pas de bouton dans la carte, qui est déjà un bouton : le lecteur d'Instagram seul, sans « Revoir »)
  const s = sh.link && vIg(sh.link) && vEmbedSrc({url: sh.link});
  if (s) { requestAnimationFrame(vIgScan); return `<span class="prc-ig" aria-hidden="true"><span class="vx-ig"><iframe src="${esc(s)}" title="Aperçu" tabindex="-1"${/\/reel\//.test(s) ? ' data-ig="reel"' : ''} scrolling="no" sandbox="allow-scripts allow-same-origin" onload="vIgFit(this)"></iframe></span></span>`; }
  return '';
}
function prcThumb() { const th = document.querySelector('#prc .prc-cd .prc-th'); if (th && PRC.sh) th.innerHTML = prcThHTML(PRC.sh) + PRC_IC.play; }
// toucher la carte : la vidéo en grand, pour la regarder avant de la ranger
function prcSee() {
  const sh = PRC.sh; if (!sh) return;
  const yt = sh.link && ytId(sh.link), x = {url: sh.link, yt, ttid: sh.ttid, t: sh.vt || 'La vidéo'};
  const inner = sh.file ? `<${sh.kind === 'audio' ? 'audio' : 'video'} src="${sh.obj}" controls playsinline autoplay></${sh.kind === 'audio' ? 'audio' : 'video'}>` : vEmbedHTML(x);
  if (!inner) { const u = safeUrl(sh.link); if (u) open(u, '_blank', 'noopener'); return; }
  document.body.insertAdjacentHTML('beforeend', `<div id="prc-see" class="prc-see${sh.kind === 'audio' ? ' au' : ''}" role="dialog" aria-modal="true" aria-label="La vidéo"><button type="button" class="prc-ib" onclick="prcSeeX()" aria-label="Fermer">${PRC_IC.x}</button><div class="prc-sv">${inner}</div></div>`);
  requestAnimationFrame(() => { const L = $('prc-see'); if (L) L.classList.add('on'); });
}
function prcSeeX() { const L = $('prc-see'); if (!L) return false; L.classList.remove('on'); setTimeout(() => L.remove(), 200); return true; }
function prcClose() {
  prcSeeX();
  const L = $('prc'); if (!L) return;
  L.classList.remove('on'); setTimeout(() => L.remove(), 250);
  if (PRC.sh && PRC.sh.obj && !PRC.kept) setTimeout(() => URL.revokeObjectURL(PRC.sh.obj), 400);
  PRC.sh = null; PRC.kept = false;
}
function prcCard() {
  const sh = PRC.sh, id = sh.link && ytId(sh.link);
  const th = sh.file ? (sh.kind === 'audio' ? `<span class="prc-th">${PRC_IC.mic}</span>` : `<span class="prc-th"><video src="${sh.obj}#t=0.1" muted playsinline preload="metadata" aria-hidden="true"></video>${PRC_IC.play}</span>`)
    : `<span class="prc-th">${prcThHTML(sh)}${PRC_IC.play}</span>`;
  const t = sh.file ? (sh.kind === 'audio' ? 'Un audio' : 'Une vidéo') + ' de ton téléphone' : (sh.vt || 'Une vidéo');
  const a = sh.file ? [sh.kind === 'audio' ? 'Audio' : 'Vidéo', prcDur(sh.dur)].filter(Boolean).join(' · ') : 'Lien ' + (prcSrc(sh.link) || 'internet');
  return `<button type="button" class="prc-cd" onclick="prcSee()" aria-label="Voir la vidéo">${th}<div><div class="t">${esc(t)}</div><div class="a">${esc(a)}</div></div></button>`;
}
function prcHint() {
  const i = $('prc-t'), h = $('prc-h'); if (!i || !h) return;
  const v = i.value.trim(), m = v && prcMatch(v);
  const au = v && v === i.dataset.auto; i.classList.toggle('auto', !!au);
  h.textContent = !v ? 'Médi ne le reconnaît pas : écris son titre, si tu le connais.' : au ? 'Médi ne reconnaît pas le morceau : c’est un nom à toi, change-le si tu veux.' : m ? `Tu as déjà une fiche « ${m.title} ».` : PRC.song && PRC.song.a ? PRC.song.a : (PRC.sh.guess && v === PRC.sh.guess ? 'Deviné par Médi : change-le si ce n’est pas ça.' : '');
}
function prcDraw() {
  let L = $('prc');
  if (!L) { document.body.insertAdjacentHTML('beforeend', '<div id="prc" class="prc" role="dialog" aria-modal="true" aria-label="Médi a reçu ta vidéo"><div class="prc-in"></div></div>'); L = $('prc'); requestAnimationFrame(() => L.classList.add('on')); }
  const box = L.querySelector('.prc-in'), sh = PRC.sh;
  if (PRC.scr === 'b') {
    const keep = $('prc-t') ? $('prc-t').value : PRC.title != null ? PRC.title : sh.guess || (sh.auto = sh.auto || prcAuto(sh));
    box.innerHTML = `<div class="prc-top"><button type="button" class="prc-ib" onclick="prcClose()" aria-label="Fermer">${PRC_IC.x}</button></div>
      <div class="prc-b">
        <div class="prc-bul">Je l’ai attrapée. On en fait quoi ?</div>
        <div class="prc-stage">${mediSVG('contente', {size: 150, anim: 'blink'})}${prcCard()}</div>
        <label class="prc-fld"><small>Le morceau</small><input id="prc-t" type="text" maxlength="200" autocomplete="off" placeholder="Le titre du morceau" value="${esc(keep || '')}"></label>
        <p class="prc-h" id="prc-h"></p>
        <p class="prc-why">Elle ira dans ${prcWhere()} de la fiche.</p>
        <button type="button" class="prc-pill on" onclick="prcGo('pick')">${PRC_IC.into}La mettre dans une fiche</button>
        <button type="button" class="prc-pill" onclick="prcNew(false)">${PRC_IC.plus}Nouvelle fiche avec</button>
        <button type="button" class="prc-pill" onclick="prcNew(true)">${PRC_IC.later}Nouvelle fiche vide, je la finis plus tard</button>
      </div>`;
    const i = $('prc-t'); if (sh.auto && !sh.guess) i.dataset.auto = sh.auto;
    i.addEventListener('input', () => { i.dataset.touched = '1'; if (PRC.song && hmN(i.value) !== hmN(PRC.song.t)) PRC.song = null; prcHint(); }); prcHint();
    // 10/12 (Lucas) : en écrivant, les vrais morceaux (ceux de l'appli, tes fiches, puis Apple), comme dans Créer
    moAttach(i, {after: el => el.closest('label') || el, ownLabel: 'Garder ce titre', onPick: song => { PRC.song = song; if (song) i.value = song.t; i.dataset.touched = '1'; prcHint(); }});
    if (!keep) setTimeout(() => { if ($('prc-t') === i) i.focus(); }, 500);
  } else {
    box.innerHTML = `<div class="prc-top"><button type="button" class="prc-ib" onclick="prcGo('b')" aria-label="Retour">${PRC_IC.back}</button><b>Dans quelle fiche ?</b></div>
      <label class="prc-srch">${PRC_IC.loupe}<input id="prc-q" type="search" placeholder="Chercher une fiche" autocomplete="off" value="${esc(PRC.q)}"></label>
      <div class="prc-list" id="prc-l"></div>`;
    const q = $('prc-q'); q.addEventListener('input', () => { PRC.q = q.value; prcList(); }); prcList();
  }
}
function prcGo(scr) {
  if (scr === 'pick') { const i = $('prc-t'); PRC.title = i ? i.value.trim() : ''; }
  PRC.scr = scr; prcDraw(); const L = $('prc'); if (L) L.querySelector('.prc-in').scrollTop = 0;
}
function prcList() {
  const n = hmN(PRC.q), pro = !n && PRC.title ? prcMatch(PRC.title) : null;
  const all = sheets.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).filter(s => s !== pro && (!n || hmN(s.title + ' ' + (s.artist || '')).includes(n)));
  const row = (s, c) => `<button type="button" class="prc-row${c ? ' ' + c : ''}" onclick="prcInto('${s.id}')">${faCover(s, 48, 10)}<span><span class="t">${esc(s.title)}</span><span class="a">${esc(s.artist && s.artist !== '—' ? s.artist : '')}</span></span></button>`;
  $('prc-l').innerHTML = (pro ? `<div class="prc-lab">${mediSVG('neutre', {size: 24, anim: 'blink'})}Médi te propose</div>${row(pro, 'pro')}<div class="prc-lab">Toutes tes fiches</div>` : '')
    + (all.map(s => row(s)).join('') || `<p class="prc-none">Aucune fiche « ${esc(PRC.q)} ».</p>`);
}
// la vidéo dans une fiche (s) : un lien dans les tutos, un fichier dans Mes prises ; rend ce qu'il faut pour annuler
async function prcPut(s, name, sh = PRC.sh) {
  if (sh.file) {
    const mediaId = uid();
    if (!await mediaPut({id: mediaId, blob: sh.file, type: sh.file.type || (sh.kind === 'audio' ? 'audio/mp4' : 'video/mp4')})) throw new Error('stockage plein');   // la fenêtre reste ouverte
    s.media = s.media || [];
    s.media.push({id: uid(), mediaId, name: '', auto: 1, kind: sh.kind, at: Date.now(), dur: +(sh.dur || 0).toFixed(1)}); prNoms(s);
    return mediaId;
  }
  s.links = s.links || []; s.links.unshift({id: uid(), url: sh.link, title: (sh.vt || 'Tuto').slice(0, 200)});
  s.blocks = s.blocks || {}; s.blocks.coffre = true;
  return null;
}
async function prcInto(id) {
  const s = sheets.find(x => x.id === id); if (!s || !PRC.sh) return;
  const snap = clone(s), where = prcWhere();
  const mid = await prcPut(s, PRC.title); s.updatedAt = Date.now();
  await DB.put('sheets', clone(s)); PRC.kept = true; prcClose();
  if (typeof son === 'function') son('garde');
  viewSheet(id);
  toast(`Rangée dans ${s.title}, dans ${where}.`, false, async () => {
    const i = sheets.findIndex(x => x.id === id); if (i >= 0) sheets[i] = snap;
    await DB.put('sheets', clone(snap)); if (mid) await DB.del('media', mid);
    viewSheet(id);
  });
}
async function prcNew(vide) {
  const sh = PRC.sh; if (!sh) return;
  const i = $('prc-t'), t = (i ? i.value : '').trim().replace(/\s+/g, ' ').slice(0, 200), where = prcWhere(), song = PRC.song && hmN(PRC.song.t) === hmN(t) ? PRC.song : null;
  if (!vide) {
    // 10/12 (Lucas) : « Créer avec un tuto », la vidéo en haut de l'écran pendant qu'on note les accords
    const id = sh.link && ytId(sh.link), so = sh.link && !id ? vSocialV(sh.link) : null;
    const x = sh.file ? {id: 'f' + uid(), k: 'file', kind: sh.kind, obj: sh.obj, v: sh.kind !== 'audio', t: t || (sh.kind === 'audio' ? 'Ton audio' : 'Ta vidéo'), by: 'Mes prises'}
      : id ? {id: 'y' + id, k: /shorts\//.test(sh.link) ? 'sh' : 'yt', yt: id, v: /shorts\//.test(sh.link), c: 0, t: sh.vt || 'Vidéo YouTube', by: sh.by || 'YouTube', url: /shorts\//.test(sh.link) ? 'https://www.youtube.com/shorts/' + id : 'https://www.youtube.com/watch?v=' + id}
      : so ? Object.assign(so, {t: (sh.vt || so.t).slice(0, 200)}) : null;
    PRC.kept = true; prcClose();
    newSheet();
    if (song) { moSetSong(song); const ti = $('f-title'); ti._mopicked = true; if (ti._modd) ti._modd.hidden = true; ti.blur(); }
    else if (t) { $('f-title').value = t; draft.title = t; edSyncSave(); }
    if (sh.file || !x) await prcPut(draft, t, sh);
    draft.know = false;
    if (x) { CR.tuto = true; $('ed-title').textContent = 'Avec un tuto'; if (x.k === 'file') { CR.vid = x; crTutoRender(); crHint(); } else crSet(x); }
    if (sh.file) crMpRender(); else edLinksRender();
    toast(x ? 'La vidéo est en haut : note tes accords pendant qu’elle joue.' : `La vidéo est dans ${where}. Ajoute tes accords quand tu veux.`);
    return;
  }
  const d = new Date(), s = newSheet_();
  const base = t || `Fiche du ${d.getDate()} ${['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()]}`;
  const ti = song ? song.t : base;
  s.title = titleTaken(ti) ? uniqueTitle(ti) : ti;
  s.artist = song && song.a ? song.a : '—'; s.afinir = 1; if (song) s.song = song; s.color = COLORS[sheets.length % COLORS.length][0];
  const mid = await prcPut(s, t);
  sheets.push(s); await DB.put('sheets', clone(s));
  PRC.kept = true; prcClose();
  if (typeof son === 'function') son('garde');
  go('home');
  toast('Rangée dans tes fiches. Tu la finiras quand tu veux.', false, async () => {
    sheets = sheets.filter(x => x.id !== s.id); await DB.del('sheets', s.id); if (mid) await DB.del('media', mid);
    if (curView === 'home') renderHome();
  });
}

/* ── F1 : « À finir » en pointillés à côté du titre, dans Mes fiches ── */
{ const _rh = renderHome; renderHome = function () {
  const r = _rh.apply(this, arguments);
  try { document.querySelectorAll('#v-home .card[data-id]').forEach(card => { const s = sheets.find(x => x.id === card.dataset.id), h = card.querySelector('h3'); if (s && s.afinir && h && !h.querySelector('.prc-af')) h.insertAdjacentHTML('beforeend', ' <span class="prc-af">À finir</span>'); }); } catch (e) {}
  return r;
}; }
// garder la fiche dans Modifier (ou Créer) : elle n'est plus « à finir »
{ const _sv = saveSheet; saveSheet = async function (...a) { if (draft && draft.afinir) delete draft.afinir; return _sv.apply(this, a); }; }
NAVX.unshift(['#prc.on', () => { if (PRC.scr === 'pick') prcGo('b'); else prcClose(); }]);

/* 18/12 : une vidéo partagée pendant que « Créer une fiche avec un tuto » est ouvert : cet écran se ferme, et le morceau
   qu'on venait d'écrire est déjà dans « Le morceau » (on ne le retape pas). */
{ const _o = prcOpen; prcOpen = async function (sh) {
  const P = CR.pre, k = P && P.q.trim() ? {q: P.q.trim(), song: P.song} : null; if (P) crPreClose();
  const r = await _o.apply(this, arguments);
  try { const i = $('prc-t'); if (k && i && PRC.sh === sh) { i.value = k.q; i.dataset.touched = '1'; delete i.dataset.auto; PRC.song = k.song || null; prcHint(); } } catch (e) {}
  return r;
}; }
