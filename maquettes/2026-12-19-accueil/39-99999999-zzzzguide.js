/* ══ 21/12 : le guide de la première fiche + le carnet vide (maquette, pas encore dans l'appli) ══
   La première fois qu'on touche « Créer une fiche » : l'écran s'assombrit, quatre éléments s'éclairent
   l'un après l'autre avec une phrase de Médi. « Passer » à chaque étape. Vu une seule fois (gms_guide_creer). */
const GD = {i: 0, on: 0, t: 0};
const GD_STEPS = [
  {sel: '#f-title', pad: 8, rad: 14, face: 'neutre', txt: '<b>Le morceau.</b> Écris son titre, je te propose le bon.'},
  {sel: '#v-ed .ed-ct.add', pad: 6, rad: 20, face: 'contente', txt: '<b>Ses accords</b>, dans l’ordre où tu les joues. Je dessine les doigts.'},
  {sel: '#v-ed .fp-tk', pad: 6, rad: 20, face: 'clin', txt: '<b>Ton rythme, joué par toi.</b> Vingt secondes : c’est ce qui te le fera retrouver.'},
  {sel: '#ed-save', pad: 5, rad: 26, face: 'contente', txt: '<b>Terminé</b>, et la fiche est dans ton carnet. Tu la complètes quand tu veux.'}];
function gdStart() {
  if (GD.on || $('gd')) return; const t0 = document.querySelector(GD_STEPS[0].sel); if (!t0 || !t0.getBoundingClientRect().width) return;
  GD.on = 1; GD.i = 0;
  const el = document.createElement('div'); el.id = 'gd'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ta première fiche, en quatre points');
  el.innerHTML = `<div class="gd-hole" aria-hidden="true"></div>
    <div class="gd-say"><span class="gd-m" id="gd-m"></span><div class="bulle gd-b"><p id="gd-t" aria-live="polite"></p>
      <div class="gd-ft"><button type="button" class="gd-skip" onclick="event.stopPropagation();gdEnd('passe')">Passer</button>
        <span class="gd-dots" aria-hidden="true">${GD_STEPS.map(() => '<i></i>').join('')}</span>
        <button type="button" class="gd-next" id="gd-n" onclick="event.stopPropagation();gdNext()">Suivant</button></div></div></div>`;
  el.addEventListener('click', () => gdNext());
  document.body.appendChild(el); try { document.activeElement.blur(); } catch (e) {}
  gdShow(true); requestAnimationFrame(() => el.classList.add('on'));
  addEventListener('resize', gdPlace);
  try { mes('guide_creer', 'vu'); } catch (e) {}
}
function gdShow(first) {
  const st = GD_STEPS[GD.i], el = $('gd'), t = document.querySelector(st.sel); if (!el) return;
  if (!t) return gdNext();
  try { t.scrollIntoView({block: 'center', behavior: 'instant'}); } catch (e) { t.scrollIntoView(); }
  $('gd-m').innerHTML = mediSVG(st.face, {size: 48});
  const say = el.querySelector('.gd-say'); say.classList.remove('in'); void say.offsetWidth; say.classList.add('in');
  $('gd-t').innerHTML = st.txt; $('gd-n').textContent = GD.i === GD_STEPS.length - 1 ? 'C’est parti' : 'Suivant';
  el.querySelectorAll('.gd-dots i').forEach((d, j) => d.classList.toggle('on', j === GD.i));
  if (first) el.classList.add('now'); gdPlace(); if (first) requestAnimationFrame(() => el.classList.remove('now'));
}
function gdPlace() {
  const el = $('gd'); if (!el) return; const st = GD_STEPS[GD.i], t = document.querySelector(st.sel); if (!t) return;
  const r = t.getBoundingClientRect(), h = el.querySelector('.gd-hole'), say = el.querySelector('.gd-say'), p = st.pad, W = innerWidth, H = innerHeight;
  const x = Math.max(6, r.left - p), y = Math.max(6, r.top - p), w = Math.min(W - 6, r.right + p) - x, hh = r.bottom + p - y;
  h.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:${st.rad}px`;
  const below = y + hh / 2 < H * .5; say.classList.toggle('up', !below);
  say.style.top = below ? (y + hh + 16) + 'px' : ''; say.style.bottom = below ? '' : (H - y + 16) + 'px';
}
function gdNext() { if (!GD.on) return; if (GD.i >= GD_STEPS.length - 1) return gdEnd('fin'); GD.i++; gdShow(); try { son('coche'); } catch (e) {} }
function gdEnd(how) {
  const el = $('gd'); if (!el || !GD.on) return; GD.on = 0; LS.set('gms_guide_creer', true); removeEventListener('resize', gdPlace);
  try { mes('guide_creer', how || 'fin', GD.i + 1); } catch (e) {}
  el.classList.remove('on'); setTimeout(() => el.remove(), 260);
  try { $('v-ed').scrollTo ? scrollTo(0, 0) : 0; } catch (e) {}
}
try { NAVX.unshift(['#gd', () => gdEnd('passe')]); } catch (e) {}
{ const _ns = newSheet; newSheet = function (...a) { const r = _ns.apply(this, a);
    if (!LS.get('gms_guide_creer', false)) { clearTimeout(GD.t); GD.t = setTimeout(() => { try { if (curView === 'ed') gdStart(); } catch (e) {} }, 520); }
    return r; }; }

/* le carnet vide (0 fiche au premier lancement) : Médi, et les deux façons de le remplir */
{ const _rh = renderHome; renderHome = function () { const r = _rh.apply(this, arguments);
    try { const g = $('home-grid'), e = g && g.querySelector('.empty');
      if (e && !sheets.length) { e.className = 'empty gd-vide';
        e.innerHTML = `<span class="gd-vm">${mediSVG('contente', {size: 96, anim: 'vivant'})}</span>
          <h3>Ton carnet t’attend.</h3><p>Un morceau que tu apprends, une fiche. Avec toi qui le joues.</p>
          <button type="button" class="gd-v1" onclick="newSheet()">Créer ma première fiche</button>
          <button type="button" class="gd-v2" onclick="newSheetTuto()">${typeof BV_SHARE === 'string' ? BV_SHARE : ''}<span>ou pars d’un tuto : <b>Partager, puis Médi</b></span></button>`; }
    } catch (e) {} return r; }; }
