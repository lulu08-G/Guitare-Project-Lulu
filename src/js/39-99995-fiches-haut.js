/* ═══════ DÉCOUVRIR ET MES FICHES : LE HAUT, LA LISTE, LE CARNET (bêta, 03/12, demandes de Lucas) ═══════
   - En haut de Découvrir et de Mes fiches, la même chose : deux pastilles, l'accordeur et le métronome (les logos de l'appli),
     plus de son ni de ⋯ (sauvegarder / restaurer restent dans les réglages du Profil).
   - Mes fiches : plus de ⋯ sur chaque fiche ; une croix au bout pour la supprimer (Médi demande d'abord) ;
     toucher la pochette = changer la pochette.
   - À droite de l'encart de Médi : « Mon carnet » : on coche plusieurs morceaux, puis le carnet en PDF (feuilles ou livret, 08/12)
     (comme la feuille Partager de la fiche). */
const FH_TUN = `<span class="acc-w"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="acc-arc" d="M4 17.5 A8 8 0 0 1 20 17.5"/><path class="acc-tk" d="M12 3.6v2.6"/><g class="acc-n"><path transform="translate(7.3 9.4) scale(.047)" d="${FS_BODY}"/></g></svg></span>`;
const FH_MET = () => COF_MET();
const fhTools = () => `<span class="fh-tools"><button type="button" class="fh-t" onclick="go('tuner')" aria-label="Accordeur" title="Accordeur">${FH_TUN}<span class="fh-tx">Accordeur</span></button><button type="button" class="fh-t" onclick="typeof cofMetro==='function'?cofMetro():go('metro')" aria-label="Métronome" title="Métronome">${FH_MET()}<span class="fh-tx">Métronome</span></button></span>`;
const FH_X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>';

/* ── la liste : la croix, la pochette ── */
function fhDress() {
  document.querySelectorAll('#v-home .card[data-id]').forEach(card => {
    const id = card.dataset.id, row = card.querySelector('.card-row'); if (!row || selMode) return;
    if (!row.querySelector('.fh-del')) row.insertAdjacentHTML('beforeend', `<button type="button" class="fh-del" onclick="event.stopPropagation();fhDelAsk('${id}')" aria-label="Supprimer la fiche">${FH_X}</button>`);
    const t = row.querySelector('.tile'); if (t && !t.dataset.fh) { t.dataset.fh = 1; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Changer la pochette'); t.removeAttribute('aria-hidden'); t.onclick = e => { e.stopPropagation(); faCovOpen(id); }; }
  });
}
function fhDelAsk(id) {
  const s = sheets.find(x => x.id === id); if (!s) return;
  let m = $('fh-ask');
  if (!m) { m = document.createElement('div'); m.id = 'fh-ask'; m.setAttribute('role', 'alertdialog'); m.setAttribute('aria-modal', 'true'); m.addEventListener('click', ev => { if (ev.target === m) fhAskClose(); }); document.body.appendChild(m); }
  m.innerHTML = `<div class="sh-box fh-askb">${mediSVG('curieuse', {size: 60, anim: 'still'})}
    <p class="bulle">Tu veux vraiment supprimer « ${esc(s.title || 'cette fiche')} » ? Tes prises partent avec.</p>
    <div class="fh-btns"><button type="button" class="mp-btn dk" onclick="fhAskClose()">Garder</button><button type="button" class="mp-btn fh-go" onclick="fhDel('${id}')">Supprimer</button></div></div>`;
  m.classList.add('on');
}
function fhAskClose() { const m = $('fh-ask'); if (m) m.classList.remove('on'); }
async function fhDel(id) {
  fhAskClose();
  const c = window.confirm; window.confirm = () => true;   // Médi a déjà demandé
  try { await delSheet(id); } finally { window.confirm = c; }
}

/* ── Mon carnet : choisir les morceaux, puis le PDF (K1, 08/12 : feuilles A4 ou livret à plier) ── */
const FH = {sel: new Set()};
function fhCarnet(one) {   // one : « Ta fiche en PDF » (ck1One)
  CK1.one = one ? 1 : 0;
  let m = $('fh-pop');
  if (!m) {
    m = document.createElement('div'); m.id = 'fh-pop'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Mon carnet');
    m.addEventListener('click', ev => { if (ev.target === m) fhClose(); });
    document.body.appendChild(m);
  }
  const vis = sheets.filter(s => typeof sheetVisible !== 'function' || sheetVisible(s)).map(s => s.id), was = vis.filter(id => FH.sel.has(id));
  FH.sel = new Set(was);   // 08/12 (Lucas) : on commence par choisir ; rien n'est coché d'entrée
  m.classList.add('on'); fhRender();
}
function fhClose() { const m = $('fh-pop'); if (m) m.classList.remove('on'); }
// (la fenêtre elle-même : fhRender, fhSync, fhPdf dans 39-9999992-carnet-k1.js)
function fhTog(id) { FH.sel.has(id) ? FH.sel.delete(id) : FH.sel.add(id); fhSync(); }
function fhAll() { const all = sheets.every(s => FH.sel.has(s.id)); FH.sel = new Set(all ? [] : sheets.map(s => s.id)); fhSync(); }
const fhList = () => sheets.filter(s => FH.sel.has(s.id));
(function fhInit() {
  document.body.classList.add('fh-on');
  ['#v-home .hm-top', '#v-disc .hm-top'].forEach(q => { const t = document.querySelector(q); if (t && !t.querySelector('.fh-tools')) t.insertAdjacentHTML('beforeend', fhTools()); });
  const _rh = renderHome; renderHome = function () { const r = _rh.apply(this, arguments); try { fhDress(); } catch (e) {} return r; };
})();
