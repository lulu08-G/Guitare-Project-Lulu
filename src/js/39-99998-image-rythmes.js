/* ═══════ La fiche en image (Partager, Mon carnet) : avec les rythmes (bêta, 03/12, Lucas : « il faut juste ajouter les rythmes ») ═══════
   Sous les accords de chaque partie : son rythme écrit à la main, en flèches (bas / haut / étouffé ×), la force en
   épaisseur (fort = orange), les temps dessous (1 et 2 et…), une mesure par ligne (deux si elles sont courtes).
   Les arpèges (tuiles « Arpège ») ne sont pas dessinés en doigtés. Une partie sans accord mais avec un rythme est gardée. */
const shRh = p => { try { return pWay(p) === 'rh' && p.rhythm ? rhNorm(p.rhythm) : null; } catch (e) { return null; } };
function shRhLayout(r, inner) {   // lignes de cases : [{from, n}]
  const per = rhPerBar(r.mes, r.res), bars = Math.max(1, Math.round(r.cells.length / per)), bpr = per <= 8 && bars > 1 ? 2 : 1, rows = [];
  for (let b = 0; b < bars; b += bpr) rows.push({b, n: Math.min(bpr, bars - b)});
  return {per, rows, cw: inner / (per * bpr)};
}
const SH_RH_ROW = 132;
function shRhDraw(x, r, ox, oy, inner) {
  const L = shRhLayout(r, inner), spb = rhSpb(r.mes, r.res);
  L.rows.forEach((row, k) => {
    const top = oy + k * SH_RH_ROW;
    for (let bb = 0; bb < row.n; bb++) {
      const b = row.b + bb, bx = ox + bb * L.per * L.cw;
      x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(bx + 4, top, L.per * L.cw - 8, 92, 18); x.fill();
      for (let j = 0; j < L.per; j++) {
        const c = r.cells[b * L.per + j], cx = bx + (j + .5) * L.cw, mid = top + 46;
        if (c && (c.d === 'D' || c.d === 'U')) {
          const w = c.a === 2 ? 9 : c.a === 0 ? 4 : 6, col = c.a === 2 ? SH_C.or : c.a === 0 ? SH_C.brume : SH_C.cream, up = c.d === 'U';
          const y1 = mid + (up ? 30 : -30), y2 = mid + (up ? -30 : 30), hd = up ? 1 : -1;
          x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
          x.beginPath(); x.moveTo(cx, y1); x.lineTo(cx, y2 + hd * 6); x.stroke();
          x.beginPath(); x.moveTo(cx - 13, y2 + hd * 15); x.lineTo(cx, y2); x.lineTo(cx + 13, y2 + hd * 15); x.stroke();
        } else if (c && c.d === 'B') {   // 14/12 : la basse seule (un point, une petite flèche)
          const col = c.a === 2 ? SH_C.or : SH_C.cream; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round';
          x.beginPath(); x.arc(cx, mid - 18, 7, 0, 7); x.fill();
          x.beginPath(); x.moveTo(cx, mid - 4); x.lineTo(cx, mid + 24); x.stroke();
          x.beginPath(); x.moveTo(cx - 10, mid + 14); x.lineTo(cx, mid + 24); x.lineTo(cx + 10, mid + 14); x.stroke();
        } else if (c && c.d === 'X') {
          x.strokeStyle = c.a === 2 ? SH_C.or : SH_C.cream; x.lineWidth = c.a === 2 ? 8 : 5; x.lineCap = 'round';
          x.beginPath(); x.moveTo(cx - 13, mid - 15); x.lineTo(cx + 13, mid + 15); x.moveTo(cx + 13, mid - 15); x.lineTo(cx - 13, mid + 15); x.stroke();
        } else { x.fillStyle = SH_C.line; x.beginPath(); x.arc(cx, mid, 4, 0, 7); x.fill(); }
        const lab = rhLabel(r.mes, spb, j % spb, Math.floor(j / spb)), beat = j % spb === 0;
        x.fillStyle = beat ? SH_C.cream : SH_C.brume; x.font = shFont(beat ? 700 : 500, beat ? 26 : 22); x.textAlign = 'center';
        x.fillText(lab, cx, top + 122);
      }
    }
  });
  return L.rows.length * SH_RH_ROW;
}
{ const _d = shDraw; shDraw = function (s) {
  try {
    const W = 1080, P = 72, COLS = 4, cw = (W - P * 2) / COLS, CH = 300, inner = W - P * 2;
    const simp = typeof FB !== 'undefined' && FB.simp;
    const isRf = c => typeof rfIs === 'function' && rfIs(c);
    const parts = (s.parts || []).map((p, i) => ({n: p.name || (s.parts.length > 1 ? 'Partie ' + (i + 1) : ''), rep: +(p.repeat || p.reps || 0),
      ch: (p.chords || []).filter(c => c.name && !isRf(c)).map(c => simp ? fsSimp(c) : c), rh: shRh(p)})).filter(p => p.ch.length || p.rh);
    parts.forEach(p => { p.rhH = p.rh ? 52 + shRhLayout(p.rh, inner).rows.length * SH_RH_ROW : 0; p.chH = Math.ceil(p.ch.length / COLS) * CH; });
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = shFont(800, 84, 'd'); const tl = shWrap(meas, s.title || 'Ma fiche', W - P * 2).slice(0, 3);
    meas.font = shFont(500, 32); const memo = s.memo ? shWrap(meas, s.memo, W - P * 2 - 56).slice(0, 6) : [];
    let H = P + tl.length * 92 + 70;
    parts.forEach(p => { H += (p.n ? 70 : 10) + p.chH + p.rhH + 40; });
    if (memo.length) H += memo.length * 46 + 70;
    H += 150;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.fillStyle = SH_C.bg; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic';
    let y = P + 70;
    x.fillStyle = SH_C.cream; x.font = shFont(800, 84, 'd'); x.textAlign = 'left';
    tl.forEach(l => { x.fillText(l, P, y); y += 92; });
    const meta = [s.artist && s.artist !== '—' ? s.artist : '', s.capo > 0 ? 'capo ' + s.capo : 'sans capo', s.bpm ? 'tempo ' + s.bpm : ''].filter(Boolean).join(' · ');
    x.fillStyle = SH_C.brume; x.font = shFont(500, 34); x.fillText(meta, P, y - 30); y += 40;
    parts.forEach(p => {
      const top = y, h = (p.n ? 70 : 10) + p.chH + p.rhH + 10;
      x.fillStyle = SH_C.s1; x.beginPath(); x.roundRect(P - 24, top, W - P * 2 + 48, h, 36); x.fill();
      if (p.n) { x.fillStyle = SH_C.cream; x.font = shFont(800, 38, 'd'); x.textAlign = 'left'; x.fillText(p.n, P + 8, top + 56);
        if (p.rep > 1) { const tw = x.measureText(p.n).width; x.fillStyle = SH_C.or; x.font = shFont(700, 30); x.fillText('×' + p.rep, P + 24 + tw, top + 56); } }
      const cy = top + (p.n ? 70 : 10);
      p.ch.forEach((ch, k) => shChord(x, ch, P + (k % COLS) * cw, cy + Math.floor(k / COLS) * CH, cw));
      if (p.rh) {
        const ry = cy + p.chH;
        x.fillStyle = SH_C.brume; x.font = shFont(600, 26); x.textAlign = 'left';
        x.fillText('Rythme · ' + p.rh.mes + (s.bpm ? ' · ' + s.bpm : ''), P + 8, ry + 30);
        shRhDraw(x, p.rh, P, ry + 52, inner);
      }
      y = top + h + 30;
    });
    if (memo.length) {
      const h = memo.length * 46 + 44; x.fillStyle = SH_C.s2; x.beginPath(); x.roundRect(P - 24, y, W - P * 2 + 48, h, 28); x.fill();
      x.fillStyle = SH_C.or; x.fillRect(P - 24, y + 20, 6, h - 40);
      x.fillStyle = SH_C.cream; x.font = shFont(500, 32); x.textAlign = 'left'; memo.forEach((l, i) => x.fillText(l, P + 16, y + 56 + i * 46));
    }
    const sy = H - 70; tmSig(x, P + 22, sy - 10, 62);
    x.fillStyle = SH_C.cream; x.font = shFont(800, 34, 'd'); x.textAlign = 'left'; x.fillText('Médi : carnet de guitare', P + 70, sy);
    x.fillStyle = SH_C.brume; x.font = shFont(500, 26); x.textAlign = 'right'; x.fillText('ma fiche, faite dans l’appli', W - P, sy);
    return c;
  } catch (e) { return _d.apply(this, arguments); }
}; }
