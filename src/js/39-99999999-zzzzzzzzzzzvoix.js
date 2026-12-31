/* ═══════ LE STUDIO, LE SON DE CHAQUE PISTE (31/12, demande de Lucas) ═══════
   « Le truc que tout le monde utilise pour avoir une belle voix, plusieurs types, et modifier à part la guitare et la voix. »
   Ici : le moteur (justesse + couleurs), tout dans le téléphone, rien n'est envoyé. L'écran est dans 39-…studio (outil « Son » d'une piste).
   La justesse, en quatre temps :
     1. la note chantée toutes les 10 ms (corrélation normalisée, puis le chemin le plus probable : pas de saut d'octave) ;
     2. la note voulue : la plus proche dans le ton du morceau, sans clignoter entre deux notes (chemin le plus probable aussi) ;
     3. le décalage : « Juste » déplace chaque note d'un bloc, le vibrato et les glissés restent ; « Robot » colle à la note, tout droit ;
     4. on recolle la voix période par période (PSOLA) : la note change, pas le timbre ni la durée. Consonnes et souffles intacts.
   Le ton : les accords de la fiche (capo compris) + ce qu'on entend dans les autres pistes, avec leur diapason (une guitare un peu basse → la voix s'accorde sur elle).
   Le mot « Auto-Tune » est une marque : ne jamais l'écrire dans l'appli. */
const TQV = {
  voix: [['', 'Telle quelle'], ['juste', 'Juste'], ['studio', 'Studio'], ['robot', 'Robot'], ['double', 'Doublée'], ['choeur', 'Chœur'], ['radio', 'Radio']],
  gtr: [['', 'Telle quelle'], ['chaude', 'Chaude'], ['brille', 'Brillante'], ['ample', 'Ample'], ['ampli', 'Ampli'], ['disque', 'Vieux disque']]};
const TQV_D = {juste: 80, studio: 60, robot: 100, double: 55, choeur: 55, radio: 70, chaude: 60, brille: 60, ample: 55, ampli: 50, disque: 65};   // la dose de départ
const TQV_TON = ['juste', 'studio', 'robot', 'double', 'choeur'];   // ceux qui accordent la voix
const TQV_N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], TQV_G = {M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10]};

/* ── 1. la note chantée ── */
function tqvLow(x, sr) {   // la voix entre 60 et 1000 Hz, à 8 kHz environ : le reste ne sert pas à trouver la note
  const K = Math.max(1, Math.round(sr / 8000)), n = Math.floor(x.length / K), o = new Float32Array(n), a = Math.exp(-2 * Math.PI * 1100 / sr), b = Math.exp(-2 * Math.PI * 55 / sr); let p = 0, q = 0, h = 0, l = 0;
  for (let i = 0, j = 0, c = 0; i < x.length && j < n; i++) { p = x[i] * (1 - a) + p * a; q = p * (1 - a) + q * a; h = b * (h + q - l); l = q; if (++c === K) { c = 0; o[j++] = h; } }
  return {d: o, sr: sr / K, K};
}
async function tqvPitch(x, sr, tick) {   // {f: Hz ou 0, c: sûreté} toutes les 10 ms
  const L = tqvLow(x, sr), d = L.d, fs = L.sr, H = fs / 100, N = Math.max(1, Math.floor(d.length / H)), mn = Math.floor(fs / 900), mx = Math.ceil(fs / 70), W = Math.round(fs * .032), C = [], E = new Float32Array(N); let top = 0;
  for (let k = 0; k < N; k++) { const c = Math.round(k * H); let e = 0; for (let i = Math.max(0, c - W / 2 | 0), z = Math.min(d.length, c + W / 2 | 0); i < z; i++) e += d[i] * d[i]; E[k] = Math.sqrt(e / W); } const so = Float32Array.from(E).sort(); top = so[Math.floor(N * .95)] || 0; const seuil = Math.max(.0006, top * .035);
  const nc = new Float32Array(mx + 2);
  for (let k = 0; k < N; k++) {
    if (E[k] < seuil) { C.push([]); continue; } const c = Math.round(k * H);
    for (let t = mn - 1; t <= mx + 1; t++) { let s = 0, a = 1e-9, b = 1e-9; const i0 = c - (W + t >> 1); for (let i = Math.max(0, i0), z = Math.min(d.length - t, i0 + W); i < z; i++) { const u = d[i], v = d[i + t]; s += u * v; a += u * u; b += v * v; } nc[t] = s / Math.sqrt(a * b); }
    const p = []; for (let t = mn; t <= mx; t++) if (nc[t] > .45 && nc[t] >= nc[t - 1] && nc[t] > nc[t + 1]) { const u = nc[t - 1], v = nc[t], w = nc[t + 1], q = (u - w) / (2 * (u - 2 * v + w) || 1); p.push({f: fs / (t + q), v: v - (u - w) * q / 4}); }
    p.sort((a, b) => b.v - a.v); C.push(p.slice(0, 5)); if (k % 400 === 399) { if (tick) tick(k / N); await tqsPause(); }
  }
  // le chemin : chaque note possible coûte son doute et sa longueur (à doute égal, la plus aiguë : une octave en dessous se ressemble toujours), un saut coûte sa taille
  let P = null; const back = [], cost = []; for (let k = 0; k < N; k++) { const l = C[k].map(p => ({f: Math.log2(p.f), e: 1 - p.v - .035 * Math.log2(p.f / 70)})).concat({f: 0, e: .42}), now = [], bk = []; l.forEach((q, i) => { if (!P) { now[i] = q.e; bk[i] = -1; return; } let b = 1e9, bi = 0; P.l.forEach((r, j) => { const m = P.c[j] + (q.f && r.f ? Math.min(1.2, Math.abs(q.f - r.f) * 1.9) : q.f || r.f ? .16 : 0); if (m < b) { b = m; bi = j; } }); now[i] = b + q.e; bk[i] = bi; }); P = {l, c: now}; back.push(bk); cost.push(l); }
  const f = new Float32Array(N), v = new Float32Array(N); let i = P.c.indexOf(Math.min(...P.c)); for (let k = N - 1; k >= 0; k--) { const q = cost[k][i]; if (q.f) { f[k] = Math.pow(2, q.f); v[k] = 1 - q.e - .035 * Math.log2(f[k] / 70); } i = back[k][i]; }
  let ok = 0, tot = 0; for (let k = 0; k < N; k++) if (E[k] > top * .12) { tot++; ok += v[k] > .82 ? 1 : 0; }
  return {f, v, E, H: sr / 100, seule: tot > 20 ? ok / tot : 0};   // seule : la part du temps où l'on entend une seule note claire (une voix seule : beaucoup ; une guitare avec : peu)
}

