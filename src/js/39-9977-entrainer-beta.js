/* ═══════ S'ENTRAÎNER, REFONTE (bêta, 30/11) : Médi propose trois portes, puis le métronome, les mini-jeux, les déclics ═══════
   Maquettes validées par Lucas : l'accueil (variante B, trois cartes vivantes) https://claude.ai/artifact/YbXYjkdhM92WiKYsyjkS8c
   et les trois pièces https://claude.ai/artifact/EwD1pyZjrvkxxkkFqq2t93 (choix par défaut : cadran, anneau, trois jeux, chemin des murs, « Les déclics »).
   Le son, les jeux et les déclics sont ceux de Répét' (39-9-repet-jeux.js) : quand on est sur la vue « ent », rpRender dessine ici,
   et Médi est seul (la bande et la tournée sont mises de côté, 30/11). Les animations d'arrivée se jouent une fois (classe ent-anim). */
const ENT = Object.assign({view: 'home', sheet: null, tabR: 0, tabS: 0, amb: 'joyeux', anim: false, mur: null, lvl: 1, demo: true,
  rh: {n: 'Feu de camp', pat: 'D-DU-UDU', mes: '4/4'}, su: null, bpm: 76}, (() => { try { return LS.get('gms_ent', {}); } catch (e) { return {}; } })());
ENT.view = 'home'; ENT.sheet = null;
const entSave = () => LS.set('gms_ent', {rh: ENT.rh, su: ENT.su, demo: ENT.demo, lvl: ENT.lvl, amb: ENT.amb, bpm: rp.bpm});
const entOn = () => curView === 'ent';
const ENT_BACK = '<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M8 2 L2 8 L8 14"/></svg>';

/* ── navigation interne (le bouton retour du téléphone remonte d'un cran) ── */
function entGo(view) { rpStop(); labMicOff(); rp.view = 'home'; rp.g = null; ENT.view = view; ENT.sheet = null; ENT.anim = true; entRender(); window.scrollTo(0, 0); }
function entRender(keep) {
  const h = $('ent-body'); if (!h) return;
  if (rp.view !== 'home') {   // un jeu ou un déclic : l'écran de Répét', Médi seul
    const s = rp.view === 'game' ? rpGameHTML() : rp.view === 'dc' ? rpDcHTML() : rp.view === 'concert' ? rpConcertHTML() : '';
    h.className = 'wrap-narrow lab ent ent-rp'; h.innerHTML = entClean(s);
    if (!keep) rpPaintPlay();
    if (rp.view === 'game' && rp.g && rp.g.after) rp.g.after();
    return;
  }
  h.className = 'wrap-narrow lab ent' + (ENT.anim ? ' ent-anim' : ''); ENT.anim = false;
  h.innerHTML = ENT.view === 'met' ? entMetHTML() : ENT.view === 'jeux' ? entJeuxHTML() : ENT.view === 'dc' ? entDcHTML() : entHomeHTML();
  if (!keep) rpPaintPlay();
}
function entClean(s) {   // pas de bande ici : Médi joue et compte
  return s.replace(/<div class="rp-say-b basile">[\s\S]*?<\/div>/g, '').replace(/J’essaie avec la bande/g, 'J’essaie').replace(/, avec toute la bande,/g, ',')
    .replace(/toute la bande/g, 'le vrai tempo').replace(/Basile joue/g, 'Médi joue').replace(/Boum compte/g, 'Médi compte')
    .replace(/quel accord joue la bande/g, 'quel accord joue Médi').replace(/Retour à la répét’/g, 'Retour aux déclics');
}
const entBk = (t, back) => `<div class="ent-bk"><button type="button" class="mt-back" onclick="${back || "entGo('home')"}" aria-label="Retour">${ENT_BACK}</button><h1>${t}</h1></div>`;

