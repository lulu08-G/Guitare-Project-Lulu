/* ═══════ Après un enregistrement : le titre tout en haut, Médi ▶ à droite de la barre (choix B de Lucas, 03/12, bêta) ═══════
   Maquette : https://claude.ai/artifact/SY7XEWeaFeyLJJ9ZhaePCi (B).
   - le titre de la prise en grand, tout en haut ; un toucher le change sur place (plus de ligne « Ma prise · + Choisir un titre ») ;
   - la bulle de Médi au-dessus de la barre, qui pointe vers Médi : un seul Médi à l'écran ;
   - à droite de la barre de rognage, Médi = ▶ (pastille ▶ / pause), il danse pendant l'écoute ; l'écoute tourne en boucle.
   Aussi pour « Rogner » depuis le menu d'une prise (sans le titre). */
const ftbOn = () => typeof fsBeta === 'function' && fsBeta();
const FTB_PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>';
const FTB_GO = () => `<button type="button" class="ftb-go" onclick="fpToggle()" aria-label="Écouter en boucle">${fpMedi('ftb-mi')}<span class="nt" aria-hidden="true">♪</span><span class="bd" aria-hidden="true"><svg class="ip" viewBox="0 0 24 24"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button>`;
function ftbDress(withTitle) {
  const pop = $('fp-pop'), tr = pop && pop.querySelector('#fp-trim'); if (!pop || pop.classList.contains('ftb')) return;
  pop.classList.add('ftb');
  const R = FP.R || FP.T;
  if (withTitle && R) {
    pop.querySelectorAll('.fp-names1').forEach(e => e.remove());
    pop.insertAdjacentHTML('afterbegin', `<div class="ftb-top"><button type="button" class="ftb-tt" onclick="ftbName(this)" aria-label="Changer le titre de la prise"><b>${esc(R.name || R.prop || 'Ma prise')}</b>${FTB_PEN}</button></div>`);
  }
  const say = pop.querySelector('.fp-rr.top'); if (say) say.classList.add('ftb-say');
  if (tr && !pop.querySelector('.fp-vid')) {   // une vidéo garde son ▶ sur l'image
    const col = document.createElement('div'); col.className = 'ftb-col';
    const row = document.createElement('div'); row.className = 'ftb-row';
    tr.before(row); row.appendChild(col);
    [tr, pop.querySelector('#fp-tks'), pop.querySelector('.fp-ttr')].forEach(e => { if (e) col.appendChild(e); });
    row.insertAdjacentHTML('beforeend', FTB_GO());
    pop.querySelectorAll('.fp-tpl').forEach(e => e.remove());
  }
  if (FP.pl) FP.pl.loop = true;   // Médi ▶ joue en boucle (Lucas, 03/12)
  try { fpTrimPaint(); } catch (e) {}
  fpPlace();
}
function ftbName(b) {
  const R = FP.R || FP.T; if (!R) return;
  const inp = document.createElement('input'); inp.className = 'ftb-in'; inp.value = R.name || R.prop || ''; inp.maxLength = 40;
  inp.setAttribute('aria-label', 'Titre de la prise'); inp.enterKeyHint = 'done';
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'ftb-ok'; ok.textContent = 'OK';
  const done = () => { if (!inp.isConnected) return; R.name = inp.value.trim() || R.prop || 'Ma prise'; const box = inp.parentNode; box.innerHTML = `<button type="button" class="ftb-tt" onclick="ftbName(this)" aria-label="Changer le titre de la prise"><b>${esc(R.name)}</b>${FTB_PEN}</button>`; };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); done(); } if (e.key === 'Escape') { inp.value = R.name || ''; done(); } });
  inp.addEventListener('blur', () => setTimeout(done, 120));
  ok.addEventListener('pointerdown', e => e.preventDefault()); ok.onclick = done;
  const box = b.parentNode; box.innerHTML = ''; box.append(inp, ok); inp.focus(); inp.select();
}
(function ftbInit() {
  if (!ftbOn()) return;
  const _fa = fpAfter; fpAfter = async function () { const r = await _fa.apply(this, arguments); try { if ($('fp-pop') && $('fp-pop').classList.contains('fp-after')) ftbDress(true); } catch (e) {} return r; };
  const _to = fpTrimOpen; fpTrimOpen = function () { const r = _to.apply(this, arguments); try { ftbDress(false); } catch (e) {} return r; };
  const _pb = fpPlBtn; fpPlBtn = function (on) { const r = _pb.apply(this, arguments); const g = document.querySelector('#fp-pop .ftb-go'); if (g) { g.classList.toggle('on', !!on); g.setAttribute('aria-label', on ? 'Pause' : 'Écouter en boucle'); } return r; };
})();
