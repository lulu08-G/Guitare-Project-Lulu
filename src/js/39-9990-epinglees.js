/* ═══════ Profil · Épinglées (E2, choix de Lucas 03/12) : seulement avec ?beta ═══════
   Maquette : https://claude.ai/artifact/QDf4PKsDfcwEWJEpnnjJy9 (E2).
   Rien d'épinglé : un bandeau où Médi montre le geste (une fiche glisse dans la place en pointillés).
   Une ou plusieurs épinglées : elles s'alignent à gauche, sans animation.
   Appui long sur une fiche ou une prise : la page s'assombrit, Médi trace des pointillés autour d'« Épinglées », on la lâche dedans.
   Appui long sur une épinglée : on peut la changer de place, ou la lâcher ailleurs pour la retirer.
   Épingles : id de fiche, ou « m:<fiche>:<prise> » pour une prise (dans gms_prof.pins, 4 au plus). */
const PFE_N = 4;
function pfeItem(pin) {
  if (pin.startsWith('m:')) {
    const [, sid, mid] = pin.split(':'), s = sheets.find(x => x.id === sid), m = s && (s.media || []).find(x => x.id === mid);
    return m ? {pin, s, m, t: m.name || (m.kind === 'video' ? 'Ma vidéo' : 'Mon audio')} : null;
  }
  const s = sheets.find(x => x.id === pin); return s ? {pin, s, t: s.title} : null;
}
const pfePins = () => (pfGet().pins || []).map(pfeItem).filter(Boolean);
function pfeThumb(it, z) {
  if (!it.m) return dsPoch(it.s.title, z, 14);
  const v = it.m.kind === 'video';   // une vidéo montre son image (Lucas, 03/12), un audio son micro
  return `<span class="pfe-tk ${v ? 'v' : 'a'}" style="width:${z}px;height:${z}px">${v ? `<video muted playsinline preload="metadata" data-pin="${esc(it.pin)}"></video><span class="pfe-cam">${fpI('cam')}</span>` : fpI('mic')}</span>`;
}
async function pfeHyd(root) {
  for (const v of root.querySelectorAll('.pfe-tk video[data-pin]')) {
    const it = pfeItem(v.dataset.pin); if (!it || !it.m) continue;
    try { const url = await mediaURL(it.m.mediaId); if (url && v.isConnected) v.src = url + '#t=' + (it.m.tt != null ? it.m.tt : (it.m.a || 0) + .1); } catch (e) {}
  }
}
function pfeHTML() {
  const its = pfePins();
  const head = `<div class="ds-sh"><h2>Épinglées</h2><small>appui long pour épingler</small></div>`;
  if (!its.length) return `<section class="ds-sec pfe">${head}<div class="pfe-band"><span class="pfe-slot" aria-hidden="true"><span class="pfe-gh">${moPochMedi((sheets[0] || {}).title || 'Médi', 34, 9)}</span><span class="pfe-fin"></span></span>`
    + `<p><b>Épingle tes fiches</b>Garde le doigt sur une fiche ou une prise, puis glisse-la ici : elle passe en premier.</p><span class="pfe-md">${mediSVG('contente', {size: 42, anim: 'still'})}</span></div></section>`;
  return `<section class="ds-sec pfe">${head}<div class="pfe-row">${its.map(it => `<button type="button" class="pfe-pt" data-pin="${esc(it.pin)}">${pfeThumb(it, 76)}<b>${esc(it.t)}</b></button>`).join('')}</div></section>`;
}
function pfeMount() {
  const body = $('plus-body'); if (!body || body.querySelector('.pfe')) return;
  const old = body.querySelector('.pf-pin4'), sec = old && old.closest('section');
  const html = pfeHTML();
  if (sec) sec.outerHTML = html; else { const ch = body.querySelector('.pf-chips'); if (!ch) return; ch.insertAdjacentHTML('afterend', html); }
  pfeHyd(body.querySelector('.pfe'));
  body.querySelectorAll('.pfe-pt').forEach(b => pfeHold(b, b.dataset.pin, () => { const it = pfeItem(b.dataset.pin); if (!it) return; if (it.m) pfTake(it.s.id, it.m.id, b); else viewSheet(it.s.id); }));
}
// appui long → glisser ; un toucher court garde son action
function pfeHold(el, pin, tap) {
  let t = 0, drag = null, sx = 0, sy = 0, down = false;
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, {passive: false});
  el.addEventListener('pointerdown', e => {
    if (e.button) return; sx = e.clientX; sy = e.clientY; const id = e.pointerId; down = e.pointerType === 'mouse';
    // 21/12 (Lucas : « il faut maintenir vachement longtemps ») : 0,2 s au doigt ; à la souris, glisser suffit
    t = setTimeout(() => { try { el.setPointerCapture(id); } catch (_) {} drag = pfeStart(el, pin, e); }, 200);
  });
  el.addEventListener('pointermove', e => {
    if (!drag && down && e.buttons === 1 && Math.hypot(e.clientX - sx, e.clientY - sy) > 6) { clearTimeout(t); down = false; try { el.setPointerCapture(e.pointerId); } catch (_) {} drag = pfeStart(el, pin, e); }
    if (!drag) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(t); return; }
    e.preventDefault(); drag.move(e);
  });
  const end = e => { clearTimeout(t); down = false; if (drag) { const d = drag; drag = null; el._moved = true; d.end(e); setTimeout(() => { el._moved = false; }, 50); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', () => { clearTimeout(t); if (drag) { drag.end(null); drag = null; } });
  el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (el._moved) return; tap && tap(e); }, true);
}
// 03/12 (Lucas) : pas de cases en haut ; Médi trace des pointillés autour d'« Épinglées » et on lâche directement dedans.
// Le reste de la page s'assombrit ; au-dessus des épinglées, une place en pointillés montre où elle va se poser.
function pfeStart(el, pin, e0) {
  const it = pfeItem(pin), sec = document.querySelector('#plus-body .pfe'); if (!it || !sec) return null;
  vibre([12]);   // (10/12) passe par « Les vibrations »
  const box = sec.querySelector('.pfe-band,.pfe-row'), row = sec.querySelector('.pfe-row');
  const mine = row ? [...row.querySelectorAll('.pfe-pt')].find(b => b.dataset.pin === pin) : null;
  document.body.classList.add('pfe-drag'); sec.classList.add('pfe-dz');
  if (box) box.insertAdjacentHTML('beforeend', `<span class="pfe-fr" aria-hidden="true"></span><span class="pfe-dm" aria-hidden="true">${mediSVG('contente', {size: 30, anim: 'still'})}</span>`);
  const hint = document.createElement('p'); hint.className = 'pfe-hint'; hint.textContent = mine ? 'Change-la de place, ou lâche-la ailleurs pour la retirer.' : 'Lâche-la dans les pointillés.'; sec.appendChild(hint);
  const ph = document.createElement('span'); ph.className = 'pfe-ph';
  const r0 = sec.getBoundingClientRect(); if (r0.top < 60 || r0.bottom > innerHeight - 90) sec.scrollIntoView({behavior: 'smooth', block: 'center'});
  const gh = document.createElement('div'); gh.className = 'pfe-ghost'; gh.innerHTML = pfeThumb(it, 72); document.body.appendChild(gh); pfeHyd(gh);
  el.classList.add('pfe-src');
  let over = false, at = 0;
  const move = e => {
    gh.style.transform = `translate(${e.clientX - 36}px,${e.clientY - 46}px) rotate(-6deg)`;
    const r = sec.getBoundingClientRect(); over = e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
    sec.classList.toggle('over', over);
    if (!row) return;
    if (!over) { ph.remove(); return; }
    const pts = [...row.querySelectorAll('.pfe-pt')].filter(b => b !== mine);
    at = pts.filter(b => { const q = b.getBoundingClientRect(); return e.clientX > q.left + q.width / 2; }).length;
    at = Math.min(at, PFE_N - 1);
    const ref = pts[at]; if (ref) { if (ph.nextSibling !== ref) row.insertBefore(ph, ref); } else if (row.lastChild !== ph) row.appendChild(ph);
  };
  move(e0);
  return {move, end(e) {
    if (e) move(e);
    const P = pfGet(); let pins = (P.pins || []).filter(p => pfeItem(p));
    const i0 = pins.indexOf(pin);
    if (over) { son('epingle'); if (i0 >= 0) pins.splice(i0, 1); pins.splice(Math.min(at, pins.length), 0, pin); pins = pins.slice(0, PFE_N); if (i0 < 0) toast('Épinglée.'); }
    else if (i0 >= 0 && e) { pins.splice(i0, 1); toast('Retirée de tes épinglées.'); }
    P.pins = pins; LS.set('gms_prof', P);
    document.body.classList.remove('pfe-drag'); el.classList.remove('pfe-src'); gh.remove();
    if (curView === 'plus') renderPlus();
  }};
}
{ const _pb = pfBind; pfBind = function () {
  // Mes fiches : un toucher ouvre la fiche, un appui long fait glisser
  document.querySelectorAll('#plus-body .pf-grid:not(.tk) .prf-song').forEach(b => pfeHold(b, b.dataset.id, () => viewSheet(b.dataset.id)));
  // Mes prises : un toucher lit la prise, un appui long fait glisser
  document.querySelectorAll('#plus-body .pf-grid.tk .fp-po').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/pfTake\('([^']+)','([^']+)'/); if (!m) return;
    b.removeAttribute('onclick'); pfeHold(b, 'm:' + m[1] + ':' + m[2], () => pfTake(m[1], m[2], b));
  });
  pfeMount();
}; }