/* ── l'accueil : Médi et trois cartes vivantes ── */
function entHomeHTML() {
  const D = rpData(), today = new Date().toDateString(), df = D.defi || {}, cur = entCurMur();
  const pend = `<svg class="ent-art" viewBox="0 0 150 150" aria-hidden="true"><g transform="translate(46 22)"><path d="M10 104 L58 104 L46 0 L22 0 Z" class="ent-mbody"/>
    <g class="ent-pend"><line x1="34" y1="86" x2="34" y2="12"/><rect x="27" y="30" width="14" height="12" rx="3"/></g><circle cx="34" cy="86" r="4" class="ent-piv"/></g></svg>
    <span class="ent-beat">${[0, 1, 2, 3].map(d => `<i style="--d:${d}"></i>`).join('')}</span>`;
  const notes = `<svg class="ent-art" viewBox="0 0 150 150" aria-hidden="true">${[34, 74, 114].map(x => `<line class="ent-ln" x1="${x}" y1="10" x2="${x}" y2="112"/>`).join('')}<line class="ent-hit" x1="16" y1="112" x2="134" y2="112"/>
    <rect class="ent-fall" style="--d:0" x="24" y="100" width="20" height="12" rx="5"/><rect class="ent-fall" style="--d:2" x="64" y="100" width="20" height="12" rx="5"/><rect class="ent-fall" style="--d:1" x="104" y="100" width="20" height="12" rx="5"/>
    <text class="ent-parf" x="75" y="138" text-anchor="middle">Parfait</text></svg>`;
  const path = `<svg class="ent-art" viewBox="0 0 150 150" aria-hidden="true"><path class="ent-way" d="M14 128 C40 128 36 98 60 98 S84 70 106 70 S120 40 140 36"/>
    <circle cx="14" cy="128" r="9" class="ent-st d"/><circle cx="60" cy="98" r="9" class="ent-st d"/><circle cx="106" cy="70" r="9" class="ent-st c"/><circle cx="140" cy="36" r="9" class="ent-st"/>
    <g class="ent-hop"><g transform="translate(60 70)"><path class="ent-pin" d="M0 -26 C-9 -26 -14 -19 -14 -12 C-14 -2 0 10 0 10 C0 10 14 -2 14 -12 C14 -19 9 -26 0 -26 Z"/><circle cx="0" cy="-13" r="5" class="ent-pin-o"/></g></g></svg>`;
  const rhn = ENT.rh ? ENT.rh.n : 'Juste le temps';
  const dcMeta = cur ? `${esc(BLOCS[cur.bi].n)} · ${cur.done} sur ${cur.tot}` : 'Tous tes déclics sont passés';
  return `<div class="ent-hi home"><span class="ent-drop">${mediSVG('contente', {size: 58, anim: 'still'})}</span><span class="ent-say">On fait quoi aujourd’hui ?</span>${typeof accPill === 'function' ? accPill() : ''}</div>
    <button type="button" class="ent-card main" onclick="entGo('met')"><span class="t"><b>Le métronome</b><small>Tes rythmes, tes suites d’accords</small><span class="go">${esc(rhn)} · ${rp.bpm}</span></span>${pend}</button>
    <button type="button" class="ent-card" onclick="entGo('jeux')"><span class="t"><b>Les mini-jeux</b><small>Rythme ninja, accords éclair, l’oreille</small><span class="meta">${df.day === today ? `Défi du jour fait · record ${df.best || 0}` : 'Défi du jour : à faire'}</span></span>${notes}</button>
    <button type="button" class="ent-card" onclick="entGo('dc')"><span class="t"><b>Les déclics</b><small>Passer tes murs, pas à pas</small><span class="meta">${dcMeta}</span></span>${path}</button>
    <button type="button" class="ent-lab" onclick="go('labo')">Le labo de tests ›</button>`;
}

