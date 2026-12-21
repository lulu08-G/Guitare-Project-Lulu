/* ═══ L'accueil « B2 » (choix de Lucas, 21/12 ; maquette https://claude.ai/artifact/GCnAVv9rtA6ZogTpoex5e7).
   Cinq temps, sans guitare et sans créer de fiche : Médi se présente · l'essai du partage d'un tuto (dans un petit téléphone)
   · le rythme, enregistré soi-même · la bibliothèque de sons · le compte (si on n'est pas connecté) ; puis Mes fiches, vide.
   Un seul Médi, qui voyage d'un écran à l'autre : .bv-m suit le repère .bv-slot de l'écran en cours. « Passer » toujours là.
   Remplace l'ancien accueil (39-5) ; les variantes non retenues (A, C, D du 19-21/12) ont été retirées le 21/12. Préfixe bv-. ═══ */
const BV = {pt: 0, s: -1, id: null, kind: '', touched: 0, tried: 0, raf: 0, ask: 0, done: 0, busy: 0};
const BV_ORD = ['salut', 'tuto', 'rythme', 'biblio', 'compte'];   // choix de Lucas (21/12, « B2 ») : le partage d'abord, sans créer de fiche à l'accueil
const BV_MAXCH = 8;
const BV_VIG = ['feu', 'rock', 'love', 'fr', 'film'];   // vignettes dessinées par nous (Médi dans son décor), jamais de vraies personnes
const BV_LEAD = 'Tu apprends tes morceaux avec des tutos ? Envoie-les-moi : j’en fais des fiches que tu ne perds plus.';   // 21/12 : les variantes non retenues (A, C, D) retirées
const bvWave = k => `<span class="wv">${Array.from({length: 9}, (_, i) => `<i style="height:${Math.round(20 + 80 * BV_DEMO.pk[(i * 3 + k * 5) % BV_DEMO.pk.length])}%"></i>`).join('')}</span>`;
const BV_PICK = 'M10 18.4C8.9 18.4 2.7 11.6 2.3 7.5 1.9 3.6 5.4 1.5 10 1.5s8.1 2.1 7.7 6C17.3 11.6 11.1 18.4 10 18.4z';
const BV_PK = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${BV_PICK}"/></svg>`;
const BV_PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4v12l10-6z" fill="currentColor"/></svg>';
const BV_SHARE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3l5 5h-3.4v6H8.4V8H5zM4 15.5h12v2H4z" fill="currentColor"/></svg>';
// l'appli des vidéos, dans le petit téléphone : des signes neutres, aucune marque
const BV_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.6-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.4-7 10-7 10z"/></svg>';
const BV_TALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-4.5 3v-3H5a2 2 0 01-2-2v-8a2 2 0 012-2z"/></svg>';
const BV_NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h12a1.5 1.5 0 011.5 1.5v12a1.5 1.5 0 01-1.5 1.5H6A1.5 1.5 0 014.5 18V6A1.5 1.5 0 016 4.5zM8 9h8M8 12.5h8M8 16h5"/></svg>';
const BV_MED = c => `<svg class="${c}" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="72" y="64" width="20" height="42" rx="10"/><rect class="e" x="124" y="64" width="20" height="42" rx="10"/></g></svg>`;
const BV_DEMO = {t: 'Wonderwall', a: 'Oasis', capo: 2, bpm: 87, ch: ['Em7', 'G', 'Dsus4', 'A7sus4'], pk: [.9, .35, .7, .6, .3, .65, .8, .3, .95, .4, .7, .55, .3, .7, .85, .35, .9, .4, .65, .6]};
const bvApercu = () => !!window.GM_APERCU;   // l'aperçu de la maquette : la connexion et les rappels y sont simulés
const bvNeedAcc = () => { try { return sbOn() && !sbUser(); } catch (e) { return false; } };
const bvSheet = () => sheets.find(z => z.id === BV.id) || null;
const bvNom = () => BV_ORD[BV.s] || '';
const bvP0 = s => { if (!s.parts || !s.parts.length) s.parts = [newPart('')]; return s.parts[0]; };
const bvArt = s => s.artist && s.artist !== '—' ? esc(s.artist) : 'Ton morceau à toi';
const bvCta = (txt, fn, id, cls) => `<button type="button" class="bv-cta${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''} onclick="${fn}">${txt}</button>`;
const bvSay = (id, html) => `<div class="bv-say"><i class="bv-slot"></i><p class="bulle" id="${id}" aria-live="polite">${html}</p></div>`;
// un temps ne s'affiche que s'il a lieu d'être : les accords d'une fiche née ici, le compte si on n'est pas connecté, la prise s'il y a une fiche
const bvOk = n => n === 'compte' ? bvNeedAcc() : true;

