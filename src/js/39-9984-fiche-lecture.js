/* ═══════ LA FICHE EN LECTURE + « MODIFIER » (chantier 2, choix de Lucas du 02/12) : seulement avec ?beta ═══════
   Maquettes : https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq (section 2, 2A / 2B) et le lecteur P3 (V1 + V2)
   https://claude.ai/artifact/BKfadUTusPnzEtuGeADdf9.
   - 2A Lecture (par défaut à l'ouverture d'une fiche) : classe `flr` sur #v-sheet. Le CSS (49) masque l'édition ; on ajoute
     l'en-tête (pochette, titre, « artiste · capo · tempo »), le lecteur de la prise de chaque partie (`.flr-way`) et la note.
     Médi couché = ▶ ; il se lève et marche sur l'onde ; l'onde se touche pour avancer ou reculer ; le bouton de droite
     passe de « Lire » (le rythme statique en blocs) à « Écouter » (l'onde). Une partie sans prise : le rythme statique.
   - 2B Modifier : classe `flr-ed`, la vue actuelle de la fiche bêta, avec « Modifier » en titre et « Terminé » pour revenir.
   Le son : une seule lecture à la fois, la prise passe par `recPlay` (ctx 'flr'), donc `stopPlay()` l'arrête. */
const FLR = {mode: 'lire', id: null, lire: {}, P: {}, raf: 0};
const flrOn = () => typeof fsBeta === 'function' && fsBeta();
const flrFmt = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const FLR_IC = {
  pen: '<path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7z"/><path d="M13.4 6.8l3.8 3.8"/>',
  lire: '<path d="M6 7v10M12 4.5v15M18 7v10"/>',
  ecouter: '<path d="M3 12h2l2-5 3 10 3-12 3 9 2-2h3"/>'
};
const flrIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${FLR_IC[k]}</svg>`;
// Médi couché (▶) ou debout ; le triangle disparaît quand il se lève
const flrMedi = s => `<svg class="flr-mi" width="${s}" height="${Math.round(s * 1.05)}" viewBox="-30 -30 270 270" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="72" y="64" width="20" height="42" rx="10"/><rect class="e" x="124" y="64" width="20" height="42" rx="10"/></g></svg>`;
const flrBars = (pk, n) => Array.from({length: n}, (_, k) => `<i style="height:${Math.round(6 + (pk ? pk[k] : .12) * 40)}px"></i>`).join('');

/* ── l'en-tête et la note ── */
function flrHead(s) {
  const h = $('flr-head'); if (!h) return;
  const meta = [s.artist && s.artist !== '—' ? esc(s.artist) : '', s.capo > 0 ? 'capo ' + s.capo : 'sans capo', 'tempo ' + (s.bpm || 90)].filter(Boolean).join(' · ');
  h.innerHTML = `<span class="flr-cv">${typeof faCover === 'function' ? faCover(s, 76, 14) : ''}</span><div class="flr-ht"><h2>${esc(s.title)}</h2><p>${meta}</p></div>`;
  // 02/12 (retour vocal n° 10, maquette N4) : les notes vont DANS les parties (voir viewSheet plus bas) ; ici, seulement s'il n'y a aucune partie.
  const n = $('flr-note'); if (!n) return;
  n.innerHTML = !(s.parts || []).length && (s.memo || '').trim() ? flrNoteHTML(s.memo) : ''; flrNoteFit(n);
}
// une note : une fine séparation, puis Médi à lunettes et la note repliée sur une ligne ; toucher = la lire en entier. Pas de note : rien.
const flrLun = z => `<svg class="flr-lun" width="${z}" height="${Math.round(z * 1.05)}" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="72" y="64" width="20" height="42" rx="10"/><rect class="e" x="124" y="64" width="20" height="42" rx="10"/><g class="l"><circle cx="82" cy="86" r="25"/><circle cx="134" cy="86" r="25"/><path d="M107 82q1-6 2 0M57 82L28 72M159 82L180 72"/></g></g></svg>`;
const flrNoteHTML = t => { t = String(t || '').trim(); return t ? `<button type="button" class="flr-nb" aria-expanded="false" onclick="flrNote(this)">${flrLun(32)}<span class="flr-nbb"><span class="flr-nbt">${esc(t)}</span><span class="flr-nbl">Lire</span></span></button>` : ''; };
function flrNoteFit(root) {   // une note qui tient sur une ligne : pas de « Lire »
  requestAnimationFrame(() => (root || document).querySelectorAll('.flr-nb:not(.court)').forEach(b => { const t = b.querySelector('.flr-nbt'); if (t && t.scrollWidth <= t.clientWidth + 1 && !/\n/.test(t.textContent)) b.classList.add('court'); }));
}
function flrNote(b) { if (b.classList.contains('court')) return; const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); }

/* ── le lecteur d'une partie ── */
function flrWayHTML(p, i) {
  const st = fbStaticHTML(p, i);
  if (!p.rec) return st ? `<div class="flr-way" data-i="${i}"><div class="flr-st">${st}</div></div>` : '';
  const d = Math.max(0, (p.rec.end || 0) - (p.rec.start || 0)) || p.rec.dur || 0, lire = !!FLR.lire[i];
  return `<div class="flr-way has${lire ? ' lire' : ''}" data-i="${i}" id="flr-w-${i}">
    <div class="flr-lab"><b>${esc(typeof fpTakeName === 'function' ? fpTakeName(p, p.rec) : 'Ma prise')}</b><span>${flrFmt(d)}</span></div>
    <div class="flr-wp">
      <div class="flr-wave" data-i="${i}">
        <div class="flr-bars">${flrBars(null, 40)}</div>
        <button type="button" class="flr-walk" onclick="flrToggle(${i},event)" aria-label="Écouter ma prise">${flrMedi(40)}<i class="tri"></i></button>
        <span class="flr-tm">0:00 / ${flrFmt(d)}</span>
      </div>
      <div class="flr-st" data-st>${st}</div>
      <button type="button" class="flr-mode" onclick="flrMode(${i},this)" aria-label="${lire ? 'Écouter ma prise' : 'Voir le rythme écrit'}"><span class="in">${flrIc(lire ? 'ecouter' : 'lire')}<span>${lire ? 'Écouter' : 'Lire'}</span></span></button>
    </div></div>`;
}
async function flrFill(s) {   // l'onde réelle de la prise, puis le rythme écrit (retrouvé dans la prise)
  await Promise.all((s.parts || []).map(async (p, i) => {
    const w = $('flr-w-' + i); if (!w || !p.rec) return;
    const buf = await recBuffer(p.rec.mediaId).catch(() => null);
    if (!buf || !cur || cur.id !== s.id || !w.isConnected) return;
    const pk = fpPeaks(buf, p.rec.start || 0, Math.min(p.rec.end || buf.duration, buf.duration), 40);
    const b = w.querySelector('.flr-bars'); if (b) { b.innerHTML = flrBars(pk, 40); flrPaint(i); }
  }));
  try { await fbTkFill(s); } catch (e) {}
  for (const [i, p] of (s.parts || []).entries()) {   // le rythme de la prise peut être calculé par un autre appel (fbAfter) : on l'attend, puis on redessine le rythme écrit
    if (!p.rec || pWay(p) === 'rh' || pWay(p) === 'arp') continue;
    const k = fbTkKey(p.rec);
    for (let n = 0; n < 50 && FB_TKRH[k] === null; n++) await new Promise(r => setTimeout(r, 100));
    const st = document.querySelector(`#flr-w-${i} [data-st]`); if (st && cur && cur.id === s.id) st.innerHTML = fbStaticHTML(p, i);
  }
  document.querySelectorAll('#sv-parts .flr-way.has').forEach(w => {   // pas de rythme écrit à montrer : pas de bouton Lire
    const ok = w.querySelector('.fs-gr, .fs-sc');
    w.classList.toggle('nost', !ok);
    if (!ok && w.classList.contains('lire')) { w.classList.remove('lire'); FLR.lire[+w.dataset.i] = false; }
  });
}
function flrDur(i) { const r = cur && cur.parts[i] && cur.parts[i].rec; return r ? Math.max(.1, (r.end || 0) - (r.start || 0)) || r.dur || 1 : 1; }
function flrPaint(i) {
  const w = $('flr-w-' + i), S = FLR.P[i]; if (!w) return;
  const d = flrDur(i), t = S ? S.t : 0, f = Math.min(1, t / d), on = !!(S && S.on);
  w.classList.toggle('on', on);
  const wv = w.querySelector('.flr-wave'); wv.style.setProperty('--f', f);
  w.querySelector('.flr-tm').textContent = flrFmt(t) + ' / ' + flrFmt(d);
  const bs = w.querySelectorAll('.flr-bars i'); bs.forEach((e, k) => e.classList.toggle('p', k / bs.length < f));
  const wk = w.querySelector('.flr-walk'); wk.setAttribute('aria-label', on ? 'Mettre en pause' : 'Écouter ma prise');
}
async function flrStart(i, t) {
  const p = cur && cur.parts[i]; if (!p || !p.rec) return;
  flrHalt();   // une seule lecture à la fois : l'app (rythme, autre prise) s'arrête
  stopPlay(); if (typeof mtStop === 'function') mtStop();
  const buf = await recBuffer(p.rec.mediaId); if (!buf) { toast('Enregistrement introuvable', true); return; }
  const ac = audio(); if (ac.state === 'suspended') await ac.resume();
  const a = p.rec.start || 0, d = flrDur(i), S = FLR.P[i] = FLR.P[i] || {t: 0};
  if (t != null) S.t = Math.max(0, Math.min(d - .05, t));
  if (S.t >= d - .05) S.t = 0;
  const src = ac.createBufferSource(); src.buffer = buf; src.connect(OUT(ac)); src.start(0, a + S.t, d - S.t);
  recPlay = {src, part: i, ctx: 'flr'};
  S.on = true; S.R = recPlay; S.t0 = ac.currentTime - S.t; S.ac = ac;
  flrPaint(i); cancelAnimationFrame(FLR.raf); FLR.raf = requestAnimationFrame(flrTick);
}
function flrHalt() {   // pause : Médi se recouche là où il est
  Object.keys(FLR.P).forEach(k => { const S = FLR.P[k]; if (S.on) { S.on = false; S.R = null; flrPaint(+k); } });
}
function flrTick() {
  let any = false;
  Object.keys(FLR.P).forEach(k => {
    const S = FLR.P[k]; if (!S.on) return;
    if (recPlay !== S.R) { S.on = false; flrPaint(+k); return; }   // arrêtée par autre chose (stopPlay)
    const d = flrDur(+k); S.t = S.ac.currentTime - S.t0;
    if (S.t >= d) { S.t = 0; S.on = false; recStopPlay(); flrPaint(+k); return; }
    const b = Math.floor(S.t / (60 / ((cur && cur.bpm) || 90)));   // Médi fait un petit pas à chaque temps
    if (b !== S.beat) { S.beat = b; const wk = document.querySelector(`#flr-w-${k} .flr-walk`); if (wk) { wk.classList.remove('step'); void wk.offsetWidth; wk.classList.add('step'); } }
    flrPaint(+k); any = true;
  });
  if (any) FLR.raf = requestAnimationFrame(flrTick);
}
function flrToggle(i, e) {
  if (e) e.stopPropagation();
  const S = FLR.P[i];
  if (S && S.on) { recStopPlay(); flrHalt(); return; }
  flrStart(i);
}
function flrSeek(i, t) { const S = FLR.P[i] = FLR.P[i] || {t: 0}; if (S.on) flrStart(i, t); else { S.t = Math.max(0, Math.min(flrDur(i), t)); flrPaint(i); } }
function flrMode(i, b) {   // « Lire » ↔ « Écouter » : la prise ou le rythme statique
  const w = $('flr-w-' + i); if (!w) return;
  if (FLR.P[i] && FLR.P[i].on) { recStopPlay(); flrHalt(); }
  const lire = !w.classList.contains('lire'); FLR.lire[i] = lire;
  b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
  setTimeout(() => {
    w.classList.toggle('lire', lire);
    b.querySelector('.in').innerHTML = flrIc(lire ? 'ecouter' : 'lire') + `<span>${lire ? 'Écouter' : 'Lire'}</span>`;
    b.setAttribute('aria-label', lire ? 'Écouter ma prise' : 'Voir le rythme écrit');
  }, 180);
}
// toucher ou glisser l'onde : avancer ou reculer (pas sur Médi, qui est le ▶)
document.addEventListener('pointerdown', e => {
  const wv = e.target.closest && e.target.closest('.flr-wave'); if (!wv || e.target.closest('.flr-walk')) return;
  const w = wv.closest('.flr-way'); if (!w || w.classList.contains('lire')) return;
  const i = +wv.dataset.i, r = wv.getBoundingClientRect(), pad = 24;
  const at = x => Math.max(0, Math.min(1, (x - r.left - pad) / Math.max(1, r.width - 2 * pad))) * flrDur(i);
  flrSeek(i, at(e.clientX));
  const mv = ev => flrSeek(i, at(ev.clientX)), up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

/* ── lecture ↔ modifier ── */
function flrSet(m) {
  FLR.mode = m; const v = $('v-sheet'); if (!v) return;
  if (typeof stopPlay === 'function') stopPlay();
  flrHalt();
  v.classList.toggle('flr', m === 'lire'); v.classList.toggle('flr-ed', m === 'modif');
  if (cur) viewSheet(cur.id, svAll ? null : svPart);   // la fiche se redessine (lecteurs en lecture, rythmes animés en « Modifier »)
  window.scrollTo(0, 0);
}
function flrEdit() { flrSet('modif'); }
function flrDone() { flrSet('lire'); }

/* ── autour de viewSheet : lecture par défaut à chaque ouverture d'une fiche ── */
(function flrInit() {
  if (!flrOn()) return;
  const head = document.querySelector('#v-sheet .sv-head'), btns = head && head.querySelector('.sv-btns'), hero = document.querySelector('#v-sheet .sv-hero'), body = document.querySelector('#v-sheet .sv-body');
  if (!head || !btns || !hero || !body) return;
  head.insertAdjacentHTML('beforebegin', `<div class="flr-etop"><h2>Modifier</h2><button type="button" class="flr-done" onclick="flrDone()">Terminé</button></div>`);
  const sh = btns.querySelector('.sv-share');
  (sh || btns.querySelector('#sv-menu')).insertAdjacentHTML(sh ? 'afterend' : 'beforebegin', `<button type="button" class="flr-edit" onclick="flrEdit()" aria-label="Modifier la fiche">${flrIc('pen')}<span>Modifier</span></button>`);
  hero.insertAdjacentHTML('beforebegin', '<div class="flr-head" id="flr-head"></div>');
  body.insertAdjacentHTML('afterend', '<div class="flr-note" id="flr-note"></div>');
  const sv = viewSheet;
  viewSheet = async function (id, k) {
    const v = $('v-sheet'), fresh = id !== FLR.id || !v.classList.contains('on');   // une autre fiche, ou l'écran n'était pas ouvert : on revient en lecture
    if (fresh) FLR.mode = 'lire';
    if (fresh || FLR.mode === 'lire') { FLR.P = {}; if (fresh) FLR.lire = {}; if (typeof stopPlay === 'function') stopPlay(); }
    FLR.id = id;
    v.classList.toggle('flr', FLR.mode === 'lire'); v.classList.toggle('flr-ed', FLR.mode === 'modif');   // avant le dessin : pas d'image de l'édition
    const r = await sv(id, k);
    if (!cur || cur.id !== id) return r;
    flrHead(cur);
    if (FLR.mode === 'lire') {
      (cur.parts || []).forEach((p, i) => {
        const b = $('pvb-' + i), body = b && b.querySelector('.pv-body'), old = body && body.querySelector('.flr-way'); if (old) old.remove();
        if (body) body.querySelectorAll(':scope > .fs-stat').forEach(e => e.remove());   // le rythme statique de l'édition : c'est le lecteur qui le montre (fbTkFill vise le premier)
        if (body) { const ch = body.querySelector('.chords-row'), h = flrWayHTML(p, i); if (h) (ch || body).insertAdjacentHTML(ch ? 'afterend' : 'afterbegin', h); }
             // la note de la partie (et, dans la dernière, la note de la fiche) : en bas de la partie, avec Médi à lunettes
        if (body) { body.querySelectorAll(':scope > .flr-pn').forEach(e => e.remove());
          const last = i === cur.parts.length - 1, h = flrNoteHTML(p.note) + (last ? flrNoteHTML(cur.memo) : '');
          if (h) { body.insertAdjacentHTML('beforeend', `<div class="flr-pn">${h}</div>`); flrNoteFit(body); } }
      });
      flrFill(cur);
    }
    return r;
  };
})();
