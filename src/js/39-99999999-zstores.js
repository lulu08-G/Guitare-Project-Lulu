/* ═══ 14/12 : l'appli des stores (docs/AVANT-AAB.md, points 2, 4, 5, 6 ; maquette validée « Ce qui manquait »,
   https://claude.ai/artifact/89eAtxwjVidPnxn7PtEkVU, conseils pris par défaut). Seulement dans l'appli Android (natif()) ;
   dans le navigateur, rien ne change (sauf la qualité des vidéos, qui vaut partout).
   - Note (N1 + N3) : la fenêtre du Play Store seule, après un moment heureux (fiche gardée, défi, c'est prêt), au moins
     3 jours joués et 4 mois entre deux demandes, jamais pendant une prise ; « Noter l'appli » dans Réglages › L'appli.
   - Place (PL1, PL3, PL4, PL6, PL-Q1) : rien tant qu'il reste plus de 5 minutes de vidéo (Lucas) ; sinon Médi prévient avant
     de filmer (« Filmer quand même » / « Faire de la place ») ; sous 2 minutes, il propose l'audio ; plein pendant une prise :
     elle s'arrête, elle est gardée, Médi le dit après. Qualité des vidéos Légère (d'entrée) / Belle.
   - Silencieux (SV1 + règle) : son à zéro → Médi le dit une fois ; téléphone en silencieux → les petits sons de l'appli se
     taisent (la vibration reste), ce que tu lances joue toujours.
   - Écouteurs (SV6) : ils se débranchent pendant que ça joue → pause, Médi le dit, rien ne repart tout seul.
   Le module Android : android/app/src/main/java/com/mediguitare/app/MediPlugin.java (« Medi »). ═══ */
const NAT = {son: null, dit: {}, plein: false, t: 0};
const natCall = (m, o) => natif() ? Promise.resolve().then(() => window.Capacitor.nativePromise('Medi', m, o || {})).catch(() => null) : Promise.resolve(null);
const natOn = (ev, fn) => { if (natif()) try { window.Capacitor.addListener('Medi', ev, fn); } catch (e) {} };

/* Médi demande, avec deux boutons (a = le bouton orange). Même fenêtre que « Tu abandonnes ta prise ? » (rqAsk). */
function natAsk(txt, a, b) {
  let m = $('nt-ask');
  if (!m) { m = document.createElement('div'); m.id = 'nt-ask'; m.setAttribute('role', 'alertdialog'); m.setAttribute('aria-modal', 'true'); m.addEventListener('click', e => { if (e.target === m) natAskClose(); }); document.body.appendChild(m); }
  NAT.ask = [a[1], b[1]];
  m.innerHTML = `<div class="sh-box fh-askb">${mediSVG('curieuse', {size: 60, anim: 'still'})}<p class="bulle">${txt}</p>
    <div class="fh-btns"><button type="button" class="mp-btn dk" onclick="natAskGo(1)">${b[0]}</button><button type="button" class="mp-btn fh-go" onclick="natAskGo(0)">${a[0]}</button></div></div>`;
  m.classList.add('on');
  const g = m.querySelector('.fh-go'); if (g) g.focus();
}
function natAskClose() { const m = $('nt-ask'); if (m) m.classList.remove('on'); NAT.ask = null; }
function natAskGo(i) { const f = NAT.ask && NAT.ask[i]; natAskClose(); if (f) f(); }

/* ── les jours joués (un par jour d'ouverture) ── */
(function natJour() {
  const d = new Date().toISOString().slice(0, 10), J = LS.get('gms_jours', {d: '', n: 0});
  if (J.d !== d) LS.set('gms_jours', {d, n: (J.n || 0) + 1});
})();

