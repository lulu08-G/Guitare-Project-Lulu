/* ═══════ Les sons de l'appli + les vibrations (10/12, choix de Lucas sur la maquette `maquettes/10-sons-10-12.html`) ═══════
   Sons : 1C 2B 3A 4B 5A 6A 7A 8A 9C 10A 11B 13A 16B 17A 18C. Le bip de l'accordeur (12), le clic du métronome (14) et les bips
   du décompte (15) ne changent pas. Que de vrais enregistrements de guitare : les notes de l'appli (GTR) et 7 extraits
   (window.SND_B64, 99-sons-extraits.js : second <script>, jamais lus avant le premier son).
   Règles : jamais quand le micro écoute (sonMuet) ; un son à la fois, le plus précis gagne sur la bulle de Médi ; 18C se tait
   sous la musique ; interrupteurs `gms_nosons` / `gms_novib` (réglages du Profil, « L'appli ») ; rien ne part sans un geste
   de l'utilisateur (ni son, ni vibration : sinon Chrome écrit une erreur dans la console). Les branchements enveloppent les
   fonctions existantes ; seuls l'accordeur (09) et Épinglées (39-9990) ont une petite retouche dans leur fichier. */
const SN = {k: 0, g: null, ld: null, ok: false, buf: {}, gr: new WeakMap(), lead: new WeakMap(), ctx: null, precAt: 0, precD: 0, pas: 0, tabT: 0, gest: false, shv: false};
const SN_M = {E2: 40, A2: 45, D3: 50, G3: 55, B3: 59, D4: 62, E4: 64, G4: 67, A4: 69, B4: 71, D5: 74, E5: 76, G5: 79};
const SN_R = n => 2 ** (n / 12), SN_OPEN = [40, 45, 50, 55, 59, 64];
/* les recettes, note pour note comme la maquette ; d = durée en s (pour « un son à la fois »), v = la vibration (ms) ;
   low = un son de fond (bulle, promenade) : il cède la place à un son plus précis */
const SN_REC = {
  bulle:   {d: .3,  low: 1, muet: 1, v: null,  r: P => P.c('toc3', 0, .5)},
  erreur:  {d: .3,  v: [40, 60, 40],         r: P => P.c('slap', 0, .75)},
  garde:   {d: 2.4, v: [25, 45, 40], r: P => P.c('solChord', 0, .5, {dur: 2.3, fade: 1.1})},
  supprime:{d: .7,  v: [25, 85, 25, 115, 40], r: P => { P.n(SN_M.D4, 0, .1, .2); P.n(SN_M.G3, .11, .1, .22); P.c('chk', .25, .35); }},
  annule:  {d: .8,  v: [25, 75, 25],  r: P => { P.n(SN_M.G3, 0, .1, .2); P.n(SN_M.D4, .1, .11, .6); }},
  coche:   {d: .2,  v: [20],          r: P => P.c('chk', 0, .3, {hp: 900})},
  decoche: {d: .2,  v: [20],          r: P => P.c('chk', 0, .26, {rate: .72, hp: 500})},
  epingle: {d: .3,  v: [30],         r: P => P.c('toc1', 0, .7)},
  pret:    {d: 1.9, v: [25, 45, 40], r: P => P.c('doChord', 0, .6, {fade: .5})},
  aime:    {d: .5,  muet: 1, v: [30, 160, 25], r: P => { P.c('toc1', 0, .65); P.c('toc3', .19, .5); }},
  defi:    {d: 2.9, v: [25, 55, 25, 55, 25, 55, 25, 55, 25, 95, 60], r: P => {
    [SN_M.G3, SN_M.B3, SN_M.D4, SN_M.G4, SN_M.B4].forEach((m, i) => P.n(m, i * .08, .09 + i * .006, .5));
    P.c('solChord', .44, .6, {dur: 2.4, fade: 1.2}); P.c('harmB', .68, .3, {dur: 1.4, fade: .8}); P.c('harmB', .84, .34, {rate: SN_R(3), dur: 1.3, fade: .8}); }},
  cadeau:  {d: 1.3, v: [25, 35, 25, 35, 25, 35, 40], r: P => [SN_M.G4, SN_M.B4, SN_M.D5, SN_M.G5].forEach((m, i) => P.n(m, i * .06, .09, i === 3 ? .9 : .3))},
  accorde: {d: 3,   v: [25, 60, 25, 60, 25, 60, 25, 60, 25, 60, 40], r: P => SN_OPEN.forEach((m, i) => P.n(m, i * .085, .085, 2.3 - i * .085))},
  prise:   {d: 1,   v: [25, 75, 40], r: P => { P.n(SN_M.D4, 0, .1, .2); P.n(SN_M.G4, .1, .11, .8); }},
  medi:    {d: .8,  v: [20],          r: (P, k) => P.n([SN_M.G3, SN_M.B3, SN_M.D4, SN_M.E4, SN_M.G4, SN_M.B4][k % 6], 0, .1, .7)},
  pas:     {d: .25, low: 1, muet: 1, v: [20], r: (P, k) => P.n([SN_M.G3, SN_M.B3, SN_M.D4, SN_M.E4][k % 4], 0, .05, .18, {lp: 1800})}
};
const snOff = k => !!LS.get(k, false);
const snGest = () => { try { return navigator.userActivation ? !!navigator.userActivation.hasBeenActive : SN.gest; } catch (e) { return false; } };
document.addEventListener('pointerdown', () => { SN.gest = true; }, {capture: true, passive: true});
const snTry = f => { try { return f(); } catch (e) { return undefined; } };