/* ── les écrans ── */
function bvHSalut() {
  return `<div class="bv-mid"><i class="bv-slot"></i>
      <div class="bv-tx"><h1>Salut,<br>moi c’est Médi.</h1>
      <p class="bv-lead">${BV_LEAD}</p></div></div>
    <div class="bv-bot">${bvCta('C’est parti', 'bvNext()')}<p class="bv-fine">Deux minutes, sans guitare.</p>
      ${bvNeedAcc() ? '<button type="button" class="bv-link" onclick="bvLogin()">J’ai déjà un compte</button>' : ''}</div>`;
}
function bvPlayerHTML() {   // le vrai lecteur d'une prise (flrWayHTML, 39-9984), posé là pour être regardé : il ne se touche pas
  return `<div class="flr-way has nost" data-m="snd" style="--dz:${(120 / BV_DEMO.bpm).toFixed(3)}s"><div class="flr-stage">
    <div class="flr-snd"><span class="flr-cl">${BV_DEMO.ch.map(esc).join(' · ')}</span><span class="flr-band"></span><span class="flr-cols">${flrCols(BV_DEMO.pk)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span><span class="flr-tm">0:00 / 0:20</span></div>
    <span class="flr-go"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></span>
  </div></div>`;
}
// une rangée d'accords en doigtés (noms de la bibliothèque, ou les accords d'une fiche), 4 par ligne comme dans la fiche
const bvChords = list => `<div class="bv-chs">${list.slice(0, BV_MAXCH).map((x, i) => { const c = typeof x === 'string' ? newChord(x) : x; return `<div class="bv-ch" style="--i:${i}"><b>${esc(c.name)}</b>${chordSVG(c, {size: 1.3})}</div>`; }).join('')}</div>`;
function bvTop() {   // des morceaux pour ne pas avoir à écrire : les plus joués à la guitare
  return POPULAR.slice(0, 6).map(([t, a]) => ({t, a}));
}
function bvTrySay(t) {
  const s = bvSheet();
  return [s ? 'Quand tu trouves son tuto, envoie-le-moi. <b>Essaie : touche Partager.</b>' : 'Pas de lien à copier, rien à retaper. <b>Essaie : touche Partager.</b>',
    '<b>Maintenant, choisis Médi</b> dans la liste.',
    s ? 'Voilà. <b>Je le range dans ta fiche</b>, avec le reste.' : 'Voilà. <b>Je commence sa fiche</b>, la vidéo avec.'][t];
}
function bvHTuto() {
  const s = bvSheet(), t = BV.tried > 1 ? 2 : 0, ti = s ? s.title : '', ch = s ? bvP0(s).chords.slice(0, 4) : [];
  return `<div class="bv-hd">${s ? '<h2>Et son tuto ?<br><em>Envoie-le-moi.</em></h2>' : '<h2>Tu regardes un tuto ?<br><em>Envoie-le-moi.</em></h2>'}<p class="bv-sub">Depuis YouTube, TikTok ou Instagram.</p></div>
    <div class="bv-fill bv-phw"><div class="bv-ph" data-t="${t}">
      <div class="bv-v"><span class="pl">${BV_PLAY}</span><div class="cap"><b>${ti ? esc(ti) + ', tuto guitare' : 'Tuto guitare'}</b><i></i></div>
        <div class="col"><span class="ic">${BV_HEART}</span><span class="ic">${BV_TALK}</span><button type="button" class="sh" onclick="bvTry(1)" aria-label="Partager la vidéo">${BV_SHARE}</button><small>Partager</small></div></div>
      <div class="bv-sht"><b>Partager avec</b><div class="apps"><span><i>${BV_TALK}</i>Messages</span><span><i>${SB_MAIL}</i>E-mail</span>
        <button type="button" class="me" onclick="bvTry(2)" aria-label="Médi"><i>${BV_MED('bv-mi')}</i>Médi</button><span><i>${BV_NOTE}</i>Notes</span></div></div>
      <div class="bv-got"><b class="ti">${ti ? esc(ti) : 'Ton morceau'}</b>
        <div class="sk">${ch.map(c => `<i class="c">${esc(c.name)}</i>`).join('')}${Array.from({length: 4 - ch.length}, () => '<i></i>').join('')}</div>
        <div class="pr">${BV_PK}<span>ta prise</span></div>
        <span class="lb">Tutos</span><div class="vd">${BV_PLAY}</div><small class="vc">${ti ? esc(ti) + ', tuto guitare' : 'Tuto guitare'}</small></div>
    </div><p class="bv-tip" id="bv-tip">Je ne suis pas dans la liste ? Va au bout de la rangée, puis « Plus ».</p></div>
    ${bvSay('bv-b-t', bvTrySay(t))}
    <div class="bv-bot">${bvCta('Suivant', 'bvNext()', 'bv-c-t', t ? '' : 'dk')}</div>`;
}
function bvCard(s) {   // la fiche qu'on vient de faire, comme une ligne de Mes fiches
  const n = sheetChords(s).length;
  return `<ul class="bv-cards"><li class="bv-card"><span class="cv">${faCover(s, 56, 12)}</span><span class="tx"><b>${esc(s.title)}</b><small>${bvArt(s)}</small></span><span class="rd${n ? '' : ' af'}">${n ? n + (n > 1 ? ' accords' : ' accord') : 'À finir'}</span></li></ul>`;
}
function bvHCompte() {
  const s = bvSheet();
  return `<div class="bv-hd"><h2>${s ? 'Ta première fiche<br>est dans ton carnet.' : 'Ton carnet est prêt.'}</h2></div>
    ${s ? bvCard(s) : ''}
    <div class="bv-fill"></div>
    ${bvSay('bv-b-c', (s ? '<b>Je la mets à l’abri ?</b>' : '<b>Je le mets à l’abri ?</b>') + ' Avec un compte, tes fiches te suivent sur un autre téléphone.')}
    <div class="bv-bot"><div class="sb-btns"><button type="button" class="sb-g" onclick="bvAcc('google')">${SB_G}Continuer avec Google</button>
      <button type="button" class="sb-m" onclick="bvAcc('mail')">${SB_MAIL}Continuer avec mon e-mail</button>
      <button type="button" class="sb-later" onclick="bvAcc('')">Plus tard, je reste sur ce téléphone</button>
      <p class="sb-note">Tes prises restent sur ce téléphone.</p></div></div>`;
}
function bvHRythme() {
  const d = BV_DEMO;
  return `<div class="bv-hd"><h2>Le rythme,<br><em>enregistre-le toi-même.</em></h2><p class="bv-sub">Vingt secondes de toi qui joues, dans la fiche.</p></div>
    <div class="bv-stage"><div class="bv-fiche" aria-hidden="true"><div class="bv-part"><span class="bv-pn">Couplet</span>
      <div class="bv-p1">${bvChords(d.ch)}</div><div class="bv-pl">${bvPlayerHTML()}</div></div></div></div>
    ${bvSay('bv-b-r', 'Aucune flèche ne vaut <b>ta main</b>. Tu te réécoutes, et le rythme revient.')}
    <div class="bv-bot">${bvCta('Suivant', 'bvNext()')}</div>`;
}
function bvVig(i) { try { const k = Object.keys(GP_MED); return gpPoch(BV_VIG.filter(x => k.includes(x))[i] || k[i * 2 % k.length], 96, 16); } catch (e) { return ''; } }
function bvHBiblio() {
  return `<div class="bv-hd"><h2>Tes sons,<br><em>en collection.</em></h2><p class="bv-sub">Un morceau appris, une fiche. Avec toi qui le joues.</p></div>
    <div class="bv-stage"><p class="bv-lh">Un carnet, par exemple</p><ul class="bv-lib" aria-hidden="true">${bvTop().slice(0, 5).map((x, i) => `<li style="--i:${i}"><span class="vg">${bvVig(i)}<i>${BV_PLAY}</i></span>${bvWave(i)}<b>${esc(x.t)}</b><small>${esc(x.a)}</small></li>`).join('')}<li class="pl" style="--i:5"><span>+</span><b>Le tien</b></li></ul></div>
    ${bvSay('bv-b-l', 'Ici, c’est <b>toi qui joues</b>. Plus tu en gardes, plus elle te ressemble.')}
    <div class="bv-bot">${bvCta('Suivant', 'bvNext()')}</div>`;
}
const BV_HTML = {salut: bvHSalut, tuto: bvHTuto, rythme: bvHRythme, biblio: bvHBiblio, compte: bvHCompte};
const BV_FACE = {biblio: () => 'contente', rythme: () => 'clin', tuto: () => BV.tried > 1 ? 'contente' : 'curieuse', compte: () => 'contente'};

