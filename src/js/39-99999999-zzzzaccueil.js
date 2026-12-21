/* ═══ 19/12 : le nouvel accueil, « Ta première fiche » (maquette réelle, en attente du oui de Lucas).
   Deux minutes, sans guitare, huit temps : Médi se présente · une question (tu le joues encore ?) · la fiche en trois temps
   (accords, prise, tuto : les vrais schémas d'accords et le vrai lecteur) · « Tu joues quoi en ce moment ? » (son morceau : la fiche
   naît vide, on n'a sûrement pas la sienne toute prête, Lucas 19/12) · ses accords, posés au doigt · son tuto (l'essai du partage,
   dans un petit téléphone) · le compte (avec une raison : mettre la fiche à l'abri) · « Ta guitare est à côté ? » (l'enregistreur
   de la fiche, ou plus tard, avec un rappel sur Android).
   Un seul Médi, qui voyage d'un écran à l'autre : .bv-m suit le repère .bv-slot de l'écran en cours. « Passer » toujours là.
   Remplace onbShow (39-5) ; « Choisis ton Médi » n'est plus ouvert à la fin (secondaire, Lucas). Préfixe bv-. ═══ */
const BV = {v: 'e', vb: 1, pt: 0, s: -1, beat: 1, ans: -1, id: null, kind: '', touched: 0, tried: 0, raf: 0, ask: 0, done: 0, busy: 0};
const BV_ORD = ['salut', 'question', 'fiche', 'morceau', 'accords', 'tuto', 'compte', 'guitare'];
const BV_TOP = ['Em', 'G', 'D', 'C', 'Am', 'E', 'A', 'Dm', 'F', 'Bm', 'B7', 'Cadd9'].filter(n => findChord1(n));   // les plus joués (comme « + Accord »), puis les suivants
const BV_MAXCH = 8;
const BV_VIG = ['feu', 'rock', 'love', 'fr', 'film'];   // vignettes dessinées par nous (Médi dans son décor), jamais de vraies personnes
/* 21/12 : les variantes (Lucas : une vraie présentation rapide, le partage vers Médi en avant, s'enregistrer soi-même, collectionner ses sons).
   a « en trois gestes » · b « le partage d'abord » · c « ta bibliothèque de sons » · d celle du 19/12 */
const BV_VAR = {
  a: {ord: ['salut', 'visite', 'morceau', 'accords', 'tuto', 'compte', 'guitare'], lead: 'Ton carnet de guitare. Je te montre en trois gestes, puis on fait ta première fiche.'},
  b: {ord: ['salut', 'tuto', 'rythme', 'biblio', 'morceau', 'accords', 'compte', 'guitare'], lead: 'Tu apprends tes morceaux avec des tutos ? Envoie-les-moi : j’en fais des fiches que tu ne perds plus.'},
  c: {ord: ['salut', 'biblio', 'rythme', 'tuto', 'morceau', 'accords', 'compte', 'guitare'], lead: 'Je garde ta bibliothèque de sons : chaque morceau que tu apprends, avec toi qui le joues.'},
  e: {ord: ['salut', 'tuto', 'rythme', 'biblio', 'compte'], lead: 'Tu apprends tes morceaux avec des tutos ? Envoie-les-moi : j’en fais des fiches que tu ne perds plus.'},
  d: {ord: ['salut', 'question', 'fiche', 'morceau', 'accords', 'tuto', 'compte', 'guitare'], lead: 'Ton carnet de guitare. Les morceaux que tu apprends, je les garde pour que tu ne les perdes plus.'}};
function bvVar(v) { BV.v = BV_VAR[v] ? v : 'e'; BV_ORD.splice(0, BV_ORD.length, ...BV_VAR[BV.v].ord); }
bvVar('e');   // choix de Lucas (21/12) : le partage d'abord, sans créer de fiche à l'accueil ; les autres ordres restent pour l'aperçu
const BV_VIS = ['',
  'Depuis YouTube, TikTok ou Instagram : <b>Partager, puis Médi.</b> J’en fais une fiche.',
  '<b>Vingt secondes de toi qui joues.</b> C’est ta main qui fait foi, pas des flèches.',
  'Ta bibliothèque : <b>chaque morceau, avec toi qui le joues.</b> Elle grandit avec toi.'];