/* ── le métronome : le cadran, ton rythme, tes accords ── */
const entRh = () => ENT.rh && ENT.rh.pat ? ENT.rh : null;
const entBeats = () => { const r = entRh(); return r ? RH_BEATS[r.mes] || 4 : 4; };
function entAng(v) { return 180 * (1 - (Math.max(40, Math.min(208, v)) - 40) / 168); }   // 40 bpm à gauche, 208 à droite
function entDialSVG() {
  const cx = 150, cy = 150, r = 120, P = (v, rr) => { const t = entAng(v) * Math.PI / 180; return [cx + rr * Math.cos(t), cy - rr * Math.sin(t)]; };
  const [ex, ey] = P(rp.bpm, r);
  let s = `<path class="ent-arc" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}"/><path class="ent-arc on" id="ent-arc" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
  for (let v = 40; v <= 208; v += 12) { const big = (v - 40) % 48 === 0, [x1, y1] = P(v, r - 22), [x2, y2] = P(v, r - (big ? 34 : 28)); s += `<line class="ent-tick${big ? ' big' : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }
  s += `<g class="ent-needle" id="ent-needle" style="transform:rotate(${90 - entAng(rp.bpm)}deg)"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 4}"/><circle cx="${cx}" cy="${cy - r + 4}" r="7"/></g>`;
  return `<svg class="ent-dsvg" viewBox="0 0 300 160" aria-hidden="true">${s}</svg>`;
}
function entDial() {   // le cadran suit le tempo (− / + / Taper)
  const n = $('ent-needle'), a = $('ent-arc'); if (!n || !a) return;
  n.style.transform = `rotate(${90 - entAng(rp.bpm)}deg)`;
  const t = entAng(rp.bpm) * Math.PI / 180; a.setAttribute('d', `M30 150 A120 120 0 0 1 ${(150 + 120 * Math.cos(t)).toFixed(1)} ${(150 - 120 * Math.sin(t)).toFixed(1)}`);
  const w = $('ent-word'); if (w) w.textContent = entWord(rp.bpm);
}
const entWord = v => v < 66 ? 'Lent' : v < 90 ? 'Tranquille' : v < 120 ? 'Moyen' : v < 150 ? 'Rapide' : 'Très rapide';
const entCells = (pat, n) => `<span class="ent-cells" style="--n:${n}">${rpLine(pat, n).map(v => `<i class="${v ? (v.d === 'X' ? 'x' : v.d === 'U' ? 'u' : 'd') : ''}"></i>`).join('')}</span>`;
function entMetHTML() {
  const r = entRh(), beats = entBeats(), su = ENT.su, live = !!rp.S && !rp.g, L = su ? su.ch : [];
  const rhBox = `<button type="button" class="ent-box" onclick="entSheet('rh')"><small>Rythme</small><b>${esc(r ? r.n : 'Juste le temps')}</b>${r ? entCells(r.pat, beats * 2) : '<span class="ent-dim">le clic seul</span>'}</button>`;
  const suBox = su ? `<button type="button" class="ent-box" onclick="entSheet('su')"><small>Accords</small><b>${esc(su.n)}</b><span class="ent-chs">${su.ch.slice(0, 6).map(c => `<span>${esc(c)}</span>`).join('')}</span></button>`
    : `<button type="button" class="ent-box empty" onclick="entSheet('su')"><small>Accords</small><b>Ajouter une suite</b><span class="ent-dim">sans accords : le tempo seul</span></button>`;
  return `${entBk('Le métronome')}
    <div class="ent-met${live ? ' live' : ''}" id="ent-met">
      <div class="rest ent-dial">${entDialSVG()}<span class="ent-dm ent-drop">${mediSVG('neutre', {size: 70, anim: 'still'})}</span></div>
      <div class="live"><div class="ent-now"><div class="ent-ring"><svg viewBox="0 0 170 170" aria-hidden="true"><circle cx="85" cy="85" r="78" class="bg"/><circle cx="85" cy="85" r="78" class="fg" id="ent-ring"/></svg>
          ${L.length ? `<b id="rp-chord">${esc(L[0])}</b>` : `<b class="bpm">${rp.bpm}</b>`}</div>${L.length > 1 ? `<span class="ent-nx">puis<b id="rp-next">${esc(L[1])}</b></span>` : ''}</div>
        <div class="ent-stage"><span class="floor"></span><span class="ent-mm" id="rp-medi">${mediSVG('contente', {size: 72, anim: 'still', label: 'Médi saute sur les temps'})}</span></div></div>
      <div class="ent-tempo"><button type="button" class="ent-rd" onclick="rpBpm(-2)" aria-label="Moins vite">−</button><div class="ent-bpm"><b id="rp-bpm">${rp.bpm}</b><small>BPM · <span id="ent-word">${entWord(rp.bpm)}</span></small></div><button type="button" class="ent-rd" onclick="rpBpm(2)" aria-label="Plus vite">+</button><button type="button" class="ent-chip" onclick="rpTap()">Taper</button></div>
      ${rpPadsHTML(beats)}
      <div class="rest ent-duo">${rhBox}${suBox}</div>
      ${su && r ? `<button type="button" class="rest ent-chip ent-demo${ENT.demo ? ' on' : ''}" aria-pressed="${ENT.demo}" onclick="ENT.demo=!ENT.demo;entSave();entRender(true)">La guitare de l’app joue avec toi</button>` : ''}
      ${r ? `<div class="live">${rpLaneHTML(rpLine(r.pat, beats * 2), beats)}</div>` : ''}
      <button type="button" class="ent-go" id="rp-play" onclick="entPlay()"></button>
    </div>${ENT.sheet ? entSheetHTML() : ''}`;
}
function entPlay() {
  if (rp.S) { rpStop(); return; }
  const r = entRh(), beats = entBeats(), su = ENT.su;
  rp.band = false; entSave();
  rpPlay({beats, band: false, style: beats === 3 ? 'valse' : 'pop', line: r ? rpLine(r.pat, beats * 2) : null, chords: su ? su.ch : [], demo: !!(ENT.demo && su && r), count: true, say: '',
    onBar: S => entRing(S)});
}
function entRing(S) {   // l'anneau se remplit jusqu'au changement d'accord
  const c = $('ent-ring'); if (!c || !c.animate) return;
  c.getAnimations().forEach(a => a.cancel());
  c.animate([{strokeDashoffset: 490}, {strokeDashoffset: 0}], {duration: S.beats * 60000 / S.bpm, easing: 'linear', fill: 'forwards'});
}

