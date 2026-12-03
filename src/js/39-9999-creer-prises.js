/* ═══════ Créer (bêta, 03/12, Lucas : « je ne vois pas où ajouter mes prises ») : « Mes prises » juste au-dessus des Tutos ═══════
   Le même bloc que dans la fiche (pochettes, « Enregistrer » : audio ou vidéo). Le rythme, lui, s'enregistre dans sa partie.
   Pendant l'enregistrement, « cur » désigne le brouillon (crEditEnter, 39-9958) : rien n'est gardé avant « Terminé ». */
function crMpRender() {
  let h = $('cr-mp'); const tut = $('cr-tut');
  if (!(typeof crOn === 'function' && crOn()) || curView !== 'ed' || !draft || !tut) { if (h) h.remove(); return; }
  if (!h) { tut.insertAdjacentHTML('beforebegin', '<section id="cr-mp" class="fp-sec"></section>'); h = $('cr-mp'); }
  const ms = (draft.media || []).filter(m => m.kind === 'video' || m.kind === 'audio').slice().sort((a, b) => (b.at || 0) - (a.at || 0));
  h.innerHTML = `<div class="fp-sh"><div><b>Mes prises</b><small>${ms.length ? 'pour toi, et pour ton profil' : 'un audio ou une vidéo du morceau'}</small></div><button type="button" class="fp-recb" onclick="crMpRec(this)">${FT_REC}Enregistrer</button></div>`
    + (ms.length ? `<div class="fp-grid">${ms.map(fpPoch).join('')}</div>`
      : `<div class="fp-empty">${mediSVG('curieuse', {size: 40})}<p>Filme-toi une fois : dans trois mois, tu sauras comment tu le jouais.</p></div>`);
  fpHydrate(h);
}
function crMpRec(el) {
  crEditEnter(); stopPlay();
  fpPopOpen(el, `<div class="fp-rr top">${fpMedi('fp-idle')}<p class="fp-said">Un audio ou une vidéo du morceau, pour tes prises et ton profil.</p></div>
    <div class="fp-three two"><button type="button" onclick="fpRecGo('audio')">${FP_RECM}<b>${fpI('mic')}Audio</b><small>mes prises</small></button><i class="sep" aria-hidden="true"></i>
    <button type="button" onclick="fpRecGo('video')">${FP_RECM}<b>${fpI('cam')}Vidéo</b><small>mes prises</small></button></div>`, 'fp-rp fp-pick');
}
(function crMpInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const _t = crTutRender; crTutRender = function () { const r = _t.apply(this, arguments); try { crMpRender(); } catch (e) {} return r; };
  // une pochette touchée dans Créer : la prise du brouillon
  const _m = fpMediaPop; fpMediaPop = function () { if (typeof crOn === 'function' && crOn() && curView === 'ed') crEditEnter(); return _m.apply(this, arguments); };
})();
