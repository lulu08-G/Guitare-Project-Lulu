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
  AP.b = {g, v, r, ar}; for (const [k, b] of Object.entries(AP.b)) { await DB.put('media', {id: 'ap-' + k, blob: mxWav(b), type: 'audio/wav'}); recBuf['ap-' + k] = b; }
}
mxMic = async k => { await apInit(); return k === 'voix' ? AP.b.v : AP.b.ar; };   // ton micro, simulé
let AP_P = null; const apInit = () => AP_P || (AP_P = apInitGo());
async function apInitGo() {
  await apSons(); const b = atob(AP_VID), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); await DB.put('media', {id: 'ap-vid', blob: new Blob([u], {type: 'video/webm'}), type: 'video/webm'});
}
const AP_XC = AP_CH.concat(AP_CH).map((n, i) => ({n, t: i * 4 * AP_BT}));
async function apSet(o = {}) {
  await apInit(); try { mxClose(); } catch (e) {} document.querySelectorAll('.ap-sh').forEach(x => x.remove()); MX.view = o.v || 'scene'; plsA_(o.free ? null : {form: 'an', essai: false, fin: Date.now() + 3e10, source: 'test'}); try { plsHide(); } catch (e) {}
  sheets.length = 0; const p = newPart('Partie 1'); p.chords = AP_CH.map(newChord); const D = 864e5, N = Date.now(), s = {id: 'ap-s', title: 'Les soirs d’été', artist: 'à moi', bpm: 92, parts: [p], links: [], createdAt: 1, updatedAt: N, capo: 0, blocks: {}, media: [
    {id: 'a1', mediaId: 'ap-g', kind: 'audio', name: 'Ma version du soir', at: N - D, dur: AP_L, xc: AP_XC}, {id: 'v1', mediaId: 'ap-vid', son: 'ap-g', kind: 'video', name: 'Dans ma chambre', at: N - 2 * D, dur: AP_L, xc: AP_XC}, {id: 'r1', mediaId: 'ap-r', kind: 'audio', name: 'Le petit solo', at: N - 5 * D, dur: AP_BT * 16}, {id: 'ar', mediaId: 'ap-ar', kind: 'audio', name: 'Arpège du couplet', at: N - 9 * D, dur: AP_L}]}; sheets.push(s); await DB.put('sheets', s); cur = s;
}
const apT = (k, n, mid, vol, pan, x) => Object.assign({k, n, col: MX_COL[k], mid, off: 0, vol, pan, dose: '', mute: false}, x);
const apTrio = () => [apT('gtr', 'Ta guitare', 'ap-g', .5, -.52, {base: 1}), apT('voix', 'Ta voix', 'ap-v', .74, .12), apT('riff', 'Le petit solo', 'ap-r', .4, .62, {loop: true})];
async function apMix(v, id) { await apSet({v}); await mxOpen(id || 'a1'); const T = apTrio(); if (MX.vid) T[0].vid = MX.vid, T[0].n = 'La vidéo'; MX.T = T; MX.dirty = true; await mxShow('mix'); MX.eng.play(0); }
const AP_S = [
  ['La prise, en grand', [
    ['Un audio', 'Ton Médi la joue sur scène', async () => { await apSet(); await mxOpen('a1'); }],
    ['Une vidéo', 'Toute la place pour l’image', async () => { await apSet(); await mxOpen('v1'); }],
    ['Depuis ta fiche', 'Tu touches une prise, elle s’ouvre', async () => { await apSet(); viewSheet('ap-s'); setTimeout(() => { const h = $('fp-perso'); if (h) scrollTo({top: h.getBoundingClientRect().top + scrollY - 120}); }, 500); }]]],
  ['Créer ton morceau', [
    ['Chanter sur ta guitare', 'Médi compte, ta guitare joue, tu chantes', async () => { await apSet(); await mxOpen('a1'); await mxRecGo('voix'); }],
    ['Le mix A : la scène', 'Avance un musicien, il joue plus fort', () => apMix('scene')],
    ['Le mix B : les bandes', 'La même chose, en plus classique', () => apMix('bandes')],
    ['Avec une vidéo', 'Ta vidéo passe à l’écran, son coupé ou non', () => apMix('scene', 'v1')]]],
  ['Embellir le son', [
    ['Où est-ce que tu joues ?', 'Le décor change, le son aussi', async () => { await apSet(); await mxOpen('a1'); await mxEmb(-1); }],
    ['Sans Médi+', 'On écoute tout, garder est dans Médi+', async () => { await apSet({free: 1}); await mxOpen('a1'); await mxEmb(-1); await mxDose('salle'); }]]],
  ['Partager', [
    ['Une seule page', 'Tout sous le pouce, rien à refermer', async () => { await apSet(); await mxOpen('v1'); await mxExpGo(); }],
    ['Ton mix en vidéo, sans t’être filmé', 'La scène devient ton clip', async () => { await apSet(); const s = sheets[0]; s.media.unshift({id: 'm1', mediaId: 'ap-mx', snd: 'ap-mx', kind: 'audio', name: 'Ma version du soir, avec voix', at: Date.now(), dur: AP_L, xc: AP_XC, mix: apTrio()}); await mxOpen('a1'); MX.T = apTrio(); await Promise.all(MX.T.map(mxLoad)); MX.len = mxLen(); await DB.put('media', {id: 'ap-mx', blob: await mxRender(), type: 'audio/wav'}); await mxOpen('m1'); MX.m.mix.forEach(t => { t.dose = ''; }); await mxExpGo(); }]]]];
