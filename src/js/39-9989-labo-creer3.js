/* ═══════ LABO · CRÉER UNE FICHE, écran 3 (bêta, 03/12), SEULEMENT dans la copie du Labo (draft._lab) ═══════
   Choix de Lucas sur la maquette https://claude.ai/artifact/FQhYqjuDjrfovzyzUkfZCd (« tu peux envoyer la 3 en bêta ») :
   - plus de « Rangée avec … · Changer » sous le titre (changer le titre repropose des morceaux) ;
   - plus d'interrupteur Gratter / Arpège dans la partie : il passe dans l'infobulle d'un accord (« Accord · Arpège ») ;
   - plus d'étiquettes Intro / Couplet… : on touche le nom de la partie pour le changer ;
   - à gauche du nom, l'icône « changer l'ordre » ouvre une petite bulle (↑ ↓) ;
   - une partie ajoutée se déplie, les autres se replient (toucher une partie repliée la rouvre) ;
   - toucher un accord : les gestes en grand (3 par rangée), puis un gros « Modifier l'accord » (les doigts) ;
   - Enregistrer mon rythme en grande carte orange (R1), « ou le saisir à la main » en petit dessous ;
   - sous le rythme, le bandeau B1 « Cale tes accords sur le rythme » (sans compteur : ce n'est pas obligatoire). Le calage lui-même : maquette en cours.
   Le vrai Créer n'est jamais touché. */
const lb3Lab = () => typeof cgOn === 'function' ? cgOn() : !!(draft && draft._lab), lb3On = () => lb3Lab() && curView === 'ed';
const LB3_REO = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 15V4M3 7l3-3 3 3M14 5v11M11 13l3 3 3-3"/></svg>';
const LB3_MOD = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M5 7h16M5 13h16M5 19h16M5 25h16M9 7v18M13 7v18M17 7v18"/><circle class="f" cx="11" cy="16" r="2.6"/><path class="p" d="M22 27l8-12-3-2-8 12-1 4z"/><path d="M25.5 16.5l3 2"/></svg>';
const LB3_MIC = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/><path d="M4.5 9.5a5.5 5.5 0 0011 0M10 15v2.5"/></svg>';
const LB3_TIP = {h: 'Frapper la note', p: 'Arracher la note', s: 'D’une case à l’autre', b: 'Pousser la corde', v: 'Faire onduler'};
const LB3 = {reo: null};

