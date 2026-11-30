/* ═══════ Les défis (Lucas, 30/11) : seulement avec ?beta. Maquette : https://claude.ai/artifact/BvMXJ6BfUkCyQanXDDouA9 (section 4)
   Tout est compté sur l'appareil (pas encore de comptes) : jours d'affilée, fiches créées, prises, fiches ajoutées depuis Découvrir, j'aime, guitare accordée.
   « Tes fiches dans des carnets » et « Amis » attendent les comptes : affichés, mais en attente. */
const DF_IC = {fire: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2 1.2 3.2 3 3.5 5 .9-.8 1.5-2 1.6-3.3 2.4 1.8 4.4 4.6 4.4 7.6 0 3.6-2.6 6.2-6.5 6.2z"/>', edit: '<path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7z"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>', carnet: '<path d="M6 3.5h11a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H6z"/><path d="M9 3.5v17M5 7.5h2M5 11.5h2M5 15.5h2"/>', plus: '<path d="M12 5v14M5 12h14"/>', heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>', users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0112 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.5 14.2a5 5 0 016 5.3"/>', tune: '<path d="M4 15a8 8 0 0116 0"/><path d="M12 15l3.5-5"/><circle cx="12" cy="15" r="1.4"/>'};
// chaque défi : 3 niveaux, et ce que certains niveaux débloquent (une pièce ou une couleur de Médi : valeur de la pièce)
const DF = [
  {k: 'jours', n: 'Jours d’affilée', ic: 'fire', col: '#ff8a2a', u: ' j', t: [3, 7, 30], rw: [['Étincelles', ''], ['Couronne de flammes', 'flamme'], ['Aura en feu', '']]},
  {k: 'fiches', n: 'Fiches créées', ic: 'edit', col: '#7fe0c0', u: '', t: [1, 10, 50], rw: [null, ['Cape de scène', 'cape'], ['Corps doré', 'or']]},
  {k: 'prises', n: 'Prises enregistrées', ic: 'mic', col: '#8fc8ff', u: '', t: [1, 10, 50], rw: [null, ['Guitare dans le dos', 'guit'], ['Corps néon', 'neon']]},
  {k: 'ajout', n: 'Fiches ajoutées à ton carnet', ic: 'plus', col: '#b9a7ff', u: '', t: [1, 5, 25], rw: [null, null, ['Étoiles dans les yeux', 'et']]},
  {k: 'aime', n: 'J’aime donnés', ic: 'heart', col: '#ff8fc4', u: '', t: [1, 10, 50], rw: [null, null, null]},
  {k: 'acc', n: 'Guitare accordée', ic: 'tune', col: '#a19ca8', u: '', t: [1, 10, 50], rw: [null, null, null]},
  {k: 'gard', n: 'Tes fiches dans des carnets', ic: 'carnet', col: '#ffd84a', u: '', t: [10, 100, 1000], rw: [null, ['Couronne', 'cour'], ['Corps holographique', 'holo']], wait: 1},
  {k: 'amis', n: 'Amis', ic: 'users', col: '#7fe0c0', u: '', t: [1, 5, 20], rw: [null, null, ['Corps nuit étoilée', 'nuit']], wait: 1}
];
const dfToday = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dfSt = () => LS.get('gms_df', {days: [], best: 0, aime: 0, acc: 0, seen: null});
const dfSave = s => LS.set('gms_df', s);
// les jours d'affilée : jusqu'à aujourd'hui (ou hier, tant qu'on n'a pas encore joué aujourd'hui)
function dfStreak() {
  const s = dfSt(), set = new Set(s.days); let d = new Date(), n = 0;
  if (!set.has(dfToday(d))) d.setDate(d.getDate() - 1);
  while (set.has(dfToday(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const dfAura = () => { const n = dfStreak(); return n >= 30 ? 3 : n >= 7 ? 2 : n >= 3 ? 1 : 0; };
const dfFromCat = s => s.fromCat || (typeof CATALOG !== 'undefined' && CATALOG.some(x => x.t.toLowerCase() === (s.title || '').trim().toLowerCase()));
function dfVal(k) {
  const s = dfSt();
  if (k === 'jours') return Math.max(dfStreak(), s.best || 0);
  if (k === 'fiches') return sheets.filter(x => !dfFromCat(x)).length;
  if (k === 'prises') return sheets.reduce((a, x) => a + (x.media || []).length + (x.parts || []).reduce((b, p) => b + (p.rec ? 1 : 0) + (p.recAlt || []).length, 0), 0);
  if (k === 'ajout') return sheets.filter(dfFromCat).length;
  if (k === 'aime') return (LS.get('gms_likes', []) || []).length;
  if (k === 'acc') return s.acc || 0;
  return 0;
}
const dfTier = d => d.wait ? 0 : d.t.filter(x => dfVal(d.k) >= x).length;
// une pièce de Médi : est-elle gagnée ? (les pièces sans défi sont libres)
function dfRewardOf(v) { for (const d of DF) for (let i = 0; i < 3; i++) if (d.rw[i] && d.rw[i][1] === v) return `${d.n.toLowerCase()} : ${d.t[i]}${d.u}`; return null; }
function dfOwns(v) { for (const d of DF) for (let i = 0; i < 3; i++) if (d.rw[i] && d.rw[i][1] === v) return dfTier(d) > i; return true; }
function dfInc(k) { const s = dfSt(); s[k] = (s[k] || 0) + 1; dfSave(s); }
// on note le jour joué (ouvrir l'appli et faire quelque chose : ici, simplement l'ouvrir)
function dfDay() {
  const s = dfSt(), t = dfToday(); if (!s.days.includes(t)) { s.days.push(t); s.days = s.days.slice(-120); }
  dfSave(s); const n = dfStreak(); if (n > (s.best || 0)) { const s2 = dfSt(); s2.best = n; dfSave(s2); }
}

/* ── un badge : un tampon rond, 3 niveaux (trait simple, double trait, plein) ── */
function dfBadge(d, s = 56, tier) {
  const t = tier == null ? dfTier(d) : tier, c = d.col, fmt = n => n >= 1000 ? n / 1000 + ' k' : '' + n, lab = fmt(d.t[Math.max(0, t - 1)]) + d.u;
  const ring = t === 0 ? '<circle cx="29" cy="29" r="26" fill="none" stroke="#4a4650" stroke-width="2" stroke-dasharray="3 3"/>'
    : t === 1 ? `<circle cx="29" cy="29" r="26" fill="none" stroke="${c}" stroke-width="2.6"/>`
    : t === 2 ? `<circle cx="29" cy="29" r="26" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="29" cy="29" r="21.5" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="2 2.4"/>`
    : `<circle cx="29" cy="29" r="27" fill="${c}"/><circle cx="29" cy="29" r="22.5" fill="none" stroke="#121014" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 2.4"/>`;
  const ink = t === 3 ? '#121014' : t === 0 ? '#6f6a76' : c;
  const pips = [0, 1, 2].map(i => `<circle cx="${23 + i * 6}" cy="53.5" r="1.9" fill="${i < t ? c : '#4a4650'}"/>`).join('');
  return `<svg class="df-b" width="${s}" height="${s}" viewBox="0 0 58 58" role="img" aria-label="${esc(d.n)}, niveau ${t} sur 3">${ring}<g transform="translate(19 10) scale(.84)" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${DF_IC[d.ic]}</g><text x="29" y="44" text-anchor="middle" font-size="10.5" font-weight="800" fill="${ink}" font-family="Bricolage Grotesque, Inter, sans-serif">${lab}</text>${t < 3 ? pips : ''}</svg>`;
}
const dfTop = (n = 4) => DF.filter(d => dfTier(d)).sort((a, b) => dfTier(b) - dfTier(a)).slice(0, n);

/* ── « Mes défis » ── */
function dfOpen() {
  const n = dfStreak(), s = dfSt(), set = new Set(s.days), wk = [];
  const d0 = new Date(); const dow = (d0.getDay() + 6) % 7;   // lundi = 0
  for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d0.getDate() - dow + i); wk.push({j: 'LMMJVSD'[i], ok: set.has(dfToday(d)), now: i === dow}); }
  const nx = n < 3 ? 3 - n : n < 7 ? 7 - n : n < 30 ? 30 - n : 0;
  const say = n === 0 ? 'Joue aujourd’hui, et demain encore : à trois jours, ton Médi a ses premières étincelles.' : nx ? `Encore ${nx} jour${nx > 1 ? 's' : ''} et ton Médi passe un cap. Même deux minutes par jour, ça compte.` : 'Trente jours et plus : ton Médi est en feu. Ne lâche rien.';
  const row = d => { const t = dfTier(d), v = dfVal(d.k), from = t ? d.t[t - 1] : 0, nxt = t < 3 ? d.t[t] : null, rw = t < 3 ? d.rw[t] : null;
    const pc = d.wait ? 0 : nxt ? Math.max(4, Math.round((v - from) / (nxt - from) * 100)) : 100;
    const prev = rw && rw[1] ? (['or', 'neon', 'holo', 'nuit'].includes(rw[1]) ? mpMe({mat: rw[1]}) : rw[1] === 'et' ? mpMe({eye: 'et'}) : mpMe({[MP_HATS.some(h => h[1] === rw[1]) ? 'hat' : MP_OUTS.some(h => h[1] === rw[1]) ? 'out' : 'acc']: rw[1]})) : null;
    return `<div class="df-r${d.wait ? ' wait' : ''}">${dfBadge(d, 46)}<div class="t"><b>${d.n}</b><div class="df-bar"><i style="width:${pc}%;background:${d.col}"></i></div><small>${d.wait ? 'Arrive avec les comptes' : nxt ? `${v} / ${nxt}${rw ? ` · débloque <b>${rw[0].toLowerCase()}</b>` : ''}` : 'Fini, bravo'}</small></div>${prev ? mpAvatar(prev, 40) : ''}</div>`; };
  dpOpen('df-ov', `<div class="df-p"><h2>Mes défis</h2>
    <div class="df-strk"><div class="df-sh"><svg viewBox="0 0 24 24" aria-hidden="true">${DF_IC.fire}</svg><div><b>${n} jour${n > 1 ? 's' : ''}</b><small>d’affilée · ton record : ${Math.max(n, s.best || 0)}</small></div></div>
      <div class="df-wk">${wk.map(w => `<span class="${w.ok ? 'ok' : ''}${w.now ? ' now' : ''}"><i></i>${w.j}</span>`).join('')}</div></div>
    ${mediBulle('contente', say, {size: 40})}
    <div class="df-list">${DF.map(row).join('')}</div></div>`, 'mp-full');
}

/* ── un défi réussi : le badge tombe comme un tampon, ton Médi saute avec sa nouvelle pièce ── */
function dfCheck() {
  if (!mpOn() || !mpGet()) return;
  const s = dfSt(), cur = {}; DF.forEach(d => cur[d.k] = dfTier(d));
  // 1re vérification de la session (les fiches viennent d'être chargées) : ce qui a été gagné avant ne fait pas la fête ;
  // seuls les jours d'affilée (gagnés en ouvrant l'appli) peuvent la faire tout de suite
  s.seen = s.seen || {};
  if (!DF._sync) { DF._sync = true; DF.forEach(d => { if (d.k !== 'jours') s.seen[d.k] = Math.max(s.seen[d.k] || 0, cur[d.k]); }); dfSave(s); }
  const d = DF.find(x => cur[x.k] > (s.seen[x.k] || 0)); if (!d || document.querySelector('.dp-ov')) return;
  const t = cur[d.k], rw = d.rw[t - 1]; s.seen[d.k] = t; dfSave(s);
  const piece = rw && rw[1] ? (['or', 'neon', 'holo', 'nuit'].includes(rw[1]) ? {mat: rw[1]} : rw[1] === 'et' ? {eye: 'et'} : {[MP_HATS.some(h => h[1] === rw[1]) ? 'hat' : MP_OUTS.some(h => h[1] === rw[1]) ? 'out' : 'acc']: rw[1]}) : {};
  const say = rw ? `${rw[0]} : c’est à toi. Tu le mets tout de suite ?` : 'Un badge de plus sur ton carnet. Continue comme ça.';
  const o = dpOpen('df-win', `<div class="df-win"><div class="df-slam">${dfBadge(d, 112, t)}</div><b class="df-wt">${d.n} : ${d.t[t - 1]}${d.u}</b>
    <div class="df-wm">${mpSVG(mpMe(piece), 124, {anim: 1})}</div>${mediBulle('contente', say, {size: 40})}
    <div class="mp-row">${rw && rw[1] ? `<button type="button" class="mp-btn dk" onclick="dpClose($('df-win'))">Plus tard</button><button type="button" class="mp-btn or" onclick="dfWear(${JSON.stringify(piece).replace(/"/g, '&quot;')})">Le mettre</button>` : `<button type="button" class="mp-btn or" onclick="dpClose($('df-win'))">Super</button>`}</div></div>`, 'mp-full df-wino');
  return o;
}
function dfWear(p) { LS.set('gms_medi', Object.assign({}, mpGet() || MP_PRE[3], p)); dpClose($('df-win')); toast('Ton Médi le porte.'); if (curView === 'plus') renderPlus(); }

(function dfInit() {
  if (!mpOn()) return;
  dfDay();
  // toute 1re ouverture : les jours d'affilée déjà comptés ne font pas la fête
  { const s = dfSt(); if (!s.seen) { s.seen = {jours: dfTier(DF[0])}; dfSave(s); } }
  // les événements comptés
  if (typeof tnDing === 'function') { const o = tnDing; tnDing = function (fin) { if (fin) dfInc('acc'); return o.apply(this, arguments); }; }
  const g0 = go; go = function (v) { const r = g0.apply(this, arguments); clearTimeout(go._df); go._df = setTimeout(dfCheck, 700); return r; };
})();
