/* ═══════ La fête d'un défi réussi, refaite (bêta, 02/12, retour vocal n° 3) ═══════
   Maquette validée par Lucas : B1 refait (« B1b ») sur https://claude.ai/artifact/UEuEy4LsXCygt5VWxYuaTZ
   Plus de confettis : le badge tombe en tournant et rebondit, trois cercles partent, des rayons pâles tournent derrière,
   le badge flotte avec un reflet, quelques étoiles scintillent ; le chiffre défile, les points de niveau et la barre se remplissent ;
   ton Médi arrive, saute deux fois, puis sa bulle ; « Super ! » (ou « Le mettre » s'il y a une pièce à gagner) et « Voir tous mes défis ».
   Remplace dfCheck (39-9973) : même logique de « déjà vu », seul le dessin change. */
(function dffInit() {
  if (!(typeof mpOn === 'function' && mpOn()) || typeof dfCheck !== 'function') return;
  const R = (n, w) => Array.from({length: n}, (_, k) => { const a = k * 360 / n, p = d => [150 + 160 * Math.cos((a + d) * Math.PI / 180), 150 + 160 * Math.sin((a + d) * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
    return `<path d="M150 150 L${p(-w)} L${p(w)} Z"/>`; }).join('');
  const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0C11 7 13 9 20 10C13 11 11 13 10 20C9 13 7 11 0 10C7 9 9 7 10 0Z"/></svg>';
  const STARS = [[40, 40, 16, 0], [250, 30, 12, .7], [268, 170, 18, 1.3], [28, 190, 12, 1.9], [150, 4, 10, 2.4], [210, 220, 10, .4]]
    .map(([x, y, s, d]) => `<i class="dff-tw" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-delay:${d}s">${STAR}</i>`).join('');
  const FLAME = `<svg viewBox="0 0 24 24" aria-hidden="true">${typeof DF_IC !== 'undefined' && DF_IC.fire || ''}</svg>`;
  dfCheck = function () {
    if (!mpOn() || !mpGet()) return;
    const s = dfSt(), cur = {}; DF.forEach(d => cur[d.k] = dfTier(d));
    s.seen = s.seen || {};
    if (!DF._sync) { DF._sync = true; DF.forEach(d => { if (d.k !== 'jours') s.seen[d.k] = Math.max(s.seen[d.k] || 0, cur[d.k]); }); dfSave(s); }
    const d = DF.find(x => cur[x.k] > (s.seen[x.k] || 0)); if (!d || document.querySelector('.dp-ov')) return;
    const t = cur[d.k], rw = d.rw[t - 1]; s.seen[d.k] = t; dfSave(s);
    const piece = rw && rw[1] ? (['or', 'neon', 'holo', 'nuit'].includes(rw[1]) ? {mat: rw[1]} : rw[1] === 'et' ? {eye: 'et'} : {[MP_HATS.some(h => h[1] === rw[1]) ? 'hat' : MP_OUTS.some(h => h[1] === rw[1]) ? 'out' : 'acc']: rw[1]}) : {};
    const say = rw ? `${rw[0]} : c’est à toi. Tu le mets tout de suite ?` : t === 1 ? 'Un badge de plus dans ton carnet. Il y reste pour de bon.' : 'Un niveau de plus. Ça se voit que tu joues.';
    const was = t > 1 ? d.t[t - 2] : 0, now = d.t[t - 1], v = dfVal(d.k), nxt = t < 3 ? d.t[t] : null;
    const pc = nxt ? Math.max(4, Math.min(100, Math.round((v - now) / (nxt - now) * 100))) : 100;
    const pips = [0, 1, 2].map(i => `<span>${i < t ? `<i class="${i === t - 1 ? 'nw' : ''}" style="background:${d.col}"></i>` : ''}</span>`).join('');
    const o = dpOpen('df-win', `<div class="dff" style="--c:${d.col}">
      <p class="dff-k">Défi réussi</p>
      <div class="dff-st"><div class="dff-rays"><div class="dff-br"><svg class="r1" viewBox="0 0 300 300" aria-hidden="true">${R(12, 5)}</svg><svg class="r2" viewBox="0 0 300 300" aria-hidden="true">${R(8, 9)}</svg></div></div>
        <i class="dff-ring"></i><i class="dff-ring b"></i><i class="dff-ring c"></i>${STARS}
        <div class="dff-drop"><div class="dff-fl"><div class="dff-disc">${dfBadge(d, 150, t)}<i class="dff-sh"></i></div></div></div></div>
      <div class="dff-pips dff-in">${pips}</div>
      <h2 class="dff-t dff-in">${esc(d.n)} : <span class="dff-odo"><span>${was}${esc(d.u)}<br>${now}${esc(d.u)}</span></span></h2>
      <div class="dff-pg dff-in">${nxt ? `<div class="dff-bar"><i style="--w:${pc}%"></i></div><p>${v} sur ${nxt} pour le niveau ${t + 1}</p>` : '<p>Niveau maximum. Chapeau.</p>'}</div>
      <div class="dff-sp"></div>
      <div class="dff-me"><div class="dff-hop"><div class="dff-sw">${mpSVG(mpMe(piece), 70)}</div></div><p class="dff-say">${esc(say)}</p></div>
      ${rw && rw[1] ? `<button type="button" class="dff-go" onclick="dfWear(${JSON.stringify(piece).replace(/"/g, '&quot;')})">Le mettre<i></i></button><button type="button" class="dff-more" onclick="dpClose($('df-win'))">Plus tard</button>`
        : `<button type="button" class="dff-go" onclick="dpClose($('df-win'))">Super !<i></i></button><button type="button" class="dff-more" onclick="dpClose($('df-win'));setTimeout(dfOpen,280)">${FLAME}Voir tous mes défis</button>`}
    </div>`, 'mp-full dff-ov');
    return o;
  };
})();
