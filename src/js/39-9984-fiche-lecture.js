/* ═══════ LA FICHE EN LECTURE + « MODIFIER » (chantier 2, choix de Lucas du 02/12) : seulement avec ?beta ═══════
   Maquettes : https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq (section 2, 2A / 2B) et le lecteur P3 (V1 + V2)
   https://claude.ai/artifact/BKfadUTusPnzEtuGeADdf9.
   - 2A Lecture (par défaut à l'ouverture d'une fiche) : classe `flr` sur #v-sheet. Le CSS (49) masque l'édition ; on ajoute
     l'en-tête (pochette, titre, « artiste · capo · tempo »), le lecteur de la prise de chaque partie (`.flr-way`) et la note.
     Lecteur 3B (02/12) : voir plus bas. Une partie sans prise : le rythme statique.
   - 2B Modifier : classe `flr-ed`, la vue actuelle de la fiche bêta, avec « Modifier » en titre et « Terminé » pour revenir.
   Le son : une seule lecture à la fois, la prise passe par `recPlay` (ctx 'flr'), donc `stopPlay()` l'arrête. */
const FLR = {mode: 'lire', id: null, lire: {}, P: {}, raf: 0};
const flrFmt = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const FLR_IC = {
  pen: '<path d="M4.5 19.5h3.8L19 8.8 15.2 5 4.5 15.7z"/><path d="M13.4 6.8l3.8 3.8"/>'
};
const flrIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${FLR_IC[k]}</svg>`;

/* ── l'en-tête et la note ── */
/* 09/12 (choix P1 de Lucas) : la pochette vient d'Apple Music, on le dit à côté, jamais dessus : un lien sous l'artiste.
   Pas de lien pour la pochette de Médi ni pour ta photo. Le lien du morceau s'il est connu, sinon la recherche Apple Music. */
const FLR_NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6.5l10-2v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>';
function flrAm(s) {
  const so = faSong(s); if (so.medi || (so.artD && so.artD.startsWith('data:')) || !s.title) return '';
  const u = /^https:\/\/(music|itunes)\.apple\.com\//.test(so.url || '') ? so.url : 'https://music.apple.com/fr/search?term=' + encodeURIComponent(s.title + (s.artist && s.artist !== '—' ? ' ' + s.artist : ''));
  return `<a class="flr-am" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${FLR_NOTE}Écouter sur Apple Music</a>`;
}
function flrHead(s) {
  const h = $('flr-head'); if (!h) return;
  const meta = [s.artist && s.artist !== '—' ? esc(s.artist) : '', s.capo > 0 ? 'capo ' + s.capo : 'sans capo', s.tuning && !/^\s*standard\s*$/i.test(s.tuning) ? esc(s.tuning) : '', s.bpm ? 'tempo ' + s.bpm : ''].filter(Boolean).join(' · ');
  h.innerHTML = `<span class="flr-cv">${faCover(s, 76, 14)}</span><div class="flr-ht"><h2>${esc(s.title)}</h2><p>${meta}</p>${flrAm(s)}</div>`;
  // 02/12 (retour vocal n° 10, maquette N4) : les notes vont DANS les parties (voir viewSheet plus bas) ; ici, seulement s'il n'y a aucune partie.
  const n = $('flr-note'); if (!n) return;
  n.innerHTML = !(s.parts || []).length && (s.memo || '').trim() ? flrNoteHTML(s.memo) : ''; flrNoteFit(n);
}
// une note : une fine séparation, puis Médi à lunettes et la note repliée sur une ligne ; toucher = la lire en entier. Pas de note : rien.
// 03/12 (choix de Lucas, professeur 3) : Médi professeur dessiné au trait gris — lunettes en demi-lune au bout du nez, sourcils, grosse moustache
const flrLun = z => `<svg class="flr-lun" width="${z}" height="${Math.round(z * 1.05)}" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><rect class="e" x="72" y="64" width="20" height="42" rx="10"/><rect class="e" x="124" y="64" width="20" height="42" rx="10"/><g class="l"><path d="M58 96 h46 a23 21 0 0 1 -46 0z M112 96 h46 a23 21 0 0 1 -46 0z"/><path d="M104 98 q4 -5 8 0"/></g><path class="w" d="M66 62 q14 -10 28 -2 M122 60 q14 -8 28 2"/><path class="m" d="M108 128 c-10 -8 -26 -8 -36 2 c-6 6 -14 8 -20 2 c2 10 14 14 24 10 c12 -4 22 -6 32 -2 c10 -4 20 -2 32 2 c10 4 22 0 24 -10 c-6 6 -14 4 -20 -2 c-10 -10 -26 -10 -36 -2z"/></g></svg>`;
const flrNoteHTML = t => { t = String(t || '').trim(); return t ? `<button type="button" class="flr-nb" aria-expanded="false" onclick="flrNote(this)">${flrLun(32)}<span class="flr-nbb"><span class="flr-nbt">${esc(t)}</span><span class="flr-nbl">Lire</span></span></button>` : ''; };
function flrNoteFit(root) {   // une note qui tient sur une ligne : pas de « Lire »
  requestAnimationFrame(() => (root || document).querySelectorAll('.flr-nb:not(.court)').forEach(b => { const t = b.querySelector('.flr-nbt'); if (t && t.scrollWidth <= t.clientWidth + 1 && !/\n/.test(t.textContent)) b.classList.add('court'); }));
}
function flrNote(b) { if (b.classList.contains('court')) return; const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.classList.remove('push'); void b.offsetWidth; b.classList.add('push'); }

/* ── le lecteur d'une partie : lecteur 3B (choix de Lucas, 02/12, https://claude.ai/artifact/ERfSGjneJMZuwuTUUBwBSU) ──
   Le son de la prise en colonnes ; une bille-médiator saute de colonne en colonne au tempo, les colonnes s'allument.
   On glisse n'importe où dans le son (doigt ou souris), la bille suit le doigt ; Médi, à droite, est le ▶ : il danse
   en lecture, vers l'avant quand on avance, vers l'arrière quand on recule. À gauche, Médi porte une icône en chapeau
   (le son ou les flèches) ; le toucher le fait tourner et passe aux flèches (le rythme écrit, fixe). */
const FLR_N = 20;
const FLR_L = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const FLR_FR = '<rect x="1.5" y="3.5" width="17" height="13" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/>';
const FLR_SON = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">${FLR_FR}<path d="M5.5 10v.1M8 7.5v5M10.5 6.5v7M13 8v4M15 9.5v1" ${FLR_L}/></svg>`;
const FLR_FL = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">${FLR_FR}<path d="M7 6.5v6M5 10.5l2 2 2-2M13 13.5v-6M11 9.5l2-2 2 2" ${FLR_L}/></svg>`;
const FLR_ARP = `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">${FLR_FR}<path d="M5 7.5h10M5 12.5h10" ${FLR_L} stroke-width="1.2"/><circle cx="6.8" cy="12.5" r="1.7" fill="currentColor"/><circle cx="10" cy="10" r="1.7" fill="currentColor"/><circle cx="13.2" cy="7.5" r="1.7" fill="currentColor"/></svg>`;
const FLR_PICK = 'M10 18.4C8.9 18.4 2.7 11.6 2.3 7.5 1.9 3.6 5.4 1.5 10 1.5s8.1 2.1 7.7 6C17.3 11.6 11.1 18.4 10 18.4z';
const FLR_AR = up => `<svg class="ar" width="14" height="24" viewBox="0 0 14 24"${up ? ' style="transform:rotate(180deg)"' : ''} aria-hidden="true"><path d="M7 2.5V20M2 15l5 5.5 5-5.5"/></svg>`;
// l'autre face du lecteur : les flèches (comme la maquette 3B : un cadre, les accords sur le cadre, de vraies flèches, fixes)
function flrCells(rh) {
  rh = rhNorm(JSON.parse(JSON.stringify(rh))); if (!rh || !rh.cells.length) return '';
  const per = rhPerBar(rh.mes, rh.res);
  return rh.cells.map((c, k) => (k && k % per === 0 ? '<i class="sep"></i>' : '') + `<span class="cell">${!c ? '<span class="rest"></span>' : c.d === 'X' ? '<svg class="ar" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>' : FLR_AR(c.d === 'U')}</span>`).join('');
}
// … ou l'arpège (maquette 3 « les vraies cordes », choix de Lucas du 02/12) : six cordes à leur épaisseur, une note = un petit médiator
function flrArpHTML(p) {
  const a = p.arp, chs = p.chords.length ? p.chords : [null], st = a.steps.length || 1;
  const rows = Math.ceil(chs.length / Math.max(1, Math.floor(24 / st))), per = Math.ceil(chs.length / rows);
  let out = '';
  for (let r0 = 0; r0 < chs.length; r0 += per) {
    const row = chs.slice(r0, r0 + per), N = row.length * st;
    let h = row.map((c, m) => (c ? `<span class="cn" style="left:${(m / row.length * 100).toFixed(2)}%">${esc((FB.simp ? fsSimp(c) : c).name)}</span>` : '') + (m ? `<span class="bar" style="left:${(m / row.length * 100).toFixed(2)}%"></span>` : '')).join('');
    h += [1, 2, 3, 4, 5, 6].map(s => `<span class="str s${s}" style="top:${18 + (s - 1) * 7}px"></span>`).join('');
    row.forEach((c, m) => { for (let i = 0; i < st; i++) pArpNotes(a.steps[i], c, a.bass, i).forEach(o => {
      h += `<span class="nt${o.bs ? ' bs' : ''}" style="left:${((m * st + i + .5) / N * 100).toFixed(2)}%;top:${18 + (o.n - 1) * 7}px"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${FLR_PICK}"/></svg></span>`; }); });
    out += `<div class="row">${h}</div>`;
  }
  return `<div class="flr-ap" role="img" aria-label="L’arpège sur les six cordes, un médiator par note">${out}</div>`;
}
function flrAltHTML(p) {
  const w = pWay(p);
  if (w === 'arp') return flrArpHTML(p);
  const tk = w !== 'rh' && p.rec ? FB_TKRH[fbTkKey(p.rec)] : null;
  if (w !== 'rh' && !tk) return '';
  const chs = p.chords.length ? p.chords : [null], gr = [];
  chs.forEach(c => { const rh = tk ? tk : (c && c.rhythm) || p.rhythm, k = JSON.stringify(rh), g = gr[gr.length - 1];
    if (g && g.k === k) g.n.push(c); else gr.push({k, rh, n: [c]}); });
  return gr.map(g => { const nm = g.n.filter(Boolean).map(c => esc((FB.simp ? fsSimp(c) : c).name)).join(' · ');
    return `<div class="flr-ab">${nm ? `<span class="cl">${nm}</span>` : ''}<span class="band">${flrCells(g.rh)}</span></div>`; }).join('');
}
const flrNames = p => [...new Set((p.chords || []).map(c => (FB.simp ? fsSimp(c) : c).name))].map(esc).join(' · ');
// sans prise (fiche sans audio, Découvrir) : le lecteur avec seulement les flèches ou l'arpège ; Médi garde son chapeau mais ne tourne pas
function flrFixHTML(p) {
  const st = flrAltHTML(p); if (!st) return '';
  const arp = pWay(p) === 'arp';
  return `<div class="flr-way has fx${arp ? ' arp' : ''}" data-m="arw"><span class="flr-tg fx" aria-hidden="true"><span class="car"><span class="hc c2">${arp ? FLR_ARP : FLR_FL}</span></span><span class="mk">${flrMi(24, 'mkm')}</span></span><div class="flr-stage"><div class="flr-st">${st}</div></div></div>`;
}
const flrMi = (z, c) => `<svg class="flr-mi ${c}" width="${z}" height="${Math.round(z * 1.04)}" viewBox="-20 -10 240 250" aria-hidden="true"><g transform="rotate(-14 100 110)"><path class="b" d="${MEDI_BODY}"/><g class="eyes"><path class="eo" d="M70 92 Q82 74 94 92"/><path class="eo" d="M122 92 Q134 74 146 92"/><rect class="er" x="73" y="66" width="18" height="38" rx="9"/><rect class="er" x="125" y="66" width="18" height="38" rx="9"/></g></g></svg>`;
const flrCols = pk => Array.from({length: FLR_N}, (_, k) => `<i style="--i:${k};--j:${FLR_N - 1 - k};--h:${pk ? Math.round(6 + pk[k] * 32) : 10}"></i>`).join('');
function flrWayHTML(p, i) {
  const arp = pWay(p) === 'arp';
  if (!p.rec) return flrFixHTML(p);   // pas de prise : le même lecteur, face flèches (ou arpège), Médi ne peut pas tourner
  const st = flrAltHTML(p), d = flrDur(i, p), arw = !!FLR.lire[i], bpm = (flrS() && flrS().bpm) || 90, alt = arp ? 'Voir l’arpège' : 'Voir les flèches';
  return `<div class="flr-way has" data-i="${i}" id="flr-w-${i}" data-m="${arw ? 'arw' : 'snd'}" style="--dz:${(120 / bpm).toFixed(3)}s">
    <button type="button" class="flr-tg" onclick="flrTg(${i})" aria-label="${arw ? 'Écouter ma prise' : alt}" data-alt="${alt}"><span class="car"><span class="hc c1">${FLR_SON}</span><span class="hc c2">${arp ? FLR_ARP : FLR_FL}</span></span><span class="mk">${flrMi(24, 'mkm')}</span></button>
    <div class="flr-stage">
      <div class="flr-snd" data-i="${i}" role="slider" tabindex="0" aria-label="Position dans ma prise" aria-valuemin="0" aria-valuemax="${Math.round(d)}" aria-valuenow="0">
        ${flrNames(p) ? `<span class="flr-cl">${flrNames(p)}</span>` : ''}<span class="flr-band"></span><span class="flr-cols">${flrCols(null)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span>
        <span class="flr-tm">0:00 / ${flrFmt(d)}</span>
      </div>
      <button type="button" class="flr-go" onclick="flrToggle(${i},event)" aria-label="Écouter ma prise"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button>
      <div class="flr-st" data-st>${st}</div>
    </div></div>`;
}
async function flrFill(s) {   // l'onde réelle de la prise, puis le rythme écrit (retrouvé dans la prise)
  await Promise.all((s.parts || []).map(async (p, i) => {
    const w = flrW(i); if (!w || !p.rec) return;
    const buf = await recBuffer(p.rec.mediaId).catch(() => null);
    if (!buf || !cur || cur.id !== s.id || !w.isConnected) return;
    const pk = fpPeaks(buf, p.rec.start || 0, Math.min(p.rec.end || buf.duration, buf.duration), FLR_N);
    const c = w.querySelector('.flr-cols'); if (c) { c.innerHTML = flrCols(pk); flrPaint(i); }
  }));
  try { await fbTkFill(s); } catch (e) {}
  for (const [i, p] of (s.parts || []).entries()) {   // le rythme de la prise peut être calculé par un autre appel (fbAfter) : on l'attend, puis on redessine le rythme écrit
    if (!p.rec || pWay(p) === 'rh' || pWay(p) === 'arp') continue;
    const k = fbTkKey(p.rec);
    for (let n = 0; n < 50 && FB_TKRH[k] === null; n++) await new Promise(r => setTimeout(r, 100));
    const st = document.querySelector(`#flr-w-${i} [data-st]`); if (st && cur && cur.id === s.id) st.innerHTML = flrAltHTML(p);
  }
  document.querySelectorAll('#sv-parts .flr-way.has').forEach(w => {   // pas de rythme écrit à montrer : pas de bouton des flèches
    const ok = w.querySelector('.flr-ab, .flr-ap');
    w.classList.toggle('nost', !ok);
    if (!ok && w.dataset.m === 'arw') { w.dataset.m = 'snd'; FLR.lire[+w.dataset.i] = false; flrPaint(+w.dataset.i); }
  });
}
// 03/12 : le même lecteur sert aussi dans Créer (bêta) : la fiche en cours d'écriture (draft) et ses lecteurs à elle
const flrS = () => (typeof curView !== 'undefined' && curView === 'ed' && draft) ? draft : cur;
const flrW = i => document.querySelector(`#v-${flrS() === cur ? 'sheet' : 'ed'} #flr-w-${i}`) || $('flr-w-' + i);
function flrDur(i, p) { const r = (p || (flrS() && flrS().parts[i]) || {}).rec; return r ? Math.max(.1, (r.end || 0) - (r.start || 0)) || r.dur || 1 : 1; }
function flrGeo(w) {
  const s = w.querySelector('.flr-snd'), r = s.getBoundingClientRect();
  return {r, c: [...s.querySelectorAll('.flr-cols i')].map(e => { const q = e.getBoundingClientRect(); return {x: q.left - r.left + q.width / 2, y: q.top - r.top}; })};
}
function flrPaint(i) {
  const w = flrW(i); if (!w) return;
  const S = FLR.P[i] || {t: 0}, d = flrDur(i), on = !!(S.on || S.resume), t = Math.max(0, Math.min(d, S.t || 0));
  w.classList.toggle('on', on); w.classList.toggle('started', t > 0 || on);
  w.querySelector('.flr-tm').textContent = flrFmt(t) + ' / ' + flrFmt(d);
  const sn = w.querySelector('.flr-snd'); sn.setAttribute('aria-valuenow', Math.floor(t));
  w.querySelector('.flr-go').setAttribute('aria-label', S.on ? 'Mettre en pause' : 'Écouter ma prise');
  if (w.dataset.m === 'arw') return;
  const G = flrGeo(w), n = G.c.length; if (!n || !G.r.width) return;
  const cols = sn.querySelectorAll('.flr-cols i'), p = Math.min(1, t / d) * (n - 1), k = Math.min(n - 1, Math.floor(p)), u = p - k;
  cols.forEach((c, j) => c.classList.toggle('lit', j <= k && t > 0));
  const a = G.c[k], b = G.c[Math.min(k + 1, n - 1)], x = a.x + (b.x - a.x) * u;
  let y = a.y + (b.y - a.y) * u, sx = 1, sy = 1, rot = 0;
  if (S.on && !S.drag) {   // un saut par temps, comme le métronome
    const bt = 60 / ((flrS() && flrS().bpm) || 90), nb = Math.floor(t / bt), v = (t % bt) / bt;
    if (nb !== S.nb) {
      S.nb = nb; const c = cols[Math.round(p)]; if (c) { c.classList.remove('land'); void c.offsetWidth; c.classList.add('land'); }
      const ds = sn.querySelector('.flr-dust'); ds.style.transform = `translate(${x - 3}px,${y - 2}px)`; ds.classList.remove('go1'); void ds.offsetWidth; ds.classList.add('go1');
    }
    y -= 14 * 4 * v * (1 - v);
    const q = v < .12 ? 1 - (.12 - v) * 2.2 : v > .9 ? 1 - (v - .9) * 1.2 : 1 + .08 * Math.sin(v * Math.PI);
    sx = 2 - q; sy = q; rot = (v - .5) * 22;
  }
  const ball = sn.querySelector('.flr-ball');
  ball.style.transform = `translate(${x - 6}px,${y - 12}px)`; ball.firstElementChild.style.transform = `rotate(${rot}deg) scale(${sx},${sy})`;
}
async function flrStart(i, t) {
  const p = flrS() && flrS().parts[i]; if (!p || !p.rec) return;
  flrHalt();   // une seule lecture à la fois : l'app (rythme, autre prise) s'arrête
  stopPlay(); if (typeof mtStop === 'function') mtStop();
  const buf = await recBuffer(p.rec.mediaId); if (!buf) { toast('Enregistrement introuvable', true); return; }
  const ac = audio(); if (ac.state === 'suspended') await ac.resume();
  const a = p.rec.start || 0, d = flrDur(i), S = FLR.P[i] = FLR.P[i] || {t: 0};
  if (t != null) S.t = Math.max(0, Math.min(d - .05, t));
  if (S.t >= d - .05) S.t = 0;
  // 03/12 (Lucas) : Médi ▶ joue en boucle, sans blanc, jusqu'à ce qu'on l'arrête
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = a; src.loopEnd = Math.min(buf.duration, a + d); src.connect(OUT(ac)); src.start(0, a + S.t);
  recPlay = {src, part: i, ctx: 'flr'};
  S.on = true; S.R = recPlay; S.t0 = ac.currentTime - S.t; S.ac = ac; S.nb = -1;
  flrPaint(i); cancelAnimationFrame(FLR.raf); FLR.raf = requestAnimationFrame(flrTick);
}
function flrHalt() {   // pause : Médi s'arrête là où il est
  Object.keys(FLR.P).forEach(k => { const S = FLR.P[k]; if (S.on || S.resume) { S.on = false; S.resume = false; S.R = null; flrPaint(+k); } });
}
function flrTick() {
  let any = false;
  Object.keys(FLR.P).forEach(k => {
    const S = FLR.P[k]; if (!S.on) return;
    if (recPlay !== S.R) { S.on = false; flrPaint(+k); return; }   // arrêtée par autre chose (stopPlay)
    const d = flrDur(+k); S.t = (S.ac.currentTime - S.t0) % d;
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
function flrTg(i) {   // Médi tourne : le son ↔ les flèches
  const w = flrW(i); if (!w) return;
  if (FLR.P[i] && FLR.P[i].on) { recStopPlay(); flrHalt(); }
  const arw = w.dataset.m !== 'arw'; FLR.lire[i] = arw;
  w.dataset.m = arw ? 'arw' : 'snd'; w.classList.add('ready');
  const b = w.querySelector('.flr-tg'), mk = b.querySelector('.mk');
  b.setAttribute('aria-label', arw ? 'Écouter ma prise' : b.dataset.alt);
  mk.classList.remove('hop'); void mk.offsetWidth; mk.classList.add('hop');
  if (!arw) setTimeout(() => flrPaint(i), 520);
}
// glisser n'importe où dans le son : la bille suit le doigt ; en lecture, le son reprend au lâcher
document.addEventListener('pointerdown', e => {
  const sn = e.target.closest && e.target.closest('.flr-snd'); if (!sn) return;
  const w = sn.closest('.flr-way'); if (!w || w.dataset.m === 'arw') return;
  e.preventDefault();
  const i = +sn.dataset.i, S = FLR.P[i] = FLR.P[i] || {t: 0};
  try { sn.setPointerCapture(e.pointerId); } catch (er) {}
  if (S.on) { recStopPlay(); S.on = false; S.R = null; S.resume = true; }
  S.drag = true; w.classList.add('look', 'drag');
  const at = cx => { const G = flrGeo(w), a = G.c[0].x, b = G.c[G.c.length - 1].x; return Math.max(0, Math.min(1, (cx - G.r.left - a) / Math.max(1, b - a))) * flrDur(i); };
  const mv = ev => {
    const prev = S.t || 0; S.t = at(ev.clientX); const dd = S.t - prev;
    if (Math.abs(dd) > .02) { w.classList.toggle('ffw', dd > 0); w.classList.toggle('rew', dd < 0); clearTimeout(S.dirT); S.dirT = setTimeout(() => w.classList.remove('ffw', 'rew'), 220); }
    flrPaint(i);
  };
  const up = () => {
    sn.removeEventListener('pointermove', mv); sn.removeEventListener('pointerup', up); sn.removeEventListener('pointercancel', up);
    S.drag = false; w.classList.remove('look', 'drag', 'ffw', 'rew');
    if (S.resume) { S.resume = false; flrStart(i, S.t); } else flrPaint(i);
  };
  mv(e);
  sn.addEventListener('pointermove', mv); sn.addEventListener('pointerup', up); sn.addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => {   // au clavier : une seconde en avant ou en arrière
  const sn = e.target.closest && e.target.closest('.flr-snd'); if (!sn || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
  const i = +sn.dataset.i, S = FLR.P[i] || {t: 0}; e.preventDefault();
  flrSeek(i, (S.t || 0) + (e.key === 'ArrowRight' ? 1 : -1));
});

/* ── lecture ↔ modifier ── */
function flrSet(m) {
  FLR.mode = m; const v = $('v-sheet'); if (!v) return;
  stopPlay();
  flrHalt();
  v.classList.toggle('flr', m === 'lire'); v.classList.toggle('flr-ed', m === 'modif');
  if (cur) viewSheet(cur.id, svAll ? null : svPart);   // la fiche se redessine (lecteurs en lecture, rythmes animés en « Modifier »)
  window.scrollTo(0, 0);
}
function flrEdit() { flrSet('modif'); }
function flrDone() { flrSet('lire'); }

/* ── autour de viewSheet : lecture par défaut à chaque ouverture d'une fiche ── */
(function flrInit() {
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
    if (fresh || FLR.mode === 'lire') { FLR.P = {}; if (fresh) FLR.lire = {}; stopPlay(); }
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
