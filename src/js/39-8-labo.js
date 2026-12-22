/* ═══════ LE LABO DE TESTS ═══════
   Seulement avec ?beta (IS_TEST) : Réglages › Tests.
   04/12 (Lucas) : on garde trois choses : « Le son de tes prises » (39-996), « Médi chante » (39-997) et l'ancien S'entraîner (vue « ent », 39-9977).
   Les réponses restent sur l'appareil (gms_labo) ; « Envoyer mes réponses » les partage en texte. */
const LAB_Q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
// 04/12 (Lucas) : tout ce qui était derrière ?beta est l'appli de tout le monde.
// ?beta ne garde que le mode test (IS_TEST, retenu sur l'appareil, ?beta=0 le coupe) : le Labo (le micro de débug s'y allume), ?test.
const IS_TEST = (() => { try { if (LAB_Q.has('beta')) LS.set('gms_beta', LAB_Q.get('beta') !== '0'); } catch (e) {} return !!LS.get('gms_beta', false); })();   // 22/12 (Lucas) : plus de mode test d'office dans l'APK ; pour le remettre : LS.get('gms_beta', natif())
// 22/12 nuit (Lucas : « mets tout en main et sur l'APK ») : ce qui était en mode test est l'appli de tout le monde.
// AVANT L'ENVOI AU PLAY STORE : prises à false tant que la SACEM n'a pas répondu, vitrine à false tant que la vraie facturation n'existe pas.
// plus (Médi+, 23/12) : pareil que la vitrine, à false tant qu'on ne peut pas payer pour de vrai (sans lui : aucune limite, aucune proposition).
const OUVERT = {medi: true, prises: true, vitrine: true, plus: true};
const LAB_OPEN = LAB_Q.has('beta') && LAB_Q.get('beta') !== '0';
const LAB_QS = [['utile', 'Utile ?'], ['fun', 'Fun ?'], ['compris', 'Compris sans aide ?'], ['encombrant', 'Encombrant ?'], ['marche', 'Ça marche ?']];
const TCHIK_SVG = cls => `<svg class="mt-pal ${cls || ''}" viewBox="0 0 200 200" aria-hidden="true"><g class="pv"><ellipse cx="100" cy="34" rx="70" ry="12" fill="#ffe7a3"/><ellipse cx="100" cy="50" rx="70" ry="12" fill="#ffd166"/><rect x="96" y="50" width="8" height="40" fill="#ffd166"/><circle cx="100" cy="140" r="58" fill="#ffd166"/><rect x="76" y="122" width="14" height="28" rx="7" fill="#1a0d02"/><rect x="110" y="122" width="14" height="28" rx="7" fill="#1a0d02"/></g></svg>`;

const lab = {view: 'home', s: null, timer: null, mic: null, res: {}, dv: null, audioEl: null, src: null};
const labAns = () => LS.get('gms_labo', {});
function labRoot(name) {   // fondamentale de l'accord, à l'octave de la basse (Mi 2 à Ré# 3)
  const m = String(name || 'E').match(/^([A-G])([#b]?)/); if (!m) return 82.41;
  const pc = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (40 + ((pc - 4 + 12) % 12) - 69) / 12);
}

/* ── le moteur : Médi compte une mesure, puis la bande joue ; ta ligne défile ── */
function labStop(keepMic) {
  if (!keepMic) { rpStop(); lvStop(); l26Stop(); lsnStop(); }
  clearTimeout(lab.timer); lab.timer = null; lab.s = null;
  mtStop('lab');
  if (!keepMic) labMicOff();
  if (lab.audioEl) { try { lab.audioEl.pause(); } catch (e) {} }
  if (lab.src) { try { lab.src.stop(); } catch (e) {} lab.src = null; }
  document.querySelectorAll('#v-labo .now').forEach(e => e.classList.remove('now'));
}

/* ── le micro : on compte les attaques (aigus seulement : la grosse caisse et la basse passent dessous) ── */
async function labMicOn(aec) {
  labMicOff();
  let st;
  try { st = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: aec, noiseSuppression: false, autoGainControl: false}}); }
  catch (e) { toast('Micro refusé ou indisponible', true); return false; }
  const ac = audioReady(), src = ac.createMediaStreamSource(st), hp = ac.createBiquadFilter(), an = ac.createAnalyser();
  hp.type = 'highpass'; hp.frequency.value = 1200; an.fftSize = 512;
  src.connect(hp); hp.connect(an);
  lab.mic = {st, an, buf: new Float32Array(512), avg: 0, last: 0, on: [], raf: 0, aec};
  const loop = () => {
    const M = lab.mic; if (!M) return;
    M.an.getFloatTimeDomainData(M.buf);
    let r = 0; for (let k = 0; k < M.buf.length; k++) r += M.buf[k] * M.buf[k];
    r = Math.sqrt(r / M.buf.length);
    const now = ac.currentTime;
    if (r > .012 && r > M.avg * 2.4 && now - M.last > .09) { M.last = now; M.on.push({t: now - M.buf.length / ac.sampleRate / 2, r}); }
    M.avg = M.avg * .9 + r * .1;
    M.raf = requestAnimationFrame(loop);
  };
  lab.mic.raf = requestAnimationFrame(loop);
  return true;
}
function labMicOff() { const M = lab.mic; if (!M) return; cancelAnimationFrame(M.raf); M.st.getTracks().forEach(t => t.stop()); lab.mic = null; }

