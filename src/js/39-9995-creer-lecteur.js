/* ═══════ Le rythme d'une partie = le lecteur de la fiche, partout (bêta, 03/12, demande de Lucas) ═══════
   1. Partout : le petit Médi à gauche du lecteur (qui tourne : le son ↔ les flèches) n'apparaît que s'il y a les deux,
      une prise ET un rythme saisi à la main (ou un arpège). Une seule des deux : le lecteur seul, sans Médi à gauche.
   2. Dans Créer : plus de « Prises du rythme · Ma prise » ni de bandeau du rythme : le résultat final, c'est-à-dire
      le lecteur de la fiche. Dessous, l'autre façon en une ligne : « ou le saisir à la main » (s'il y a une prise)
      ou « ou enregistrer mon rythme » (s'il y a un rythme à la main). Toucher les flèches les modifie ; ⋯ = la prise
      (rogner, renommer, supprimer…). Avec les deux, Médi apparaît à gauche et on passe de l'un à l'autre. */
const crlOn = () => typeof fsBeta === 'function' && fsBeta();
const CRL_MORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';

// 1. le petit Médi à gauche, seulement s'il y a les deux
{ const _w = flrWayHTML; flrWayHTML = function (p, i) {
  const h = _w.apply(this, arguments);
  if (!crlOn() || !h || (p.rec && pWay(p) !== 'none')) return h;
  const t = document.createElement('template'); t.innerHTML = h.trim();
  const w = t.content.firstElementChild; if (!w) return h;
  w.classList.add('solo');
  const tg = w.querySelector(':scope > .flr-tg'); if (tg) tg.remove();
  if (p.rec) { w.dataset.m = 'snd'; if (typeof FLR !== 'undefined') FLR.lire[i] = false; }
  return w.outerHTML;
}; }

// 2. dans Créer : le lecteur à la place des prises et du bandeau
function crlDecorate() {
  if (!crlOn() || typeof cgOn !== 'function' || !cgOn()) return;
  const bpm = (draft && draft.bpm) || 90;
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i], rh = card.querySelector('.cr-rh');
    if (!p || !rh || rh.classList.contains('ca') || rh.querySelector('.crl')) return;
    const rec = !!p.rec, hand = pWay(p) === 'rh';
    if (!rec && !hand) return;
    const pl = flrWayHTML(p, i); if (!pl) return;
    const alt = rec && !hand ? `<button type="button" class="crl-l" onclick="weOpen('draft',${i})">ou le saisir à la main</button>`
      : !rec ? `<button type="button" class="crl-l" onclick="fpRec('rh',this,${i})">ou enregistrer mon rythme</button>` : '<span></span>';
    const more = rec ? `<button type="button" class="crl-m" onclick="fpTakePop(${i},'${p.rec.mediaId}',this,event)" aria-label="Ma prise : rogner, renommer, supprimer">${CRL_MORE}</button>` : '';
    const lbl = rh.querySelector('.cr-rl');
    (lbl || rh.firstChild).insertAdjacentHTML(lbl ? 'afterend' : 'beforebegin', `<div class="crl">${pl}<div class="crl-row">${alt}${more}</div></div>`);
    rh.classList.add('crl-on');
    const w = rh.querySelector('.crl .flr-way'); if (!w) return;
    w.style.setProperty('--dz', (120 / bpm).toFixed(3) + 's');
    // toucher les flèches : les modifier
    const st = w.querySelector('.flr-st'); if (st && hand) { st.setAttribute('role', 'button'); st.setAttribute('aria-label', 'Modifier le rythme'); st.onclick = e => { if (w.dataset.m === 'arw') { e.stopPropagation(); weOpen('draft', i); } }; }
    if (rec) recBuffer(p.rec.mediaId).then(buf => {
      if (!buf || !w.isConnected) return;
      const c = w.querySelector('.flr-cols'); if (c) c.innerHTML = flrCols(fpPeaks(buf, p.rec.start || 0, Math.min(p.rec.end || buf.duration, buf.duration), FLR_N));
      flrPaint(i);
    }).catch(() => {});
  });
}
(function crlInit() {
  if (!crlOn()) return;
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { crlDecorate(); } catch (e) {} return r; };
  // on entre dans Créer : les lecteurs repartent de zéro (ceux de la fiche ont les mêmes numéros)
  const _oe = openEditor; openEditor = function () { if (typeof FLR !== 'undefined') { try { recStopPlay(); } catch (e) {} FLR.P = {}; FLR.lire = {}; } return _oe.apply(this, arguments); };
})();