/* ── 2. La demande de note (N1) ── */
const NOTE_JOURS = 3, NOTE_ECART = 120 * 864e5;
function noteMoment() {
  if (!natif()) return;
  if ((LS.get('gms_jours', {n: 0}).n || 0) < NOTE_JOURS || Date.now() - LS.get('gms_note_at', 0) < NOTE_ECART) return;
  if (FP.R || sonMuet()) return;
  LS.set('gms_note_at', Date.now());
  setTimeout(() => { if (!FP.R && !sonMuet()) natCall('noter'); }, 1600);   // le téléphone décide s'il l'affiche ; rien de nous autour
}
/* les sons : un moment heureux appelle la note ; en silencieux, plus de petit son (la vibration reste) */
{ const _s = son;
  son = function (nom, k, o) {
    if (['garde', 'defi', 'pret'].includes(nom)) noteMoment();
    if (NAT.son && NAT.son.silence && !(o && o.force)) { try { const R = SN_REC[nom]; if (R && R.v && snGest() && !sonMuet()) vibre(R.v); } catch (e) {} return false; }
    return _s.apply(this, arguments);
  };
}

/* ── 4. La place sur le téléphone ── */
const VQ = () => LS.get('gms_vq', 'legere');   // PL-Q1 : Légère d'entrée
const vidBps = () => VQ() === 'belle' ? 8e6 : 2.6e6;   // ~16 min / Go ; ~50 min / Go
const PL_MARGE = 150e6, PL_PLEIN = 60e6;   // ce qu'on laisse au téléphone ; sous ça, la prise s'arrête
const plMin = b => Math.floor(Math.max(0, b - PL_MARGE) / (vidBps() / 8 * 60 * 1.1));
const plAudio = b => { const m = Math.floor(Math.max(0, b - PL_MARGE) / (0.2e6 * 60)); return m >= 120 ? Math.floor(m / 60) + ' heures' : m >= 60 ? 'une heure' : m + (m > 1 ? ' minutes' : ' minute'); };
function plFaire() {   // « Faire de la place » : le coffre, les plus lourdes en premier (PL6 : on supprime ; « Alléger » viendra)
  try { CV.sort = 'long'; LS.set('gms_cof_sort', 'long'); } catch (e) {}
  go('cof');
  setTimeout(() => toast('Les plus longues sont en haut. Touche une prise pour la supprimer.'), 500);
}
{ const _c = fpCamOpen;
  fpCamOpen = async function () {
    if (!natif() || NAT.filmer) { NAT.filmer = false; return _c.apply(this, arguments); }
    const p = await natCall('place'), b = p && p.libre;
    if (!(b > 0)) return _c.apply(this, arguments);
    const min = plMin(b), self = this, args = arguments;
    if (min > 5) return _c.apply(self, args);   // Lucas : rien à l'écran au-dessus de 5 minutes
    fpPopClose();
    if (min < 2) natAsk(`Il n’y a presque plus de place pour filmer. En audio, j’en ai encore pour ${plAudio(b)}.`, ['En audio', () => fpRecGo('audio')], ['Faire de la place', plFaire]);
    else natAsk(`Il te reste environ ${min} minute${min > 1 ? "s" : ""} de vidéo sur ton téléphone.`, ['Filmer quand même', () => { NAT.filmer = true; fpCamOpen.apply(self, args); }], ['Faire de la place', plFaire]);
  };
}
// PL3 : pendant une vidéo, on regarde la place toutes les 4 s ; plein → la prise s'arrête, elle est gardée jusque-là
setInterval(() => {
  const R = FP.R; if (!natif() || !R || R.kind !== 'video' || R.stage !== 'rec') return;
  natCall('place').then(p => { if (p && p.libre > 0 && p.libre < PL_PLEIN && FP.R === R && R.stage === 'rec') { NAT.plein = true; fpRecStop(); } });
}, 4000);
{ const _a = fpAfter;
  fpAfter = async function () {
    const r = await _a.apply(this, arguments);
    if (NAT.plein) { NAT.plein = false; setTimeout(() => toast('Plus de place : j’ai gardé ta prise jusqu’ici.'), 300); }
    return r;
  };
}

