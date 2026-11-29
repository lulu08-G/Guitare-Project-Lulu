/* ═══════ UN SEUL GESTE D'APPEL À LA FOIS (bilan des experts, 29/11, points 18 à 21) : bêta ═══════
   Au repos plus rien ne tourne en boucle sur la fiche : toutes les 4 s, un seul bouton visible fait son petit geste
   (classe .gw pendant ~1,3 s), à tour de rôle. Rien hors de l'écran, rien quand une bulle est ouverte. */
const GW_SEL = ['.sv-carnet .ft-keep', '#v-sheet .fs-pl:not(.on) .fs-pm2', '.fs-live:not(.on) .fs-live-k', '.fb-stage:not(.playing) .fb-hint .fs-pm', '.fp-rh0 .fp-recm', '.fp-recb .ft-rec', '.ft-find .ft-loupe'];
const GW = {i: 0};
setInterval(() => {
  if (document.hidden || typeof fbOn !== 'function' || !fbOn() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ($('fp-pop') || $('ft') || $('fp-cam')) return;
  const sh = $('v-sheet'); if (!sh || !sh.classList.contains('on')) return;
  const vis = GW_SEL.flatMap(s => [...document.querySelectorAll(s)]).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 40 && r.top < innerHeight - 40; });
  if (!vis.length) return;
  const el = vis[GW.i++ % vis.length];
  el.classList.remove('gw'); void el.getBoundingClientRect(); el.classList.add('gw');
  setTimeout(() => el.classList.remove('gw'), 1400);
}, 4000);
// la danse du ▶ debout suit l'horloge du son (point 23) : un saut par temps, à partir du premier temps
function fsDanceLoop(b) {
  let ac; try { ac = audio(); } catch (e) { return; }
  const mv = b.querySelector('.fs-pm2 .mv'); if (!mv || b._dance) return;
  b._dance = true;
  const t0 = b._t0, beat = 60 / ((cur && cur.bpm) || 90);
  const tick = () => {
    if (!b.classList.contains('on') || !b.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) { mv.style.transform = ''; b._dance = false; return; }
    const t = ac.currentTime - t0;
    if (t >= 0) {
      const n = Math.floor(t / beat), ph = t / beat - n, up = ph < .38 ? Math.sin(ph / .38 * Math.PI) : 0, sq = ph > .9 || ph < .04 ? 1 : 0;
      mv.style.transform = `translateY(${(-26 * up).toFixed(1)}px) rotate(${((n % 2 ? 4 : -4) * up).toFixed(1)}deg)` + (sq ? ' scale(1.06,.94)' : '');
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
