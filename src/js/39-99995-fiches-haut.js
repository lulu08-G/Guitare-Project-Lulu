/* ═══════ DÉCOUVRIR ET MES FICHES : LE HAUT, LA LISTE, LE CARNET (bêta, 03/12, demandes de Lucas) ═══════
   - En haut de Découvrir et de Mes fiches, la même chose : deux pastilles, l'accordeur et le métronome (les logos de l'appli),
     plus de son ni de ⋯ (sauvegarder / restaurer restent dans les réglages du Profil).
   - Mes fiches : plus de ⋯ sur chaque fiche ; une croix au bout pour la supprimer (Médi demande d'abord) ;
     toucher la pochette = changer la pochette.
   - À droite de l'encart de Médi : « Mon carnet » : on coche plusieurs morceaux, puis le carnet en images ou en PDF
     (comme la feuille Partager de la fiche). */
const fhOn = () => typeof fsBeta === 'function' && fsBeta();
const FH_TUN = `<span class="acc-w"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="acc-arc" d="M4 17.5 A8 8 0 0 1 20 17.5"/><path class="acc-tk" d="M12 3.6v2.6"/><g class="acc-n"><path transform="translate(7.3 9.4) scale(.047)" d="${FS_BODY}"/></g></svg></span>`;
const FH_MET = () => `<svg class="cof-met" viewBox="0 0 24 24" aria-hidden="true">${TBX.train.f}</svg>`;
const fhTools = () => `<span class="fh-tools"><button type="button" class="fh-t" onclick="go('tuner')" aria-label="Accordeur" title="Accordeur">${FH_TUN}</button><button type="button" class="fh-t" onclick="typeof cofMetro==='function'?cofMetro():go('metro')" aria-label="Métronome" title="Métronome">${FH_MET()}</button></span>`;
const FH_X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>';
const FH_BOOK = '<svg viewBox="0 0 28 28" aria-hidden="true"><path class="pg" d="M6 4.5h13.5a2.5 2.5 0 0 1 2.5 2.5v16.5H8.5A2.5 2.5 0 0 1 6 21z"/><path class="sp" d="M6 21a2.5 2.5 0 0 1 2.5-2.5H22"/><g transform="translate(10.4 7.2) scale(.036)"><path class="pk" d="M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z"/></g></svg>';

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