/* le micro écoute : ni son ni vibration (sauf ceux de l'accordeur lui-même, qui s'ignore pendant qu'ils sonnent) */
function sonMuet() {
  if (snTry(() => tunerStream || tnStarting)) return true;
  const R = snTry(() => FP.R); if (R && (R.stream || R.stage === 'count' || R.stage === 'rec')) return true;
  if (snTry(() => lab.mic || DBG.on)) return true;
  if (snTry(() => rc && (rc.stage === 'count' || rc.stage === 'rec'))) return true;
  if (snTry(() => tuto.listening === 'dict' || tuto.listening === 'audio')) return true;
  if (snTry(() => svFull)) return true;
  if (snTry(() => mr && mr.state === 'recording')) return true;
  return false;
}
/* de la musique joue (un son de promenade se tait) */
function sonJoue() {
  if (snTry(() => MT || recPlay || L26.a || CAL.play || SHV.play)) return true;
  if (snTry(() => FP.pl && !FP.pl.el.paused)) return true;
  if (snTry(() => LSN.P && !LSN.P.el.paused)) return true;
  if (snTry(() => [...document.querySelectorAll('audio,video')].some(m => !m.paused && !m.muted))) return true;
  if (snTry(() => [...document.querySelectorAll('iframe[src*="youtube"]')].some(f => f.offsetParent))) return true;
  return false;
}

/* ── la vibration : jamais sans geste, jamais quand le micro écoute, coupée par « Les vibrations » ── */
function vibre(motif, o) {
  try {
    if (!motif || !navigator.vibrate || snOff('gms_novib') || !snGest()) return false;
    if (!(o && o.force) && sonMuet()) return false;
    if (natif() && typeof natCall === 'function') { natCall('vibre', {m: [].concat(motif)}); return true; }   // 14/12 : la vibration du téléphone (appli Android)
    return navigator.vibrate(motif);
  } catch (e) { return false; }
}

