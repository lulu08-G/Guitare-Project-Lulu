/* ═══════ PREMIER LANCEMENT : Médi se présente (une seule fois, nouvelle installation) ═══════ */
function onbShow() {
  if ($('onb')) return;
  const el = document.createElement('div');
  el.id = 'onb'; el.className = 'onb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Bienvenue');
  document.body.appendChild(el); onbRender();
}
// 04/12 (choix B) : un seul écran d’accueil qui sert aussi de connexion (Google, e-mail, « Plus tard ») ; sans Supabase branché, « C’est parti »
function onbRender() {
  $('onb').innerHTML = `<div class="onb-card onb2 onbB">
    <div class="onb-mid"><div class="onb-art onbB-m">${mediSVG('clin', {size: 150, anim: 'wake'})}</div>
    <div class="onb-tx"><h2>Salut,<br>moi c’est Médi.</h2><p>Je garde les morceaux que tu apprends sur le tas : tes accords, ton rythme, tes prises. Et je t’aide à passer les murs de la guitare.</p></div></div>
    <div class="onb-bot">${sbOn() ? sbBtnsHTML('onb', 'onbEnd', 'onbEnd()') : '<button type="button" class="onb-next" onclick="onbEnd()">C’est parti</button>'}</div>
  </div>`;
}
function onbEnd() {
  LS.set('gms_onboarded', true); const el = $('onb'); if (el) el.remove();
  // 02/12 (testeurs) : avec le lien de test, l'appli s'ouvrait sur le Labo derrière l'accueil ; un nouvel utilisateur arrive sur ses fiches
  if (typeof go === 'function' && curView === 'labo') go('home');
}