const BV_ARW = '<svg class="aw" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5"/></svg>';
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
const BV_ANS = [
  ['Oui, sans hésiter', 'contente', 'Bien joué. Je vais t’aider à garder les prochains aussi.', 'oui'],
  ['À peu près, avec des trous', 'curieuse', 'Les trous, c’est souvent le rythme. C’est lui que je garde le mieux.', 'trous'],
  ['Non, il est parti', 'clin', 'Ça arrive à tous ceux qui apprennent seuls. Avec moi, il ne partira plus.', 'parti']];
const BV_BEAT = ['',
  '<b>Tes accords</b>, avec les doigts. Plus besoin de les rechercher.',
  '<b>Ta prise</b> : vingt secondes de toi qui joues. Tu te réécoutes, et le rythme revient.',
  '<b>Ton tuto</b>, rangé avec. Dans trois mois, tu ouvres la fiche et tout est là.'];
const BV_DEMO = {t: 'Wonderwall', a: 'Oasis', capo: 2, bpm: 87, ch: ['Em7', 'G', 'Dsus4', 'A7sus4'], pk: [.9, .35, .7, .6, .3, .65, .8, .3, .95, .4, .7, .55, .3, .7, .85, .35, .9, .4, .65, .6]};
const bvApercu = () => !!window.GM_APERCU;   // l'aperçu de la maquette : la connexion et les rappels y sont simulés
const bvNeedAcc = () => { try { return sbOn() && !sbUser(); } catch (e) { return false; } };
const bvSheet = () => sheets.find(z => z.id === BV.id) || null;
const bvNom = () => BV_ORD[BV.s] || '';
const bvSm = () => innerHeight < 700;   // petit écran : les pochettes d'en-tête un cran plus petites
const bvP0 = s => { if (!s.parts || !s.parts.length) s.parts = [newPart('')]; return s.parts[0]; };
const bvArt = s => s.artist && s.artist !== '—' ? esc(s.artist) : 'Ton morceau à toi';
const bvCta = (txt, fn, id, cls) => `<button type="button" class="bv-cta${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''} onclick="${fn}">${txt}</button>`;
const bvSay = (id, html) => `<div class="bv-say"><i class="bv-slot"></i><p class="bulle" id="${id}" aria-live="polite">${html}</p></div>`;
// un temps ne s'affiche que s'il a lieu d'être : les accords d'une fiche née ici, le compte si on n'est pas connecté, la prise s'il y a une fiche
const bvOk = n => n === 'accords' ? !!bvSheet() && BV.kind !== 'deja' : n === 'compte' ? bvNeedAcc() : n === 'guitare' ? !!bvSheet() : true;

