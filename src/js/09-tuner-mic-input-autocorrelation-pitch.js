/* ═══════ TUNER — mic input, pitch detection (YIN since 19/11) ═══════
   FFT peak-picking is too coarse for a single plucked string (harmonics fool it).
   YIN finds which string was plucked, the spectrum measures it (tnTrack).
   02/12 : écoute dès l'ouverture (plus de bouton). 22/12 : suivi de la corde et aiguille refaits (voir tnTrack, tnGlide). */
const STRING_LABELS_FULL = ['Mi grave (6e)','La (5e)','Ré (4e)','Sol (3e)','Si (2e)','Mi aigu (1re)'];
const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
let tunerStream = null, tunerAnalyser = null, tunerBuf = null, tunerRAF = null, tunerLastRun = 0;

function tunerTargets() { return STRINGS.map((n, i) => ({name:n, freq: fretFreq(i, 0, 0), si:i})); }

const TN_FR = ['Mi', 'La', 'Ré', 'Sol', 'Si', 'Mi'];
// 02/12 : plus de bouton « Écouter » (TN_MIC_ON / TN_MIC_OFF gardés pour les anciens appels)
// état de l'accordeur : auto (corde la plus proche) ou corde choisie ; cordes justes ; aide de Médi
const tn = {pop: -1, hear: -1, hearT: 0, armed: '', lock: -1, lockOn: 0, lastT: 0, lastF: 0, farT: 0, init: false, auto: true, target: 0, tuned: new Set(), wrong: 0, wrongT: 0, okT: 0, silentT: 0, expr: '', helpK: '', helpOff: false, helped: {}};
// 02/12 : comme les accordeurs connus, on écoute dès que la page s'ouvre (plus de bouton « Écouter »)
let tnStarting = false;
async function startTuner() {
  if (tunerStream || tnStarting) return;
  tnStarting = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
  } catch (e) { tnStarting = false; tnMedi('curieuse', 'tilt'); tnSay(micOccupe(e) ? 'Le micro est déjà pris. Ferme l’autre appli, puis reviens ici.' : 'Je n’ai pas accès au micro. Donne-moi l’accès, puis reviens ici\u00a0: j’écouterai tout seul.' + (natif() ? '<button type="button" class="tn-regl" onclick="micReglages()">Ouvrir les réglages</button>' : '')); return; }
  tnStarting = false;
  if (curView !== 'tuner' || document.hidden) { stream.getTracks().forEach(t => t.stop()); return; }   // on a quitté la page pendant la demande
  tunerStream = stream;
  const ac = audio(); if (ac.state === 'suspended') ac.resume();
  const src = ac.createMediaStreamSource(stream);
  tunerAnalyser = ac.createAnalyser();
  tunerAnalyser.fftSize = 8192;
  src.connect(tunerAnalyser);
  tunerBuf = new Float32Array(tunerAnalyser.fftSize);
  tunerLastRun = 0; tn.silentT = performance.now();
  tnSay('Joue une corde, j’écoute.', 'concentree', 'tilt');
  tunerRAF = requestAnimationFrame(tunerLoop);
}
function stopTuner() {
  if (tunerRAF) cancelAnimationFrame(tunerRAF);
  tunerRAF = null;
  if (tunerStream) tunerStream.getTracks().forEach(t => t.stop());
  tunerStream = null; tunerAnalyser = null; tnHear(-1, 0);
}
// appli en arrière-plan : on coupe le micro ; au retour sur l'accordeur, on réécoute
document.addEventListener('visibilitychange', () => { if (document.hidden) stopTuner(); else if (curView === 'tuner') startTuner(); });
function tunerLoop(ts) {
  tunerRAF = requestAnimationFrame(tunerLoop);
  tnGlide(performance.now());         // l'aiguille avance à chaque image, même entre deux lectures
  if (ts - tunerLastRun < 48) return; // ~20 lectures/s
  tunerLastRun = ts;
  // 02/12 (Lucas) : la note d'exemple jouée par le téléphone était entendue par le micro et notée « juste »
  if (performance.now() < (tn.muteT || 0)) { tnReset(); tn.silentT = performance.now(); return; }
  tunerAnalyser.getFloatTimeDomainData(tunerBuf);
  const f = tnTrack(tunerBuf, audio().sampleRate, performance.now());
  if (f === 'wait') { tn.silentT = performance.now(); tnIdle(performance.now()); return; }
  renderTunerReading(f);
}
/* Suivi de la corde (refait le 22/12, d'après la bulle de Guitar Tuna relevée à 30 images/s dans les vidéos de Lucas
   et un banc de vraies cordes). Trois étapes :
   1. QUELLE CORDE ? Seulement juste après un coup : chaque lecture vote, trois votes d'accord décident. Ensuite la
      corde ne change plus avant le coup suivant (une grave qui résonne encore finit par couvrir une aiguë qui s'éteint :
      le Mi aigu devenait « Mi grave »).
   2. COMBIEN DE CENTS ? tnFine : les harmoniques de cette corde seulement, dans le spectre.
   3. L'AIGUILLE : tnGlide, une seule valeur lissée ; le chiffre et « juste » en sortent aussi. */
