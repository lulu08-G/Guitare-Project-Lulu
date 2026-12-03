/* ═══════ PARTAGER DEPUIS LA FICHE (6A, choix de Lucas du 02/12) : seulement avec ?beta ═══════
   Maquette : https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq (section 6). Un petit logo en haut à droite de la fiche
   (Médi qui s'envole, moins générique que l'icône habituelle) ouvre « Partager » :
   - Ma prise en vidéo (6B) : seulement si la fiche a une prise ;
   - La fiche en image : dessinée ici (titre, accords en doigtés, la note, Médi en signature), puis le menu Partager
     du téléphone (ou un téléchargement sur PC) ;
   - La fiche en PDF : la fenêtre « Mon carnet » (printOne) ;
   - Le lien de la fiche : bientôt, avec les comptes (grisé).
   Rien n'est envoyé chez nous : tout est fabriqué dans le téléphone. */
const SH_IC = {
  // 03/12 (Lucas, maquette 3) : Médi qui sort d'une boîte ouverte, à la place de la flèche habituelle
  share: '<path class="shx-b" d="M5 12.5v6.2a2.3 2.3 0 002.3 2.3h9.4a2.3 2.3 0 002.3-2.3v-6.2"/><g class="shx-m"><g transform="translate(12 8.4) rotate(-8) scale(.0602) translate(-100 -111)"><path vector-effect="non-scaling-stroke" d="M100 214 C88 214 20 128 15 78 C10 32 48 8 100 8 C152 8 190 32 185 78 C180 128 112 214 100 214 Z"/><rect class="shx-e" x="72" y="64" width="20" height="42" rx="10"/><rect class="shx-e" x="124" y="64" width="20" height="42" rx="10"/></g></g>',
  vid: '<rect x="3" y="5.5" width="13" height="13" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/>',
  img: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M20.5 15.5l-5-5-9 10"/>',
  pdf: '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M14 3.5V8h4.5M9 13h6M9 16.5h4"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'
};
const shIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${SH_IC[k]}</svg>`;
const shTakes = s => (s && s.media || []).filter(m => m.kind === 'video' || m.kind === 'audio');

function shOpen(e) {
  if (e) e.stopPropagation();
  if (!cur) return;
  let m = $('sh-pop');
  if (!m) {
    m = document.createElement('div'); m.id = 'sh-pop'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Partager');
    m.addEventListener('click', ev => { if (ev.target === m) shClose(); });
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') shClose(); });
    document.body.appendChild(m);
  }
  const nt = shTakes(cur).length + (typeof fpTakes === 'function' ? (cur.parts || []).flatMap(fpTakes).length : 0);   // + les prises du rythme
  const opt = (k, b, s, act, off) => `<button type="button" class="sh-opt${off ? ' off' : ''}"${off ? ' disabled' : ` onclick="${act}"`}><span class="sh-k">${shIc(k)}</span><span class="sh-t"><b>${b}</b><small>${s}</small></span>${off ? '' : '<span class="sh-go" aria-hidden="true">›</span>'}</button>`;
  m.innerHTML = `<div class="sh-box"><div class="ca-grab"></div><h3>Partager</h3>
    ${opt('vid', 'Ma prise en vidéo', nt ? 'Pour TikTok, Reels, Shorts · accords à l’écran' : 'Enregistre d’abord une prise dans la fiche', 'shClose();shVideo()', !nt)}
    ${opt('img', 'La fiche en image', 'Pour WhatsApp, un ami, une story', 'shImage()')}
    ${opt('pdf', 'La fiche en PDF', 'À imprimer, comme « Mon carnet »', 'shClose();printOne()')}
    ${opt('link', 'Le lien de la fiche', 'Bientôt, avec les comptes', '', true)}
    <button type="button" class="sh-x" onclick="shClose()">Fermer</button></div>`;
  m.classList.add('on');
}
function shClose() { const m = $('sh-pop'); if (m) m.classList.remove('on'); }
// remplacée par la vidéo de la prise (6B) quand elle sera là
function shVideo() { toast('La vidéo de ta prise arrive très vite.'); }

/* ── Envoyer un fichier : le menu Partager du téléphone, sinon un téléchargement ── */
async function shSend(blob, name, title) {
  const f = new File([blob], name, {type: blob.type});
  try {
    if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title}); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('L’image est dans tes téléchargements.');
  return true;
}
const shFile = (s, ext) => (String(s.title || 'fiche').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'fiche') + '.' + ext;

/* ── La fiche en image (1080 px de large, couleurs de l'appli) ── */
const SH_C = {bg: '#121014', s1: '#1d1b21', s2: '#28252c', cream: '#f6f1ea', brume: '#a19ca8', line: '#5a5560', or: '#ff8a2a', ink: '#121014'};
function shFont(w, px, fam) { return `${w} ${px}px ${fam === 'd' ? '"Bricolage Grotesque", Inter, sans-serif' : 'Inter, sans-serif'}`; }
function shWrap(x, t, w) {   // coupe un texte en lignes
  const out = []; let line = '';
  for (const word of String(t).split(/\s+/)) { const tr = line ? line + ' ' + word : word; if (x.measureText(tr).width > w && line) { out.push(line); line = word; } else line = tr; }
  if (line) out.push(line); return out;
}
function shMedi(x, cx, cy, size) {   // Médi penché de 14°, deux yeux
  const k = size / 210; x.save(); x.translate(cx, cy); x.rotate(-14 * Math.PI / 180); x.scale(k, k); x.translate(-100, -111);
  x.fillStyle = SH_C.or; x.fill(new Path2D(MEDI_BODY)); x.fillStyle = SH_C.ink;
  [[62, 64], [118, 64]].forEach(([ex, ey]) => { x.beginPath(); x.roundRect(ex, ey, 19, 40, 9.5); x.fill(); });
  x.restore();
}
function shChord(x, c, ox, oy, w) {   // un doigté : 6 cordes, 4 cases
  const n = c.name || '', fr = c.frets || [], fg = c.fingers || [], base = c.base || 1;
  const gx = ox + w * .16, gw = w * .68, dx = gw / 5, gy = oy + 104, dy = 40, H = dy * 4;
  x.fillStyle = SH_C.cream; x.font = shFont(800, 52, 'd'); x.textAlign = 'center'; x.fillText(n, ox + w / 2, oy + 52);
  x.strokeStyle = SH_C.line; x.lineWidth = 2.5;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(gx, gy + i * dy); x.lineTo(gx + gw, gy + i * dy); x.stroke(); }
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(gx + i * dx, gy); x.lineTo(gx + i * dx, gy + H); x.stroke(); }
  if (base <= 1) { x.fillStyle = SH_C.cream; x.fillRect(gx - 2, gy - 8, gw + 4, 9); }
  else { x.fillStyle = SH_C.brume; x.font = shFont(600, 24); x.textAlign = 'right'; x.fillText(base + 'fr', gx - 10, gy + dy * .62); }
  const rel = f => f - (base > 1 ? base - 1 : 0);
  // barré : le même doigt sur plusieurs cordes à la même case
  const done = new Set();
  for (let i = 0; i < 6; i++) {
    const f = fr[i], d = fg[i]; if (!(f > 0) || !d) continue;
    const same = []; for (let j = 0; j < 6; j++) if (fr[j] === f && fg[j] === d) same.push(j);
    if (same.length > 1 && !done.has(d + ':' + f)) {
      done.add(d + ':' + f); const y = gy + (rel(f) - .5) * dy, a = gx + same[0] * dx, b = gx + same[same.length - 1] * dx;
      x.fillStyle = SH_C.cream; x.beginPath(); x.roundRect(a - 16, y - 16, b - a + 32, 32, 16); x.fill();
      x.fillStyle = SH_C.ink; x.font = shFont(700, 20); x.textAlign = 'center'; x.fillText(d, a, y + 7);
      same.forEach(j => done.add('s' + j));
    }
  }
  for (let i = 0; i < 6; i++) {
    const f = fr[i], X = gx + i * dx;
    if (f < 0 || f == null) { x.fillStyle = SH_C.brume; x.font = shFont(600, 26); x.textAlign = 'center'; x.fillText('×', X, gy - 16); }
    else if (f === 0) { x.strokeStyle = SH_C.brume; x.lineWidth = 2.5; x.beginPath(); x.arc(X, gy - 24, 8, 0, 7); x.stroke(); }
    else if (!done.has('s' + i)) {
      const y = gy + (rel(f) - .5) * dy; x.fillStyle = SH_C.cream; x.beginPath(); x.arc(X, y, 16, 0, 7); x.fill();
      if (fg[i]) { x.fillStyle = SH_C.ink; x.font = shFont(700, 20); x.textAlign = 'center'; x.fillText(fg[i], X, y + 7); }
    }
  }
  return 104 + H + 30;
}
function shDraw(s) {
  const W = 1080, P = 72, COLS = 4, cw = (W - P * 2) / COLS, CH = 300;
  const simp = typeof FB !== 'undefined' && FB.simp && typeof fsSimp === 'function';
  const parts = (s.parts || []).map((p, i) => ({n: p.name || (s.parts.length > 1 ? 'Partie ' + (i + 1) : ''), rep: +(p.repeat || p.reps || 0), ch: (p.chords || []).map(c => simp ? fsSimp(c) : c)})).filter(p => p.ch.length);
  const meas = document.createElement('canvas').getContext('2d');
  meas.font = shFont(800, 84, 'd'); const tl = shWrap(meas, s.title || 'Ma fiche', W - P * 2).slice(0, 3);
  meas.font = shFont(500, 32); const memo = s.memo ? shWrap(meas, s.memo, W - P * 2 - 56).slice(0, 6) : [];
  let H = P + tl.length * 92 + 70;
  parts.forEach(p => { H += (p.n ? 70 : 10) + Math.ceil(p.ch.length / COLS) * CH + 40; });
  if (memo.length) H += memo.length * 46 + 70;
  H += 150;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = SH_C.bg; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
  let y = P + 70;
  x.fillStyle = SH_C.cream; x.font = shFont(800, 84, 'd'); x.textAlign = 'left';
  tl.forEach(l => { x.fillText(l, P, y); y += 92; });
  const meta = [s.artist, s.capo > 0 ? 'capo ' + s.capo : 'sans capo', s.bpm ? 'tempo ' + s.bpm : ''].filter(Boolean).join(' · ');
  x.fillStyle = SH_C.brume; x.font = shFont(500, 34); x.fillText(meta, P, y - 30); y += 40;
  parts.forEach(p => {
    const rows = Math.ceil(p.ch.length / COLS), top = y, h = (p.n ? 70 : 10) + rows * CH + 10;
    x.fillStyle = SH_C.s1; x.beginPath(); x.roundRect(P - 24, top, W - P * 2 + 48, h, 36); x.fill();
    if (p.n) { x.fillStyle = SH_C.cream; x.font = shFont(800, 38, 'd'); x.textAlign = 'left'; x.fillText(p.n, P + 8, top + 56);
      if (p.rep > 1) { const tw = x.measureText(p.n).width; x.fillStyle = SH_C.or; x.font = shFont(700, 30); x.fillText('×' + p.rep, P + 24 + tw, top + 56); } }
    p.ch.forEach((ch, k) => shChord(x, ch, P + (k % COLS) * cw, top + (p.n ? 70 : 10) + Math.floor(k / COLS) * CH, cw));
    y = top + h + 30;
  });
  if (memo.length) {
    const h = memo.length * 46 + 44; x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(P - 24, y, W - P * 2 + 48, h, 28); x.fill();
    x.fillStyle = SH_C.or; x.fillRect(P - 24, y + 20, 6, h - 40);
    x.fillStyle = SH_C.cream; x.font = shFont(500, 32); x.textAlign = 'left'; memo.forEach((l, i) => x.fillText(l, P + 16, y + 56 + i * 46));
    y += h + 30;
  }
  // Médi en signature
  y = H - 70; shMedi(x, P + 22, y - 10, 62);
  x.fillStyle = SH_C.cream; x.font = shFont(800, 34, 'd'); x.textAlign = 'left'; x.fillText('Guitar Memory', P + 70, y);
  x.fillStyle = SH_C.brume; x.font = shFont(500, 26); x.textAlign = 'right'; x.fillText('ma fiche, faite dans l’appli', W - P, y);
  return c;
}
async function shImage() {
  if (!cur) return;
  try { await document.fonts.ready; } catch (e) {}
  const c = shDraw(cur);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) { toast('Je n’ai pas réussi à faire l’image.', true); return; }
  shClose();
  await shSend(blob, shFile(cur, 'png'), cur.title || 'Ma fiche');
}

/* ── Au lancement : le petit logo en haut à droite de la fiche ── */
(function shInit() {
  if (!fsBeta()) return;
  const menu = $('sv-menu'); if (!menu) return;
  menu.insertAdjacentHTML('beforebegin', `<button type="button" class="btn-icon sv-share" onclick="shOpen(event)" aria-label="Partager la fiche" title="Partager">${shIc('share')}</button>`);
})();
// le geste du logo Partager, partout où il est touché
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.sv-share,.csh-btn'); if (!b) return;
  const s = b.querySelector('svg'); if (!s) return;
  s.classList.remove('shx-go'); void s.getBoundingClientRect(); s.classList.add('shx-go');
  clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('shx-go'), 700);
});