/* ── Mon carnet : choisir les morceaux, puis en images ou en PDF ── */
const FH = {sel: new Set()};
function fhCarnet() {
  let m = $('fh-pop');
  if (!m) {
    m = document.createElement('div'); m.id = 'fh-pop'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Mon carnet');
    m.addEventListener('click', ev => { if (ev.target === m) fhClose(); });
    document.body.appendChild(m);
  }
  FH.sel = new Set(sheets.filter(s => typeof sheetVisible !== 'function' || sheetVisible(s)).map(s => s.id).filter(id => FH.sel.has(id)));
  fhRender(); m.classList.add('on');
}
function fhClose() { const m = $('fh-pop'); if (m) m.classList.remove('on'); }
function fhRender() {
  const m = $('fh-pop'); if (!m) return;
  const n = FH.sel.size, all = sheets.length && sheets.every(s => FH.sel.has(s.id));
  const opt = (k, b, s, act) => `<button type="button" class="sh-opt${n ? '' : ' off'}" onclick="${act}"${n ? '' : ' disabled'}><span class="sh-k">${shIc(k)}</span><span class="sh-t"><b>${b}</b><small>${s}</small></span><span class="sh-go" aria-hidden="true">›</span></button>`;
  m.innerHTML = `<div class="sh-box fh-box"><div class="ca-grab"></div>
    <div class="fh-hd"><h3>Mon carnet</h3><button type="button" class="fh-all" onclick="fhAll()">${all ? 'Aucun' : 'Tout'}</button></div>
    ${mediBulle('contente', n ? `${n} morceau${n > 1 ? 'x' : ''} dans ton carnet. Tu le veux comment ?` : 'Coche les morceaux à mettre dans ton carnet.', {size: 34, cls: 'fh-say'})}
    <div class="fh-list">${sheets.map(s => `<button type="button" class="fh-it${FH.sel.has(s.id) ? ' on' : ''}" data-id="${s.id}" role="checkbox" aria-checked="${FH.sel.has(s.id)}" onclick="fhTog('${s.id}')">${typeof faCover === 'function' ? faCover(s, 56, 10) : ''}<span class="tx"><b>${esc(s.title)}</b><small>${esc(s.artist && s.artist !== '—' ? s.artist : '')}</small></span><span class="ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></button>`).join('')}</div>
    ${opt('img', 'Le carnet en images', 'Une image par fiche, pour WhatsApp ou une story', 'fhImages()')}
    ${opt('pdf', 'Le carnet en PDF', 'À imprimer, avec un sommaire', 'fhPdf()')}
    <button type="button" class="sh-x" onclick="fhClose()">Fermer</button></div>`;
}
// cocher sans tout redessiner (Lucas, 03/12 : « quand on sélectionne une musique, ça rafraîchit »)
function fhSync() {
  const m = $('fh-pop'); if (!m) return;
  const n = FH.sel.size, all = sheets.length && sheets.every(s => FH.sel.has(s.id));
  m.querySelectorAll('.fh-it').forEach(b => { const on = FH.sel.has(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  const t = m.querySelector('.fh-all'); if (t) t.textContent = all ? 'Aucun' : 'Tout';
  const p = m.querySelector('.fh-say .bulle'); if (p) p.textContent = n ? `${n} morceau${n > 1 ? 'x' : ''} dans ton carnet. Tu le veux comment ?` : 'Coche les morceaux à mettre dans ton carnet.';
  m.querySelectorAll('.fh-box > .sh-opt').forEach(o => { o.classList.toggle('off', !n); o.disabled = !n; });
}
function fhTog(id) { FH.sel.has(id) ? FH.sel.delete(id) : FH.sel.add(id); fhSync(); }
function fhAll() { const all = sheets.every(s => FH.sel.has(s.id)); FH.sel = new Set(all ? [] : sheets.map(s => s.id)); fhSync(); }
const fhList = () => sheets.filter(s => FH.sel.has(s.id));
function fhPdf() { const l = fhList(); if (!l.length) return; fhClose(); selIds = new Set(l.map(s => s.id)); openPrintModal(); }
// en images : on les dessine, on les montre (aperçu), puis « Envoyer » (Lucas, 03/12 : « on n'a pas la prévisu des images »)
async function fhImages() {
  const l = fhList(); if (!l.length) return;
  const box = document.querySelector('#fh-pop .fh-box'); if (!box) return;
  try { await document.fonts.ready; } catch (e) {}
  FH.files = []; FH.urls && FH.urls.forEach(u => URL.revokeObjectURL(u)); FH.urls = [];
  box.classList.add('fh-pv');
  box.innerHTML = `<div class="ca-grab"></div><div class="fh-hd"><h3>Tes images</h3></div>
    ${mediBulle('concentree', l.length > 1 ? `Je dessine tes ${l.length} fiches…` : 'Je dessine ta fiche…', {size: 34, cls: 'fh-say'})}
    <div class="fh-thumbs">${l.map(() => '<span class="fh-th wait"></span>').join('')}</div>
    <button type="button" class="btn btn-primary fh-send" disabled onclick="fhSend()">Envoyer</button>
    <button type="button" class="sh-x" onclick="fhBack()">Retour</button>`;
  const th = box.querySelectorAll('.fh-th');
  for (let k = 0; k < l.length; k++) {
    const c = shDraw(l[k]), b = await new Promise(r => c.toBlob(r, 'image/png'));
    if (!b || !box.isConnected) continue;
    FH.files.push(new File([b], shFile(l[k], 'png'), {type: 'image/png'}));
    const u = URL.createObjectURL(b); FH.urls.push(u);
    th[k].classList.remove('wait'); th[k].innerHTML = `<img src="${u}" alt="${esc(l[k].title)}">`;
  }
  if (!box.isConnected) return;
  const p = box.querySelector('.fh-say .bulle'), s = box.querySelector('.fh-send');
  if (!FH.files.length) { if (p) p.textContent = 'Je n’ai pas réussi à faire les images.'; return; }
  if (p) p.textContent = FH.files.length > 1 ? `Voilà tes ${FH.files.length} images. Glisse pour les voir.` : 'Voilà ton image.';
  if (s) s.disabled = false;
}
function fhBack() { fhRender(); }
async function fhSend() {
  const files = FH.files || []; if (!files.length) return;
  try { if (navigator.canShare && navigator.canShare({files})) { await navigator.share({files, title: 'Mon carnet'}); fhClose(); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  for (const f of files) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); await new Promise(r => setTimeout(r, 250)); }
  fhClose(); toast(files.length > 1 ? 'Les images sont dans tes téléchargements.' : 'L’image est dans tes téléchargements.');
}
function fhNudge() {   // le logo du carnet, à droite de l'encart de Médi (le message « Mon carnet » du carrousel n'est plus utile)
  const nd = document.querySelector('#resume-wrap .fs-nd'); if (!nd || nd.querySelector('.fh-cb')) return;
  const sl = [...nd.querySelectorAll('.fs-sl')], cs = sl.find(x => /startPrintPick/.test(x.innerHTML));
  if (cs && sl.length > 1) { const on = cs.classList.contains('on'); cs.remove(); if (on) { const f = nd.querySelector('.fs-sl'); if (f) { f.classList.add('on'); f.removeAttribute('aria-hidden'); } } }
  nd.insertAdjacentHTML('beforeend', `<button type="button" class="fh-cb" onclick="event.stopPropagation();fhCarnet()" aria-label="Créer mon carnet">${FH_BOOK}<span>Mon carnet</span></button>`);
}

(function fhInit() {
  if (!fhOn()) return;
  document.body.classList.add('fh-on');
  ['#v-home .hm-top', '#v-disc .hm-top'].forEach(q => { const t = document.querySelector(q); if (t && !t.querySelector('.fh-tools')) t.insertAdjacentHTML('beforeend', fhTools()); });
  startPrintPick = fhCarnet;   // « Mon carnet » partout : le nouveau choix des morceaux
  const _rh = renderHome; renderHome = function () { const r = _rh.apply(this, arguments); try { fhDress(); fhNudge(); } catch (e) {} return r; };
  if (typeof fsNudge === 'function') { const _n = fsNudge; fsNudge = function () { const r = _n.apply(this, arguments); try { fhNudge(); } catch (e) {} return r; }; }
})();