/* ── les parties ── */
function lb3Decorate() {
  const v = $('v-ed'); if (v) v.classList.toggle('lb3', lb3Lab());   // openEditor dessine les parties avant d'ouvrir la vue
  if (!lb3Lab()) return;
  const many = draft.parts.length > 1;
  document.querySelectorAll('#parts-ed .part-card').forEach(card => {
    const i = +card.dataset.i, p = draft.parts[i]; if (!p) return;
    card.querySelectorAll('.pc-names').forEach(e => e.remove());
    let h = card.querySelector('.pc-h');
    if (!h) { card.insertAdjacentHTML('afterbegin', `<div class="pc-h"><b class="pc-t">${esc(p.name || 'Partie du morceau')}</b></div>`); h = card.querySelector('.pc-h'); }
    if (many && !h.querySelector('.lb3-reo')) h.insertAdjacentHTML('afterbegin', `<button type="button" class="lb3-reo" onclick="lb3Reo(${i},this,event)" aria-label="Changer l’ordre des parties">${LB3_REO}</button>`);
    const t = h.querySelector('.pc-t');
    if (t && !p.collapsed) { t.setAttribute('role', 'button'); t.tabIndex = 0; t.title = 'Toucher pour renommer'; t.onclick = e => { e.stopPropagation(); lb3Name(i, t); }; }
    if (p.collapsed) h.onclick = e => { if (e.target.closest('.lb3-reo,.part-tools')) return; lb3Open(i); };
    // le rythme : la grande carte orange, « ou le saisir à la main » dessous
    const r0 = card.querySelector('.cr-rh .fp-rh0');
    if (r0 && !r0.classList.contains('lb3-rec')) {
      r0.classList.add('lb3-rec');
      const m = r0.querySelector('.fp-recm'), tx = r0.querySelector('span');
      if (m) m.insertAdjacentHTML('afterend', `<span class="lb3-mic">${LB3_MIC}</span>`);
      if (tx) tx.innerHTML = '<b>Enregistrer mon rythme</b><small>Joue-le une fois : je l’écris pour toi</small>';
    }
    const hand = card.querySelector('.cr-rh .cg-hand');
    if (hand && !hand.classList.contains('lb3-hand')) { hand.classList.add('lb3-hand'); const s = hand.querySelector('span'); if (s) s.textContent = 'ou le saisir à la main'; }
    // le bandeau B1 : dès qu'il y a un rythme (prise ou à la main) et des accords
    const named = (p.chords || []).filter(c => c.name);
    if (named.length && (p.rec || rhHas(p.rhythm)) && !card.querySelector('.lb3-cale')) {
      const rh = card.querySelector('.cr-rh'), ns = named.map(c => c.name);
      if (rh) rh.insertAdjacentHTML('beforeend', `<button type="button" class="lb3-cale" onclick="lb3Cale()"><span class="st">${ns.slice(0, 3).map(n => `<i>${esc(n)}</i>`).join('')}${ns.length > 3 ? `<i class="n">+${ns.length - 3}</i>` : ''}</span><span class="tx"><b>Cale tes ${ns.length > 1 ? ns.length + ' accords' : 'accords'} sur le rythme</b><small>pour les voir passer en jouant</small></span><span class="ch" aria-hidden="true">›</span></button>`);
    }
  });
}
function lb3Cale() { const b = window.event && window.event.target && window.event.target.closest('.part-card'); if (b && typeof calOpen === 'function') calOpen(+b.dataset.i); }
function lb3Open(i) { draft.parts.forEach((p, k) => { p.collapsed = k !== i; }); renderParts(); }
function lb3Name(i, t) {
  const p = draft.parts[i]; if (!p) return;
  const inp = document.createElement('input'); inp.className = 'pc-name lb3-nm'; inp.value = p.name || ''; inp.maxLength = 30;
  inp.placeholder = 'Nom de la partie'; inp.setAttribute('aria-label', 'Nom de la partie'); inp.enterKeyHint = 'done';
  const done = () => { p.name = inp.value.trim(); renderParts(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { inp.value = p.name || ''; inp.blur(); } });
  inp.addEventListener('blur', done, {once: true}); inp.addEventListener('click', e => e.stopPropagation());
  t.replaceWith(inp); inp.focus(); inp.select();
}

/* ── changer l'ordre : une petite bulle sous l'icône ── */
function lb3Reo(i, btn, e) {
  if (e) e.stopPropagation();
  lb3ReoClose();
  const b = document.createElement('div'); b.className = 'lb3-rb'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Changer l’ordre des parties');
  b.innerHTML = '<p>Touche les flèches pour changer l’ordre</p>' + draft.parts.map((p, k) => `<div class="ri${k === i ? ' on' : ''}"><b>${esc(p.name || 'Partie ' + (k + 1))}</b><button type="button" ${k ? '' : 'disabled'} onclick="lb3Move(${k},-1)" aria-label="Monter">${'<svg viewBox="0 0 20 20"><path d="M10 15V5M5 10l5-5 5 5"/></svg>'}</button><button type="button" ${k < draft.parts.length - 1 ? '' : 'disabled'} onclick="lb3Move(${k},1)" aria-label="Descendre">${'<svg viewBox="0 0 20 20"><path d="M10 5v10M5 10l5 5 5-5"/></svg>'}</button></div>`).join('');
  b.addEventListener('pointerdown', ev => ev.stopPropagation());
  document.body.appendChild(b);
  const r = btn.getBoundingClientRect(); b.style.left = Math.max(8, r.left) + 'px'; b.style.top = (r.bottom + 6) + 'px';
  const bb = b.getBoundingClientRect(); if (bb.bottom > innerHeight - 70) b.style.top = Math.max(8, r.top - bb.height - 6) + 'px';
  btn.classList.add('on'); LB3.reo = draft.parts[i];
}
function lb3ReoClose() { document.querySelectorAll('.lb3-rb').forEach(x => x.remove()); document.querySelectorAll('.lb3-reo.on').forEach(x => x.classList.remove('on')); LB3.reo = null; }
function lb3Move(k, d) {
  const j = k + d; if (j < 0 || j >= draft.parts.length) return;
  const keep = LB3.reo;
  [draft.parts[k], draft.parts[j]] = [draft.parts[j], draft.parts[k]];
  renderParts();
  const ni = Math.max(0, draft.parts.indexOf(keep)), btn = document.querySelector(`#parts-ed .part-card[data-i="${ni}"] .lb3-reo`);
  if (btn) lb3Reo(ni, btn); else lb3ReoClose();
}

