/* ═══════ Profil · Épinglées (E2, choix de Lucas 03/12) : seulement avec ?beta ═══════
   Maquette : https://claude.ai/artifact/QDf4PKsDfcwEWJEpnnjJy9 (E2).
   Rien d'épinglé : un bandeau où Médi montre le geste (une fiche glisse dans la place en pointillés).
   Une ou plusieurs épinglées : elles s'alignent à gauche, sans animation.
   Appui long sur une fiche ou une prise : la page s'assombrit, les 4 places apparaissent en haut, on y glisse l'élément.
   Appui long sur une épinglée : on peut la changer de place, ou la lâcher ailleurs pour la retirer.
   Épingles : id de fiche, ou « m:<fiche>:<prise> » pour une prise (dans gms_prof.pins, 4 au plus). */
const PFE_N = 4;
const pfeOn = () => typeof fsBeta === 'function' && fsBeta();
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
  return `<span class="pfe-tk ${it.m.kind === 'video' ? 'v' : 'a'}" style="width:${z}px;height:${z}px">${fpI(it.m.kind === 'video' ? 'cam' : 'mic')}</span>`;
}
function pfeHTML() {
  const its = pfePins();
  const head = `<div class="ds-sh"><h2>Épinglées</h2><small>appui long pour épingler</small></div>`;
  if (!its.length) return `<section class="ds-sec pfe">${head}<div class="pfe-band"><span class="pfe-slot" aria-hidden="true"><span class="pfe-gh">${dsPoch((sheets[0] || {}).title || 'Médi', 34, 9)}</span><span class="pfe-fin"></span></span>`
    + `<p><b>Épingle tes fiches</b>Garde le doigt sur une fiche ou une prise, puis glisse-la ici : elle passe en premier.</p><span class="pfe-md">${mediSVG('contente', {size: 42, anim: 'still'})}</span></div></section>`;
  return `<section class="ds-sec pfe">${head}<div class="pfe-row">${its.map(it => `<button type="button" class="pfe-pt" data-pin="${esc(it.pin)}">${pfeThumb(it, 76)}<b>${esc(it.t)}</b></button>`).join('')}</div></section>`;
}
function pfeMount() {
  if (!pfeOn() || curView !== 'plus') return;
  const body = $('plus-body'); if (!body || body.querySelector('.pfe')) return;
  const old = body.querySelector('.pf-pin4'), sec = old && old.closest('section');
  const html = pfeHTML();
  if (sec) sec.outerHTML = html; else { const ch = body.querySelector('.pf-chips'); if (!ch) return; ch.insertAdjacentHTML('afterend', html); }
  body.querySelectorAll('.pfe-pt').forEach(b => pfeHold(b, b.dataset.pin, () => { const it = pfeItem(b.dataset.pin); if (!it) return; if (it.m) pfTake(it.s.id, it.m.id, b); else viewSheet(it.s.id); }));
}
// appui long → glisser ; un toucher court garde son action
function pfeHold(el, pin, tap) {
  let t = 0, drag = null, sx = 0, sy = 0;
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, {passive: false});
  el.addEventListener('pointerdown', e => {
    if (e.button) return; sx = e.clientX; sy = e.clientY; const id = e.pointerId;
    t = setTimeout(() => { try { el.setPointerCapture(id); } catch (_) {} drag = pfeStart(el, pin, e); }, 380);
  });
  el.addEventListener('pointermove', e => {
    if (!drag) { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(t); return; }
    e.preventDefault(); drag.move(e);
  });
  const end = e => { clearTimeout(t); if (drag) { const d = drag; drag = null; el._moved = true; d.end(e); setTimeout(() => { el._moved = false; }, 50); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', () => { clearTimeout(t); if (drag) { drag.end(null); drag = null; } });
  el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (el._moved) return; tap && tap(e); }, true);
}
function pfeStart(el, pin, e0) {
  const its = pfePins(), from = its.findIndex(it => it.pin === pin);
  const it = pfeItem(pin); if (!it) return null;
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
  document.body.classList.add('pfe-drag');
  const ov = document.createElement('div'); ov.className = 'pfe-ov';
  ov.innerHTML = `<div class="pfe-dock"><p>${from >= 0 ? 'Change-la de place, ou lâche-la ailleurs pour la retirer' : 'Lâche-la sur une place'}</p><div class="pfe-sl">${Array.from({length: PFE_N}, (_, i) => {
    const x = its[i]; return `<span class="pfe-s${x ? ' full' : ''}${i === from ? ' me' : ''}" data-i="${i}">${x ? pfeThumb(x, 64) : ''}</span>`; }).join('')}</div></div>`;
  document.body.appendChild(ov);
  const gh = document.createElement('div'); gh.className = 'pfe-ghost'; gh.innerHTML = pfeThumb(it, 72); document.body.appendChild(gh);
  el.classList.add('pfe-src');
  let over = -1;
  const move = e => {
    gh.style.transform = `translate(${e.clientX - 36}px,${e.clientY - 46}px) rotate(-6deg)`;
    over = -1; ov.querySelectorAll('.pfe-s').forEach((s, i) => { const r = s.getBoundingClientRect(); const on = e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24; s.classList.toggle('over', on); if (on) over = i; });
  };
  move(e0); requestAnimationFrame(() => ov.classList.add('on'));
  return {move, end(e) {
    if (e) move(e);
    const P = pfGet(); let pins = (P.pins || []).filter(p => pfeItem(p));
    const i0 = pins.indexOf(pin);
    if (over >= 0) { if (i0 >= 0) pins.splice(i0, 1); pins.splice(Math.min(over, pins.length), 0, pin); pins = pins.slice(0, PFE_N); if (i0 < 0) toast('Épinglée.'); }
    else if (i0 >= 0 && e) { pins.splice(i0, 1); toast('Retirée de tes épinglées.'); }
    P.pins = pins; LS.set('gms_prof', P);
    document.body.classList.remove('pfe-drag'); el.classList.remove('pfe-src'); gh.remove(); ov.remove();
    if (curView === 'plus') renderPlus();
  }};
}
if (typeof pfBind === 'function') { const _pb = pfBind; pfBind = function () {
  if (!pfeOn()) return _pb.apply(this, arguments);
  // Mes fiches : un toucher ouvre la fiche, un appui long fait glisser
  document.querySelectorAll('#plus-body .pf-grid:not(.tk) .prf-song').forEach(b => pfeHold(b, b.dataset.id, () => viewSheet(b.dataset.id)));
  // Mes prises : un toucher lit la prise, un appui long fait glisser
  document.querySelectorAll('#plus-body .pf-grid.tk .fp-po').forEach(b => {
    const m = (b.getAttribute('onclick') || '').match(/pfTake\('([^']+)','([^']+)'/); if (!m) return;
    b.removeAttribute('onclick'); pfeHold(b, 'm:' + m[1] + ':' + m[2], () => pfTake(m[1], m[2], b));
  });
  pfeMount();
}; }
