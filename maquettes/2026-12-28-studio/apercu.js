/* ═══ L'APERÇU SEULEMENT (jamais dans l'appli) : carnet en mémoire, sons et vidéo fabriqués, micro simulé, le plan de la maquette ═══ */
{ const S = {sheets: new Map(), media: new Map(), meta: new Map()}, K = s => s === 'meta' ? 'k' : 'id';
  Object.assign(DB, {open: async () => {}, get: async (s, k) => S[s].get(k), all: async s => [...S[s].values()], put: async (s, v) => { S[s].set(v[K(s)], v); return v; }, del: async (s, k) => { S[s].delete(k); }}); }
const AP = {b: {}}, AP_BT = 60 / 92, AP_CH = ['G', 'D', 'Em7', 'Cadd9'], AP_L = AP_BT * 32 + .6;
sbFresh = async () => false;
/* la guitare : les vraies notes de l'appli (enregistrées une à une), jouées hors ligne ; la voix : une voix de synthèse */
async function apOff(sec, f, post) {
  const real = audio(); while (!GTR.ready && GTR.started) await new Promise(r => setTimeout(r, 40)); const mg = masterG, sr = 44100, oc = new OfflineAudioContext(1, Math.ceil(sec * sr), sr);
  AC = oc; masterG = null; const _c = Math.random; let sd = 9; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; try { f(oc); } finally { AC = real; masterG = mg; Math.random = _c; }
  const b = await oc.startRendering(), d = b.getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= (post || .62) / m; return b;
}
const apMidi = m => 440 * Math.pow(2, (m - 69) / 12);
async function apSons() {
  const g = await apOff(AP_L, () => { for (let b = 0; b < 8; b++) { const c = newChord(AP_CH[b % 4]), t = b * 4 * AP_BT + .02; [[0, 'D', 2], [1, 'D', 1], [1.5, 'U', 0], [2.5, 'U', 1], [3, 'D', 1], [3.5, 'U', 0]].forEach(([q, d, l]) => strumChord(c, 0, d, t + q * AP_BT + (q % 1 ? .012 : 0), l)); } });
  const mel = [[0, 71, 1.5], [1.5, 69, .5], [2, 67, 1.8], [4, 69, 1], [5, 66, 1], [6, 62, 1.7], [8, 67, 1.5], [9.5, 69, .5], [10, 71, 1.8], [12, 72, 1], [13, 71, 1], [14, 67, 1.8], [16, 74, 1.5], [17.5, 71, .5], [18, 74, 1.8], [20, 74, 1], [21, 73.99, .5], [21.5, 69, 2.2], [24, 71, 1], [25, 69, .5], [25.5, 67, 2.3], [28, 67, 3.4]];
  const v = await apOff(AP_L, oc => { const o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), lfo = oc.createOscillator(), lg = oc.createGain(), n = oc.createBufferSource(), ng = oc.createGain(); o.type = o2.type = 'sawtooth'; o2.detune.value = 7; lfo.frequency.value = 5.3; lg.gain.value = 0; lfo.connect(lg); lg.connect(o.detune); lg.connect(o2.detune); g.gain.value = 0;
    n.buffer = noiseBuf(oc); n.loop = true; ng.gain.value = .05; n.connect(ng); ng.connect(g); o.connect(g); o2.connect(g); const out = oc.createGain(); const F = [['bandpass', 420, 5, 1], ['bandpass', 860, 7, .7], ['bandpass', 2500, 9, .16], ['bandpass', 3300, 10, .08]]; F.forEach(([t, f, q, a], i) => { const b = oc.createBiquadFilter(), z = oc.createGain(); b.type = t; b.frequency.value = f; b.Q.value = q; z.gain.value = a; g.connect(b); b.connect(z); z.connect(out); if (i < 2) mel.forEach(([s, , l], k) => { const T = s * AP_BT; b.frequency.setTargetAtTime(k % 3 === 1 ? f * 1.55 : f, T, .06); }); }); const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; out.connect(lp); lp.connect(oc.destination);
    mel.forEach(([s, m, l]) => { const T = s * AP_BT + .03, f = apMidi(m - 12), E = T + l * AP_BT; [o, o2].forEach(x => x.frequency.setTargetAtTime(f, T, .035)); g.gain.setTargetAtTime(.5, T, .05); g.gain.setTargetAtTime(.4, T + .2, .2); g.gain.setTargetAtTime(0, E - .06, .05); lg.gain.setTargetAtTime(0, T, .02); lg.gain.setTargetAtTime(22, T + .35, .25); }); [o, o2, lfo, n].forEach(x => x.start(0)); }, .5);
  const rif = [[0, 79], [.5, 81], [1, 83, 1], [2, 81], [2.5, 79], [3, 74, 1], [4, 78], [4.5, 81], [5, 86, 1.4], [6.5, 81], [7, 78, 1], [8, 79], [8.5, 83], [9, 86, 1], [10, 83], [10.5, 81], [11, 79, 1], [12, 76], [12.5, 79], [13, 84, 1.4], [14.5, 83], [15, 79, 1]];
  const r = await apOff(AP_BT * 16, () => rif.forEach(([s, m, l]) => pluck(apMidi(m - 5 + 5 - 12 + 0), .015 + s * AP_BT, (l || .5) * AP_BT + .5, .12, {bright: 1.1})), .5);
  const ar = await apOff(AP_L, () => { for (let b = 0; b < 8; b++) { const c = newChord(AP_CH[b % 4]), t = b * 4 * AP_BT + .015; const hi = [0, 1, 2, 3, 4, 5].filter(k => c.frets[k] >= 0); [0, 2, 3, 4, 3, 5, 4, 3].forEach((q, i) => { const s = hi[Math.min(q, hi.length - 1)]; pluck(fretFreq(s, c.frets[s], i ? 12 : 0), t + i * .5 * AP_BT, 1.1, .09); }); } }, .5);
  AP.b = {g, v, r, ar}; for (const [k, b] of Object.entries(AP.b)) { await DB.put('media', {id: 'ap-' + k, blob: tqsWav(b), type: 'audio/wav'}); recBuf['ap-' + k] = b; }
}
tqsMic = async () => { await apInit(); return AP.b.v; };   // ton micro, simulé
let AP_P = null; const apInit = () => AP_P || (AP_P = (async () => { await apSons(); const b = atob(AP_VID), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); await DB.put('media', {id: 'ap-vid', blob: new Blob([u], {type: 'video/webm'}), type: 'video/webm'}); })());
async function apGo() {
  await apInit(); try { plsA_({form: 'an', essai: false, fin: Date.now() + 3e10, source: 'test'}); plsHide(); } catch (e) {}
  sheets.length = 0; const p = newPart('Partie 1'); p.chords = AP_CH.map(newChord); const D = 864e5, N = Date.now(), s = {id: 'ap-s', title: 'Les soirs d’été', artist: 'à moi', bpm: 92, parts: [p], links: [], createdAt: 1, updatedAt: N, capo: 0, blocks: {}, media: [
    {id: 'a1', mediaId: 'ap-g', kind: 'audio', name: 'Ma version du soir', at: N - D, dur: AP_L}, {id: 'v1', mediaId: 'ap-vid', kind: 'video', name: 'Dans ma chambre', at: N - 2 * D, dur: AP_L}, {id: 'r1', mediaId: 'ap-r', kind: 'audio', name: 'Le petit solo', at: N - 5 * D, dur: AP_BT * 16}]}; const q2 = newPart('Partie 1'); q2.chords = AP_CH.map(newChord); const s2 = {id: 'ap-s2', title: 'La petite valse', artist: 'à moi', bpm: 92, parts: [q2], links: [], createdAt: 1, updatedAt: N - 9 * D, capo: 0, blocks: {}, media: [{id: 'w1', mediaId: 'ap-ar', kind: 'audio', name: 'En arpèges', at: N - 9 * D, dur: AP_L}]}; COF_BOX.media = [{id: 'h1', mediaId: 'ap-v', kind: 'audio', name: 'Un air en tête', at: N - 3 * D, dur: AP_L}];
  sheets.push(s, s2); await DB.put('sheets', s); await DB.put('sheets', s2); cur = s; viewSheet('ap-s');
  setTimeout(() => { const h = $('fp-perso'); if (h) scrollTo({top: h.getBoundingClientRect().top + scrollY - 430}); }, 500);
}
addEventListener('load', () => setTimeout(apGo, 900));
