/* ═══════ LA VRAIE VIE (10/12, maquette « Ce qui manquait », ce qui marche déjà dans l'appli web) ═══════
   - le décompte dans la main : un tic à 1, 2, 3 quand Médi compte (le 4 reste muet, plus rien quand le micro enregistre) ; `gms_novibdec`
   - sentir le temps : un toc sur le premier temps du métronome, éteint d'entrée, en pause au-dessus de 120 ; `gms_vibtps`
   - une prise interrompue (appel, appli quittée) s'arrête, reste gardée jusque-là, et Médi le dit au retour ; rien ne repart tout seul
   Le reste de la maquette (note des stores, rappels, place, silencieux, écouteurs) attend l'appli des stores. */
const VV = {coupe: false};
const vvDec = () => !LS.get('gms_novibdec', false), vvTps = () => !!LS.get('gms_vibtps', false);

{ const _c = fpCount;
  fpCount = function (stage, R) {
    if (vvDec()) {
      const beat = Math.max(.32, Math.min(1, 60 / ((cur && cur.bpm) || 90)));
      for (let k = 0; k < 3; k++) setTimeout(() => { if (FP.R === R && R.stage === 'count' && stage.isConnected) vibre([25], {force: true}); }, k * beat * 1000 + 10);
    }
    return _c.apply(this, arguments);
  };
}
{ const _v = m1Vis;
  m1Vis = function (i) { if (i === 0 && vvTps() && MET1.play && MET1.bpm <= 120) vibre([30]); return _v.apply(this, arguments); };
}
document.addEventListener('visibilitychange', () => {
  try {
    if (document.hidden) {
      const R = FP.R; if (!R) return;
      if (R.stage === 'rec') { VV.coupe = true; fpRecStop(); }
      else if (R.stage === 'count') fpRecStop();
    } else if (VV.coupe) { VV.coupe = false; setTimeout(() => toast('Ta prise s’est arrêtée quand tu es parti. Je l’ai gardée jusqu’ici.'), 400); }
  } catch (e) {}
});

/* réglages : deux lignes sous « Les vibrations » */
function vvToggle(k, b) {
  const on = k === 'gms_vibtps' ? !vvTps() : !vvDec();
  LS.set(k, k === 'gms_vibtps' ? on : !on);
  b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
}
{ const _h = snHTML;
  snHTML = function () {
    return _h.apply(this, arguments) + [['gms_novibdec', 'Le décompte dans la main', 'Trois tics quand Médi compte, avant ta prise', vvDec()], ['gms_vibtps', 'Sentir le temps', 'Un toc sur le premier temps du métronome, jusqu’à 120', vvTps()]].map(([k, t, s, on]) =>
      `<button type="button" class="shv-sw sn-sw vv-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" onclick="vvToggle('${k}',this)"><span><b>${t}</b><small>${s}</small></span><i></i></button>`).join('');
  };
}
