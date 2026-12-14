/* ═══ 14/12 : « Tape avec moi » (docs/AVANT-AAB.md, point 7 ; Lucas : « fais-le, mais ajoute une ligne Calibrer les
   écouteurs dans les réglages »). Les écouteurs sans fil ont du retard : on tape 8 fois sur le clic, Médi mesure ce retard
   et décale tout ce qui bouge en musique (Médi qui saute, cases qui s'allument : mtFlush) pour suivre ce qu'on entend.
   Jamais de millisecondes à l'écran.
   - Appli Android : le retard ne s'applique que quand le son part dans des écouteurs sans fil (MediPlugin « sortie ») ;
     à la 1re connexion d'écouteurs sans fil, Médi propose une fois de se caler.
   - Navigateur : la ligne des réglages marche aussi, le retard mesuré s'applique tant qu'on ne le remet pas à zéro.
   Réglage : gms_lat = {s: secondes}. ═══ */
const TP = {on: false, clicks: [], taps: [], T: null, n: 8, lead: 4};
const tpLat = () => {
  if (TP.on) return 0;
  const L = LS.get('gms_lat', null); if (!L || !(L.s > 0)) return 0;
  return natif() ? (NAT.bt ? L.s : 0) : L.s;
};
{ const _f = mtFlush; mtFlush = function (T, now) { return _f.call(this, T, now === Infinity ? now : now - tpLat()); }; }