function apPlan() {
  if (MX.eng && MX.eng.on) MX.eng.pause(); let o = $('ap'); if (o) return o.classList.add('on'); o = document.createElement('div'); o.id = 'ap'; let i = 0;
  o.innerHTML = `<div class="ap-b"><header><div class="ap-top">${mxMus('gtr', MX_COL.gtr)}${mxMus('voix', MX_COL.voix)}${mxMus('riff', MX_COL.riff)}</div><h1>Le studio de Médi</h1><p>Tout part d’une prise que tu ouvres. Mets le son, touche un moment, et reviens ici avec « Plan ».</p></header>
    ${AP_S.map(([t, L], g) => `<section><h2>${t}</h2><div class="ap-l">${L.map((x, k) => `<button type="button" onclick="apGo(${g},${k})"><i>${++i}</i><span><b>${x[0]}</b><small>${x[1]}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}</div></section>`).join('')}
    <section><h2>Ce que je te propose</h2><ul><li>Ta prise d’origine n’est jamais touchée. Chaque mix devient une nouvelle prise, que tu peux rouvrir.</li><li>Quatre musiciens au plus, pour rester simple.</li><li>Gratuit : ouvrir, partager, et mixer à deux (ta guitare et ta voix). Dans Médi+ : trois et quatre musiciens, et embellir partout.</li></ul></section>
    <section><h2>Simulé ici</h2><p>Le micro (quand tu « chantes », c’est une voix de synthèse), la vidéo, les fichiers du téléphone, et la fabrication de la vidéo à la fin. Les sons, le mix, le calage et l’embellissement sont les vrais.</p></section></div>`;
  document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
}
async function apGo(g, k) { let p = $('ap-p'); if (!p) { p = document.createElement('button'); p.type = 'button'; p.id = 'ap-p'; p.innerHTML = '<b>Plan</b>'; p.onclick = apPlan; document.body.appendChild(p); } const b = document.querySelectorAll('#ap button')[AP_S.slice(0, g).reduce((n, s) => n + s[1].length, 0) + k]; if (b) b.style.opacity = .5; try { audio().resume(); await AP_S[g][1][k][2](); } finally { if (b) b.style.opacity = ''; $('ap').classList.remove('on'); } }
function apEnvoi(nom) { document.querySelectorAll('.ap-sh').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'pls-st ap-sh'; d.innerHTML = `<div><span class="sim">Fenêtre simulée : c’est ton téléphone qui l’affiche</span><h4>Partager</h4><p>${esc(nom)}</p><p>Ici, tu choisis où l’envoyer : un message, Instagram, tes fichiers…</p><button type="button" onclick="this.closest('.ap-sh').remove()">Fermer</button></div>`; document.body.appendChild(d); }
shSend = async (b, n) => { apEnvoi(n); return true; };
gmSave = (b, n) => { apEnvoi(n); return true; };
const AP_VID = ''  /* vidéo d’exemple retirée du dépôt (442 Ko) */;
setTimeout(apPlan, 300); setTimeout(() => apInit().catch(() => {}), 900);