/* ── 5. Le silencieux et le son à zéro (SV1) ── */
natCall('son').then(s => { if (s) NAT.son = s; });
natOn('son', s => { NAT.son = s; });
document.addEventListener('visibilitychange', () => { if (!document.hidden) natCall('son').then(s => { if (s) NAT.son = s; }); });
function svZero() {
  if (!natif() || NAT.dit.zero) return;
  natCall('son').then(s => {
    if (!s) return; NAT.son = s;
    if (s.media === 0 && !NAT.dit.zero) { NAT.dit.zero = true; toast('Ton son est à zéro. Monte-le pour m’entendre.'); }
  });
}
{ const _p = mtPlay; mtPlay = function () { svZero(); return _p.apply(this, arguments); }; }
{ const _l = recLoopSrc; recLoopSrc = function () { svZero(); return _l.apply(this, arguments); }; }
document.addEventListener('play', e => { const m = e.target; if (m && !m.muted && (m.tagName === 'AUDIO' || m.tagName === 'VIDEO') && !m.closest('#fp-cam')) svZero(); }, true);

/* ── 6. Les écouteurs se débranchent (SV6) : pause, Médi le dit, rien ne repart ── */
function svEcouteurs() {
  let joue = false;
  try { joue = sonJoue(); } catch (e) {}
  try { if (typeof MET1 === 'object' && MET1.play) { m1Stop(); joue = true; } } catch (e) {}
  document.querySelectorAll('audio,video').forEach(m => { if (!m.paused && !m.closest('#fp-cam')) { m.pause(); joue = true; } });
  if (!joue) return;
  try { stopPlay(); } catch (e) {}
  try { if (typeof flrHalt === 'function') flrHalt(); } catch (e) {}
  toast('Tes écouteurs sont partis. J’ai mis en pause.');
}
natOn('ecouteurs', svEcouteurs);

/* ── Réglages › L'appli : la qualité des vidéos (partout) et « Noter l'appli » (appli des stores, N3) ── */
function vqSet(k, b) {
  LS.set('gms_vq', k);
  b.parentNode.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
}
{ const _h = snHTML;
  snHTML = function () {
    const q = VQ();
    return _h.apply(this, arguments) + `<div class="vq-row"><span><b>La qualité de mes vidéos</b><small>${q === 'belle' ? 'Belle : plus nette, trois fois plus lourde' : 'Légère : suffisante pour te revoir jouer'}</small></span>
      <div class="vq-pills" role="group" aria-label="La qualité de mes vidéos">${[['legere', 'Légère'], ['belle', 'Belle']].map(([k, t]) => `<button type="button" class="${q === k ? 'on' : ''}" aria-pressed="${q === k}" onclick="vqSet('${k}',this);this.closest('.vq-row').querySelector('small').textContent=${k === 'belle' ? "'Belle : plus nette, trois fois plus lourde'" : "'Légère : suffisante pour te revoir jouer'"}">${t}</button>`).join('')}</div></div>`
      + (natif() ? `<button type="button" class="shv-sw sn-sw nt-store" onclick="natCall('store')"><span><b>Noter l’appli</b><small>Ouvre la page de Médi sur le Play Store</small></span></button>` : '');
  };
}

/* ═══ 15/12 : Partager › Médi dans l'appli Android. Le navigateur passe par le manifeste et sw.js ; l'appli n'a ni l'un
   ni l'autre : Android lui remet le lien ou le fichier (AndroidManifest.xml, MediPlugin.partage), et la suite est la même
   (prcOpen, 39-99999999-partage-recu.js). ═══ */
async function prcNat() {
  const r = await natCall('partage');
  if (!r || !(r.text || r.title || r.path)) { if (r && r.err) toast('Je n’ai pas réussi à lire ce fichier.', true); return; }
  const sh = {url: '', text: r.text || '', title: r.title || ''};
  if (r.path) try {
    const b = await (await fetch(window.Capacitor.convertFileSrc(r.path))).blob();
    sh.file = r.type && !/^(video|audio)\//.test(b.type || '') ? new Blob([b], {type: r.type}) : b; sh.type = r.type;
    sh.text = ''; sh.title = '';
  } catch (e) { toast('Je n’ai pas réussi à lire ce fichier.', true); return; }
  prcOpen(sh);
}
natOn('partage', prcNat);
{ const _si = gmsShareIn; gmsShareIn = async function () { await _si.apply(this, arguments); if (natif()) { prcNat(); invNat(); } }; }
