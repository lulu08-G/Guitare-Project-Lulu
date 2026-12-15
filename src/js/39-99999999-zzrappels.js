/* ═══ 15/12 : les rappels (maquette « Ce qui manquait », RP1-RP7, https://claude.ai/artifact/89eAtxwjVidPnxn7PtEkVU ;
   Lucas : « code la maquette », conseils pris par défaut). Appli Android seulement (notifications locales, sans serveur) :
   - RP1 : Médi propose une fois, à la fin du 2e jour joué (après une fiche ou une prise gardée). « Non merci » = plus jamais.
   - RP3 : les jours et l'heure, « vers », au quart d'heure, de 7 h à 22 h. RP4 : la fenêtre du téléphone ensuite seulement ;
     refusée : une phrase, on n'insiste pas.
   - RP-A / RP5 : un seul par jour, les jours choisis, rien si l'appli a déjà été ouverte ce jour-là ; le texte = ta dernière fiche.
   - RP6 : 3 rappels de suite sans ouverture → Médi se tait et demande une fois « Je continue à te faire signe&nbsp;? ».
   - RP7 : Réglages › L'appli › Rappels (allumer = le choix des jours, puis le téléphone ; éteindre en un geste).
   Le natif : android/…/Rappels.java et MediPlugin (notifEtat, notifDemander, rappels, rappelVu). ═══ */
