/* ═══════ Première ouverture (04/12, choix de Lucas sur https://claude.ai/artifact/1j7kRRWJSofry2BSmgLuJU) ═══════
   B : un seul écran d'accueil qui sert aussi de connexion (Google, e-mail, « Plus tard ») ; sans Supabase branché, juste « C'est parti ».
   C2 : « Choisis ton Médi » en carrousel (un grand Médi, les deux autres dépassent sur les côtés, glisser ou toucher un côté). */
onbRender = function () {
  $('onb').innerHTML = `<div class="onb-card onb2 onbB">
    <div class="onb-mid"><div class="onb-art onbB-m">${mediSVG('clin', {size: 150, anim: 'wake'})}</div>
    <div class="onb-tx"><h2>Salut,<br>moi c’est Médi.</h2><p>Je garde les morceaux que tu apprends sur le tas : tes accords, ton rythme, tes prises. Et je t’aide à passer les murs de la guitare.</p></div></div>
    <div class="onb-bot">${sbOn() ? sbBtnsHTML('onb', 'onbEnd', 'onbEnd()') : '<button type="button" class="onb-next" onclick="onbEnd()">C’est parti</button>'}</div>
  </div>`;
};

/* ── C2 : le carrousel ── */
const MP_LOOK = {bob: 'le rêveur', bonnet: 'le frileux', beret: 'l’artiste', audio: 'le DJ', casq: 'le cool', hdf: 'le magicien', band: 'le rebelle', cowboy: 'le cow-boy', cour: 'le roi', flamme: 'le champion'};
const MP_LOOK2 = {pipe: 'le sage', sol: 'la star', moust: 'le moustachu', micro: 'le chanteur', harmo: 'le bluesman', fleur: 'le rêveur', ronde: 'le savant', badge: 'le fan', guit: 'le musicien'};
const mpName = s => { const c = MP_COLS.find(x => x[1] === s.col); return `${c ? c[0] : 'Médi'}<small>${MP_LOOK[s.hat] || MP_LOOK2[s.acc] || 'le classique'}</small>`; };
{ const _open = mpPickOpen; mpPickOpen = function () {
  const r = _open.apply(this, arguments), g = $('mp-pk3'); if (!g) return r;
  g.className = 'mp-car'; g.setAttribute('aria-roledescription', 'carrousel');
  g.insertAdjacentHTML('afterend', `<div class="mp-name" id="mp-name" aria-live="polite"></div><div class="mp-cdots" aria-hidden="true"><i></i><i></i><i></i></div>`);
  let x0 = null;
  g.addEventListener('pointerdown', e => { x0 = e.clientX; });
  g.addEventListener('pointerup', e => {
    if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 30) return mpTurn(dx < 0 ? 1 : -1);
    const b = g.getBoundingClientRect(), rx = (e.clientX - b.left) / b.width;
    if (rx < .3) mpTurn(-1); else if (rx > .7) mpTurn(1); else mpHop();
  });
  g.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mpTurn(-1); if (e.key === 'ArrowRight') mpTurn(1); });
  g.tabIndex = 0;
  mpPkRender(); return r;
}; }
function mpTurn(d) { MP.sel = (MP.sel + d + 3) % 3; mpPkRender(); }
function mpHop() { const c = document.querySelector('#mp-pk3 .mp-it.c'); if (!c) return; c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); }
mpPkRender = function () {
  const g = $('mp-pk3'); if (!g) return;
  if (!g.children.length || g.children.length !== 3) g.innerHTML = MP.picks.map((p, i) => `<div class="mp-it" data-i="${i}">${mpSVG(p, 150)}</div>`).join('');
  [...g.children].forEach((it, i) => {
    let d = (i - MP.sel + 3) % 3; if (d === 2) d = -1;
    it.classList.toggle('c', d === 0); it.style.setProperty('--d', d);
    it.setAttribute('aria-hidden', d !== 0);
  });
  const s = MP.picks[MP.sel], n = $('mp-name'); if (n && s) n.innerHTML = mpName(s);
  document.querySelectorAll('.mp-cdots i').forEach((x, i) => x.classList.toggle('on', i === MP.sel));
};
mpSel = function (i) { MP.sel = i; mpPkRender(); };
mpRoll = function () {
  const pool = MP_PRE.filter(p => !MP.picks.includes(p)).sort(() => Math.random() - .5);
  const g = $('mp-pk3'); if (!g) return;
  g.classList.add('roll');
  setTimeout(() => { MP.picks = pool.slice(0, 3); MP.sel = 0; g.innerHTML = ''; mpPkRender(); g.classList.remove('roll'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
};