/* ── l'infobulle d'un accord : les gestes en grand, « Accord · Arpège », « Modifier l'accord » ── */
function lb3Pop(pi, ci) {
  const pop = $('fp-pop'); if (!pop || pop.classList.contains('lb3-pop')) return;
  const p = draft.parts[pi], ch = p && p.chords[ci]; if (!ch) return;
  pop.classList.add('lb3-pop');
  pop.querySelectorAll('.cr-chv-l,.cr-chv,.cr-chb').forEach(e => e.remove());
  const ph = pop.querySelector('.fp-ph');
  if (ph) {
    const a = crArp(p);
    ph.querySelector('div').insertAdjacentHTML('afterend', `<button type="button" class="lb3-pl" onclick="crChPlay(${pi},${ci},this)" aria-label="Écouter ${esc(ch.name || 'l’accord')}">${mediSVG('contente', {size: 26, anim: 'still'})}</button>
      <div class="lb3-way" role="group" aria-label="Accord ou arpège"><button type="button" class="${a ? '' : 'on'}" aria-pressed="${!a}" onclick="lb3Way(${pi},${ci},'rh')">Accord</button><button type="button" class="${a ? 'on' : ''}" aria-pressed="${a}" onclick="lb3Way(${pi},${ci},'arp')">Arpège</button></div>`);
  }
  pop.querySelectorAll('.cg-tile').forEach(t => {
    const k = (t.getAttribute('onclick') || '').match(/'(\w)'\)$/); if (k && LB3_TIP[k[1]] && !t.querySelector('small')) t.insertAdjacentHTML('beforeend', `<small>${LB3_TIP[k[1]]}</small>`);
  });
  pop.insertAdjacentHTML('beforeend', `<button type="button" class="lb3-mod" onclick="cmaOpen(${pi},${ci})">${LB3_MOD}<span><b>Modifier l’accord</b><small>Change les doigts sur le manche</small></span></button>`);
}
function lb3Way(pi, ci, w) {
  const p = draft.parts[pi]; if (!p || (w === 'arp') === crArp(p)) return;
  document.querySelectorAll('.lb3-way button').forEach(b => { const on = (b.textContent === 'Arpège') === (w === 'arp'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  crWay(pi, w, null);
  setTimeout(() => { if (typeof fpPopClose === 'function') fpPopClose(true); setTimeout(() => crChordPop(pi, ci), 60); }, 460);
}

(function lb3Init() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const _rp = renderParts; renderParts = function () { const r = _rp.apply(this, arguments); try { lb3Decorate(); } catch (e) {} return r; };
  const _pop = crChordPop; crChordPop = function (pi, ci) { const r = _pop.apply(this, arguments); try { if (lb3On()) lb3Pop(pi, ci); } catch (e) {} return r; };
  // une partie ajoutée se déplie, les autres se replient
  const _add = crAddPart; crAddPart = function () { const r = _add.apply(this, arguments); if (lb3Lab()) { const n = draft.parts.length - 1; draft.parts.forEach((p, k) => { p.collapsed = k !== n; }); renderParts(); } return r; };
  // rouvrir une partie repliée referme les autres
  const _tp = togglePart; togglePart = function (i) { if (lb3Lab() && draft.parts[i] && draft.parts[i].collapsed) { lb3Open(i); return; } return _tp.apply(this, arguments); };
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.lb3-rb,.lb3-reo')) lb3ReoClose(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb3ReoClose(); });
})();