/* ── l'écran ── */
function tpOpen() {
  try { fpPopClose(); } catch (e) {}
  let m = $('tp');
  if (!m) { m = document.createElement('div'); m.id = 'tp'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Tape avec moi'); document.body.appendChild(m); }
  m.innerHTML = `<div class="sh-box tp-box">
    <button type="button" class="tp-x" onclick="tpClose()" aria-label="Fermer">×</button>
    <div class="tp-medi" id="tp-medi">${mediSVG('contente', {size: 64, anim: 'still'})}</div>
    <p class="bulle" id="tp-say">Mets tes écouteurs, puis touche le rond en même temps que chaque clic. 8 fois suffisent.</p>
    <div class="tp-dots" id="tp-dots">${'<i></i>'.repeat(TP.n)}</div>
    <button type="button" class="tp-pad" id="tp-pad" disabled>Tape ici</button>
    <div class="fh-btns" id="tp-btns">${LS.get('gms_lat', null) ? '<button type="button" class="mp-btn dk" onclick="tpZero()">Remettre à zéro</button>' : ''}<button type="button" class="mp-btn fh-go" onclick="tpGo()">Commencer</button></div>
  </div>`;
  m.classList.add('on');
  $('tp-pad').addEventListener('pointerdown', tpTap);
}
function tpClose() { tpStop(); const m = $('tp'); if (m) m.classList.remove('on'); document.querySelectorAll('.tp-row small').forEach(x => { x.textContent = tpSub(); }); }
function tpStop() { if (TP.T) { mtStop('tp'); TP.T = null; } TP.on = false; }
function tpSay(t) { const s = $('tp-say'); if (s) s.textContent = t; }
function tpGo() {
  TP.on = true; TP.clicks = []; TP.taps = [];
  $('tp-dots').querySelectorAll('i').forEach(i => i.classList.remove('on'));
  $('tp-btns').innerHTML = '';
  tpSay('Écoute d’abord quatre clics…');
  const pad = $('tp-pad'); pad.disabled = false;
  const d = 60 / 80;
  TP.T = mtPlay({owner: 'tp', dur: () => d, cells: TP.lead + 30,
    step: (k, t) => { metroClick(t, k % 4 === 0); TP.clicks.push(t); },
    vis: k => { if (k === TP.lead - 1) tpSay('À toi : tape avec le clic.'); },
    onEnd: () => { if (TP.on) tpFin(); },
    onKill: () => { TP.on = false; }});
}
function tpTap(e) {
  e.preventDefault();
  const pad = $('tp-pad'); if (!TP.on || !pad) return;
  pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit');
  try { metroBump($('tp-medi'), 8, 260, .1); } catch (x) {}
  const t = audio().currentTime, cs = TP.clicks.slice(TP.lead);
  if (!cs.length) return;
  let c = cs[0]; cs.forEach(x => { if (Math.abs(t - x) < Math.abs(t - c)) c = x; });
  const d = t - c; if (Math.abs(d) > .36) return;
  TP.taps.push(d);
  const dots = $('tp-dots').querySelectorAll('i'); if (dots[TP.taps.length - 1]) dots[TP.taps.length - 1].classList.add('on');
  if (TP.taps.length >= TP.n) tpFin();
}
function tpFin() {
  const taps = TP.taps.slice();
  tpStop();
  const pad = $('tp-pad'); if (pad) pad.disabled = true;
  const btns = $('tp-btns'); if (!btns) return;
  if (taps.length < TP.n) {
    tpSay('Je n’ai pas eu assez de tapes. On recommence ?');
    btns.innerHTML = '<button type="button" class="mp-btn dk" onclick="tpClose()">Plus tard</button><button type="button" class="mp-btn fh-go" onclick="tpGo()">Recommencer</button>';
    return;
  }
  const med = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const m = med(taps), dev = med(taps.map(x => Math.abs(x - m)));
  if (dev > .06) {
    tpSay('Tes tapes n’étaient pas tout à fait réguliers. On recommence ?');
    btns.innerHTML = '<button type="button" class="mp-btn dk" onclick="tpClose()">Plus tard</button><button type="button" class="mp-btn fh-go" onclick="tpGo()">Recommencer</button>';
    return;
  }
  const s = Math.max(0, Math.min(.5, m));
  LS.set('gms_lat', {s: s < .04 ? 0 : Math.round(s * 1000) / 1000});
  try { son('pret'); } catch (e) {}
  tpSay(s < .04 ? 'Tes écouteurs sont à l’heure, rien à recaler.' : 'C’est réglé : je bouge maintenant avec ce que tu entends. Pour t’enregistrer, le micro du téléphone reste le meilleur.');
  btns.innerHTML = '<button type="button" class="mp-btn dk" onclick="tpGo()">Recommencer</button><button type="button" class="mp-btn fh-go" onclick="tpClose()">Terminé</button>';
}
function tpZero() { LS.set('gms_lat', null); tpSay('C’est remis à zéro.'); const b = $('tp-btns'); if (b) b.innerHTML = '<button type="button" class="mp-btn fh-go" onclick="tpGo()">Commencer</button>'; }

/* ── appli Android : où part le son ; écouteurs sans fil branchés → Médi propose une fois ── */
function tpSortie(s) {
  const was = NAT.bt; NAT.bt = !!(s && s.bt);
  if (!NAT.bt || was || LS.get('gms_lat', null) || LS.get('gms_lat_ask', 0)) return;
  const ask = () => {
    if (FP.R || !NAT.bt) return setTimeout(ask, 4000);
    LS.set('gms_lat_ask', 1);
    natAsk('Tes écouteurs sans fil ont un petit retard. Tape 8 fois avec moi pour que je me cale dessus ?', ['Tape avec moi', tpOpen], ['Plus tard', () => {}]);
  };
  setTimeout(ask, 1200);
}
natCall('sortie').then(s => { if (s) NAT.bt = !!s.bt; });
natOn('sortie', tpSortie);

/* ── Réglages › L'appli : « Calibrer les écouteurs » ── */
const tpSub = () => LS.get('gms_lat', null) ? 'Réglé · touche pour recommencer' : 'Pour que Médi suive ce que tu entends dans des écouteurs sans fil';
{ const _h = snHTML;
  snHTML = function () {
    return _h.apply(this, arguments) + `<button type="button" class="shv-sw sn-sw nt-store tp-row" onclick="tpOpen()"><span><b>Calibrer les écouteurs</b><small>${tpSub()}</small></span></button>`;
  };
}