const TN_WIN = 500, TN_VOTES = 3, TN_MEDN = 7, TN_RISE = .2;
const tnF = {hist: [], votes: [], fl: 0, okAt: 0, rmsAvg: 0, pk: 0, onsetT: -1e9, calm: 0, soft: 0, bg: null, last: null, sp: [], ons: []};
function tnReset() { tnF.hist = []; tnF.votes = []; tnF.fl = 0; tnF.bg = tnF.last = null; tnF.sp = []; }
function tnTrack(buf, sr, now) {
  let rms = 0; for (let i = buf.length - 2048; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / 2048);   // niveau sur les ~40 dernières ms : on voit tout de suite le nouveau coup
  // seuil bas : c'est la régularité du signal qui trie la guitare du bruit, pas le volume
  if (rms < 0.0008) { tnF.rmsAvg *= .5; tnF.votes = []; tnF.last = null; if (now - tnF.okAt > 1500) tnF.fl = 0; return null; }
  // nouveau coup : le niveau bondit, ou les ~20 dernières ms sont bien plus fortes que celles d'il y a ~60 ms
  let a = 0, b = 0; for (let i = buf.length - 1024; i < buf.length; i++) a += buf[i] * buf[i];
  for (let i = buf.length - 4096; i < buf.length - 2048; i++) b += buf[i] * buf[i];
  a = Math.sqrt(a / 1024); b = Math.sqrt(b / 2048);
  // (pendant notre « ding » et la vibration : aucun coup à entendre, on suit seulement la corde en cours)
  const calm = now < tnF.calm; if (!calm && tnF.calm) {
    tnF.calm = 0;   // le son est remonté entre-temps : une autre corde a été jouée
    if (rms > tnF.calmR * .9) { tnF.onsetT = now; tnF.pk = rms; tnF.bg = tnF.calmA; tnF.votes = []; }
  }
  if (!calm && now - tnF.onsetT > 150 && (rms > tnF.rmsAvg * 1.6 + .004 || a > b * 1.8 + .002)) {
    if (now - tnF.onsetT > 300) tnF.bg = tnF.last;   // ce qui sonnait déjà juste avant le coup
    tnF.onsetT = now; tnF.soft = 0; tnF.rmsAvg = rms; tnF.pk = rms; tnF.votes = []; tnF.ons = tnF.ons.filter(t => now - t < 2500).concat(now);
  } else tnF.rmsAvg = tnF.rmsAvg * .7 + rms * .3;
  if (rms > tnF.pk) tnF.pk = rms;
  const A = tnSpec(buf, sr);
  // une corde aiguë jouée après une grave encore forte ne fait pas monter le volume : on l'entend au spectre, quand de
  // nouvelles harmoniques apparaissent en ~0,15 s
  const S = tnF.sp; S.push(A); if (S.length > 4) S.shift();
  if (!calm && now - tnF.onsetT > 450 && S.length === 4 && tnRise(A, S[0]) > TN_RISE) { tnF.bg = S[0]; tnF.soft = now; tnF.onsetT = now - 100; tnF.pk0 = tnF.pk; tnF.pk = rms; tnF.votes = []; tnF.ons = tnF.ons.filter(t => now - t < 2500).concat(now); }
  const dt = now - tnF.onsetT; tnF.last = A;
  if (dt < 90) return 'wait';   // le claquement du médiator
  // fin de note (main qui étouffe, caisse qui résonne) : plus rien à apprendre
  if (dt > 600 && rms < .1 * tnF.pk) return 'wait';
  // 1. la corde
  if (!calm && (dt < TN_WIN || !tnF.fl || now - tnF.okAt > 250)) {
    let f = yinPitch(buf, sr); if (tnQ >= .2) f = null;
    if (f) f = tnFold(A, dt < 1200 ? tnF.bg : null, f, tnF.fl);
    if (tnF.fl && tnF.bg && dt < 1200 && (!f ? !tnF.soft || rms > TA_LV * tnF.pk0 : Math.abs(f / tnF.fl - 1) < .03)) f = tnAutre(A, tnF.bg, tnF.fl, dt < TA_BT, !f && tnF.soft) || f;
    if (f) {
      const g = tnFine(A, f, .012); if (g) f = g.f;
      const v = tnF.votes; v.push(f); if (v.length > 6) v.shift();
      const same = v.filter(x => Math.abs(x / f - 1) < .02).length, far = !tnF.fl || Math.abs(f / tnF.fl - 1) > .025;
      // (coup entendu au spectre seulement : une vraie corde a plusieurs harmoniques ; un son pur, c'est la caisse, ~103 Hz)
      if (far && !(tnF.soft && tnF.fl && g && g.n < 3) && same >= (dt < TN_WIN || !tnF.fl ? TN_VOTES : 6)) { tnF.fl = f; tnF.hist = []; }
    }
  }
  if (!tnF.fl) return rms < .003 ? null : 'wait';
  // (juste après un coup, on attend de savoir si c'est la même corde avant de bouger quoi que ce soit)
  if (!calm && dt < TN_WIN && tnF.votes.filter(x => Math.abs(x / tnF.fl - 1) < .025).length < 2) return 'wait';
  // 2. les cents
  const m = tnFine(A, tnF.fl, .02);
  if (!m || m.e < .12) return rms < .003 ? null : 'wait';
  tnF.okAt = now;
  const h = tnF.hist; h.push(m.f); if (h.length > TN_MEDN) h.shift();
  const med = tnMed(h);
  if (h.length >= 3) tnF.fl = med;
  return h.length < 2 ? 'wait' : med;
}
// spectre des ~170 dernières ms (0 – 1 250 Hz : le « ding » de l'appli, plus aigu, n'est pas vu)
const TS_N = 8192, TS_W = 2048;
const tnS = {cos: null, sin: null, win: null, rev: null, re: new Float64Array(TS_N), im: new Float64Array(TS_N), df: 1};
function tnFFT(re, im) {
  const n = TS_N, S = tnS;
  if (!S.rev) {
    S.rev = new Uint16Array(n); const b = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let j = 0; j < b; j++) if (i >> j & 1) r |= 1 << (b - 1 - j); S.rev[i] = r; }
    S.cos = new Float64Array(n / 2); S.sin = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) { S.cos[i] = Math.cos(2 * Math.PI * i / n); S.sin[i] = -Math.sin(2 * Math.PI * i / n); }
  }
  for (let i = 0; i < n; i++) { const j = S.rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= n; s <<= 1) {
    const h = s >> 1, st = n / s;
    for (let i = 0; i < n; i += s) for (let j = 0, k = 0; j < h; j++, k += st) {
      const p = i + j, q = p + h, c = S.cos[k], d = S.sin[k], x = re[q] * c - im[q] * d, y = re[q] * d + im[q] * c;
      re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y;
    }
  }
}
function tnSpec(buf, sr) {
  const S = tnS, k = Math.max(1, Math.round(sr / 12000)), n = Math.min(TS_W, Math.floor(buf.length / k));
  if (!S.win || S.win.length !== n) { S.win = new Float64Array(n); for (let i = 0; i < n; i++) S.win[i] = .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / n); }
  const al = 1 - Math.exp(-2 * Math.PI * 2200 / sr); let l1 = 0, l2 = 0, l3 = 0, o = buf.length - n * k;
  S.re.fill(0); S.im.fill(0);
  for (let i = 0; i < n; i++) { for (let j = 0; j < k; j++) { l1 += al * (buf[o++] - l1); l2 += al * (l1 - l2); l3 += al * (l2 - l3); } S.re[i] = l3 * S.win[i]; }
  tnFFT(S.re, S.im); S.df = sr / k / TS_N;
  const m = Math.ceil(1250 / S.df), A = new Float32Array(m);
  for (let i = 0; i < m; i++) A[i] = Math.sqrt(S.re[i] * S.re[i] + S.im[i] * S.im[i]) * 4 / n;
  return A;
}
// Les harmoniques 4 du Mi grave = le Mi aigu, 3 = le Si. Quand une grave résonne encore, YIN trouve la période commune
// aux deux et répond « Mi grave ». On regarde donc ce qui vient de MONTER avec le coup : si c'est seulement une
// harmonique sur 4 (ou 3, ou 2), c'est la corde aiguë qu'on a jouée.
// (l'ancien son a baissé depuis : on estime de combien, puis on le retire)
const TS_Q = 1.2, TS_S = .8, TS_BG = 1.15, TS_OWN = .8;
// (la corde qu'on suivait déjà a la priorité : regrattée, il suffit que ses harmoniques dominent)
function tnFold(A, bg, f, fl) {
  const df = tnS.df, X = [], Y = [], old = bg && bg.length === A.length;
  for (let h = 1; h <= 12; h++) {
    const p = f * h / df, w = Math.max(3, p * .008); if (p + w + 2 >= A.length) break;
    let a = 0, b = 0; for (let i = Math.floor(p - w); i <= p + w + 1; i++) { if (A[i] > a) a = A[i]; if (old && bg[i] > b) b = bg[i]; }
    X.push(a); Y.push(b);
  }
  let N = X;
  if (old) {
    const mx = Math.max(...Y), R = X.map((v, i) => Y[i] > mx * .1 ? v / Y[i] : -1).filter(v => v >= 0), r = R.length ? Math.min(1, tnMed(R)) : 0;
    const D = X.map((v, i) => Math.max(0, v - TS_BG * r * Y[i])), e = L => L.reduce((s, v) => s + v * v, 0);
    if (e(D) > .1 * e(X)) N = D;   // (sinon rien de net n'est monté : on juge sur le son entier)
  }
  const H = N.map(v => Math.pow(v, TS_Q));
  const all = H.reduce((s, v) => s + v, 0); if (!all) return f;
  const near = x => Math.abs(1200 * Math.log2(x / closestString(x).freq)) < 80, own = fl && Math.abs(f / fl - 1) < .03;
  for (const k of [4, 3, 2]) {
    if (f * k > 420 || near(f) && !near(f * k)) continue;
    if (own && !(H[2 * k - 1] > Math.max(.027 * H[k - 1], ...H.filter((v, i) => (i + 1) % k)))) continue;   // une seule harmonique qui gonfle : la corde qui « bat », pas une autre corde
    const seuil = fl && Math.abs(f * k / fl - 1) < .03 ? .6 : own ? TS_OWN : TS_S;
    // (la corde suivie, plus le « boum » de la caisse une octave dessous : le boum ne compte pas)
    const bm = seuil === .6 && f > TA_B0 && f < TA_B1 ? H[0] : 0;
    if (H.reduce((s, v, i) => (i + 1) % k ? s : s + v, 0) > seuil * (all - bm)) return f * k;
  }
  return f;
}
// Le La joué pendant que le Mi grave sonne encore fort (ou l'inverse) : YIN reste sur l'ancienne corde. On retire donc
// du son ce qui sonnait avant le coup, puis les harmoniques de l'ancienne corde : si ce qui reste est une vraie corde
// (au moins trois harmoniques), c'est elle qu'on vient de jouer.
const TA_MIN = .4, TA_BT = 350, TA_LV = .2, TA_EXP = .6, TA_N = 3, TA_B0 = 88, TA_B1 = 118;
function tnAutre(A, bg, fl, boum, sur) {
  const df = tnS.df, n = A.length; if (!bg || bg.length !== n) return 0;
  const D = new Float32Array(n), lo = Math.floor(70 / df); let all = 0, res = 0;
  for (let i = lo; i < n; i++) { D[i] = Math.max(0, A[i] - TS_BG * bg[i]); all += D[i] * D[i]; }
  for (let h = 1; ; h++) { const p = fl * h / df, w = 13 / df; if (p - w >= n) break; for (let i = Math.max(0, Math.floor(p - w)); i <= p + w && i < n; i++) D[i] = 0; }
  if (boum) for (let i = Math.floor(TA_B0 / df); i <= TA_B1 / df; i++) D[i] = 0;   // le « boum » de la caisse (~100 Hz) n'est pas une corde
  let mx = 0; for (let i = lo; i < n; i++) { res += D[i] * D[i]; if (D[i] > mx) mx = D[i]; }
  if (!all || res < TA_MIN * all) return 0;
  const vieux = closestString(fl).si; let best = 0, bf = 0;
  for (const t of tunerTargets()) {
    if (t.si === vieux) continue;
    for (let c = -150; c <= 150; c += 10) {
      const f = t.freq * Math.pow(2, c / 1200); let e = 0, k = 0;
      for (let h = 1; h <= 8; h++) {
        const p = f * h / df, w = Math.max(6 / df, p * .004); if (p + w >= n) break;
        let a = 0; for (let i = Math.floor(p - w); i <= p + w; i++) { e += D[i] * D[i]; if (D[i] > a) a = D[i]; }
        if (a > mx * .1 && h < 7) k++;
      }
      if (k >= TA_N && e > best) { best = e; bf = f; }
    }
  }
  return best > (sur ? .8 : TA_EXP) * res ? bf : 0;
}
// mesure fine autour de f : chaque harmonique donne son avis (sommet interpolé / rang), pondéré ; les avis isolés sont
// écartés. e = part du son expliquée par cette corde.
function tnFine(A, f, tol) {
  const df = tnS.df, E = []; let mx = 0, all = 0, sum = 0;
  for (let i = Math.floor(66 / df); i < A.length; i++) all += A[i] * A[i];
  for (let h = 1; h <= 8; h++) {
    const p = f * h / df; if (p * (1 + tol) + 3 >= A.length) break;
    let k = 0, a = 0; for (let i = Math.floor(p * (1 - tol)); i <= Math.ceil(p * (1 + tol)); i++) if (A[i] > a) { a = A[i]; k = i; }
    if (!(a > A[k - 1] && a >= A[k + 1])) continue;
    const y0 = Math.log(A[k - 1]), y1 = Math.log(a), y2 = Math.log(A[k + 1]), d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2));
    E.push({f: (k + d) * df / h / (1 + .00003 * h * h), a, h}); if (a > mx) mx = a;
    for (let i = k - 12; i <= k + 12; i++) if (i > 0 && i < A.length) sum += A[i] * A[i];
  }
  const L = E.filter(e => e.a > mx * .08).sort((p, q) => p.f - q.f); if (!L.length) return null;
  let W = 0, c = 0, med = L[0].f; L.forEach(e => { e.w = Math.sqrt(e.a) * Math.min(e.h, 4); W += e.w; });
  for (const e of L) { c += e.w; if (c >= W / 2) { med = e.f; break; } }
  let n = 0, d = 0; for (const e of L) if (Math.abs(e.f / med - 1) < .006) { n += e.f * e.w; d += e.w; }
  return {f: n / d, e: all ? sum / all : 0, n: E.filter(e => e.a > mx * .1).length};
}
// part du son qui vient d'apparaître entre deux spectres
function tnRise(A, B) { let u = 0, e = 0; for (let i = 0; i < A.length; i++) { const d = A[i] - 1.1 * (B[i] || 0); if (d > 0) u += d * d; e += A[i] * A[i]; } return e ? u / e : 0; }
function tnMed(h) { const a = h.slice().sort((x, y) => x - y), n = a.length; return n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2; }
// YIN (de Cheveigné et Kawahara, 2002), sur un signal ramené à ~24 kHz pour rester léger
let tnYin = null, tnDec = null, tnQ = 1;   // tnQ : irrégularité du dernier signal (0 = parfaitement périodique)
let tnBp = null, tnHp = null, tnDecH = null;
const TN_HP = 150, TN_MARG = .05;
/* 02/12 (vidéos de Lucas, Guitar Tuna à côté) : à chaque coup de médiator, la caisse de la guitare fait un « boum »
   grave (~100 Hz, 0,2 s). Sur les cordes aiguës il se mêlait à la note : un Sol lu une octave trop bas (« La −200 »),
   un Mi aigu lu « La ». On cherche donc la note sur un signal sans grave (passe-haut 150 Hz, 4e ordre : YIN retrouve
   la période des cordes graves par leurs harmoniques), puis on mesure finement sur le signal complet, autour de
   cette note seulement. Sur le son réel : lectures fausses 11 % → 2 %. */