/* ── le cadre, le passage d'un écran à l'autre, Médi qui suit ── */
function bvShow(at) {
  if ($('bv')) return;
  const k0 = Math.max(0, BV_ORD.indexOf(at || 'salut'));
  const el = document.createElement('div'); el.id = 'bv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Bienvenue');
  el.innerHTML = `<div class="bv-top"><button type="button" class="bv-back" onclick="bvBack()" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="bv-prog" role="progressbar" aria-label="Où tu en es" aria-valuemin="1" aria-valuemax="${BV_ORD.length}"><i></i><b>${BV_PK}</b></div>
    <button type="button" class="bv-skip" onclick="bvSkip()">Passer</button></div>
    <div class="bv-view"></div><div class="bv-m now">${mediSVG('neutre', {size: 150, anim: k0 ? 'breathe' : 'wake'})}</div>`;
  document.body.appendChild(el);
  Object.assign(BV, {s: -1, done: 0, ask: 0, busy: 0});
  if (!k0) setTimeout(() => { const m = el.querySelector('.bv-m svg'); if (m) { m.classList.remove('a-wake'); m.classList.add('a-breathe'); } }, 1700);
  bvGo(k0, 1);
  try { document.fonts.ready.then(() => bvPlace(true)); } catch (e) {}
}
function bvGo(k, dir) {
  const el = $('bv'); if (!el || BV.done) return;
  const v = el.querySelector('.bv-view'), old = [...v.querySelectorAll('.bv-s:not(.out)')].pop(), n = BV_ORD[k];
  if (dir == null) dir = k >= BV.s ? 1 : -1;
  BV.s = k; cancelAnimationFrame(BV.raf); BV.ask = 0;
  const sec = document.createElement('section'); sec.className = `bv-s bv-s-${n}${old ? ' pre' : ''}`; sec.style.setProperty('--dir', dir);
  if (old) { old.classList.add('out'); old.style.setProperty('--dir', dir); old.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); setTimeout(() => old.remove(), 240); }
  sec.innerHTML = BV_HTML[n]();
  v.appendChild(sec);
  el.dataset.s = n;
  requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.remove('pre')));
  bvFace(BV_FACE[n] ? BV_FACE[n]() : 'neutre');
  bvProg(); bvPlace(!old);
  if (old) { const h = sec.querySelector('h1,h2'); if (h) { h.tabIndex = -1; try { h.focus({preventScroll: true}); } catch (e) {} } }
  if (BV_IN[n]) try { BV_IN[n](sec); } catch (e) {}
  try { mes('accueil_etape', n); } catch (e) {}
}
function bvProg() {
  const el = $('bv'), p = el && el.querySelector('.bv-prog'); if (!p) return;
  const v = BV.s;
  p.style.setProperty('--p', Math.max(0, Math.min(1, v / (BV_ORD.length - 1))).toFixed(3)); p.setAttribute('aria-valuenow', BV.s + 1);
}
function bvPlace(now) {   // Médi rejoint le repère de l'écran en cours (la position vient de la mise en page, pas de l'animation)
  const el = $('bv'), m = el && el.querySelector('.bv-m'); if (!m) return;
  const sl = [...el.querySelectorAll('.bv-s:not(.out) .bv-slot')].pop();
  if (!sl || !sl.offsetWidth) { m.classList.add('off'); return; }
  let x = 0, y = 0; for (let n = sl; n && n !== el; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  if (now) m.classList.add('now');
  m.classList.remove('off'); m.style.width = sl.offsetWidth + 'px'; m.style.transform = `translate(${x}px,${y}px)`;
  if (now) { void m.offsetWidth; m.classList.remove('now'); }
}
function bvFace(expr) { const c = document.querySelector('#bv .bv-m .mc'); if (c) c.innerHTML = MEDI_EYES[expr] || MEDI_EYES.neutre; }
function bvHop() {
  const m = document.querySelector('#bv .bv-m svg'); if (!m) return;
  m.classList.remove('poke'); void m.getBoundingClientRect(); m.classList.add('poke');
  clearTimeout(m._pk); m._pk = setTimeout(() => m.classList.remove('poke'), 950);
}
function bvTell(id, html) { const b = $(id); if (!b || b.innerHTML === html) return; b.innerHTML = html; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); bvPlace(); }
function bvNext() {
  const n = bvNom();
  if (n === 'tuto') try { mes('accueil_partage', BV.tried > 1 ? 'essaye' : 'vu'); } catch (e) {}
  let k = BV.s + 1; while (k < BV_ORD.length && !bvOk(BV_ORD[k])) k++;
  if (k >= BV_ORD.length) return bvEnd(bvSheet() ? '' : 'sans');
  bvGo(k, 1);
}
function bvBack() {
  if (BV.s <= 0 || BV.done) return;
  if (BV.ask) { bvGo(BV.s, -1); return; }
  let k = BV.s - 1; while (k > 0 && !bvOk(BV_ORD[k])) k--;
  bvGo(k, -1);
}
function bvSkip() { try { mes('accueil_passe', bvNom()); } catch (e) {} bvEnd('passe'); }