/* ── le moteur (porté de la maquette : mêmes volumes, même chaîne : la couleur de la guitare de l'appli, petite réverbération, limiteur) ── */
const snB2 = s => { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return u.buffer; };
function snLead(b) {   // où commence le son (seuil à 2 % de la crête, moins 2 ms)
  if (SN.lead.has(b)) return SN.lead.get(b);
  const d = b.getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
  let k = 0; while (k < d.length && Math.abs(d[k]) < pk * .02) k++;
  const l = Math.max(0, k / b.sampleRate - .002); SN.lead.set(b, l); return l;
}
function snLoad(ac) {   // décode les extraits une seule fois, au premier besoin
  return SN.ld || (SN.ld = (async () => {
    const S = window.SND_B64 || {};
    await Promise.all(Object.keys(S).map(async k => { const b = await ac.decodeAudioData(snB2(S[k])); snLead(b); SN.buf[k] = b; }));
    SN.ok = true;
  })().catch(() => { SN.ld = null; }));
}
function snGraph(ctx) {
  let g = SN.gr.get(ctx); if (g) return g;
  const out = ctx.createGain(), lim = ctx.createDynamicsCompressor();
  lim.threshold.value = -3; lim.knee.value = 3; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12;
  out.connect(lim); lim.connect(ctx.destination);
  const mk = (type, f, q, gn) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (gn != null) n.gain.value = gn; return n; };
  const nIn = ctx.createGain(), chain = [mk('highpass', 70, .7), mk('peaking', 100, 1.6, 1.5), mk('peaking', 215, 1.4, 1), mk('peaking', 480, 1, -1), mk('peaking', 2400, .9, 1), mk('highshelf', 2600, .7, 8), mk('lowpass', 9000, .6)];
  chain.reduce((a, n) => (a.connect(n), n), nIn);
  const cIn = ctx.createGain(), wet = ctx.createGain(), conv = ctx.createConvolver();
  const n = Math.floor(ctx.sampleRate * .22), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648) - 1;
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += .35 * (rnd() - l); d[i] = l * Math.pow(1 - i / n, 3.5); } }
  conv.buffer = ir; wet.gain.value = .1;
  const last = chain[chain.length - 1]; last.connect(out); last.connect(conv); cIn.connect(out); cIn.connect(conv); conv.connect(wet); wet.connect(out);
  g = {nIn, cIn}; SN.gr.set(ctx, g); return g;
}
function snMk(ctx, t0, k) {   // P.n = une vraie note pincée (échantillons de l'appli), P.c = un enregistrement tel quel
  const g = snGraph(ctx), gn = ctx.createGain(), gc = ctx.createGain(); gn.connect(g.nIn); gc.connect(g.cIn);
  return {gn, gc, k,
    n(m, dt, vol, dur, o) {
      o = o || {}; const ks = GTR.keys; if (!GTR.ready || !ks.length) return;
      const t = t0 + dt; let base = ks[0]; for (const q of ks) if (Math.abs(q - m) < Math.abs(base - m)) base = q;
      const b = GTR.bufs[base], src = ctx.createBufferSource(), env = ctx.createGain(), lp = ctx.createBiquadFilter();
      src.buffer = b; src.playbackRate.value = Math.pow(2, (m - base - (GTR.cents[base] || 0) / 100) / 12);
      lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.value = o.lp || Math.min(14000, 4500 + vol * 30000);
      const G = vol * 2, end = t + dur;
      env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(G, t + .002); env.gain.setValueAtTime(G, t + dur * .6); env.gain.exponentialRampToValueAtTime(.0008, end + .25);
      src.connect(lp); lp.connect(env); env.connect(gn); src.start(t, snLead(b)); src.stop(end + .3);
    },
    c(name, dt, vol, o) {
      o = o || {}; const b = SN.buf[name]; if (!b) return;
      const t = t0 + dt, src = ctx.createBufferSource(), env = ctx.createGain(), r = o.rate || 1, ld = snLead(b);
      src.buffer = b; src.playbackRate.value = r;
      const full = (b.duration - ld) / r, dur = Math.min(o.dur || full, full), fade = Math.min(o.fade || .03, dur * .8);
      env.gain.setValueAtTime(vol, t); env.gain.setValueAtTime(vol, t + dur - fade); env.gain.linearRampToValueAtTime(0, t + dur);
      let node = src;
      if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; node.connect(f); node = f; }
      if (o.hp) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = o.hp; node.connect(f); node = f; }
      node.connect(env); env.connect(gc); src.start(t, ld); src.stop(t + dur + .02);
    }};
}
function snPlay(ac, nom, k) {
  const R = SN_REC[nom], t = ac.currentTime;
  if (SN.g) [SN.g.gn, SN.g.gc].forEach(g => { try { g.gain.setTargetAtTime(0, t, .015); } catch (e) {} });   // un son à la fois : le nouveau coupe doucement l'ancien
  const P = snMk(ac, t + .03, k); SN.g = P; R.r(P, k);
}
/* Joue un son (et sa vibration). force = ignorer le micro (les sons de l'accordeur). Rend vrai si le son part. */
function son(nom, k, o) {
  o = o || {};
  try {
    const R = SN_REC[nom]; if (!R || !snGest()) return false;
    if (!o.force && sonMuet()) return false;
    const now = performance.now();
    if (R.low && SN.precAt && now - SN.precAt < (nom === 'bulle' ? Math.min(900, SN.precD) : SN.precD)) return false;   // un son précis vient de partir : la bulle et la promenade se taisent
    if (nom === 'pas') { if (now - SN.pas < 200 || sonJoue()) return false; SN.pas = now; }
    if (R.v) vibre(R.v, {force: o.force});
    if (R.muet || snOff('gms_nosons')) return false;   // muet : plus de son pour la bulle ni la promenade (Lucas, 10/12 : trop de sons), la promenade garde un petit tic sous le doigt
    if (nom === 'bulle' && sonJoue()) return false;   // sous la musique (métronome, prise), la bulle garde sa vibration mais se tait
    const ac = audio();
    if (ac.state === 'suspended') { ac.resume().catch(() => {}); return false; }   // pas de geste ou téléphone en veille : on ne fait rien
    if (!R.low) { SN.precAt = now; SN.precD = R.d * 1000; }
    if (SN.ok) { snPlay(ac, nom, k || 0); return true; }
    snLoad(ac).then(() => { if (SN.ok && performance.now() - now < 1500) snPlay(ac, nom, k || 0); });   // premier son : les extraits se décodent, il part quand ils sont prêts
    return true;
  } catch (e) { return false; }
}
const sonOn = () => !snOff('gms_nosons');