function tnBande(buf, sr) {   // zone utile d'une guitare (70 Hz – 1,2 kHz) dans tnBp ; la même sans le grave dans tnHp
  if (!tnBp || tnBp.length !== buf.length) { tnBp = new Float32Array(buf.length); tnHp = new Float32Array(buf.length); }
  const ah = Math.exp(-2 * Math.PI * 70 / sr), al = 1 - Math.exp(-2 * Math.PI * 1200 / sr), aH = Math.exp(-2 * Math.PI * TN_HP / sr);
  let hx = 0, hy = 0, hx2 = 0, hy2 = 0, l1 = 0, l2 = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0, x3 = 0, y3 = 0, x4 = 0, y4 = 0;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i]; hy = ah * (hy + x - hx); hx = x; hy2 = ah * (hy2 + hy - hx2); hx2 = hy;   // passe-haut 2e ordre
    l1 += al * (hy2 - l1); l2 += al * (l1 - l2); tnBp[i] = l2;                                 // passe-bas 2e ordre
    y1 = aH * (y1 + l2 - x1); x1 = l2; y2 = aH * (y2 + y1 - x2); x2 = y1; y3 = aH * (y3 + y2 - x3); x3 = y2; y4 = aH * (y4 + y3 - x4); x4 = y3; tnHp[i] = y4;
  }
  return tnBp;
}
function yinPitch(buf, sr) {
  tnBande(buf, sr);
  let x = tnBp, xh = tnHp, rate = sr;
  if (sr > 32000) {
    const n = buf.length >> 1; if (!tnDec || tnDec.length !== n) { tnDec = new Float32Array(n); tnDecH = new Float32Array(n); }
    for (let i = 0; i < n; i++) { tnDec[i] = (tnBp[2 * i] + tnBp[2 * i + 1]) * .5; tnDecH[i] = (tnHp[2 * i] + tnHp[2 * i + 1]) * .5; }
    x = tnDec; xh = tnDecH; rate = sr / 2;
  }
  // 1er passage : quelle note ? Sur les ~85 dernières ms, sans le grave
  let f0 = yinRun(xh.length > 2048 ? xh.subarray(xh.length - 2048) : xh, rate), q0 = f0 ? tnQ : 1;
  // corde grave jouée doucement : sans son grave il ne reste presque rien. On relit alors le signal complet.
  if (q0 > .12) { const g = yinRun(x.length > 2048 ? x.subarray(x.length - 2048) : x, rate); if (g && tnQ < q0 - .04) { f0 = g; q0 = tnQ; } }
  if (!f0) return null;
  // 02/12 soir : plus de 2e passage sur le signal complet. Sur le La, le « boum » de la caisse (~103 Hz, tout près
  // des 110 Hz de la corde) faisait plonger la mesure de 50 cents à chaque coup de médiator, puis elle remontait :
  // en regrattant, l'aiguille partait dans tous les sens. La mesure sans grave est bien plus stable (sur le son
  // réel, écart médian entre deux lectures du La : 8,7 → 1,6 cent).
  tnQ = q0;
  return f0;
}
function yinRun(x, rate) {
  const W = x.length >> 1, tMin = Math.floor(rate / 1100), tMax = Math.min(W - 1, Math.ceil(rate / 70));
  if (tMax <= tMin) return null;
  if (!tnYin || tnYin.length !== tMax + 1) tnYin = new Float32Array(tMax + 1);
  const d = tnYin; d[0] = 1; let run = 0;
  for (let t = 1; t <= tMax; t++) {
    let s = 0; for (let j = 0; j < W; j++) { const v = x[j] - x[j + t]; s += v * v; }
    run += s; d[t] = run ? s * t / run : 1;
  }
  let tau = -1, mn = 1;
  // la période la plus courte qui explique le signal presque aussi bien que la meilleure (à TN_MARG près) :
  // ni une harmonique (creux bien moins net), ni une période « commune » 2 ou 3 fois trop longue
  for (let t = tMin; t <= tMax; t++) if (d[t] < mn) mn = d[t];
  if (mn > .3) return null;
  for (let t = tMin; t <= tMax; t++) if (d[t] <= mn + TN_MARG) { while (t < tMax && d[t + 1] < d[t]) t++; tau = t; break; }
  tnQ = d[tau];
  let T = tau;
  if (tau > 1 && tau < tMax) { const a = d[tau - 1], b = d[tau], c = d[tau + 1], den = a + c - 2 * b; if (den > 0) T = tau + (a - c) / (2 * den); }
  const f = rate / T;
  return f > 55 && f < 1100 ? f : null;
}
function closestString(freq) {
  let best = null, bestDiff = Infinity;
  tunerTargets().forEach(t => { const diff = Math.abs(12*Math.log2(freq/t.freq)); if (diff < bestDiff) { bestDiff = diff; best = t; } });
  return best;
}
// Médi : son expression et son animation (ne redessine que si ça change)
function tnMedi(expr, anim) {
  const el = $('tn-medi'); if (!el) return;
  const k = expr + '/' + anim; if (tn.expr === k) return; tn.expr = k;
  el.innerHTML = mediSVG(expr, {size: 140, anim, label: 'Médi suit l’aiguille'});
}
function tnSay(txt, expr, anim) {
  const h = $('tn-help'); if (!h) return;
  if (tn.helpK) return;   // l'aide reste affichée tant qu'on ne l'a pas fermée
  h.innerHTML = `<div class="bulle tn-b">${txt}</div>`;
  if (expr) tnMedi(expr, anim || 'breathe');
}
// guitare vue par le joueur : la corde du haut est la plus grosse (Mi grave)
function tnGuitarSVG(si) {
  const ys = [40, 50, 60, 70, 80, 90], w = [2.6, 2.2, 1.8, 1.5, 1.3, 1.1];
  return `<svg class="tn-gtr" viewBox="0 0 322 128" role="img" aria-label="Ta guitare vue d’en haut : la corde ${TN_FR[si]}${si === 0 ? ' grave' : si === 5 ? ' aiguë' : ''} est allumée">
    <path d="M170 8 C220 -4 285 4 318 20 V112 C285 128 220 134 170 120 Z" fill="var(--bg)"/>
    <rect x="0" y="32" width="186" height="66" rx="6" fill="var(--bg)"/>
    <path d="M40 32 V98 M82 32 V98 M122 32 V98 M160 32 V98" stroke="var(--card3)" stroke-width="2"/>
    <circle cx="250" cy="65" r="22" fill="#0a090b" stroke="var(--card3)" stroke-width="2"/>
    ${ys.map((y, i) => i === si ? '' : `<path d="M0 ${y} H296" stroke="var(--cream2)" stroke-width="${w[i]}"/>`).join('')}
    <g class="tn-vib"><path d="M0 ${ys[si]} H296" stroke="var(--gold)" stroke-width="10" opacity=".25"/><path d="M0 ${ys[si]} H296" stroke="var(--gold)" stroke-width="3.5"/></g>
    <text x="4" y="${si < 3 ? 116 : 18}" class="tn-gl">${si === 0 ? 'en haut, la plus grosse' : si === 5 ? 'en bas, la plus fine' : 'la ' + ['', '2e', '3e', '4e', '5e'][si] + ' en partant du haut'}</text>
    <text x="4" y="${si < 3 ? 18 : 116}" class="tn-gs">ta guitare, vue d’en haut</text>
  </svg>`;
}
// l'aide de Médi : sort de sa bulle, une fois par sujet, jamais en fenêtre
function tnHelp(k, si, txt) {
  if (tn.helpOff || tn.helped[k]) return;
  tn.helped[k] = true; tn.helpK = k;
  tnMedi('curieuse', 'tilt');
  $('tn-help').innerHTML = `<section class="bulle tn-aide" aria-label="Aide de Médi"><p>${txt}</p>${si != null ? tnGuitarSVG(si) : ''}
    <div class="tn-aide-b"><button type="button" class="btn btn-primary btn-sm" onclick="tnHelpClose()">Compris</button><button type="button" class="tn-off" onclick="tnHelpOff()">Ne plus m’aider ici</button></div></section>`;
}
function tnHelpClose() { tn.helpK = ''; tn.expr = ''; tnSay('Joue une corde, j’écoute.', 'concentree', 'tilt'); }
function tnHelpOff() { tn.helpOff = true; LS.set('gms_tn_helpoff', true); tnHelpClose(); }
/* L'aiguille (22/12), comme la bulle de Guitar Tuna : elle GLISSE vers la mesure, sans saut ni remise à zéro, et continue
   de montrer la vraie position quand la corde est juste. tn.goal = cents mesurés, tn.pos = cents affichés. */