/* ── choisir le rythme / la suite (feuille du bas) ── */
function entSheet(k) { if (rp.S) rpStop(); ENT.sheet = k; entRender(true); }
function entSheetClose() { ENT.sheet = null; entRender(true); }
function entMyRh() {   // les rythmes de tes fiches (une mesure de croches), sans doublon
  const out = [], seen = {};
  sheets.forEach(s => (s.parts || []).forEach(p => {
    if (!p.rhythm || pWay(p) !== 'rh') return;
    const R = rhNorm(p.rhythm); if (!R || R.res !== 8 || !(R.mes === '4/4' || R.mes === '3/4')) return;
    const n = rhPerBar(R.mes, 8), pat = R.cells.slice(0, n).map(c => !c ? '-' : c.d === 'X' ? 'X' : c.a === 0 ? c.d.toLowerCase() : c.d).join('');
    if (!/[DUXdu]/.test(pat)) return;
    const key = R.mes + pat.toUpperCase();
    if (seen[key]) { if (!seen[key].src.includes(s.title)) seen[key].src.push(s.title); return; }
    const known = RHYTHMS.find(x => x.res === 8 && x.mes === R.mes && x.pat.toUpperCase() === pat.toUpperCase());
    seen[key] = {n: known ? known.n : 'Le rythme de ' + (s.title || 'ma fiche'), pat, mes: R.mes, src: [s.title || 'Sans titre']};
    out.push(seen[key]);
  }));
  return out;
}
function entMySu() {   // les suites d'accords de tes fiches (2 à 8 accords)
  const out = [], seen = {};
  sheets.forEach(s => (s.parts || []).forEach(p => {
    const ch = (p.chords || []).map(c => c && c.name).filter(Boolean).filter((c, i, a) => i === 0 || c !== a[i - 1]);
    if (ch.length < 2 || ch.length > 8) return;
    const key = ch.join(' '); if (seen[key]) return; seen[key] = 1;
    out.push({n: `${s.title || 'Ma fiche'} · ${p.name || 'partie'}`, ch});
  }));
  return out.slice(0, 20);
}
function entSheetHTML() {
  const rh = ENT.sheet === 'rh', tab = rh ? ENT.tabR : ENT.tabS;
  const segs = (a, b) => `<div class="ent-seg" role="tablist">${[a, b].map((l, k) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" onclick="ENT.${rh ? 'tabR' : 'tabS'}=${k};entRender(true)">${l}</button>`).join('')}</div>`;
  const play = (fn, on) => `<span class="ent-pl" role="button" tabindex="0" aria-label="Écouter" onclick="event.stopPropagation();${fn}"></span>`;
  let body = '';
  if (rh) {
    const mine = entMyRh(), all = rpRhythms();
    const it = (r, src) => { const on = ENT.rh && ENT.rh.pat === r.pat && ENT.rh.mes === r.mes, beats = RH_BEATS[r.mes] || 4;
      return `<button type="button" class="ent-it${on ? ' on' : ''}" onclick='entPickRh(${JSON.stringify({n: r.n, pat: r.pat, mes: r.mes}).replace(/'/g, '&#39;')})'><span class="t"><b>${esc(r.n)}</b><small>${esc(src)}</small>${entCells(r.pat, beats * 2)}</span>${play(`entPrev('${r.pat}','${r.mes}')`)}</button>`; };
    body = segs('Mes rythmes', `Tous (${all.length})`) + `<div class="ent-list">`
      + `<button type="button" class="ent-it${!ENT.rh ? ' on' : ''}" onclick="entPickRh(null)"><span class="t"><b>Juste le temps</b><small>le clic seul, pour caler ton tempo</small></span></button>`
      + (tab === 0 ? (mine.length ? mine.map(r => it(r, r.src.slice(0, 2).join(' · '))).join('') : `<p class="ent-empty">${mediSVG('curieuse', {size: 40, anim: 'still'})}<span>Pas encore de rythme dans tes fiches. Prends-en un dans « Tous ».</span></p>`)
        : all.map(r => it(r, r.mes + (r.niv > 1 ? ' · niveau ' + r.niv : ''))).join('')) + '</div>';
  } else {
    const mine = entMySu(), progs = FEEL_PROGS.filter(p => p.amb === ENT.amb && p.ch.length <= 8);
    const it = (s, sub) => { const on = ENT.su && ENT.su.ch.join(' ') === s.ch.join(' ');
      return `<button type="button" class="ent-it${on ? ' on' : ''}" onclick='entPickSu(${JSON.stringify({n: s.n, ch: s.ch}).replace(/'/g, '&#39;')})'><span class="t"><b>${esc(s.n)}</b><span class="ent-chs">${s.ch.map(c => `<span>${esc(c)}</span>`).join('')}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`; };
    body = segs('Mes suites', 'Toutes') + (tab === 1 ? `<div class="ent-amb">${AMBIANCES.map(a => `<button type="button" class="ent-chip${ENT.amb === a.id ? ' on' : ''}" onclick="ENT.amb='${a.id}';entRender(true)">${esc(a.n)}</button>`).join('')}</div>` : '')
      + `<div class="ent-list"><button type="button" class="ent-it${!ENT.su ? ' on' : ''}" onclick="entPickSu(null)"><span class="t"><b>Aucune</b><small>le tempo et ton rythme, sans accords</small></span></button>`
      + (tab === 0 ? (mine.length ? mine.map(s => it(s)).join('') : `<p class="ent-empty">${mediSVG('curieuse', {size: 40, anim: 'still'})}<span>Pas encore de suite dans tes fiches. Prends-en une dans « Toutes ».</span></p>`)
        : progs.map(p => it({n: p.n, ch: p.ch}, p.ex ? 'On l’entend dans ' + p.ex[0] : 'niveau ' + p.niv)).join('')) + '</div>';
  }
  return `<div class="ent-ov" onclick="if(event.target===this)entSheetClose()"><div class="ent-sh" role="dialog" aria-label="${rh ? 'Le rythme' : 'Les accords'}"><span class="ent-grab"></span>
    <div class="ent-shh"><h2>${rh ? 'Le rythme' : 'Les accords'}</h2><button type="button" class="ent-x" onclick="entSheetClose()" aria-label="Fermer">×</button></div>${body}</div></div>`;
}
function entPickRh(r) { rpStop(); ENT.rh = r; ENT.sheet = null; entSave(); entRender(true); }
function entPickSu(s) { rpStop(); ENT.su = s; ENT.sheet = null; entSave(); entRender(true); }
function entPrev(pat, mes) {   // écouter un rythme : deux mesures, la guitare de l'app sur G
  if (rp.S) { rpStop(); return; }
  const beats = RH_BEATS[mes] || 4;
  rpPlay({beats, band: false, style: beats === 3 ? 'valse' : 'pop', line: rpLine(pat, beats * 2), chords: ['G'], demo: true, count: false, bars: 2, say: ''});
}