/* ── la question ── */

/* ── l'appli en trois gestes ── */
/* ── la fiche, en trois temps ── */
function bvPlayStop(reset) {
  cancelAnimationFrame(BV.raf); BV.pt++;
  const w = document.querySelector('#bv .bv-s:not(.out) .bv-pl .flr-way'); if (!w) return;
  w.classList.remove('on');
  if (reset) { w.classList.remove('started'); w.querySelectorAll('.flr-cols i').forEach(c => c.classList.remove('lit', 'land')); }
}
function bvPlay() {   // la bille-médiator saute sur l'onde, comme dans la fiche (flrPaint) ; pas de son : c'est un dessin, ta prise n'existe pas encore
  const w = document.querySelector('#bv .bv-s:not(.out) .bv-pl .flr-way'); if (!w) return;
  cancelAnimationFrame(BV.raf); const tok = ++BV.pt, alive = () => tok === BV.pt && w.isConnected && !w.closest('.out');
  const sn = w.querySelector('.flr-snd'), cols = [...sn.querySelectorAll('.flr-cols i')], ball = sn.querySelector('.flr-ball'), tm = w.querySelector('.flr-tm'), ds = sn.querySelector('.flr-dust');
  const r = sn.getBoundingClientRect(); if (!r.width) return;
  const G = cols.map(e => { const q = e.getBoundingClientRect(); return {x: q.left - r.left + q.width / 2, y: q.top - r.top}; }), n = G.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, D = 20, T = 5.2, END = .66, bt = 60 / BV_DEMO.bpm, t0 = performance.now(); let nb = -1;
  const paint = (u, hop) => {   // u : 0 à 1 le long de l'onde
    const p = u * (n - 1), k = Math.min(n - 1, Math.floor(p)), f = p - k, a = G[k], b = G[Math.min(k + 1, n - 1)], x = a.x + (b.x - a.x) * f; let y = a.y + (b.y - a.y) * f, sx = 1, sy = 1, rot = 0;
    cols.forEach((c, j) => c.classList.toggle('lit', j <= k && u > 0));
    if (hop != null) { y -= 14 * 4 * hop * (1 - hop); const q = hop < .12 ? 1 - (.12 - hop) * 2.2 : hop > .9 ? 1 - (hop - .9) * 1.2 : 1 + .08 * Math.sin(hop * Math.PI); sx = 2 - q; sy = q; rot = (hop - .5) * 22; }
    ball.style.transform = `translate(${x - 6}px,${y - 12}px)`; ball.firstElementChild.style.transform = `rotate(${rot}deg) scale(${sx},${sy})`;
    tm.textContent = '0:' + String(Math.round(u * D)).padStart(2, '0') + ' / 0:20';
    return {x, y, k: Math.round(p)};
  };
  w.classList.add('started');
  if (still) { paint(END); return; }
  w.classList.add('on');
  const tick = () => {
    const t = (performance.now() - t0) / 1000, u = Math.min(END, t / T * END);
    const beat = Math.floor(t / bt), o = paint(u, (t % bt) / bt);
    if (beat !== nb) { nb = beat; const c = cols[o.k]; if (c) { c.classList.remove('land'); void c.offsetWidth; c.classList.add('land'); }
      ds.style.transform = `translate(${o.x - 3}px,${o.y - 2}px)`; ds.classList.remove('go1'); void ds.offsetWidth; ds.classList.add('go1'); }
    if (u < END && alive()) BV.raf = requestAnimationFrame(tick); else { w.classList.remove('on'); paint(u); }
  };
  BV.raf = requestAnimationFrame(tick);
}