/* ── réglages du Profil, section « L'appli » (renderPlus, 24-5) ── */
function snToggle(k, b) {
  const off = !LS.get(k, false); LS.set(k, off);
  b.classList.toggle('on', !off); b.setAttribute('aria-checked', !off);
}
function snHTML() {
  return [['gms_nosons', 'Les sons de l’appli', 'Un petit son de guitare quand il se passe quelque chose'], ['gms_novib', 'Les vibrations', 'Un léger retour dans la main']].map(([k, t, s]) => {
    const on = !snOff(k);
    return `<button type="button" class="shv-sw sn-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" onclick="snToggle('${k}',this)"><span><b>${t}</b><small>${s}</small></span><i></i></button>`;
  }).join('');
}

/* ── les branchements ── */
const snW = (n, mk) => { const o = window[n]; if (typeof o === 'function') window[n] = mk(o); };
// un moment « précis » : le son part à la première bulle de réussite de la fonction (sinon, si test() le dit, à sa fin) ;
// une bulle d'erreur reste 2B ; la fonction qui en appelle une autre garde la main (le son d'en haut gagne)
function snCtxOk() { const c = SN.ctx; if (c && performance.now() - c.t > (c.ttl || 6000)) SN.ctx = null; return SN.ctx; }
function snPre(n, nom, test) {
  snW(n, o => function () {
    if (snCtxOk()) return o.apply(this, arguments);
    const c = SN.ctx = {nom, played: false, err: false, t: performance.now()};
    const end = v => { if (SN.ctx === c) SN.ctx = null; if (!c.played && !c.err && test && test(v)) son(nom); return v; };
    let r; try { r = o.apply(this, arguments); } catch (e) { if (SN.ctx === c) SN.ctx = null; throw e; }
    return r && typeof r.then === 'function' ? r.then(end, e => { if (SN.ctx === c) SN.ctx = null; throw e; }) : end(r);
  });
}
// 1C, 2B, 5A : la bulle de Médi
snW('toast', o => function (msg, err, undo) {
  const a = Array.prototype.slice.call(arguments);
  if (typeof undo === 'function') a[2] = function () {   // 5A : « Annuler » ; ce que l'annulation dit ensuite reste muet
    son('annule'); const c = SN.ctx = {nom: null, t: performance.now()};
    let r; try { r = undo.apply(this, arguments); } finally { if (!(r && typeof r.then === 'function') && SN.ctx === c) SN.ctx = null; }
    if (r && typeof r.then === 'function') r.then(() => { if (SN.ctx === c) SN.ctx = null; }, () => { if (SN.ctx === c) SN.ctx = null; });
    return r;
  };
  const r = o.apply(this, a), c = snCtxOk();
  if (err) { if (c) c.err = true; son('erreur'); }
  else if (c) { if (c.nom && !c.played) { c.played = true; son(c.nom); } }
  else son('bulle');
  return r;
});
// 3A fiche gardée
snPre('saveSheet', 'garde', () => false);
snPre('dsAdd', 'garde', () => false);
snPre('nfCopy', 'garde', () => true);
// 4B supprimer (la fonction sort sans bulle si on répond « non » : le son ne part qu'avec la bulle)
['delSheet', 'fpTakeDel', 'fpMediaDel', 'o1Rm'].forEach(n => snPre(n, 'supprime', () => false));
// 16B prise terminée
snPre('fpKeep', 'prise', () => false);
// 11B un cadeau, « Le mettre » (un objet gagné)
snPre('dfWear', 'cadeau', () => false);
snW('cc1GiftOpen', o => function () {
  const G = snTry(() => cc1GiftToday()), ok = G && !G.taken, r = o.apply(this, arguments);
  if (ok) son('cadeau'); return r;
});
// 6A cocher, ranger : un son au toucher, selon que c'est coché ou décoché
snW('fsGroupTog', o => function (id) {
  const was = (cur.groups || []).includes(id), r = o.apply(this, arguments); son(was ? 'decoche' : 'coche'); return r;
});
snW('fsFavTog', o => function () {
  const was = !!(cur && cur.favorite), r = o.apply(this, arguments); son(was ? 'decoche' : 'coche'); return r;
});
snPre('fsGroupNew', 'coche', () => false);
snW('fhTog', o => function (id) {
  const r = o.apply(this, arguments); son(FH.sel.has(id) ? 'coche' : 'decoche'); return r;
});
snW('fhAll', o => function () {
  const r = o.apply(this, arguments); son(FH.sel.size ? 'coche' : 'decoche'); return r;
});
// 8A c'est prêt : la vidéo (à l'instant où elle est fabriquée ; « La vidéo est prête. » arrive après le menu Partager : muette), le PDF
snW('shvMake', o => async function () {
  const b = await o.apply(this, arguments);
  if (b && b.size) { son('pret'); if (SN.shv && !SN.ctx) SN.ctx = {nom: null, t: performance.now(), ttl: 180000, shv: 1}; }
  return b;
});
snW('shvShare', o => async function () {
  SN.shv = true;
  try { return await o.apply(this, arguments); }
  finally { SN.shv = false; if (SN.ctx && SN.ctx.shv) SN.ctx = null; }
});
snW('doPrint', o => function () { const r = o.apply(this, arguments); son('pret'); return r; });
// 9C J'aime (quand on aime, pas quand on retire)
snW('dsLike', o => function (k) {
  const r = o.apply(this, arguments); if (snTry(() => dsLikes().includes('cat:' + CATALOG[k].t))) son('aime'); return r;
});
snW('dvvLikeT', o => function (b) { const r = o.apply(this, arguments); if (snTry(() => b.classList.contains('on'))) son('aime'); return r; });
// 10A défi réussi : la fête s'ouvre (700 ms après un changement de vue ; muette au lancement, sans geste, et sur l'accordeur qui écoute)
snW('dfCheck', o => function () { const r = o.apply(this, arguments); if (r) son('defi'); return r; });
// 17A choisis ton Médi : une note par Médi
snW('mpTurn', o => function () {
  const r = o.apply(this, arguments);
  son('medi', snTry(() => { const i = MP_PRE.indexOf(MP.picks[MP.sel]); return i < 0 ? MP.sel : i; }) || 0); return r;
});
// 18C la barre du bas, ouvrir une fiche, un morceau, une version, une prise (jamais tous les boutons)
const snPas = () => { if (!SN.ctx) son('pas', SN.k++); };
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#tabbar button, .nav-link')) SN.tabT = performance.now(); }, true);
snW('go', o => function () {
  const prev = curView, r = o.apply(this, arguments);
  if (curView !== prev && performance.now() - SN.tabT < 500 && !snTry(() => NAV.pop)) { SN.tabT = 0; snPas(); }   // après go : le micro de l'accordeur qu'on quitte est déjà fermé
  return r;
});
snW('viewSheet', o => function (id) {
  const fresh = id !== 'coffre' && !(cur && cur.id === id && curView === 'sheet') && !snTry(() => CRE.on) && !snTry(() => NAV.pop);
  const r = o.apply(this, arguments); if (fresh) snPas(); return r;
});
['moSong', 'dvvVerMedi', 'dvvVerTest', 'fpMediaPop', 'fpTakePop'].forEach(n => snW(n, o => function () { const r = o.apply(this, arguments); snPas(); return r; }));
