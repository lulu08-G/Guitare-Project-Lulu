/* ═══════ LABO : « Créer une fiche » en copie de test (bêta, 01/12) ═══════
   Demande de Lucas : une copie de Créer dans le Labo, sans toucher au vrai Créer. Même éditeur, mais en « mode labo » :
   la fiche est gardée à part (localStorage gms_labfiche), jamais dans tes fiches. En plus : les embellissements
   (maquette « chantiers de la fiche » §4 https://claude.ai/artifact/Ee7kghbKMxZ7PGBjkku4or : les classiques de l'accord + « faire le mien »)
   et « Ce qui peut coincer » (claquer les cordes, palm mute, arrêt net, anticipation…), par partie. Tout est rangé dans
   p.emb = [{ci, t, s, a, b, at}] et p.tech = [id], dans la fiche du labo seulement. */
const LBC = {on: false, emb: null, f: null};
const lbcOn = () => curView === 'ed' && !!(draft && draft._lab);
const LBC_KEY = 'gms_labfiche';
const LBC_G = {h: 'Hammer', p: 'Pull', s: 'Glissé', b: 'Tiré', v: 'Vibrato', w: 'Basse qui marche', x: 'Harmonique'};
const LBC_GD = {h: 'Pose le doigt d’un coup sec : la note sonne sans regratter.', p: 'Tire le doigt vers le bas en accrochant la corde : la note d’en dessous sonne.',
  s: 'Garde le doigt appuyé et glisse jusqu’à la case d’arrivée.', b: 'Pousse la corde vers le haut : la note monte.', v: 'Fais trembler le doigt sur la corde, la note ondule.',
  w: 'Les basses montent ou descendent note par note vers l’accord suivant.', x: 'Effleure la corde juste au-dessus de la frette, sans appuyer.'};
const LBC_AT = [['1', 'sur le 1'], ['1et', 'juste après le 1'], ['3', 'sur le 3'], ['fin', 'à la fin de la mesure'], ['tout', 'à chaque fois']];
/* les embellissements classiques des formes ouvertes : [geste, corde (1 = aiguë), départ, arrivée, nom] */
const LBC_CL = {
  D: [['h', 1, 0, 2, 'Dsus2 vers D'], ['p', 1, 3, 2, 'Dsus4 vers D']], Dm: [['h', 1, 0, 1, 'Dsus2 vers Dm'], ['p', 1, 3, 1, 'Dsus4 vers Dm']],
  A: [['h', 2, 0, 2, 'Asus2 vers A'], ['p', 2, 3, 2, 'Asus4 vers A']], Am: [['h', 2, 0, 1, 'Asus2 vers Am'], ['p', 2, 3, 1, 'Asus4 vers Am']],
  E: [['h', 3, 0, 1, 'E5 vers E'], ['p', 3, 2, 1, 'Esus4 vers E']], Em: [['h', 5, 0, 2, 'la basse qui s’allume'], ['h', 4, 0, 2, 'hammer sur la corde de ré']],
  C: [['h', 4, 0, 2, 'le hammer du C'], ['h', 2, 1, 3, 'C vers Cadd9']], G: [['s', 6, 1, 3, 'glissé de basse vers G'], ['h', 5, 0, 2, 'hammer sur la corde de la']]
};
/* ce qui peut coincer dans une fiche : [id, nom, ce que c'est] */
const LBC_TECH = [
  ['chop', 'Claquer les cordes après l’accord', 'La main droite tape les cordes et coupe le son net : un « tchak », souvent sur le 2 et le 4.'],
  ['pm', 'Étouffer avec la paume (palm mute)', 'Le tranchant de la main droite posé sur les cordes près du chevalet : un son sourd et serré.'],
  ['ring', 'Laisser sonner', 'On gratte une fois et on ne touche plus : l’accord résonne jusqu’au suivant.'],
  ['stop', 'Arrêt net', 'Tout s’arrête d’un coup (main gauche relâchée ou main droite à plat), puis ça repart.'],
  ['hold', 'Tenir l’accord (point d’orgue)', 'On garde l’accord plus longtemps que la mesure, souvent à la fin.'],
  ['push', 'L’accord arrive en avance', 'Le changement tombe juste avant le 1 (sur le « et » du 4) : très courant en pop.'],
  ['two', 'Deux accords dans une mesure', 'Un accord sur le 1 et le 2, un autre sur le 3 et le 4.'],
  ['odd', 'Une mesure plus courte ou plus longue', 'Une mesure à 2 ou à 6 temps au milieu d’un morceau en 4.'],
  ['tempo', 'Le tempo change', 'Ça accélère ou ralentit à un endroit précis (refrain, fin).'],
  ['rall', 'Ralentir à la fin', 'Les derniers accords ralentissent avant le dernier coup.'],
  ['bass', 'Basse alternée (le pouce)', 'Le pouce joue la basse, puis une autre basse, entre les coups des autres doigts.'],
  ['pick', 'Aux doigts (picking)', 'Pas de médiator : le pouce et les doigts pincent les cordes.'],
  ['thumb', 'Coup de pouce / slap', 'Le pouce frappe les cordes graves pour faire un coup de batterie.'],
  ['rasg', 'Rasgueado', 'Les doigts se déplient l’un après l’autre sur les cordes : un roulement, flamenco.'],
  ['harm', 'Harmoniques', 'On effleure la corde sur une frette (12, 7, 5) : un son de cloche.'],
  ['riff', 'Un riff ou une intro', 'Une phrase de notes, pas des accords : il faut une tablature.'],
  ['tune', 'Accordage différent', 'Drop D (la 6e corde en ré), open G… les doigtés changent.'],
  ['rep', 'Répéter / reprise', 'Jouer la partie 2 ou 4 fois, ou revenir au début.'],
  ['end', 'Une fin différente', 'La dernière fois, la partie se termine autrement.']
];