/* ── son morceau : la fiche naît ici (vide ; avec ses accords seulement si l'équipe a déjà la fiche) ── */
/* ── ses accords : on les pose au doigt, dans l'ordre ; un accord posé se retire d'un toucher ── */

/* ── son tuto : l'essai du partage (1 : « Partager » touché, 2 : Médi choisi) ── */
function bvTry(n) {
  const p = document.querySelector('#bv .bv-s-tuto:not(.out) .bv-ph'); if (!p || +p.dataset.t !== n - 1) return;
  p.dataset.t = n; BV.tried = Math.max(BV.tried, n);
  bvTell('bv-b-t', bvTrySay(n));
  if (n === 2) { bvFace('contente'); setTimeout(bvHop, 520); const c = $('bv-c-t'); if (c) c.classList.remove('dk'); try { son('pret'); } catch (e) {} }
  else { bvHop(); try { son('coche'); } catch (e) {} }
}

/* ── le compte ── */
function bvAccOk() { const n = bvNom(); if (n === 'compte') bvNext(); else if (n === 'salut') bvEnd('compte'); }
function bvAcc(how) {
  try { mes('accueil_compte', how || 'plus_tard'); } catch (e) {}
  if (!how) return bvNext();
  if (how === 'google') {   // sur le web, Google fait quitter la page : on reprend au retour (40-boot), à « Ta guitare est à côté ? »
    if (!natif() && !bvApercu()) { if (bvSheet()) LS.set('gms_bv', {s: 'guitare', id: BV.id, kind: BV.kind}); else { LS.set('gms_onboarded', true); LS.set('gms_bv', null); } }
    sbGoogle('bv', bvAccOk);
  } else sbMail(bvAccOk);
}
function bvLogin() {   // « J'ai déjà un compte » : les deux mêmes boutons, en bas du premier écran
  const b = document.querySelector('#bv .bv-s-salut:not(.out) .bv-bot'); if (!b) return;
  b.innerHTML = `<div class="sb-btns"><button type="button" class="sb-g" onclick="bvAcc0('google')">${SB_G}Continuer avec Google</button>
    <button type="button" class="sb-m" onclick="bvAcc0('mail')">${SB_MAIL}Continuer avec mon e-mail</button>
    <button type="button" class="sb-later" onclick="bvGo(0,-1)">Retour</button></div>`;
  bvPlace();
}
function bvAcc0(how) {
  try { mes('accueil_compte', 'deja_' + how); } catch (e) {}
  if (how === 'google') { if (!natif() && !bvApercu()) { LS.set('gms_onboarded', true); LS.set('gms_bv', null); } sbGoogle('bv', bvAccOk); } else sbMail(bvAccOk);
}

