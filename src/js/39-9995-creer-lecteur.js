/* ═══════ Le rythme d'une partie = le lecteur de la fiche, partout (bêta, 03/12, demande de Lucas) ═══════
   1. Partout : le petit Médi à gauche du lecteur (qui tourne : le son ↔ les flèches) n'apparaît que s'il y a les deux,
      une prise ET un rythme saisi à la main (ou un arpège). Une seule des deux : le lecteur seul, sans Médi à gauche.
   2. Dans Créer : plus de « Prises du rythme · Ma prise » ni de bandeau du rythme : le résultat final, c'est-à-dire
      le lecteur de la fiche. Dessous, l'autre façon en une ligne : « ou le saisir à la main » (s'il y a une prise)
      ou « ou enregistrer mon rythme » (s'il y a un rythme à la main). Toucher les flèches les modifie ; ⋯ = la prise
      (rogner, renommer, supprimer…). Avec les deux, Médi apparaît à gauche et on passe de l'un à l'autre. */
const CRL_MORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';

// 1. le petit Médi à gauche, seulement s'il y a les deux
{ const _w = flrWayHTML; flrWayHTML = function (p, i) {
  const h = _w.apply(this, arguments);
  if (!h || (p.rec && pWay(p) !== 'none')) return h;
  const t = document.createElement('template'); t.innerHTML = h.trim();
  const w = t.content.firstElementChild; if (!w) return h;
  w.classList.add('solo');
  if (!p.rec && pWay(p) === 'rh') w.classList.add('nofr');   // 03/12 (Lucas) : des flèches seules, plus de lecteur autour
  const tg = w.querySelector(':scope > .flr-tg'); if (tg) tg.remove();
  if (p.rec) { w.dataset.m = 'snd'; if (typeof FLR !== 'undefined') FLR.lire[i] = false; }
  return w.outerHTML;
}; }

// 2. dans Créer : le lecteur à la place des prises et du bandeau
function crlDecorate() {
  if (typeof cgOn !== 'function' || !cgOn()) return;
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
    // R2 (Lucas, 11/12) : refaire son rythme sans passer par ⋯, sur la ligne « Rythme » (aucune place en plus)
    if (rec && lbl && !lbl.querySelector('.crl-re')) { lbl.classList.add('crl-rl'); lbl.insertAdjacentHTML('beforeend', `<button type="button" class="crl-re" onclick="event.stopPropagation();fpRec('rh',this,${i})" aria-label="Refaire mon rythme">${FP_RECM}<span>Refaire</span></button>`); }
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
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { crlDecorate(); } catch (e) {} return r; };
  // on entre dans Créer : les lecteurs repartent de zéro (ceux de la fiche ont les mêmes numéros)
  const _oe = openEditor; openEditor = function () { if (typeof FLR !== 'undefined') { try { recStopPlay(); } catch (e) {} FLR.P = {}; FLR.lire = {}; } return _oe.apply(this, arguments); };
})();

/* ── 3. « Paroles, note, tablature » → Médi professeur et « Ajouter une note » (Lucas, 03/12, bêta) ──
   La note de la partie s'écrit là où on la lira : à côté de Médi à lunettes (comme dans la fiche).
   Paroles et tablature ne sont plus proposées ici (rien n'est effacé : une fiche qui en a les garde). */
function crlNote(card, i) {
  const p = draft.parts[i], d = card.querySelector('.pc-more'); if (!p) return;
  const has = !!(p.note || '').trim();
  const html = `<div class="prn${has ? ' on' : ''}" data-i="${i}">${typeof flrLun === 'function' ? flrLun(30) : ''}${has
    ? `<textarea class="prn-t" rows="1" placeholder="x2, plus doux, laisser sonner…" aria-label="La note de la partie">${esc(p.note)}</textarea>`
    : `<button type="button" class="prn-b" onclick="crlNoteOpen(${i},this)">Ajouter une note</button>`}</div>`;
  if (d) d.outerHTML = html; else { const rh = card.querySelector('.cr-rh'); if (!rh) return; rh.insertAdjacentHTML('afterend', html); }
  const t = card.querySelector('.prn-t'); if (t) crlNoteBind(t, i);
}
function crlNoteBind(t, i) {
  const fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  t.addEventListener('input', () => { draft.parts[i].note = t.value; fit(); });
  t.addEventListener('blur', () => { if (!t.value.trim()) { draft.parts[i].note = ''; renderParts(); } });
  requestAnimationFrame(fit);
}
function crlNoteOpen(i, b) {
  const box = b.closest('.prn'); box.classList.add('on');
  b.outerHTML = '<textarea class="prn-t" rows="1" placeholder="x2, plus doux, laisser sonner…" aria-label="La note de la partie"></textarea>';
  const t = box.querySelector('.prn-t'); crlNoteBind(t, i); t.focus();
}
{ const _rp = renderParts; renderParts = function () {
  const r = _rp.apply(this, arguments);
  try { if (typeof cgOn === 'function' && cgOn()) document.querySelectorAll('#parts-ed .part-card').forEach(card => { if (!draft.parts[+card.dataset.i] || draft.parts[+card.dataset.i].collapsed || card.querySelector('.prn')) return; crlNote(card, +card.dataset.i); }); } catch (e) {}
  return r;
}; }