/* ── entrer et sortir ── */
function lbcCardHTML() {
  const has = !!LS.get(LBC_KEY, null);
  return `<button type="button" class="lsn-card lbc-card" onclick="lbcStart()"><span class="lsn-ci">${mediSVG('contente', {size: 34, anim: 'still'})}</span><span class="lsn-cc"><small>Nouveau test · Créer une fiche</small><b>Les embellissements</b><small>${has ? 'Ta fiche du labo t’attend' : 'Hammer, glissé, claquer les cordes…'}</small></span><i aria-hidden="true">›</i></button>`;
}
function lbcStart() {
  const lf = LS.get(LBC_KEY, null);
  const mine = sheets.slice(0, 30).map(s => `<button type="button" class="lbc-pick" onclick="lbcFrom('${s.id}')"><b>${esc(s.title)}</b><small>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</small></button>`).join('');
  dpOpen('lbc-start', `<div class="lbc-st"><div class="lbc-hi">${mediSVG('contente', {size: 44, anim: 'still'})}<p>C’est une copie de Créer, juste pour tester. Rien ne touche à tes vraies fiches.</p></div>
    ${lf ? `<button type="button" class="mp-btn or mo-wide" onclick="lbcFrom('lab')">Reprendre « ${esc(lf.title || 'ma fiche du labo')} »</button><button type="button" class="mp-btn dk mo-wide" onclick="lbcView()">Voir ma fiche du labo</button>` : ''}
    <button type="button" class="mp-btn dk mo-wide" onclick="lbcFrom('new')">Partir de zéro</button>
    <b class="lbc-h">Ou partir d’une copie de tes fiches</b><div class="lbc-list">${mine}</div></div>`, 'mp-full');
}
function lbcFrom(k) {
  let d;
  if (k === 'lab') d = clone(LS.get(LBC_KEY, null));
  else if (k === 'new') { d = newSheet_(); d.parts = [newPart('')]; }
  else { const s = sheets.find(x => x.id === k); if (!s) return; d = clone(s); d.parts.forEach(p => { delete p.rec; delete p.recAlt; }); }
  if (!d) return;
  d._lab = 1; if (k !== 'lab') d.id = 'lab-' + uid();
  if (!d.parts || !d.parts.length) d.parts = [newPart('')];
  const o = $('lbc-start'); if (o) o.remove();
  draft = d; LBC.on = true;
  openEditor('Créer une fiche · labo');
  const del = $('ed-del'); if (del) del.style.display = 'none';
  const t = $('ed-title'); if (t && !t.querySelector('.lbc-badge')) t.insertAdjacentHTML('beforeend', ' <span class="lbc-badge">labo</span>');
}