/* ── les mini-jeux ── */
function entJeuxHTML() {
  const D = rpData(), today = new Date().toDateString(), df = D.defi || {}, B = D.best || {};
  const rec = (k, f) => B[k] ? f(B[k]) : 'Pas encore joué';
  const ninja = `<svg class="ent-gart" viewBox="0 0 130 112" aria-hidden="true">${[28, 65, 102].map(x => `<line class="ent-ln" x1="${x}" y1="6" x2="${x}" y2="88"/>`).join('')}<line class="ent-hit" x1="12" y1="88" x2="118" y2="88"/>
    <rect class="ent-fall" style="--d:0" x="19" y="76" width="18" height="11" rx="5"/><rect class="ent-fall" style="--d:2" x="56" y="76" width="18" height="11" rx="5"/><rect class="ent-fall" style="--d:1" x="93" y="76" width="18" height="11" rx="5"/>
    <text class="ent-parf" x="65" y="108" text-anchor="middle">Parfait</text></svg>`;
  const eclair = `<svg class="ent-gart" viewBox="0 0 130 112" aria-hidden="true"><rect x="22" y="26" width="64" height="60" rx="16" class="ent-tile"/><text class="ent-c1" x="54" y="68" text-anchor="middle">G</text><text class="ent-c2" x="54" y="68" text-anchor="middle">C</text>
    <path class="ent-bolt" d="M104 14 L88 42 H100 L94 66 L114 34 H102 Z"/></svg>`;
  const oreille = `<svg class="ent-gart" viewBox="0 0 130 112" aria-hidden="true">${[0, 1, 2].map(d => `<circle class="ent-wave" style="--d:${d}" cx="62" cy="58" r="${22 + d * 14}"/>`).join('')}<circle cx="62" cy="58" r="20" class="ent-tile"/><text class="ent-q" x="62" y="68" text-anchor="middle">?</text></svg>`;
  const clock = `<svg class="ent-clock" viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="37" r="27" class="f"/><rect x="29" y="2" width="12" height="7" rx="2" class="f"/><g class="ent-hand"><line x1="35" y1="37" x2="35" y2="18"/></g><circle cx="35" cy="37" r="4" class="p"/></svg>`;
  const lv = ENT.lvl;
  return `${entBk('Les mini-jeux')}
    <button type="button" class="ent-defi" onclick="rpGameStart('eclair',{lvl:${lv + 1},defi:true})"><span class="t"><small>DÉFI DU JOUR</small><b>Un max d’accords en 30 s</b><em>${df.day === today ? 'Fait aujourd’hui · ' : ''}Ton record : ${df.best || 0}</em></span>${clock}</button>
    <div class="ent-lvl" role="radiogroup" aria-label="Niveau">${['Facile', 'Moyen', 'Costaud'].map((l, k) => `<button type="button" role="radio" aria-checked="${lv === k + 1}" class="ent-chip${lv === k + 1 ? ' on' : ''}" onclick="ENT.lvl=${k + 1};entSave();entRender(true)">${l}</button>`).join('')}</div>
    <button type="button" class="ent-game" onclick="rpGameStart('ninja',{lvl:${lv}})"><span class="t"><b>Rythme ninja</b><small>Tape pile sur les coups</small><span class="meta">${rec('ninja', v => `Record : ${v} parfaits`)}</span></span>${ninja}</button>
    <button type="button" class="ent-game" onclick="rpGameStart('eclair',{lvl:${lv}})"><span class="t"><b>Accords éclair</b><small>Change d’accord pile sur le 1</small><span class="meta">${rec('eclair', v => `Record : ${v} accords`)}</span></span>${eclair}</button>
    <button type="button" class="ent-game" onclick="rpGameStart('oreille',{lvl:${lv}})"><span class="t"><b>L’oreille</b><small>Quel accord joue Médi ?</small><span class="meta">${rec('oreille', v => `Record : ${v} bonnes réponses`)}</span></span>${oreille}</button>`;
}