const TN_TAU = .12, TN_IN = 9, TN_OUT = 15, TN_OKMS = 250;
function tnGlide(now) {
  const dt = Math.min(.05, (now - (tn.glT || now)) / 1000); tn.glT = now;
  if (tn.goal == null || !dt) return;
  // ressort sans rebond (amortissement critique)
  const w = 1 / (now < tn.fastT ? .05 : TN_TAU),   /* (nouvelle corde : elle y va vite) */
     x = tn.pos - tn.goal, k = Math.exp(-w * dt), q = (tn.vel || 0) + w * x;
  tn.pos = tn.goal + (x + q * dt) * k; tn.vel = (tn.vel - w * q * dt) * k;
  tnPoint(tn.pos);
}
function tnPoint(cents) {   // aiguille et Médi penchent ensemble ; la zone claire du cadran (±7,3°) = ±10 cents
  const n = Math.abs(cents), a = Math.sign(cents) * (n <= 50 ? n * .73 : 36.5 + (Math.min(n, 300) - 50) / 250 * 20);
  const d = $('tn-dot'); if (d) d.style.transform = `rotate(${a.toFixed(2)}deg)`;
  const m = $('tn-medi'); if (m) m.style.transform = `rotate(${(a * .6).toFixed(2)}deg)`;
}
// 02/12 nuit, comme Guitar Tuna : après ~2 s sans note, l'affichage se vide et « juste » doit être regagné
// (sinon une corde rejouée à −12 restait « juste » sur la lancée de la précédente)
function tnIdle(now) {
  const n = $('tn-note'), dt = now - tn.lastT;
  if (tn.shown && dt > 2000) { tn.shown = false; tn.ok = -1; tn.okT = 0; if (n) n.classList.add('old'); tnZone(false); }
  // (22/12, Lucas : « une fois accordé, on ne sait plus où on en est ») la dernière mesure reste, pâle, avec l'aiguille
  else if (!tn.shown && tn.noteH && dt > 9000) { tnNote(''); tn.goal = 0; }
}
function tnZone(ok) { const z = $('tn-zone'); if (z) z.classList.toggle('ok', ok); }
// (le texte n'est réécrit que s'il change)
function tnNote(h) { const n = $('tn-note'); if (n && tn.noteH !== h) { tn.noteH = h; n.innerHTML = h; } }
function renderTunerReading(freq) {
  const now = performance.now();
  if (!freq) {
    tnIdle(now);
    if (now - tn.hearT > 1500) tnHear(-1, now);
    if (now - tn.silentT > 10000) { tn.silentT = now; tnHelp('silence', null, 'Je n’entends rien. Approche le téléphone de la guitare et gratte une seule corde, bien franchement.'); }
    return;
  }
  tn.silentT = now;
  // règles des accordeurs connus (20/11) :
  // - une harmonique prise pour la note (lecture à l'octave du dessus) est ramenée dans la guitare
  // - en auto, la corde est « verrouillée » tant qu'elle sonne : on ne saute pas d'une corde à l'autre
  // - en manuel, on fait confiance au choix : une corde très désaccordée reste « sa » corde
  if (now - tn.lastT > 700) tn.lock = -1;
  tn.lastT = now;
  let str;
  if (tn.auto) {
    while (freq > 385) freq /= 2;   // 02/12 : 370 repliait un Mi aigu trop haut de 2 tons sur le Sol
    // même corde qui sonne encore : une lecture à l'octave près de la précédente est une harmonique
    if (tn.lock >= 0 && tn.lastF) {
      const o = 1200 * Math.log2(freq / tn.lastF);
      // 02/12 : pas plus de 0,3 s de suite. Si la toute première lecture était fausse (le « boum » de la caisse),
      // cette règle divisait ensuite toutes les bonnes lectures par deux : un Sol restait affiché « La −200 ».
      const k = Math.abs(o - 1200) < 80 ? .5 : Math.abs(o + 1200) < 80 ? 2 : 1;
      if (k !== 1 && (tn.octN = (tn.octN || 0) + 1) <= 6) freq *= k; else if (k === 1) tn.octN = 0; else tn.lock = -1;
    }
    str = closestString(freq);
    if (tn.lock >= 0 && str.si !== tn.lock) {
      const lk = tunerTargets()[tn.lock], dl = Math.abs(1200 * Math.log2(freq / lk.freq));
      // 21/11 : une autre corde commence forcément par un coup. Sans nouvelle attaque, c'est la même corde
      // qu'on tourne (on la garde), ou une harmonique / une corde voisine qui résonne (on ne bouge pas).
      if (tnF.onsetT === tn.lockOn && now - (tn.otherT || now) < 800) { if (!tn.otherT) tn.otherT = now; if (dl > 600) return; str = lk; }
      else if (dl - Math.abs(1200 * Math.log2(freq / str.freq)) < 120) str = lk;
    }
    if (str.si !== tn.lock) tn.lockOn = tnF.onsetT;
    if (str.si === closestString(freq).si) tn.otherT = 0;   // (au-delà de 0,8 s d'une autre corde sans attaque entendue, on la croit)
    tn.lock = str.si; tn.lastF = freq;
  } else {
    str = tunerTargets()[tn.target];
    let c = 1200 * Math.log2(freq / str.freq);
    while (c > 600) { freq /= 2; c -= 1200; } while (c < -600) { freq *= 2; c += 1200; }
  }
  const goal = 1200 * Math.log2(freq / str.freq), cents = Math.round(goal);
  const name = TN_FR[str.si], sub = str.si === 0 ? 'grave' : str.si === 5 ? 'aigu' : '';
  // corde choisie à la main, mais on en joue une autre
  const heardS = closestString(freq);
  if (!tn.auto && Math.abs(cents) > 350 && Math.abs(1200 * Math.log2(freq / heardS.freq)) < 60) {
    const heard = heardS;
    tnNote(`<span class="tn-n off">${TN_FR[heard.si]}</span><span class="tn-s">Tu joues le ${TN_FR[heard.si]}.<b>On cherche le ${name}${sub ? ' ' + sub : ''}.</b></span>`);
    tn.goal = cents > 0 ? 50 : -50; if (tn.pos == null) tn.pos = 0; tnMedi('curieuse', 'tilt');
    if (now - tn.wrongT > 1200) { tn.wrongT = now; tn.wrong++; }
    if (tn.wrong >= 2) tnHelp('corde' + str.si, str.si, `Pas celle-là. Le ${name}${sub ? ' ' + sub : ''}, c’est ${str.si === 0 ? 'la plus grosse corde : celle du haut, la plus près de ton visage' : str.si === 5 ? 'la plus fine : celle du bas' : 'la ' + (str.si + 1) + 'e corde en partant du haut'}.`);
    return;
  }
  tn.wrong = 0;
  tnHear(str.si, now);
  // très loin de la note en auto : on risque de confondre deux cordes, Médi propose le mode manuel
  if (tn.auto && Math.abs(cents) > 100) { if (!tn.farT) tn.farT = now; if (now - tn.farT > 2500) tnHelp('loin', null, 'Cette corde est très loin de sa note, je risque de la confondre avec une autre. Touche-la dans la rangée du bas : je n’écouterai qu’elle.'); }
  else tn.farT = 0;
  // « juste » se décide sur l'aiguille affichée (tn.pos), jamais sur une lecture que l'on ne voit pas encore : dans
  // ±TN_IN pendant TN_OKMS ; elle y reste ensuite jusqu'à ±TN_OUT, en montrant toujours de quel côté on est.
  if (!tn.done) tn.done = new Set();
  if (tn.okS !== str.si) { tn.okS = str.si; tn.okT = 0; tn.badT = 0; tn.ok = -1; tn.fastT = now + 250; }
  if (tn.pos == null || !tn.shown) { tn.pos = tn.pos || 0; tn.vel = 0; tn.fastT = now + 250; const n = $('tn-note'); if (n) n.classList.remove('old'); }
  tn.goal = goal; tn.shown = true;
  const shown = Math.round(tn.pos), wasOk = tn.ok === str.si, arrive = Math.abs(goal) <= (wasOk ? TN_OUT : TN_IN) || Math.abs(goal - tn.pos) < 3;
  if (Math.abs(tn.pos) <= (wasOk ? TN_OUT : TN_IN) && arrive) { if (!tn.okT) tn.okT = now; if (now - tn.okT >= TN_OKMS) tn.ok = str.si; }
  else { tn.okT = 0; if (Math.abs(tn.pos) > TN_OUT) tn.ok = -1; }
  const inTune = tn.ok === str.si, num = (shown > 0 ? '+' : shown < 0 ? '−' : '') + Math.abs(shown);
  // le chiffre garde sa place et sa taille : « juste » s'ajoute à côté, il ne le remplace pas
  tnNote(`<span class="tn-n${inTune ? ' ok' : ''}">${name}</span><span class="tn-s">${sub ? `<span>${sub}</span>` : ''}<b class="c">${num}</b>${inTune ? '<i>juste</i>' : ''}</span>`);
  tnZone(inTune);
  // Une corde est fêtée la première fois, puis à nouveau quand on la VÉRIFIE (22/12, demande de Lucas) : elle redevient
  // juste, ou on la rejoue après plus de 2,5 s sans coup. Jamais deux fois en moins de 4 s (« plusieurs bravos »).
  if (inTune) {
    const w = tn.winS === str.si ? now - tn.winAt : 1e9, o = tnF.ons[tnF.ons.length - 1] || 0;
    const verif = !wasOk || (!tnF.soft && tnF.ons.length === 1 && o > tn.winAt && now - o > 350);
    if (!tn.done.has(str.si) || (verif && w > 4000)) { tn.done.add(str.si); tn.winS = str.si; tn.winAt = now; tnJuste(str.si); }
    else if (w > 2200 && !tn.helpK) {   // la fête est passée : où en est-on ?
      tn.pile = Math.abs(shown) <= (tn.pile ? 5 : 3);
      tnSay(tn.pile ? 'Juste, pile dessus.' : `C’est juste, un poil trop ${shown > 0 ? 'haut' : 'bas'}.`, 'contente', 'breathe');
    }
  } else {
    if (Math.abs(shown) > 20) { if (!tn.badT) tn.badT = now; if (now - tn.badT > 500 && tn.done.has(str.si)) { tn.done.delete(str.si); tn.tuned.delete(str.si); renderTunerStrings(); } } else tn.badT = 0;
    if (tn.vel && Math.abs(tn.goal - tn.pos) > 6) return;   // l'aiguille est en route : le conseil attend qu'elle arrive
    // grattée sans arrêt, la corde reste un peu trop haute (elle ne se pose qu'en sonnant) : Médi le dit
    if (shown > 0 && shown < 25 && tnF.ons.filter(t => now - t < 2500).length >= 3) tnSay('Gratte une seule fois, doucement, et laisse sonner : la note se pose.', 'concentree', 'look');
    else tnSay(Math.abs(shown) > 25 ? `Encore trop ${shown > 0 ? 'haut' : 'bas'}. ${shown > 0 ? 'Desserre' : 'Serre'} un peu plus la mécanique.` : `Un peu trop ${shown > 0 ? 'haut' : 'bas'}. ${shown > 0 ? 'Desserre' : 'Serre'} doucement la mécanique.`, 'concentree', 'look');
  }
}
// la corde entendue s'allume dans la rangée (comme la mécanique dans GuitarTuna)
function tnHear(si, now) {
  if (si >= 0) tn.hearT = now;
  if (tn.hear === si) return; tn.hear = si;
  document.querySelectorAll('#tuner-strings button').forEach((b, i) => b.classList.toggle('hear', i === si));
}
function tnJuste(si) {
  const again = tn.tuned.has(si);
  tn.tuned.add(si);
  const nx = [0, 1, 2, 3, 4, 5].find(i => !tn.tuned.has(i));
  // le micro entend notre « ding » et la vibration : pendant ce temps on ne cherche plus de nouvelle corde, mais l'aiguille
  // continue de suivre celle-ci (22/12 : elle se figeait 0,9 s). À la fin, les six cordes à vide (~3 s) : on n'écoute plus du tout.
  tnF.calm = performance.now() + 900; tnF.calmR = tnF.rmsAvg; tnF.calmA = tnF.last;
  if (nx == null && !again) tn.muteT = performance.now() + (sonOn() ? 3400 : 1300);
  if (!(nx == null && !again && sonOn())) vibre([30], {force: true});   // passe par « Les vibrations » ; à la fin, la vibration des six cordes part avec le son (tnDing)
  const r = $('tn-ring'); if (r) { r.classList.remove('go'); void r.getBoundingClientRect(); r.classList.add('go'); }
  // la fête « corde juste » (19/11) : l'arc se remplit, double onde, étincelles, ding, la case se coche
  const st = document.querySelector('#v-tuner .tn-stage');
  if (st) { st.classList.remove('win'); void st.offsetWidth; st.classList.add('win'); clearTimeout(tn.winT); tn.winT = setTimeout(() => st.classList.remove('win'), 1400); }
  const n = document.querySelector('#tn-note .tn-n'); if (n) n.classList.add('win');
  tnDing(nx == null && !again);
  tn.expr = ''; tnMedi('contente', nx == null && !again ? 'dance' : 'jump');
  if (!tn.helpK) $('tn-help').innerHTML = `<div class="bulle tn-b${nx == null && !again ? ' tn-fin' : ''}">${again ? `<b>${TN_FR[si]}${si === 0 ? ' grave' : si === 5 ? ' aigu' : ''} : juste !</b> ${nx == null ? 'Tout est juste.' : `Il reste le ${TN_FR[nx]}${nx === 5 ? ' aigu' : ''}.`}` : nx == null ? '<b>Guitare accordée !</b> Les six cordes sont justes, à toi de jouer.' : `<b>${TN_FR[si]}${si === 0 ? ' grave' : si === 5 ? ' aigu' : ''} : juste !</b> ${tn.auto ? 'On passe au' : 'Touche le'} ${TN_FR[nx]}${nx === 0 ? ' grave' : nx === 5 ? ' aigu' : ''}${tn.auto ? '' : ' pour continuer'}.`}</div>`;
  tn.pop = si;
  renderTunerStrings();
  tn.pop = -1;
}
function tnDing(big) {   // petit carillon, deux notes si tout est juste
  if (big && curView === 'tuner' && sonOn() && son('accorde', 0, {force: true})) return;   // 10/12 : à la fin de l'accordage, tes six cordes à vide ; le carillon reste si « Les sons de l'appli » est coupé
  try {
    const ac = audio(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + .01;
    (big ? [[1318.5, 0], [1975.5, .12], [2637, .24]] : [[1318.5, 0], [1975.5, 0]]).forEach(([f, d], i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(i && !big ? .05 : .12, t + d + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d + .7);
      o.connect(g); g.connect(ac.destination); o.start(t + d); o.stop(t + d + .75);
    });
  } catch (e) {}
}
function tnAutoToggle() {
  tn.auto = !tn.auto; LS.set('gms_tn_auto', tn.auto);
  const b = $('tn-auto'); b.setAttribute('aria-pressed', tn.auto); b.classList.toggle('on', tn.auto);
  renderTunerStrings();
}
function tnPick(i) {   // toucher une corde : on l'accorde (mode manuel) et on entend la note juste
  tn.target = i; if (tn.auto) { tn.auto = false; LS.set('gms_tn_auto', false); const b = $('tn-auto'); b.setAttribute('aria-pressed', false); b.classList.remove('on'); }
  tn.wrong = 0; tn.muteT = performance.now() + 2600; tn.okT = 0; playRefString(i); renderTunerStrings();
}
let tnPress = null;
function tnDown(i) { clearTimeout(tnPress); tnPress = setTimeout(() => { tnPress = 'long'; tn.helped['corde' + i] = false; const sv = tn.helpOff; tn.helpOff = false; tnHelp('corde' + i, i, `Le ${TN_FR[i]}${i === 0 ? ' grave' : i === 5 ? ' aigu' : ''}, c’est ${i === 0 ? 'la plus grosse corde : celle du haut' : i === 5 ? 'la plus fine : celle du bas' : 'la ' + (i + 1) + 'e corde en partant du haut'}.`); tn.helpOff = sv; }, 550); }
function tnUp(i, e) { if (tnPress === 'long') { tnPress = null; e.preventDefault(); return; } clearTimeout(tnPress); tnPress = null; tnPick(i); }
function renderTunerStrings() {
  const host = $('tuner-strings'); if (!host) return;
  if (!tn.init) { tn.init = true; tn.auto = LS.get('gms_tn_auto', true); tn.helpOff = LS.get('gms_tn_helpoff', false); }
  const b = $('tn-auto'); if (b) { b.setAttribute('aria-pressed', tn.auto); b.classList.toggle('on', tn.auto); }
  host.innerHTML = tunerTargets().map((t, i) => {
    const on = !tn.auto && tn.target === i, ok = tn.tuned.has(i);
    return `<button type="button" class="${on ? 'on' : ''}${ok ? ' ok' : ''}${tn.hear === i ? ' hear' : ''}${tn.pop === i ? ' pop' : ''}" aria-label="${STRING_LABELS_FULL[i]}${ok ? ', juste' : ''} (appui long : où est-elle ?)" aria-pressed="${on}" onpointerdown="tnDown(${i})" onpointerup="tnUp(${i},event)" onpointerleave="clearTimeout(tnPress)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();tnPick(${i})}"><b>${TN_FR[i]}</b>${ok ? '<svg viewBox="0 0 12 10" aria-hidden="true"><path d="M1.5 5 L4.5 8 L10.5 2"/></svg>' : `<small>${6 - i}</small>`}</button>`;
  }).join('');
  if (!$('tn-medi').innerHTML) { tnMedi('concentree', 'tilt'); tnSay('Joue une corde, j’écoute.'); }
}
function playRefString(i) {
  const ac = audio(); if (ac.state === 'suspended') ac.resume();
  pluck(fretFreq(i, 0, 0), ac.currentTime + 0.02, 2.2, .16);
}