/* ── la zone du labo en bas de chaque partie ── */
const lbcEmbTxt = (e, ch) => `${LBC_G[e.t]}${e.t === 'w' || e.t === 'v' || e.t === 'x' ? '' : ` corde ${e.s} : ${e.a} → ${e.b}`}${ch ? ' · ' + ch : ''}`;
function lbcZone(pi) {
  const p = draft.parts[pi]; p.emb = p.emb || []; p.tech = p.tech || [];
  const embs = p.emb.map((e, k) => `<span class="lbc-tg on">${esc(lbcEmbTxt(e, (p.chords[e.ci] || {}).name))} <small>${esc((LBC_AT.find(a => a[0] === e.at) || [0, ''])[1])}</small><button type="button" onclick="lbcEmbDel(${pi},${k})" aria-label="Retirer">×</button></span>`).join('');
  const techs = LBC_TECH.map(([id, n]) => `<button type="button" class="lbc-tg${p.tech.includes(id) ? ' on' : ''}" onclick="lbcTech(${pi},'${id}')">${n}</button>`).join('');
  const open = LBC.open === pi;
  return `<div class="lbc-z${open ? ' open' : ''}" data-lbc="${pi}">
    <div class="lbc-zh"><span class="lbc-badge">labo</span><b>Embellissements</b></div>
    <div class="lbc-tgs">${embs}<button type="button" class="lbc-tg add" onclick="lbcEmbAsk(${pi})">+ Embellir un accord</button></div>
    <button type="button" class="lbc-zh lbc-tog" onclick="LBC.open=LBC.open===${pi}?null:${pi};renderParts()" aria-expanded="${open}"><b>Ce qui peut coincer</b><small>${p.tech.length ? p.tech.length + ' choisi' + (p.tech.length > 1 ? 's' : '') : 'claquer, étouffer, arrêt net…'}</small><i>${open ? '−' : '+'}</i></button>
    ${open ? `<div class="lbc-tgs">${techs}</div>` : p.tech.length ? `<div class="lbc-tgs">${p.tech.map(id => `<span class="lbc-tg on">${(LBC_TECH.find(t => t[0] === id) || [0, id])[1]}</span>`).join('')}</div>` : ''}
  </div>`;
}
function lbcTech(pi, id) {
  const p = draft.parts[pi], t = LBC_TECH.find(x => x[0] === id); p.tech = p.tech || [];
  const on = !p.tech.includes(id); p.tech = on ? [...p.tech, id] : p.tech.filter(x => x !== id);
  renderParts(); if (on && t) toast(t[2]);
}
function lbcEmbDel(pi, k) { draft.parts[pi].emb.splice(k, 1); renderParts(); }
function lbcEmbAsk(pi) {
  const p = draft.parts[pi];
  if (!p.chords.length) { toast('Ajoute d’abord un accord à cette partie.'); return; }
  if (p.chords.length === 1) { lbcEmb(pi, 0); return; }
  lbcOv(`<h3>Embellir quel accord ?</h3><div class="lbc-chs">${p.chords.map((c, ci) => `<button type="button" onclick="lbcEmb(${pi},${ci})">${esc(c.name || '?')}</button>`).join('')}</div>`);
}