/* ── la prise : tout de suite, ou plus tard ── */

/* ── la fin : l'appli, avec sa fiche ── */
async function bvEnd(mode) {
  const el = $('bv'); if (!el || BV.done) return; BV.done = 1;
  LS.set('gms_onboarded', true); LS.set('gms_bv', null); cancelAnimationFrame(BV.raf);
  try { mes('accueil_fin', mode || ''); } catch (e) {}
  const s = bvSheet();
  try { renderHome(); } catch (e) {}
  try { go('home'); } catch (e) {}   // toujours Mes fiches (le carnet vide t'attend)
  el.classList.add('bye'); setTimeout(() => el.remove(), 400);
  if (s && mode !== 'passe') setTimeout(() => toast('Ta fiche t’attend ici. Ouvre-la quand tu as ta guitare.'), 700);
}
// le retour du téléphone : l'écran d'avant (sur le premier écran, il quitte l'appli comme partout)
try { NAVX.unshift(['#bv:not([data-s="salut"])', () => bvBack()]); } catch (e) {}
addEventListener('resize', () => { if ($('bv')) bvPlace(true); });
const BV_IN = {rythme: () => setTimeout(bvPlay, 650)};
function onbShow() {   // l'accueil (l'ancien, 39-5, retiré le 21/12)
  const k = LS.get('gms_bv', null);
  if (k && BV_ORD.indexOf(k.s) > 0 && sheets.some(z => z.id === k.id)) { BV.id = k.id; BV.kind = k.kind || ''; bvShow(k.s); } else bvShow('salut');
};