/* ── écrans ── */
const LAB_OLD_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/></svg>';
function labHomeHTML() {
  return `<div class="rp-top"><div><small>Tests</small><h1>Le labo</h1></div></div>
    ${mediBulle('curieuse', 'Ici on essaie des idées. Fais chaque test, puis dis ce que tu en penses : sans pitié !', {size: 56, cls: 'lab-medi-b'})}
    <div class="lab-cards">${lsnCardHTML()}${mnCardHTML()}
      <button type="button" class="lsn-card done" onclick="go('ent')"><span class="lsn-ci">${LAB_OLD_IC}</span><span class="lsn-cc"><small>Les anciennes pages</small><b>L’ancien S’entraîner</b><small>Métronome, mini-jeux, les déclics</small></span><i aria-hidden="true">›</i></button></div>
    <div class="lab-foot"><button type="button" class="btn btn-primary" onclick="labExport()">Envoyer mes réponses</button>
      <button type="button" class="btn btn-ghost" onclick="LS.set('gms_dbg',!DBG_ON);location.reload()">${DBG_ON ? 'Cacher' : 'Afficher'} le micro de débug</button></div>`;
}
function labRender() {
  const h = $('lab-body'); if (!h) return;
  if (lab.view === 'l27-son') { h.innerHTML = lsnHTML(); lsnAfter(); return; }   // le son de tes prises (39-996)
  if (lab.view === 'l27-medi') { h.innerHTML = mnHTML(); return; }   // Médi chante (39-997)
  lab.view = 'home'; h.innerHTML = labHomeHTML();
}
function labGo(v) { labStop(); lab.view = v; labRender(); window.scrollTo(0, 0); }
const labGroup = () => ({list: LAB_TESTS27, home: 'home'});

/* ── l'avis du testeur ── */
function labFormHTML(T) {
  const a = labAns()[T.id] || {};
  const tri = (k, l) => `<div class="lab-q"><span>${l}</span><div role="group" aria-label="${l}">${['Oui', 'Bof', 'Non'].map(v => `<button type="button" class="${a[k] === v ? 'on' : ''}" aria-pressed="${a[k] === v}" onclick="labSet('${T.id}','${k}','${v}')">${v}</button>`).join('')}</div></div>`;
  return `<section class="lab-form"><h2>Ton avis</h2>
    ${T.ask ? `<div class="lab-q wide"><span>${T.askq || (T.id === 'suivre' ? 'Lequel tu suis le mieux ?' : 'Lequel ressemble le plus au morceau ?')}</span><div role="group">${T.ask.map(v => `<button type="button" class="${a.choix === v ? 'on' : ''}" onclick="labSet('${T.id}','choix','${v}')">${v}</button>`).join('')}</div></div>` : ''}
    ${LAB_QS.map(([k, l]) => tri(k, l)).join('')}
    <textarea id="lab-note" rows="3" placeholder="Une remarque ? Ce qui t’a gêné, ce qui t’a plu…">${esc(a.note || '')}</textarea>
    <button type="button" class="btn btn-primary lab-save" onclick="labSave('${T.id}')">Enregistrer mon avis</button></section>`;
}
function labSet(id, k, v) {
  const A = labAns(); A[id] = Object.assign(A[id] || {}, {[k]: v}); LS.set('gms_labo', A);
  document.querySelectorAll('.lab-form .lab-q').forEach(q => q.querySelectorAll('button').forEach(b => { if (b.getAttribute('onclick').includes(`'${k}','`)) { const on = b.textContent === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } }));
}
function labSave(id) {
  const A = labAns(), n = $('lab-note');
  A[id] = Object.assign(A[id] || {}, {note: n ? n.value.trim() : '', at: Date.now()});
  LS.set('gms_labo', A); toast('Merci, avis enregistré !');
  const G = labGroup(id), k = G.list.findIndex(t => t.id === id), nx = G.list.slice(k + 1).find(t => !A[t.id]);
  labGo(nx ? nx.id : G.home);
}
async function labExport() {
  const A = labAns();
  const txt = 'Médi, labo de tests\n' + (navigator.userAgent || '') + '\n\n' + LAB_TESTS27.concat(typeof RP_AVIS !== 'undefined' ? RP_AVIS : []).filter(t => A[t.id]).map(t => {
    const a = A[t.id];
    return `■ ${t.t}\n` + (a.choix ? `  Préféré : ${a.choix}\n` : '') + LAB_QS.map(([k, l]) => a[k] ? `  ${l} ${a[k]}\n` : '').join('')
      + (a.score != null ? `  Score : ${a.score}/3\n` : '') + (a.mesures ? `  Mesures : ${JSON.stringify(a.mesures)}\n` : '') + (a.note ? `  Remarque : ${a.note}\n` : '');
  }).join('\n');
  try { if (navigator.share) { await navigator.share({title: 'Mes réponses au labo', text: txt}); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); toast('Réponses copiées : colle-les dans un message.'); } catch (e) { prompt('Copie tes réponses :', txt); }
}