/* ── la feuille « Embellir » : les classiques, puis « faire le mien » ── */
function lbcOv(html) {
  let o = $('lbc-ov'); if (!o) { o = document.createElement('div'); o.id = 'lbc-ov'; o.onclick = e => { if (e.target === o) lbcOvClose(); }; document.body.appendChild(o); }
  o.innerHTML = `<div class="lbc-sh" role="dialog"><span class="lbc-grab"></span><button type="button" class="lbc-x" onclick="lbcOvClose()" aria-label="Fermer">×</button>${html}</div>`;
}
function lbcOvClose() { const o = $('lbc-ov'); if (o) o.remove(); LBC.emb = null; }
function lbcEmb(pi, ci) {
  fpPopClose(true);
  const ch = draft.parts[pi].chords[ci]; if (!ch) return;
  LBC.emb = {pi, ci}; LBC.f = LBC.f || {t: 'h', s: 1, a: 0, b: 2, at: '1et'};
  lbcEmbRender();
}
function lbcEmbRender() {
  const {pi, ci} = LBC.emb, ch = draft.parts[pi].chords[ci], nm = ch.name || '?', base = nm.replace(/\/.*$/, '').replace(/^([A-G][#b]?m?).*$/, '$1'), cl = LBC_CL[nm] || LBC_CL[base] || [], F = LBC.f;
  const cls = cl.length ? cl.map((c, k) => `<div class="lbc-cl"><div><b>${LBC_G[c[0]]} · ${esc(c[4])}</b><small>corde ${c[1]} : ${c[2]} → ${c[3]}</small></div>
      <button type="button" class="lbc-pl" onclick="lbcPlay({t:'${c[0]}',s:${c[1]},a:${c[2]},b:${c[3]}})" aria-label="Écouter">${FB_PLAYO}</button><button type="button" class="mp-btn or" onclick="lbcAdd({t:'${c[0]}',s:${c[1]},a:${c[2]},b:${c[3]},at:'1et'})">Ajouter</button></div>`).join('')
    : `<p class="lbc-dim">Pas de classique tout prêt pour ${esc(nm)} : fais le tien juste en dessous.</p>`;
  const chip = (k, v, l) => `<button type="button" class="lbc-c${F[k] === v ? ' on' : ''}" onclick="LBC.f.${k}=${typeof v === 'string' ? `'${v}'` : v};lbcEmbRender()">${l}</button>`;
  const step = (k, l, mn, mx) => `<div class="lbc-step"><small>${l}</small><button type="button" onclick="LBC.f.${k}=Math.max(${mn},LBC.f.${k}-1);lbcEmbRender()" aria-label="Moins">−</button><b>${F[k]}</b><button type="button" onclick="LBC.f.${k}=Math.min(${mx},LBC.f.${k}+1);lbcEmbRender()" aria-label="Plus">+</button></div>`;
  const needFrets = !'wvx'.includes(F.t);
  lbcOv(`<h3>Embellir le ${esc(nm)}</h3>
    <b class="lbc-h">Les classiques de cet accord</b>${cls}
    <b class="lbc-h">Faire le mien</b>
    <div class="lbc-cs">${Object.keys(LBC_G).map(k => chip('t', k, LBC_G[k])).join('')}</div>
    <p class="lbc-dim">${LBC_GD[F.t]}</p>
    ${needFrets ? `<div class="lbc-steps">${step('s', 'Corde', 1, 6)}${step('a', 'Départ', 0, 15)}${step('b', 'Arrivée', 0, 15)}</div><div class="lbc-neck">${lbcNeck(F)}</div>` : ''}
    <b class="lbc-h">Quand, dans le rythme</b><div class="lbc-cs">${LBC_AT.map(([v, l]) => chip('at', v, l)).join('')}</div>
    <div class="lbc-row"><button type="button" class="mp-btn dk" onclick="lbcPlay(LBC.f)">Écouter</button><button type="button" class="mp-btn or" onclick="lbcAdd(Object.assign({},LBC.f))">Garder</button></div>`);
}
function lbcNeck(F) {   // un bout de manche : la corde, la case de départ (creux) et d'arrivée (orange)
  const n = Math.max(5, Math.max(F.a, F.b) + 1), W = 300, H = 92, x0 = 22, dx = (W - x0 - 8) / n, y = s => 10 + (s - 1) * 14.4;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true"><rect x="${x0 - 4}" y="6" width="4" height="${H - 16}" fill="var(--cream)"/>`;
  for (let k = 1; k <= n; k++) s += `<line x1="${x0 + k * dx}" x2="${x0 + k * dx}" y1="8" y2="${H - 12}" stroke="var(--cream4)"/>`;
  for (let c = 1; c <= 6; c++) s += `<line x1="${x0}" x2="${W - 8}" y1="${y(c)}" y2="${y(c)}" stroke="${c === F.s ? 'var(--gold)' : 'var(--cream3)'}" stroke-width="${c === F.s ? 2.4 : 1.2}" opacity="${c === F.s ? 1 : .6}"/>`;
  const X = f => f === 0 ? x0 - 12 : x0 + (f - .5) * dx;
  s += `<circle cx="${X(F.a)}" cy="${y(F.s)}" r="7" fill="var(--bg)" stroke="var(--gold)" stroke-width="2"/><circle cx="${X(F.b)}" cy="${y(F.s)}" r="8" fill="var(--gold)"/>`;
  s += `<path d="M${X(F.a) + 8} ${y(F.s) - 9} Q${(X(F.a) + X(F.b)) / 2} ${y(F.s) - 24} ${X(F.b) - 6} ${y(F.s) - 10}" fill="none" stroke="var(--gold)" stroke-width="2"/>`;
  return s + `<text x="4" y="${y(F.s) + 4}" font-size="10" font-weight="700" fill="var(--cream3)">${F.s}</text></svg>`;
}
function lbcPlay(e) {   // l'accord, puis le geste joué sur sa corde
  if (!LBC.emb) return;
  const {pi, ci} = LBC.emb, ch = draft.parts[pi].chords[ci], capo = draft.capo || 0, ac = audio();
  if (ac.state === 'suspended') ac.resume();
  const t = ac.currentTime + .05; try { strumChord(ch, capo, 'D', t, 1); } catch (er) {}
  const si = 6 - (e.s || 1), t2 = t + .55;
  if (e.t === 'w') { [0, 2, 3].forEach((f, k) => pluck(fretFreq(Math.max(0, si), f, capo), t2 + k * .28, .5, .22)); return; }
  if (e.t === 'v') { for (let k = 0; k < 6; k++) pluck(fretFreq(si, e.b || 0, capo) * (k % 2 ? 1.012 : .992), t2 + k * .09, .25, .1); return; }
  pluck(fretFreq(si, e.a, capo), t2, .35, .22);
  if (e.t === 's') for (let f = e.a + (e.b > e.a ? 1 : -1); f !== e.b; f += e.b > e.a ? 1 : -1) pluck(fretFreq(si, f, capo), t2 + .06 * Math.abs(f - e.a), .1, .06);
  pluck(fretFreq(si, e.t === 'b' ? e.a + 2 : e.b, capo), t2 + (e.t === 's' ? .06 * Math.abs(e.b - e.a) + .04 : .18), .7, e.t === 'p' || e.t === 'h' ? .15 : .2);
}
function lbcAdd(e) {
  const {pi, ci} = LBC.emb, p = draft.parts[pi]; p.emb = p.emb || [];
  p.emb.push(Object.assign({ci}, e)); lbcOvClose(); renderParts();
  toast(`${LBC_G[e.t]} ajouté sur le ${p.chords[ci].name || 'l’accord'}.`);
}

/* ── voir la fiche du labo, comme elle s'afficherait ── */
function lbcView() {
  const d = LS.get(LBC_KEY, null); if (!d) { toast('Pas encore de fiche dans le labo.'); return; }
  const parts = (d.parts || []).map(p => {
    const ems = p.emb || [], te = p.tech || [];
    const chs = (p.chords || []).map((c, ci) => { const e = ems.filter(x => x.ci === ci);
      return `<div class="lbc-vc"><b>${esc(c.name || '?')}</b>${(() => { try { return chordSVG(newChord(c.name), {size: .8}); } catch (er) { return ''; } })()}${e.map(x => `<span class="lbc-mk">${LBC_G[x.t]}</span>`).join('')}</div>`; }).join('');
    return `<div class="lbc-vp"><div class="lbc-vh">${esc(p.name || 'Partie')}</div><div class="lbc-vchs">${chs}</div>
      ${ems.length ? `<div class="lbc-tgs">${ems.map(e => `<span class="lbc-tg on">${esc(lbcEmbTxt(e, (p.chords[e.ci] || {}).name))}</span>`).join('')}</div>` : ''}
      ${te.length ? `<div class="lbc-tgs">${te.map(id => `<span class="lbc-tg">${(LBC_TECH.find(t => t[0] === id) || [0, id])[1]}</span>`).join('')}</div>` : ''}</div>`;
  }).join('');
  const o = $('lbc-start'); if (o) o.remove();
  dpOpen('lbc-view', `<div class="lbc-st"><h2 class="lbc-vt">${esc(d.title || 'Ma fiche du labo')} <span class="lbc-badge">labo</span></h2><small class="lbc-dim">${esc(d.artist && d.artist !== '—' ? d.artist + ' · ' : '')}${d.capo > 0 ? 'capo ' + d.capo : 'sans capo'}</small>${parts}
    <button type="button" class="mp-btn or mo-wide" onclick="dpClose($('lbc-view'));lbcFrom('lab')">La modifier</button></div>`, 'mp-full');
}

/* ── branchements (bêta seulement) ── */
(function lbcInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const _home = rpHomeHTML; rpHomeHTML = function () { const h = _home.apply(this, arguments); return h.replace('<div class="rp-tabs"', lbcCardHTML() + '<div class="rp-tabs"'); };
  const _rp = renderParts; renderParts = function () {
    const r = _rp.apply(this, arguments);
    try { if (lbcOn()) document.querySelectorAll('#parts-ed .part-card').forEach(card => {
      const pi = +card.dataset.i; if (isNaN(pi) || !draft.parts[pi]) return;
      card.insertAdjacentHTML('beforeend', lbcZone(pi));
      (draft.parts[pi].emb || []).forEach(e => { const el = crChEl(pi, e.ci); if (el && !el.querySelector('.lbc-dot')) el.insertAdjacentHTML('beforeend', '<span class="lbc-dot" aria-hidden="true"></span>'); });
    }); } catch (e) {}
    return r;
  };
  const _pop = crChordPop; crChordPop = function (pi, ci) {
    const r = _pop.apply(this, arguments);
    try { if (lbcOn()) { const p = $('fp-pop'); if (p && !p.querySelector('.lbc-embb')) p.insertAdjacentHTML('beforeend', `<button type="button" class="mp-btn or lbc-embb" onclick="lbcEmb(${pi},${ci})">Embellir cet accord</button>`); } } catch (e) {}
    return r;
  };
  const _save = saveSheet; saveSheet = async function () {
    if (!(draft && draft._lab)) return _save.apply(this, arguments);   // une fiche du labo ne va JAMAIS dans tes fiches
    draft.title = ($('f-title').value || '').trim() || 'Ma fiche du labo'; draft.artist = ($('f-artist').value || '').trim();
    LS.set(LBC_KEY, clone(draft)); edSnap = edSnapOf();
    toast('Gardée dans le labo. Tes vraies fiches ne bougent pas.');
    LBC.on = false; go('labo'); setTimeout(lbcView, 350);
  };
  const _go = go; go = function (v) { if (v !== 'ed' && LBC.on) { LBC.on = false; lbcOvClose(); } return _go.apply(this, arguments); };
  const _nct = navCloseTop; navCloseTop = function () { if ($('lbc-ov')) { lbcOvClose(); return true; } return _nct.apply(this, arguments); };
})();