const RAP_NOM = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], RAP_LET = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const RAP = () => LS.get('gms_rappels', {on: false, jours: [0, 2, 4], min: 19 * 60, vu: false});
const rapSave = s => LS.set('gms_rappels', s);
const rapH = m => 'vers ' + Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : '');
const rapHg = m => Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
function rapJ(j) {
  j = [...j].sort((a, b) => a - b);
  if (!j.length) return 'aucun jour'; if (j.length === 7) return 'tous les jours';
  const n = j.map(i => RAP_NOM[i]); return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' et ' + n[n.length - 1];
}
/* le texte de la notification : ta dernière fiche (RP-A) ; sans fiche, ton carnet */
function rapPose() {
  if (!natif()) return;
  const s = RAP(), f = sheets.filter(x => x.title).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];
  natCall('rappels', {on: !!s.on, jours: s.jours.reduce((m, i) => m | (1 << i), 0), min: s.min,
    titre: f ? `Deux minutes sur ${f.title} ?` : 'Deux minutes de guitare ?',
    texte: f ? 'Ta fiche est prête, guitare en main.' : 'Ton carnet est prêt, guitare en main.', fiche: f ? f.id : ''});
}
function rapOff(dire) {
  const s = RAP(); s.on = false; rapSave(s); rapPose(); rapRegl();
  if (dire) toast('Plus de rappel. Je ne t’écris plus.');
}
/* RP3 : quels jours, vers quelle heure */
function rapChoix(apres) {
  const s = RAP(), j = new Set(s.jours); let m = s.min;
  let el = $('rap-ask');
  if (!el) { el = document.createElement('div'); el.id = 'rap-ask'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Les rappels'); document.body.appendChild(el); }
  el.innerHTML = `<div class="sh-box fh-askb rap-box">${mediSVG('curieuse', {size: 56, anim: 'still'})}
    <p class="bulle">Quels jours, et vers quelle heure ? <b>Le reste du temps, je me tais.</b></p>
    <div class="rap-jours" role="group" aria-label="Les jours">${RAP_LET.map((l, i) => `<button type="button" class="rap-j" data-i="${i}" aria-label="${RAP_NOM[i]}">${l}</button>`).join('')}</div>
    <p class="rap-jt" aria-live="polite"></p>
    <div class="rap-heure"><button type="button" class="rap-pm" data-d="-15" aria-label="Un quart d’heure plus tôt">−</button>
      <div class="rap-hv" aria-live="polite"><small>vers</small><b></b></div>
      <button type="button" class="rap-pm" data-d="15" aria-label="Un quart d’heure plus tard">+</button></div>
    <div class="fh-btns"><button type="button" class="mp-btn dk" aria-label="Fermer, plus tard" data-k="non">Plus tard</button><button type="button" class="mp-btn fh-go" data-k="ok">Terminé</button></div></div>`;
  const maj = () => {
    el.querySelectorAll('.rap-j').forEach(b => { const on = j.has(+b.dataset.i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const t = rapJ(j); el.querySelector('.rap-jt').textContent = j.size ? t.charAt(0).toUpperCase() + t.slice(1) : 'Choisis au moins un jour.';
    el.querySelector('.rap-hv b').textContent = rapHg(m);
    el.querySelectorAll('.rap-pm').forEach(b => b.disabled = (+b.dataset.d < 0 && m <= 7 * 60) || (+b.dataset.d > 0 && m >= 22 * 60));
    el.querySelector('[data-k="ok"]').disabled = !j.size;
  };
  const fermer = () => el.classList.remove('on');
  el.onclick = e => {
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    if (t === el) { fermer(); return; }
    const b = t.closest('.rap-j'), p = t.closest('.rap-pm'), k = t.closest('[data-k]');
    if (b) { const i = +b.dataset.i; if (j.has(i)) j.delete(i); else j.add(i); try { son(j.has(i) ? 'coche' : 'decoche'); } catch (x) {} maj(); }
    else if (p && !p.disabled) { m = Math.max(7 * 60, Math.min(22 * 60, m + +p.dataset.d)); maj(); }
    else if (k) { fermer(); if (k.dataset.k === 'ok') { const n = RAP(); n.jours = [...j].sort((a, b) => a - b); n.min = m; rapSave(n); (apres || rapAutor)(); } }
  };
  maj(); el.classList.add('on');
  const g = el.querySelector('.fh-go'); if (g) g.focus();
}
/* RP4 : la fenêtre du téléphone, seulement maintenant */
async function rapAutor() {
  const ok = () => { const s = RAP(); s.on = true; rapSave(s); rapPose(); rapRegl(); toast(`C’est noté : ${rapJ(s.jours)}, ${rapH(s.min)}.`); };
  let e = (await natCall('notifEtat') || {}).etat;
  if (e === 'oui') return ok();
  if (e === 'non2') { toast('Le téléphone ne me laisse pas t’écrire. Je garde tes choix, au cas où.'); rapRegl(); return; }
  e = (await natCall('notifDemander') || {}).etat;
  if (e === 'oui') return ok();
  const s = RAP(); s.on = false; rapSave(s); rapPose(); rapRegl();
  toast('Pas de souci, je ne t’écris pas. Tu peux tout retrouver dans Réglages › Rappels.');
}
/* RP1 : Médi propose, une seule fois, à la fin du 2e jour joué */
function rapPropose() {
  const s = RAP();
  if (!natif() || s.vu || s.on || (LS.get('gms_jours', {n: 0}).n || 0) < 2) return;
  setTimeout(() => {
    if (FP.R || $('nt-ask')?.classList.contains('on') || $('rap-ask')?.classList.contains('on')) return;
    const n = RAP(); if (n.vu) return; n.vu = true; rapSave(n);
    natAsk('Deux jours joués. <b>Je te fais signe pour jouer&nbsp;?</b>', ['Oui', () => rapChoix()],
      ['Non merci', () => toast('Je ne te le redemande pas. C’est dans les réglages, si tu changes d’avis.')]);
  }, 1400);
}
{ const _s = son; son = function (nom) { if (nom === 'garde' || nom === 'prise') rapPropose(); return _s.apply(this, arguments); }; }
/* à chaque ouverture : aujourd'hui compte comme joué ; une notification touchée ouvre sa fiche ; RP6 si Médi s'était tu */
async function rapVu() {
  if (!natif()) return;
  const r = await natCall('rappelVu'); if (!r) return;
  if (r.fiche && sheets.some(x => x.id === r.fiche)) { try { viewSheet(r.fiche); } catch (e) {} }
  if (r.tais && r.on) natAsk('Je me suis tu pour ne pas t’embêter. <b>Je continue à te faire signe&nbsp;?</b>', ['Oui', () => toast('D’accord, je continue.')], ['Non merci', () => rapOff(true)]);
  rapPose();
}
if (natif()) {
  setTimeout(rapVu, 1500);   // après le chargement des fiches
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rapVu(); });
  natOn('rappel', o => { if (o && o.fiche && sheets.some(x => x.id === o.fiche)) viewSheet(o.fiche); });
}
/* RP7 : Réglages › L'appli › Rappels */
function rapTog(b) {
  if (RAP().on) { rapOff(true); return; }
  rapChoix(rapAutor);
}
function rapRegl() {
  const r = document.querySelector('.rap-regl'); if (r) r.outerHTML = rapReglHTML();
}
function rapReglHTML() {
  const s = RAP(), on = !!s.on;
  return `<div class="rap-regl"><button type="button" class="shv-sw sn-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" onclick="rapTog(this)"><span><b>Rappels</b><small>${on ? 'Un seul par jour, les jours que tu choisis' : 'Éteints. Je ne t’écris pas.'}</small></span><i></i></button>
    ${on ? `<button type="button" class="shv-sw sn-sw rap-quand" onclick="rapChoix(rapAutor)"><span><b>${rapJ(s.jours).replace(/^./, c => c.toUpperCase())}</b><small>${rapH(s.min)} · toucher pour changer</small></span></button>` : ''}</div>`;
}
{ const _h = snHTML; snHTML = function () { return _h.apply(this, arguments) + (natif() ? rapReglHTML() : ''); }; }