/* ── le ton du morceau ── */
function tqvChord(n) {   // les notes d'un accord d'après son nom ; rien si ce n'en est pas un
  const m = /^([A-G])([#b♯♭]?)(m(?!aj)|min|-)?(.*)$/.exec(String(n || '').trim()); if (!m || /[a-z]{4,}/i.test(m[4].replace(/maj|dim|aug|sus|add/g, ''))) return null; const r = ({C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (/[#♯]/.test(m[2]) ? 1 : m[2] ? 11 : 0)) % 12, x = m[4];
  return {r, p: [0, /sus2/.test(x) ? 2 : /sus/.test(x) ? 5 : /^5/.test(x) ? 7 : m[3] || /dim|°/.test(x) ? 3 : 4, /dim|°/.test(x) ? 6 : /aug|\+/.test(x) ? 8 : 7].map(q => (r + q) % 12)};
}
const tqvShift = s => ((+s.capo || 0) - (/demi-ton plus bas/i.test(s.tuning || '') ? 1 : 0) + 24) % 12;   // des accords de la fiche à ce qu'on entend
async function tqvChroma(b, to) {   // combien chaque note sonne (12 cases) + le diapason (en demi-tons, −0,5 à 0,5)
  const K = Math.max(1, Math.round(b.sampleRate / 11025)), sr = b.sampleRate / K, d = b.getChannelData(0), N = 4096, n = Math.min(Math.floor(d.length / K), Math.floor(sr * (to || 60))), h = new Float32Array(12); let X = 0, Y = 0; const re = new Float32Array(N), im = new Float32Array(N), pk = [];
  for (let s = 0, k = 0; s + N < n; s += N / 2, k++) { for (let i = 0; i < N; i++) { let v = 0; for (let j = 0; j < K; j++) v += d[(s + i) * K + j]; re[i] = v / K * (.5 - .5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0; } tqsFFT(re, im); const M = new Float32Array(N / 2); let mx = 0; for (let i = 1; i < N / 2; i++) { M[i] = Math.hypot(re[i], im[i]); if (i * sr / N < 1300 && M[i] > mx) mx = M[i]; }
    if (mx > .5) for (let i = Math.ceil(75 * N / sr); i < 1300 * N / sr; i++) if (M[i] > mx * .08 && M[i] > M[i - 1] && M[i] >= M[i + 1]) { const u = Math.log(M[i - 1] + 1e-9), v = Math.log(M[i]), w = Math.log(M[i + 1] + 1e-9), f = (i + (u - w) / (2 * (u - 2 * v + w) || 1)) * sr / N, t = 69 + 12 * Math.log2(f / 440), g = Math.sqrt(M[i] / mx); if (f > 150) { X += g * Math.cos(2 * Math.PI * t); Y += g * Math.sin(2 * Math.PI * t); } pk.push(t, g * (f < 700 ? 1 : .4)); }
    if (k % 40 === 39) await tqsPause(); }
  const net = Math.hypot(X, Y) / (pk.reduce((a, v, i) => a + (i % 2 ? v : 0), 0) + 1e-9), tun = net > .12 ? Math.atan2(Y, X) / (2 * Math.PI) : 0; for (let i = 0; i < pk.length; i += 2) h[((Math.round(pk[i] - tun) % 12) + 12) % 12] += pk[i + 1]; return {h, tun, ok: pk.length > 60};
}
const TQV_KK = {M: [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], m: [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]};   // Krumhansl
function tqvKey(h) {   // le ton qui ressemble le plus
  const co = (a, b) => { const ma = a.reduce((x, y) => x + y) / 12, mb = b.reduce((x, y) => x + y) / 12; let s = 0, u = 0, v = 0; for (let i = 0; i < 12; i++) { s += (a[i] - ma) * (b[i] - mb); u += (a[i] - ma) ** 2; v += (b[i] - mb) ** 2; } return s / Math.sqrt(u * v || 1); }; let best = null;
  for (const m of ['M', 'm']) for (let r = 0; r < 12; r++) { const s = co(Array.from(h), Array.from({length: 12}, (_, i) => TQV_KK[m][(i - r + 12) % 12])); if (!best || s > best.s) best = {r, m, s}; } return best;
}
async function tqvTon(s, bufs, voix) {   // {r, m, tun, p: les notes permises et leur prix}
  const h = new Float32Array(12), sh = tqvShift(s), ac = new Set(); let tun = 0, w = 0; const add = (a, k) => { const t = a.reduce((x, y) => x + y, 0) || 1; a.forEach((v, i) => { h[i] += v / t * k; }); };
  const L = (s.parts || []).flatMap(p => p.chords || []).map(c => tqvChord(c && c.name)).filter(Boolean), a = new Float32Array(12); L.forEach(c => c.p.forEach((q, i) => { const n = (q + sh) % 12; a[n] += i ? 1 : 1.6; ac.add(n); })); if (L.length) { add(a, L.length > 2 ? 1.5 : .7); w += 1; }
  for (const b of bufs) { const c = await tqvChroma(b); if (c.ok) { add(c.h, 1); if (!tun) tun = c.tun; w += 1; } }
  if (!w && voix) { const a = new Float32Array(12); for (let i = 0; i < voix.f.length; i++) if (voix.f[i]) a[((Math.round(69 + 12 * Math.log2(voix.f[i] / 440)) % 12) + 12) % 12]++; add(a, 1); }
  const k = tqvKey(h); return {r: k.r, m: k.m, tun, ac: [...ac]};
}

/* ── 2 et 3. la note voulue, et de combien décaler ── */
function tqvBut(P, ton, dur) {   // la note voulue toutes les 10 ms (demi-tons), 0 si on ne chante pas
  const N = P.f.length, G = new Set(TQV_G[ton.m].map(q => (q + ton.r) % 12)), A = new Set(ton.ac || []), px = n => G.has(((n % 12) + 12) % 12) ? 0 : A.has(((n % 12) + 12) % 12) ? (dur ? 1 : .16) : dur ? 9 : .34, out = new Float32Array(N), s = Float32Array.from(P.f, f => f ? 69 + 12 * Math.log2(f / 440) - ton.tun : 0); let k = 0;
  while (k < N) { if (!s[k]) { k++; continue; } let z = k; while (z < N && s[z]) z++; let mn = 1e9, mx = 0; for (let i = k; i < z; i++) { mn = Math.min(mn, s[i]); mx = Math.max(mx, s[i]); } const lo = Math.floor(mn) - 2, S = Math.ceil(mx) + 2 - lo, sw = dur ? .9 : 2.6; let c = new Float32Array(S); const bk = [];
    for (let i = k; i < z; i++) { let b = 0; for (let j = 1; j < S; j++) if (c[j] < c[b]) b = j; const n = new Float32Array(S), q = new Int16Array(S); for (let j = 0; j < S; j++) { const d = Math.abs(s[i] - lo - j), st = c[j] <= c[b] + sw; q[j] = st ? j : b; n[j] = (st ? c[j] : c[b] + sw) + Math.min(2.5, d * d * 1.4 + d * .3) + px(lo + j); } c = n; bk.push(q); }
    let b = 0; for (let j = 1; j < S; j++) if (c[j] < c[b]) b = j; for (let i = z - 1; i >= k; i--) { out[i] = lo + b; b = bk[i - k][b]; } k = z; }
  return {but: out, s};
}
function tqvDec(P, ton, o) {   // o : {am: 0 à 1, dur: collé à la note} → le décalage en demi-tons toutes les 10 ms
  const {but, s} = tqvBut(P, ton, o.dur), N = s.length, d = new Float32Array(N); let k = 0;
  while (k < N) { if (!but[k]) { k++; continue; } let z = k; while (z < N && but[z] === but[k]) z++;
    if (o.dur) for (let i = k; i < z; i++) d[i] = (but[i] - s[i]) * o.am;
    else { const v = Array.from(s.subarray(k, z)), n = v.length, c = n > 12 ? v.slice(Math.floor(n * .2), Math.ceil(n * .9)) : v, m = c.reduce((x, y) => x + y) / c.length, dr = v.map((_, i) => { let q = 0, w = 0; for (let j = Math.max(0, i - 14); j <= Math.min(n - 1, i + 14); j++) { q += v[j]; w++; } return q / w - m; });   // la note d'un bloc, et la moitié de ce qui dérive lentement ; le vibrato (5 à 7 fois par seconde) reste
      const e = n < 7 ? .35 : 1; for (let i = 0; i < n; i++) d[k + i] = ((but[k] - m) - Math.max(-.6, Math.min(.6, dr[i])) * .55) * o.am * e; }
    k = z; }
  const T = o.dur ? 1 : 5, r = new Float32Array(N); for (let i = 0; i < N; i++) { if (!but[i]) continue; let q = 0, w = 0; for (let j = i - T; j <= i + T; j++) if (j >= 0 && j < N && but[j]) { const g = T + 1 - Math.abs(i - j); q += d[j] * g; w += g; } r[i] = q / w; } return {d: r, but, s};
}

/* ── 4. recoller la voix, période par période ── */
function tqvMarks(x, sr, P) {   // une marque par période, posée là où l'onde se ressemble ; toutes les 5 ms ailleurs
  const n = x.length, M = [], T = [], V = [], at = i => P.f[Math.min(P.f.length - 1, Math.max(0, Math.round(i / P.H)))], h = Math.round(sr * .005); let i = 0, on = false;
  while (i < n) { const f = at(i); if (!f) { M.push(i); T.push(h); V.push(0); i += h; on = false; continue; } const t = sr / f;
    if (!on) { let b = i, m = 0; for (let j = i; j < Math.min(n, i + t); j++) { const a = Math.abs(x[j]); if (a > m) { m = a; b = j; } } if (b > i + h) { M.push(i); T.push(h); V.push(0); } i = b; on = true; M.push(i); T.push(t); V.push(1); }
    const p = i, w = Math.round(t * .5), a = Math.max(1, Math.round(p + t * .82)), z = Math.round(p + t * 1.18); let bs = -2, bj = Math.round(p + t);
    if (z + w < n && p - w >= 0) for (let j = a; j <= z; j++) { let s = 0, u = 1e-9, v = 1e-9; for (let q = -w; q < w; q += 2) { const A = x[p + q], B = x[j + q]; s += A * B; u += A * A; v += B * B; } const c = s / Math.sqrt(u * v) - Math.abs(j - p - t) / t * .12; if (c > bs) { bs = c; bj = j; } }
    i = bj; if (i < n) { const f2 = at(i); if (f2) { M.push(i); T.push(i - p); V.push(1); } else { M.push(i); T.push(h); V.push(0); i += h; on = false; } } }
  return {M, T, V};
}
async function tqvColle(x, sr, P, mk, dec, un) {   // dec(k) : le décalage en demi-tons ; un : le niveau de ce qui n'est pas chanté
  const n = x.length, y = new Float32Array(n), w = new Float32Array(n), {M, T, V} = mk; let o = 0, k = 0, c = 0;
  while (o < n && k < M.length) { while (k + 1 < M.length && Math.abs(M[k + 1] - o) <= Math.abs(M[k] - o)) k++; const v = V[k], t = T[k], i0 = M[k], a = k ? Math.min(i0 - M[k - 1], t * 1.6) : t, b = k + 1 < M.length ? Math.min(M[k + 1] - i0, t * 1.6) : t, L = Math.max(16, Math.round(v ? t : a)), R = Math.max(16, Math.round(v ? t : b)), g = v ? 1 : un, O = Math.round(o);
    for (let j = -L; j < R; j++) { const q = O + j, p = i0 + j; if (q < 0 || q >= n || p < 0 || p >= n) continue; const e = .5 + .5 * Math.cos(Math.PI * j / (j < 0 ? L : R)); y[q] += x[p] * e * g; w[q] += e; }
    if (v) { const nx = k + 1 < M.length ? M[k + 1] - i0 : t; o += Math.min(nx, t * 1.6) / Math.pow(2, dec(i0) / 12); if (k + 1 < M.length && !V[k + 1] && o >= M[k + 1] - t * .3) { k++; o = M[k]; } } else { if (++k >= M.length) break; o = M[k]; } if (++c % 6000 === 0) await tqsPause(); }
  for (let i = 0; i < n; i++) y[i] /= Math.max(.6, w[i]); return y;
}
/*FIN MOTEUR*/

/* ── les couleurs : ce qu'on ajoute après la justesse ; d = la dose, de 0 à 1 ── */
const TQV_COUL = {
  juste: d => ({hp: 85, eq: [[320, 1, -2], [3500, .8, 1.5]], air: 1.5, thr: -22, ratio: 2, rev: .05, len: 1, ess: 1}),
  studio: d => ({hp: 95, eq: [[300, 1, -2 - 3 * d], [3400, .8, 2 + 3 * d]], air: 2 + 4 * d, thr: -20 - 12 * d, ratio: 2 + 2.5 * d, rev: .06 + .16 * d, len: 1.5, ess: 1}),
  robot: d => ({hp: 100, eq: [[300, 1, -3], [3600, .8, 3]], air: 4, thr: -28, ratio: 4, rev: .1, len: 1.3, echo: .1, ess: 1}),
  double: d => ({hp: 95, eq: [[300, 1, -2.5], [3400, .8, 2]], air: 3, thr: -24, ratio: 2.5, rev: .1, len: 1.4, ess: 1}),
  choeur: d => ({hp: 95, eq: [[300, 1, -2.5], [3400, .8, 1.5]], air: 2.5, thr: -24, ratio: 2.5, rev: .16 + .1 * d, len: 2, ess: 1}),
  radio: d => ({hp: 200 + 350 * d, hp2: 1, lp: 6500 - 3600 * d, eq: [[1500, .9, 3 + 4 * d]], thr: -26, ratio: 5, drive: 1.5 + 5 * d, rev: 0}),
  chaude: d => ({hp: 60, bas: 1 + 4 * d, eq: [[2800, .7, -1 - 2 * d]], air: -2 - 5 * d, thr: -22, ratio: 2 + d, drive: .4 + 1.1 * d, rev: .05, len: 1}),
  brille: d => ({hp: 95, eq: [[240, .9, -1.5 - 2.5 * d], [4800, .7, 1.5 + 3 * d]], air: 2 + 5 * d, thr: -24, ratio: 2.5, rev: .07, len: 1.2}),
  ample: d => ({hp: 80, eq: [[300, 1, -2]], air: 2, thr: -22, ratio: 2, choir: .25 + .5 * d, rev: .1 + .26 * d, len: 2.4}),
  ampli: d => ({hp: 95, eq: [[420, .8, -2], [2300, .9, 3]], lp: 5200, thr: -26, ratio: 3, drive: 2 + 12 * d, rev: .08, len: 1}),
  disque: d => ({hp: 120 + 200 * d, lp: 8500 - 5000 * d, eq: [[1200, .7, 1 + 2 * d]], thr: -26, ratio: 4, drive: 1 + 2 * d, wow: .3 + .9 * d, crak: .0012 + .003 * d, rev: 0})};
function tqvEss(x, sr) {   // les « s » qui sifflent, adoucis seulement quand ils dépassent la voix
  const a = Math.exp(-2 * Math.PI * 5200 / sr), q = Math.exp(-1 / (sr * .004)); let l = 0, m = 0, eh = 0, ea = 0; for (let i = 0; i < x.length; i++) { l = x[i] * (1 - a) + l * a; m = l * (1 - a) + m * a; const h = x[i] - m; eh = Math.max(Math.abs(h), eh * q); ea = Math.max(Math.abs(m), ea * (1 - (1 - q) / 12)); const g = eh > ea * .5 && eh > .004 ? Math.max(.35, ea * .5 / eh) : 1; x[i] = m + h * g; } return x;
}
async function tqvCoul(L, sr, o) {   // L : les couches [{y: un ou deux canaux, pan, g, dl}] → un son stéréo
  const n = L[0].y[0].length, nd = o.drive ? 2 : 1, lat = Math.round(.006 * sr), ac = new OfflineAudioContext(2, n + lat, sr), G = v => { const g = ac.createGain(); g.gain.value = v; return g; }, F = (t, f, q, g) => { const b = ac.createBiquadFilter(); b.type = t; b.frequency.value = f; if (q != null) b.Q.value = q; if (g != null) b.gain.value = g; return b; }, sum = G(1); let c = sum; const suite = x => { c.connect(x); c = x; };
  for (const l of L) { const b = ac.createBuffer(l.y.length, n, sr); l.y.forEach((y, i) => b.copyToChannel(y, i)); const s = ac.createBufferSource(), g = G(l.g), d = ac.createDelay(.2), p = ac.createStereoPanner(); s.buffer = b; d.delayTime.value = l.dl || 0; p.pan.value = l.pan || 0; g.gain.value = l.g * (l.y.length > 1 ? 1 : 1.414); s.connect(g); g.connect(d); d.connect(p); p.connect(sum); s.start(); }
  if (o.wow) { const d = ac.createDelay(.1), w = ac.createOscillator(), g = G(o.wow * .0011); d.delayTime.value = .004; w.frequency.value = .62; w.connect(g); g.connect(d.delayTime); w.start(); suite(d); }
  suite(F('highpass', o.hp, .7)); if (o.hp2) suite(F('highpass', o.hp, .7)); if (o.bas) suite(F('lowshelf', 170, null, o.bas));
  if (o.drive) { const k = o.drive, w = ac.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv[i] = (Math.tanh(x * k + .12) - Math.tanh(.12)) / Math.tanh(k); } w.curve = cv; w.oversample = '2x'; const pre = G(o.pre || 1); suite(pre); suite(w); }
  (o.eq || []).forEach(e => suite(F('peaking', e[0], e[1], e[2]))); if (o.air) suite(F('highshelf', o.air < 0 ? 4500 : 9500, null, o.air)); if (o.lp) { suite(F('lowpass', o.lp, .8)); suite(F('lowpass', o.lp * 1.15, .6)); }
  const cp = ac.createDynamicsCompressor(); cp.threshold.value = o.thr; cp.knee.value = 10; cp.ratio.value = o.ratio; cp.attack.value = .008; cp.release.value = .2; suite(cp); const out = G(1); c.connect(out);
  if (o.choir) [[-1, .013, .7], [1, .019, .53]].forEach(([p, t, f]) => { const d = ac.createDelay(.1), w = ac.createOscillator(), g = G(.0022), pn = ac.createStereoPanner(), v = G(o.choir); d.delayTime.value = t; w.frequency.value = f; w.connect(g); g.connect(d.delayTime); w.start(); pn.pan.value = p * .9; c.connect(d); d.connect(v); v.connect(pn); pn.connect(out); });
  if (o.echo) { const d = ac.createDelay(1), f = G(.3), v = G(o.echo); d.delayTime.value = o.et || .33; c.connect(d); d.connect(f); f.connect(d); d.connect(v); v.connect(out); }
  if (o.rev) { const p = ac.createDelay(.1), cv = ac.createConvolver(), v = G(o.rev); p.delayTime.value = .018; cv.buffer = lsnIR(ac, o.len); c.connect(p); p.connect(cv); cv.connect(v); v.connect(out); }
  out.connect(ac.destination); const r = await ac.startRendering(), b = audio().createBuffer(2, n, sr); for (let i = 0; i < 2; i++) b.copyToChannel(r.getChannelData(i).subarray(lat), i);   // le compresseur retarde de 6 ms : on le rend, la piste ne bouge pas
  if (o.crak) { const q = lsnRand(41), A = b.getChannelData(0), B = b.getChannelData(1); let z = 0; for (let i = 0; i < n; i++) { const v = q(); if (v > .99985) z = q(); z *= .86; const e = z * o.crak * 9 + v * o.crak * .35; A[i] += e; B[i] += e; } } return b;
}

/* ── un son pour une piste : fx = {k: lequel, d: la dose} ; le ton : TQS.cle (choisi) ou TQS.tonA (Médi l'a trouvé) ── */
const TQV_OLD = new Error('périmé'), tqvFam = t => t.k === 'voix' ? 'voix' : 'gtr', tqvTonK = () => TQS.cle ? {...TQS.tonA, ...TQS.cle} : TQS.tonA;
const tqvFxK = t => { if (!t || !t.fx) return ''; const T = TQV_TON.includes(t.fx.k) && tqvTonK(); return t.fx.k + t.fx.d + (T ? '/' + T.r + T.m + Math.round((T.tun || 0) * 50) : ''); };
async function tqvEntend() {   // le ton du morceau, une fois par ensemble de pistes
  if (!TQS.T.some(t => t.fx && TQV_TON.includes(t.fx.k))) return; const o = [], v = []; TQS.T.forEach(t => { const S = t.C[0] && TQS.S[t.C[0].mid]; if (S && S.buf.sampleRate > 9000) (t.k === 'voix' ? v : o).push([t.C[0].mid, S]); }); const sig = o.map(x => x[0]).join() + '|' + (o.length ? '' : v.map(x => x[0]).join()); if (TQS.tonS === sig && TQS.tonA) return;
  const P = !o.length && v[0] ? await tqvP(v[0][1]) : null, T = await tqvTon(TQS.s || {}, o.slice(0, 3).map(x => x[1].buf), P); TQS.tonA = T; TQS.tonS = sig;
}
const tqvMono = b => { const x = Float32Array.from(b.getChannelData(0)); if (b.numberOfChannels > 1) { const y = b.getChannelData(1); for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) / 2; } return x; };
const tqvP = (S, tick) => S.P ? Promise.resolve(S.P) : tqvPitch(tqvMono(S.buf), S.buf.sampleRate, tick).then(P => S.P = P);
async function tqvSon(b, t, S, k0) {   // → {b, g} : le son préparé, au même volume que la prise
  const fx = t.fx, d = fx.d / 100, sr = b.sampleRate, L0 = lsnLoud(b), av = v => { const e = tqsQ('.tqs-fxp i'); if (e) e.style.width = Math.round(v * 100) + '%'; }, tick = (a, z) => p => { if (!TQS.s || tqvFxK(t) !== k0) throw TQV_OLD; av(a + (z - a) * p); }; if (sr < 9000 || L0 < -58) return {b, g: 1};
  let L; const o = TQV_COUL[fx.k](d);
  if (TQV_TON.includes(fx.k)) {
    const P = await tqvP(S, tick(0, .5)), x = tqvMono(b); tick(0, .5)(1); const mk = tqvMarks(x, sr, P); await tqsPause(); tick(0, .6)(1); const T = tqvTonK(), at = i => Math.min(P.f.length - 1, Math.round(i / P.H)), D = tqvDec(P, T, {am: {juste: d, studio: .55 + .4 * d, robot: .4 + .6 * d, double: .8, choeur: .9}[fx.k], dur: fx.k === 'robot'}), main = await tqvColle(x, sr, P, mk, i => D.d[at(i)], 1); tick(0, .75)(1); if (o.ess) tqvEss(main, sr); L = [{y: [main], g: 1}];
    if (fx.k === 'double') for (const [s, dl, p] of [[1, .019, -.85], [-1, .031, .85]]) { const y = await tqvColle(x, sr, P, mk, i => D.d[at(i)] + s * (.09 + .05 * Math.sin(i / sr * (s > 0 ? 2.1 : 1.7))), .6); L.push({y: [y], g: .25 + .55 * d, dl, pan: p}); tick(0, .85)(1); }
    if (fx.k === 'choeur') { const G = TQV_G[T.m].map(q => (q + T.r) % 12), pas = (n, s) => { let m = n, c = 0; while (c < Math.abs(s)) { m += Math.sign(s); if (G.includes(((m % 12) + 12) % 12)) c++; } return m; }; for (const [s, dl, p] of [[2, .016, -.7], [-3, .024, .7]]) { const y = await tqvColle(x, sr, P, mk, i => { const j = at(i), n = D.but[j]; return n ? D.d[j] + pas(n, s) - n : 0; }, .35); L.push({y: [y], g: .2 + .5 * d, dl, pan: p}); tick(0, .85)(1); } }
    if (P.seule < TQV_SEULE && !S.dit) { S.dit = 1; toast('J’entends autre chose avec ta voix. Enregistre-la seule, avec tes écouteurs : je la rends bien plus juste.'); }
  } else L = [{y: Array.from({length: Math.min(2, b.numberOfChannels)}, (_, i) => b.getChannelData(i)), g: 1}];
  if (o.drive) o.pre = lsnG(lsnClamp(-14 - L0, -6, 30)); if (o.echo) o.et = tqsBt() * (tqsBt() > .7 ? .5 : .75); const r = await tqvCoul(L, sr, o); tick(0, .95)(1); return {b: r, g: lsnG(lsnClamp(L0 - lsnLoud(r), -30, 20))};
}
const TQV_SEULE = .6;

/* ── l'écran : l'outil « Son » d'une piste. Médi (en tête de piste) porte ce qu'on lui a mis ── */
const TQV_OB = {   // [derrière lui, sur lui]
  juste: ['', '<path d="M176 34v-46l30-8v46" fill="none" stroke="#f6f1ea" stroke-width="9" stroke-linejoin="round"/><ellipse cx="167" cy="36" rx="12" ry="9" fill="#f6f1ea"/><ellipse cx="197" cy="28" rx="12" ry="9" fill="#f6f1ea"/>'],
  studio: ['', '<path d="M24 74C20 -22 180 -22 176 74" fill="none" stroke="#f6f1ea" stroke-width="13" stroke-linecap="round"/><rect x="6" y="56" width="28" height="52" rx="13" fill="#f6f1ea"/><rect x="166" y="56" width="28" height="52" rx="13" fill="#f6f1ea"/>'],
  robot: ['<path d="M100 14v-30" stroke="#f6f1ea" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="-20" r="11" fill="#f6f1ea"/>', '<rect x="44" y="54" width="114" height="50" rx="14" fill="#121014"/><rect x="62" y="68" width="24" height="22" rx="3" fill="#f6f1ea"/><rect x="116" y="68" width="24" height="22" rx="3" fill="#f6f1ea"/>'],
  double: ['<path class="om" transform="translate(-34 0)" d="$"/>', ''], choeur: ['<path class="om" transform="translate(-32 28) scale(.88)" d="$"/><path class="om" transform="translate(56 28) scale(.88)" d="$"/>', ''],
  radio: ['', '<path d="M186 20a44 44 0 0118 40M204 -2a74 74 0 0130 66" fill="none" stroke="#f6f1ea" stroke-width="10" stroke-linecap="round"/>'],
  chaude: ['', '<path d="M196 58c-22 0-32-16-28-34 3-14 16-20 18-40 18 10 38 30 36 50-1 14-12 24-26 24z" fill="#f6f1ea"/>'], brille: ['', '<path d="M194 -14l9 27 27 9-27 9-9 27-9-27-27-9 27-9z" fill="#f6f1ea"/>'],
  ample: ['<path d="M-6 40a70 70 0 000 80M206 40a70 70 0 010 80" fill="none" stroke="#f6f1ea" stroke-width="10" stroke-linecap="round"/>', ''], ampli: ['<rect x="-34" y="84" width="96" height="122" rx="12" fill="#5d5863"/><circle cx="14" cy="154" r="34" fill="#28252c"/><path d="M-16 104h60" stroke="#f6f1ea" stroke-width="8" stroke-linecap="round"/>', ''],
  disque: ['<circle cx="164" cy="66" r="66" fill="#28252c" stroke="#5d5863" stroke-width="6"/><circle cx="164" cy="66" r="18" fill="#f6f1ea"/>', '']};
function tqvBar(k, t) {   // [la ligne du haut, la ligne du bas]
  const fam = tqvFam(t), fx = t.fx, T = tqvTonK();
  if (k === 'cle') { const sh = tqvShift(TQS.s), r = T ? (T.r - sh + 12) % 12 : 0, m = T ? T.m : 'M', capo = +TQS.s.capo || 0; return [`<p class="cp md">${flrMi(30, 'mkm')}<span>${TQS.cle ? 'Ton choisi : ' : 'J’entends '}<b>${TQV_N[r]}${m === 'm' ? 'm' : ''}</b>${capo ? `, avec ton capo ${capo}` : ''}.</span></p><button type="button" class="tqs-fin" onclick="tqsPan('ton')" aria-label="Terminé">${tqsI('ok')}</button>`,
    `${tqsSeg([['', 'Maj.', 'Majeur'], ['', 'min.', 'Mineur']], m === 'm' ? 1 : 0, 'tqvMode', 'Majeur ou mineur').replace('tqs-s"', 'tqs-s mm"')}<div class="tqs-fxs k"><button type="button" class="${TQS.cle ? '' : 'on'}" onclick="tqvCle(-1)">Médi choisit</button>${TQV_N.map((n, i) => `<button type="button" class="${TQS.cle && i === r ? 'on' : ''}" onclick="tqvCle(${i})">${n}</button>`).join('')}</div>`]; }
  const w = TQS.fxW === t.id, tn = fx && TQV_TON.includes(fx.k) && T;
  return [`<div class="tqs-s fk" role="group" aria-label="Ce qu’on entend sur cette piste" style="--n:2;--k:${fam === 'voix' ? 0 : 1}"><i></i><button type="button" class="${fam === 'voix' ? 'on' : ''}" aria-pressed="${fam === 'voix'}" onclick="tqvK('voix')" aria-label="Une voix">${tqsI('mic')}</button><button type="button" class="${fam === 'voix' ? '' : 'on'}" aria-pressed="${fam !== 'voix'}" onclick="tqvK('gtr')" aria-label="Une guitare">${tqsI('guit')}</button></div>`
    + (w ? `<div class="tqs-fxp" role="status"><span>${fam === 'voix' ? 'J’accorde ta voix…' : 'Je règle le son…'}</span><em><i></i></em></div>` : fx ? tqsSl('dos', fx.d, 10, 100, 'La dose') + (tn ? `<button type="button" class="tqs-ton" onclick="tqsPan('cle')" aria-label="Le ton du morceau"><small>Ton</small><b>${TQV_N[(T.r - tqvShift(TQS.s) + 12) % 12]}${T.m === 'm' ? 'm' : ''}</b></button>` : '') : `<p class="cp">${fam === 'voix' ? 'Quelle voix tu veux ?' : 'Quel son tu veux ?'}</p>`) + TQS_OK,
    `<div class="tqs-fxs">${TQV[fam].map(([i, n]) => `<button type="button" class="${(fx ? fx.k : '') === i ? 'on' : ''}" aria-pressed="${(fx ? fx.k : '') === i}" onclick="tqvSet('${i}')">${tqsMus('rien', t.col, i)}${n}</button>`).join('')}</div>`];
}
function tqvVoir() { const h = tqsQ('.tqs-fxs'); if (!h) return; const o = h.querySelector('.on'); h.scrollLeft = TQS.fxSc || 0; if (o) { const a = o.offsetLeft - h.offsetLeft; if (a < h.scrollLeft + 6 || a + o.offsetWidth > h.scrollLeft + h.clientWidth - 6) h.scrollTo({left: a - 40, behavior: TQS.fxSc == null ? 'auto' : 'smooth'}); } h.addEventListener('scroll', () => { TQS.fxSc = h.scrollLeft; }, {passive: true}); }
const tqvT = () => TQS.sel && TQS.sel.c && tqsTof(TQS.sel.c);
async function tqvGo(t) { const c = tqsSelO(); TQS.fxW = t.id; const k = tqvFxK(t), n = TQS.fxN = (TQS.fxN || 0) + 1; document.querySelectorAll('#tqs .tqs-t[data-i]').forEach(r => { const q = TQS.T[+r.dataset.i]; if (q === t) { const s = r.querySelector('.tqs-sv'); if (s) s.outerHTML = tqsMus(t.k, t.col, t.fx && t.fx.k); } }); tqsBar(); await tqsPause(); try { await tqsReady(); } finally { if (TQS.fxN === n) TQS.fxW = null; } if (!TQS.s || TQS.fxN !== n) return; if (c && !TQP.on && (TQP.p < c.off || TQP.p > c.off + c.len - .5)) TQP.p = c.off; await tqsCh(1); }   // on l'entend tout de suite, par-dessus les autres pistes
function tqvSet(k) { const t = tqvT(); if (!t || (t.fx ? t.fx.k : '') === k) return; tqsMark(); t.fx = k ? {k, d: TQV_D[k]} : null; vibre('cocher'); if (k) mes('studio_voix', k); tqvGo(t); }
function tqvK(k) { const t = tqvT(); if (!t || tqvFam(t) === k) return; tqsMark(); t.k = k; const had = t.fx; t.fx = null; TQS.fxSc = 0; TQS.tonS = null; vibre('cocher'); if (had) tqvGo(t); else tqsDraw(); }
function tqvDose(v) { const t = tqvT(); if (!t || !t.fx || t.fx.d === v) return; t.fx = {...t.fx, d: v}; tqvGo(t); }
function tqvCle(i) { const t = tqvT(), T = tqvTonK(); if (!t || !T) return; tqsMark(); TQS.cle = i < 0 ? null : {r: (i + tqvShift(TQS.s)) % 12, m: T.m}; vibre('cocher'); tqvGo(t); }
function tqvMode(i) { const t = tqvT(), T = tqvTonK(); if (!t || !T) return; tqsMark(); TQS.cle = {r: T.r, m: i ? 'm' : 'M'}; tqvGo(t); }