/* ── les écrans ── */
function bvHSalut() {
  return `<div class="bv-mid"><i class="bv-slot"></i>
      <div class="bv-tx"><h1>Salut,<br>moi c’est Médi.</h1>
      <p class="bv-lead">${BV_VAR[BV.v].lead}</p></div></div>
    <div class="bv-bot">${bvCta('C’est parti', 'bvNext()')}<p class="bv-fine">Deux minutes, sans guitare.</p>
      ${bvNeedAcc() ? '<button type="button" class="bv-link" onclick="bvLogin()">J’ai déjà un compte</button>' : ''}</div>`;
}
function bvHQuestion() {
  const a = BV.ans >= 0 ? BV_ANS[BV.ans] : null;
  return `<div class="bv-hd"><h2>Un morceau appris il y a trois mois.<br><em>Tu le joues encore ?</em></h2></div>
    <div class="bv-ans" role="radiogroup" aria-label="Ta réponse">${BV_ANS.map((x, i) => `<button type="button" role="radio" aria-checked="${i === BV.ans}" class="${i === BV.ans ? 'on' : ''}" onclick="bvAns(${i})">${BV_PK}<span>${x[0]}</span></button>`).join('')}</div>
    <div class="bv-fill"></div>
    ${bvSay('bv-b-q', a ? a[2] : 'Dis-moi franchement.')}
    <div class="bv-bot"><button type="button" class="bv-cta" id="bv-c-q" onclick="bvNext()"${a ? '' : ' disabled'}>Continuer</button></div>`;
}
function bvPlayerHTML() {   // le vrai lecteur d'une prise (flrWayHTML, 39-9984), posé là pour être regardé : il ne se touche pas
  return `<div class="flr-way has nost" data-m="snd" style="--dz:${(120 / BV_DEMO.bpm).toFixed(3)}s"><div class="flr-stage">
    <div class="flr-snd"><span class="flr-cl">${BV_DEMO.ch.map(esc).join(' · ')}</span><span class="flr-band"></span><span class="flr-cols">${flrCols(BV_DEMO.pk)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span><span class="flr-tm">0:00 / 0:20</span></div>
    <span class="flr-go"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></span>
  </div></div>`;
}
// une rangée d'accords en doigtés (noms de la bibliothèque, ou les accords d'une fiche), 4 par ligne comme dans la fiche
const bvChords = list => `<div class="bv-chs">${list.slice(0, BV_MAXCH).map((x, i) => { const c = typeof x === 'string' ? newChord(x) : x; return `<div class="bv-ch" style="--i:${i}"><b>${esc(c.name)}</b>${chordSVG(c, {size: 1.3})}</div>`; }).join('')}</div>`;
function bvHFiche() {
  const d = BV_DEMO;
  return `<div class="bv-hd"><h2>Une fiche par morceau.</h2></div>
    <div class="bv-stage"><div class="bv-fiche" data-b="${BV.beat}" aria-hidden="true">
      <div class="bv-fh flr-head"><span class="cv">${moCover({t: d.t, a: d.a}, bvSm() ? 48 : 60, 13)}</span><div><h2>${esc(d.t)}</h2><p>${esc(d.a)} · capo ${d.capo} · tempo ${d.bpm}</p></div></div>
      <div class="bv-part"><span class="bv-pn">Couplet</span>
        <div class="bv-p1">${bvChords(d.ch)}</div>
        <div class="bv-p2"><div class="bv-gh">${BV_PK}<span>ta prise</span></div><div class="bv-re bv-pl">${bvPlayerHTML()}</div></div>
      </div>
      <div class="bv-p3"><div class="bv-gh">${BV_PLAY}<span>ton tuto</span></div>
        <div class="bv-re bv-tu"><span class="th">${BV_PLAY}</span><span class="tx"><small>YouTube</small><b>Le tuto qui m’a servi</b><i>youtube.com</i></span></div></div>
    </div></div>
    ${bvSay('bv-b-f', BV_BEAT[BV.beat])}
    <div class="bv-bot">${bvCta(BV.beat < 3 ? 'Suivant' : 'Je fais la mienne', 'bvNext()', 'bv-c-f')}</div>`;
}
function bvTop() {   // des morceaux pour ne pas avoir à écrire : les plus joués à la guitare
  return POPULAR.slice(0, 6).map(([t, a]) => ({t, a}));
}
function bvHMorceau() {
  return `<div class="bv-hd"><h2>Tu joues quoi<br>en ce moment ?</h2></div>
    <div class="bv-find"><input id="bv-q" class="bv-in" type="text" placeholder="Un titre, un artiste" aria-label="Un titre, un artiste" autocomplete="off" autocapitalize="sentences" enterkeyhint="search"></div>
    <div class="bv-list"><p class="bv-lh">Les plus joués à la guitare</p>
      ${bvTop().map((x, i) => `<button type="button" class="bv-song" style="--i:${i}" onclick="bvPickTop(${i})">${moCover({t: x.t, a: x.a}, 48, 11)}<span class="tx"><b>${esc(x.t)}</b><small>${esc(x.a)}</small></span><svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}</div>
    ${bvSay('bv-b-m', 'Celui que tu apprends, ou que tu ne veux pas perdre. <b>Je commence sa fiche.</b>')}
    <div class="bv-bot"><button type="button" class="bv-link" onclick="bvNoSong()">Je choisirai plus tard</button></div>`;
}
function bvAccSay(n) {
  if (BV.kind === 'equipe' && !BV.touched) return 'L’équipe a déjà une fiche pour ce morceau : <b>voilà ses accords</b>. Touche-en un pour le retirer.';
  return n ? 'Les voilà, <b>avec les doigts</b>. Touche un accord posé pour le retirer.' : 'Touche les accords du morceau, <b>dans l’ordre</b>. Sans guitare, de tête.';
}
function bvHAccords() {
  const s = bvSheet(), n = bvP0(s).chords.length;
  return `<div class="bv-hd"><h2>Et ses accords ?</h2></div>
    <div class="bv-stage"><div class="bv-fiche">
      <div class="bv-fh flr-head"><span class="cv">${faCover(s, bvSm() ? 44 : 52, 12)}</span><div><h2>${esc(s.title)}</h2><p>${bvArt(s)}</p></div></div>
      <div class="bv-part"><div class="bv-chs ed" id="bv-row" aria-live="polite"></div></div>
    </div></div>
    <div class="bv-pad" role="group" aria-label="Les accords les plus joués">${BV_TOP.map(c => `<button type="button" onclick="bvChAdd('${c}')" aria-label="Ajouter ${c}">${c}</button>`).join('')}</div>
    <p class="bv-fine">Il en manque ? Tu les ajouteras dans ta fiche.</p>
    ${bvSay('bv-b-a', bvAccSay(n))}
    <div class="bv-bot">${bvCta(n ? 'Continuer' : 'Je ne les connais pas encore', 'bvNext()', 'bv-c-a', n ? '' : 'dk')}</div>`;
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
function bvHGuitare() {
  const s = bvSheet(), ch = bvP0(s).chords.filter(c => c.name);
  return `<div class="bv-hd"><h2>Ta guitare<br>est à côté ?</h2></div>
    <div class="bv-stage"><div class="bv-fiche" aria-hidden="true">
      <div class="bv-part"><span class="bv-pn">${esc(s.title)}</span>
        ${ch.length ? `<div class="bv-p1">${bvChords(ch)}</div>` : ''}
        <div class="bv-p2"><div class="bv-gh rec">${BV_MED('bv-mr')}<i></i><span>ta prise, vingt secondes</span></div></div>
      </div></div></div>
    ${bvSay('bv-b-g', (ch.length ? 'Il manque le plus important' : 'Commence par le plus important') + ' : <b>ta prise</b>. Vingt secondes suffisent.')}
    <div class="bv-bot" id="bv-bt-g">${bvCta('Oui, je joue vingt secondes', 'bvJoue()')}<button type="button" class="bv-sec" onclick="bvPlusTard()">Pas maintenant</button></div>`;
}
function bvHVisite() {   // l'appli en trois gestes, sur un seul écran : ils s'allument un par un
  return `<div class="bv-hd"><h2>Médi,<br><em>en trois gestes.</em></h2></div>
    <div class="bv-stage"><div class="bv-vis" data-b="${BV.vb}" aria-hidden="true">
      <div class="bv-vc"><span class="n">1</span><div class="in"><b>Partage un tuto à Médi</b>
        <div class="bv-flow"><span class="th">${BV_PLAY}</span>${BV_ARW}<span class="sq">${BV_SHARE}</span>${BV_ARW}<span class="sq me">${BV_MED('bv-mi')}</span>${BV_ARW}<span class="fi"><i></i><i></i><i></i></span></div></div></div>
      <div class="bv-vc"><span class="n">2</span><div class="in"><b>Enregistre ton rythme toi-même</b><div class="bv-pl">${bvPlayerHTML()}</div></div></div>
      <div class="bv-vc"><span class="n">3</span><div class="in"><b>Collectionne tes sons</b>
        <div class="bv-shelf">${bvTop().slice(0, 4).map((x, i) => `<span>${moCover({t: x.t, a: x.a}, 52, 11)}${bvWave(i)}</span>`).join('')}<span class="pl">+</span></div></div></div>
    </div></div>
    ${bvSay('bv-b-v', BV_VIS[BV.vb])}
    <div class="bv-bot">${bvCta(BV.vb < 3 ? 'Suivant' : 'Je fais ma première fiche', 'bvNext()', 'bv-c-v')}</div>`;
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
const BV_HTML = {visite: bvHVisite, rythme: bvHRythme, biblio: bvHBiblio, salut: bvHSalut, question: bvHQuestion, fiche: bvHFiche, morceau: bvHMorceau, accords: bvHAccords, tuto: bvHTuto, compte: bvHCompte, guitare: bvHGuitare};
const BV_FACE = {biblio: () => 'contente', rythme: () => 'clin', visite: () => BV.vb === 2 ? 'contente' : BV.vb === 3 ? 'clin' : 'neutre', question: () => BV.ans >= 0 ? BV_ANS[BV.ans][1] : 'curieuse', morceau: () => 'curieuse', tuto: () => BV.tried > 1 ? 'contente' : 'curieuse', compte: () => 'contente'};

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
  const v = BV.s + (bvNom() === 'fiche' ? (BV.beat - 1) / 3 : bvNom() === 'visite' ? (BV.vb - 1) / 3 : 0);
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
  if (n === 'question') { if (BV.ans < 0) return; try { mes('accueil_q', BV_ANS[BV.ans][3]); } catch (e) {} }
  if (n === 'fiche' && BV.beat < 3) return bvBeat(BV.beat + 1);
  if (n === 'visite' && BV.vb < 3) return bvVis(BV.vb + 1);
  if (n === 'accords') try { mes('accueil_accords', BV.kind, bvP0(bvSheet()).chords.length); } catch (e) {}
  if (n === 'tuto') try { mes('accueil_partage', BV.tried > 1 ? 'essaye' : 'vu'); } catch (e) {}
  let k = BV.s + 1; while (k < BV_ORD.length && !bvOk(BV_ORD[k])) k++;
  if (k >= BV_ORD.length) return bvEnd(bvSheet() ? '' : 'sans');
  bvGo(k, 1);
}
function bvBack() {
  if (BV.s <= 0 || BV.done) return;
  if (BV.ask) { bvGo(BV.s, -1); return; }
  if (bvNom() === 'fiche' && BV.beat > 1) return bvBeat(BV.beat - 1);
  if (bvNom() === 'visite' && BV.vb > 1) return bvVis(BV.vb - 1);
  let k = BV.s - 1; while (k > 0 && !bvOk(BV_ORD[k])) k--;
  bvGo(k, -1);
}
function bvSkip() { try { mes('accueil_passe', bvNom()); } catch (e) {} bvEnd('passe'); }

/* ── la question ── */
function bvAns(i) {
  BV.ans = i; const a = BV_ANS[i];
  document.querySelectorAll('#bv .bv-s:not(.out) .bv-ans button').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-checked', j === i); });
  const c = $('bv-c-q'); if (c) c.disabled = false;
  bvFace(a[1]); bvHop(); bvTell('bv-b-q', a[2]);
  try { son('coche'); } catch (e) {}
}

/* ── l'appli en trois gestes ── */
function bvVis(n) {
  BV.vb = n; const f = document.querySelector('#bv .bv-s-visite:not(.out) .bv-vis'); if (!f) return;
  f.dataset.b = n; const c = $('bv-c-v'); if (c) c.textContent = n < 3 ? 'Suivant' : 'Je fais ma première fiche';
  const p = f.children[n - 1]; if (p) try { p.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) {}
  bvFace(BV_FACE.visite()); bvHop(); bvTell('bv-b-v', BV_VIS[n]); bvProg();
  if (n === 2) setTimeout(bvPlay, 420); else bvPlayStop(true);
  try { son('coche'); } catch (e) {}
}
/* ── la fiche, en trois temps ── */
function bvBeat(n) {
  BV.beat = n; const f = document.querySelector('#bv .bv-s-fiche:not(.out) .bv-fiche'); if (!f) return;
  cancelAnimationFrame(BV.raf); f.dataset.b = n;
  const c = $('bv-c-f'); if (c) c.textContent = n < 3 ? 'Suivant' : 'Je fais la mienne';
  const p = f.querySelector('.bv-p' + n);
  if (p) { p.classList.remove('bv-new'); void p.offsetWidth; p.classList.add('bv-new'); try { p.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) {} }
  bvFace(n === 2 ? 'contente' : n === 3 ? 'clin' : 'neutre'); bvHop(); bvTell('bv-b-f', BV_BEAT[n]); bvProg();
  if (n === 2) setTimeout(bvPlay, 420); else bvPlayStop(true);
}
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
function bvInMorceau(sec) {
  const inp = sec.querySelector('#bv-q'); if (!inp) return;
  moAttach(inp, {onPick: (song, r) => bvMake(song, r), ownLabel: 'Mon morceau à moi'});
  const typing = () => { sec.classList.toggle('typing', document.activeElement === inp && inp.value.trim().length >= 2); bvPlace(true); };
  inp.addEventListener('input', typing); inp.addEventListener('focus', typing); inp.addEventListener('blur', () => setTimeout(typing, 160));
}
function bvPickTop(i) { const x = bvTop()[i]; if (!x) return; const k = moKey(x.t, x.a); bvMake({k, t: x.t, a: x.a, y: '', art: moArts()[k] || '', url: '', src: 'mo'}, null); }
async function bvMake(song, r) {
  const t = ((song || r || {}).t || '').trim(); if (!t || BV.busy || bvNom() !== 'morceau') return;
  BV.busy = 1;
  try {
    const old = bvSheet();   // il change d'avis : la fiche faite juste avant par l'accueil s'en va
    if (old && BV.kind !== 'deja') { sheets = sheets.filter(z => z.id !== old.id); try { await DB.del('sheets', old.id); } catch (e) {} }
    const k = song ? song.k : '';
    let sh = song ? moMine(k)[0] : sheets.find(z => z.title.trim().toLowerCase() === t.toLowerCase()), kind = 'deja';
    if (!sh) {
      const ci = song ? moCat(k) : -1;
      if (ci >= 0) { sh = await catAdd(CATALOG[ci]); sh.fromCat = true; kind = 'equipe'; }
      else { sh = newSheet_(); sh.title = titleTaken(t) ? uniqueTitle(t) : t; sh.artist = song && song.a ? song.a : '—'; sh.afinir = 1; sh.color = COLORS[sheets.length % COLORS.length][0]; sheets.push(sh); kind = 'vide'; }
    }
    if (song && !sh.song) { sh.song = song; try { await moArtCopy(sh.song); } catch (e) {} }
    sh.updatedAt = Date.now(); await DB.put('sheets', clone(sh));
    BV.id = sh.id; BV.kind = kind; BV.touched = 0;
    try { mes('accueil_fiche', kind); } catch (e) {}
    try { son('garde'); } catch (e) {}
    try { renderHome(); } catch (e) {}
    const inp = $('bv-q'); if (inp) inp.blur();
    bvNext();
  } finally { BV.busy = 0; }
}
function bvNoSong() { try { mes('accueil_fiche', 'aucune'); } catch (e) {} bvNext(); }

/* ── ses accords : on les pose au doigt, dans l'ordre ; un accord posé se retire d'un toucher ── */
function bvChRow(neuf) {
  const s = bvSheet(), row = $('bv-row'); if (!s || !row) return;
  const ch = bvP0(s).chords, n = ch.length;
  row.innerHTML = ch.map((c, i) => `<button type="button" class="bv-ch${i === neuf ? ' new' : ''}" onclick="bvChDel(${i})" aria-label="Retirer ${esc(c.name)}"><b>${esc(c.name)}</b>${chordSVG(c, {size: 1.3})}</button>`).join('')
    + Array.from({length: Math.max(0, 4 - n)}, () => '<i class="bv-ch0"></i>').join('');
  const c = $('bv-c-a'); if (c) { c.textContent = n ? 'Continuer' : 'Je ne les connais pas encore'; c.classList.toggle('dk', !n); }
  if (neuf != null) { const e = row.children[neuf]; try { if (e) e.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (x) {} }
}
async function bvChSave(s) {
  const n = bvP0(s).chords.length;
  if (BV.kind === 'vide') { if (n) delete s.afinir; else s.afinir = 1; }   // « À finir » : seulement tant qu'elle n'a rien
  s.updatedAt = Date.now(); try { await DB.put('sheets', clone(s)); } catch (e) {}
}
function bvChAdd(name) {
  const s = bvSheet(); if (!s || bvNom() !== 'accords') return;
  const p = bvP0(s);
  if (p.chords.length >= BV_MAXCH) { bvFace('clin'); bvTell('bv-b-a', 'Huit, c’est déjà une belle suite. <b>Les autres, tu les ajouteras dans ta fiche.</b>'); return; }
  p.chords.push(newChord(name)); BV.touched = 1; bvChSave(s); bvChRow(p.chords.length - 1);
  bvFace('contente'); bvHop(); bvTell('bv-b-a', bvAccSay(p.chords.length));
  try { son('coche'); } catch (e) {}
}
function bvChDel(i) {
  const s = bvSheet(); if (!s || bvNom() !== 'accords') return;
  const p = bvP0(s); if (!p.chords[i]) return;
  p.chords.splice(i, 1); BV.touched = 1; bvChSave(s); bvChRow();
  bvFace('neutre'); bvTell('bv-b-a', bvAccSay(p.chords.length));
  try { son('decoche'); } catch (e) {}
}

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
function bvJoue() { try { mes('accueil_guitare', 'oui'); } catch (e) {} bvEnd('joue'); }
function bvPlusTard() {
  try { mes('accueil_guitare', 'non'); } catch (e) {}
  const rap = (() => { try { return (natif() || bvApercu()) && !RAP().on; } catch (e) { return false; } })();
  if (!rap) return bvEnd('plus_tard');
  BV.ask = 1; bvFace('curieuse'); bvHop();
  bvTell('bv-b-g', 'Elle t’attend dans ton carnet. <b>Je te fais signe pour jouer ?</b>');
  $('bv-bt-g').innerHTML = bvCta('Oui, fais-moi signe', 'bvRap(1)') + '<button type="button" class="bv-sec" onclick="bvRap(0)">Non merci</button>';
}
function bvRap(yes) {
  try { mes('accueil_rappel', yes ? 'oui' : 'non'); } catch (e) {}
  try { const r = RAP(); r.vu = true; rapSave(r); } catch (e) {}   // la question est posée : Médi ne la repose pas au 2e jour joué
  bvEnd(yes ? 'rappel' : 'plus_tard');
}

/* ── la fin : l'appli, avec sa fiche ── */
async function bvEnd(mode) {
  const el = $('bv'); if (!el || BV.done) return; BV.done = 1;
  LS.set('gms_onboarded', true); LS.set('gms_bv', null); cancelAnimationFrame(BV.raf);
  try { mes('accueil_fin', mode || ''); } catch (e) {}
  const s = bvSheet();
  try { renderHome(); } catch (e) {}
  try { if (s || curView === 'labo') go('home'); } catch (e) {}
  try { if (!s && BV.v === 'e') go('home'); } catch (e) {}
  if (mode === 'joue' && s) { try { await viewSheet(s.id); } catch (e) {} }
  el.classList.add('bye'); setTimeout(() => el.remove(), 400);
  if (mode === 'joue' && s) setTimeout(() => { try { bvRec(); } catch (e) {} }, 560);
  else if (mode === 'rappel') setTimeout(() => { try { bvRapAsk(); } catch (e) {} }, 560);
  else if (s && mode !== 'passe') setTimeout(() => toast('Ta fiche t’attend ici. Ouvre-la quand tu as ta guitare.'), 700);
}
function bvRec() { fpRec('rh', $('pvb-0') || document.querySelector('#sv-parts .pv-block'), 0); }   // l'enregistreur de la fiche, la fiche sous les yeux (A1, 11/12)
function bvRapAsk() { rapChoix(); }
// le retour du téléphone : l'écran d'avant (sur le premier écran, il quitte l'appli comme partout)
try { NAVX.unshift(['#bv:not([data-s="salut"])', () => bvBack()]); } catch (e) {}
addEventListener('resize', () => { if ($('bv')) bvPlace(true); });
const BV_IN = {morceau: bvInMorceau, accords: () => bvChRow(), fiche: () => { if (BV.beat === 2) setTimeout(bvPlay, 500); },
  visite: () => { if (BV.vb === 2) setTimeout(bvPlay, 500); }, rythme: () => setTimeout(bvPlay, 650)};
onbShow = function () {
  const k = LS.get('gms_bv', null);
  if (k && BV_ORD.indexOf(k.s) > 0 && sheets.some(z => z.id === k.id)) { BV.id = k.id; BV.kind = k.kind || ''; bvShow(k.s); } else bvShow('salut');
};