/* ── les déclics : le chemin des murs ── */
function entMurs() {   // les murs (BLOCS) et leurs déclics en rythme
  const dcs = rpDeclics(), D = rpData().dc || {};
  return BLOCS.map((b, bi) => { const L = dcs.filter(d => d.bi === bi); return {b, bi, L, done: L.filter(d => D[d.k]).length, tot: L.length}; });
}
function entCurMur() { const M = entMurs().find(m => m.tot && m.done < m.tot); return M || null; }
function entDcHTML() {
  const M = entMurs(), cur = M.find(m => m.tot && m.done < m.tot), D = rpData().dc || {};
  const next = cur ? cur.L.find(d => !D[d.k]) : null, left = cur ? cur.tot - cur.done : 0;
  const say = cur ? `Ton mur du moment : ${esc(cur.b.n.toLowerCase())}. ${left > 1 ? `Encore ${left} déclics` : 'Encore un déclic'}, et il tombe.` : 'Tous tes déclics sont passés. Les prochains arrivent bientôt.';
  const st = M.slice(0, 5), pos = [[24, 118], [92, 72], [160, 100], [226, 58], [288, 30]];
  let map = `<path class="ent-way" d="M24 118 C60 118 56 72 92 72 S130 104 160 100 S196 54 226 58 S262 30 288 30"/>`;
  st.forEach((m, k) => { const [x, y] = pos[k], c = cur && m.bi === cur.bi, d = m.tot && m.done >= m.tot;
    map += `<circle cx="${x}" cy="${y}" r="${c ? 13 : 11}" class="ent-st${d ? ' d' : c ? ' c' : ''}"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="ent-stn${d || c ? ' on' : ''}">${k + 1}</text>`; });
  if (cur && cur.bi < 5) { const [x, y] = pos[cur.bi];
    map += `<g class="ent-pinin"><g transform="translate(${x} ${y - 22})"><path class="ent-pin" d="M0 -20 C-9 -20 -13 -13 -13 -7 C-13 3 0 14 0 14 C0 14 13 3 13 -7 C13 -13 9 -20 0 -20 Z"/><circle cx="0" cy="-8" r="5" class="ent-pin-o"/></g></g>
      <text x="${x < 90 ? 10 : x > 230 ? 302 : x}" y="${y + 30}" text-anchor="${x < 90 ? 'start' : x > 230 ? 'end' : 'middle'}" class="ent-stl">${esc(cur.b.n)}</text>`; }
  const ring = v => `<svg class="ent-rg" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14" class="bg"/>${v ? `<circle cx="17" cy="17" r="14" class="fg" style="stroke-dasharray:${(88 * v).toFixed(1)} 88"/>` : ''}</svg>`;
  const list = M.map(m => { const open = ENT.mur === m.bi;
    return `<div class="ent-mur${open ? ' open' : ''}"><button type="button" class="ent-mh" aria-expanded="${open}" onclick="${m.tot ? `ENT.mur=ENT.mur===${m.bi}?null:${m.bi};entRender(true)` : `toast('Les déclics de ce mur arrivent bientôt.')`}">${ring(m.tot ? m.done / m.tot : 0)}
      <span class="t"><b>${esc(m.b.mur)}</b><small>${esc(m.b.n)} · ${m.tot ? `${m.done} sur ${m.tot} déclic${m.tot > 1 ? 's' : ''}` : 'bientôt'}</small></span>${m.tot ? '<span class="ent-chev"></span>' : ''}</button>
      ${open ? `<div class="ent-dcs">${m.L.map(d => `<button type="button" class="ent-dc${D[d.k] ? ' done' : ''}" onclick="rpGo('dc','${d.k}')"><span class="ck">${D[d.k] ? '<svg viewBox="0 0 12 10" aria-hidden="true"><path d="M1.5 5 L4.5 8 L10.5 2"/></svg>' : ''}</span><b>${esc(d.t)}</b></button>`).join('')}</div>` : ''}</div>`; }).join('');
  return `${entBk('Les déclics')}
    <div class="ent-hi"><span class="ent-drop">${mediSVG('curieuse', {size: 54, anim: 'still'})}</span><span class="ent-say">${say}</span></div>
    <div class="ent-map"><svg viewBox="0 0 312 150" aria-label="Le chemin des murs">${map}</svg></div>
    ${next ? `<button type="button" class="ent-resume" onclick="rpGo('dc','${next.k}')"><span class="t"><small>REPRENDRE</small><b>${esc(next.t)}</b></span><span class="p"></span></button>` : ''}
    <div class="ent-murs">${list}</div>
    <div class="ent-more"><button type="button" onclick="rccStop();feelStop();exoCur=null;exoMode='rhy';rcz.cur=null;go('exo');exoRender()"><b>Les rythmes en 12 étapes</b><small>un rythme après l’autre</small></button>
      <button type="button" onclick="go('blocs')"><b>Les vidéos des murs</b><small>toutes les explications</small></button></div>`;
}

/* ── branchements ── */
(function entInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const lab = $('v-labo'); if (!lab) return;
  const v = document.createElement('div'); v.className = 'view'; v.id = 'v-ent';
  v.innerHTML = '<div class="wrap-narrow lab ent" id="ent-body"></div>'; lab.parentNode.insertBefore(v, lab);
  SPACE_OF.ent = 'train'; SPACE_OF.labo = 'train'; VIEW_TITLE.ent = 'S’entraîner';   // 02/12 : le Labo s'ouvre depuis S'entraîner, c'est cet onglet qui s'allume (plus Profil)
  if (!NAV_KEEP.includes('ent')) NAV_KEEP.push('ent');
  if (ENT.bpm) rp.bpm = ENT.bpm;
  goTrain = function () { if (curView === 'ent') { entGo('home'); return; } go('ent'); };
  const _go = go; go = function (w) { const r = _go.apply(this, arguments); if (w === 'ent' && curView === 'ent') { rp.band = false; rp.view = 'home'; rp.g = null; ENT.view = 'home'; ENT.sheet = null; ENT.anim = true; entRender(); } return r; };
  const _sub = renderSubnav; renderSubnav = function (w) { if (w === 'ent') { curView = w; document.querySelectorAll('.subnav,.tr-head').forEach(e => e.remove()); return; } return _sub.apply(this, arguments); };
  const _rr = rpRender; rpRender = function (keep) { if (entOn()) return entRender(keep); return _rr.apply(this, arguments); };
  const _room = rpRoomHTML; rpRoomHTML = function (o) { if (!entOn()) return _room.apply(this, arguments); return _room(Object.assign({}, o, {solo: true})).replace(/<span class="rp-pause">[^<]*<\/span>/, ''); };
  const _pp = rpPaintPlay; rpPaintPlay = function () { _pp.apply(this, arguments); const m = $('ent-met'); if (m) m.classList.toggle('live', !!rp.S && !rp.g); };
  const _vis = rpVis; rpVis = function (S, i, b) { _vis.apply(this, arguments); if (entOn() && b < 0 && i === 0) { const c = $('rp-chord'); if (c) c.textContent = (S.chords || [])[0] || ''; } };
  const _bpm = rpBpm; rpBpm = function () { _bpm.apply(this, arguments); if (entOn()) { entDial(); entSave(); } };
  const _ge = rpGameEnd; rpGameEnd = function () { const g = rp.g; _ge.apply(this, arguments); if (!g) return;
    const sc = g.type === 'ninja' ? (g.per || 0) : (g.ok || 0); rpSave(d => { d.best = d.best || {}; d.best[g.type] = Math.max(d.best[g.type] || 0, sc); }); };
  const _nct = navCloseTop; navCloseTop = function () {   // retour : la feuille, puis le jeu / le déclic, puis l'accueil de S'entraîner
    if (entOn()) {
      if (ENT.sheet) { entSheetClose(); return true; }
      if (rp.view !== 'home') { rpGo('home'); return true; }
      if (ENT.view !== 'home') { entGo('home'); return true; }
    }
    return _nct.apply(this, arguments);
  };
})();
