/* ═══════ 08/12, choix de Lucas : Mon coffre C1 + bascule SW2, et le cadeau du jour de Médi (pour tout le monde) ═══════
   Maquette : https://claude.ai/artifact/Nh81g5Jdxgt7J2sNa2iobv (section « Mon coffre » C1 + SW2, « Médi à habiller » M1 : seulement le cadeau).
   - Coffre : outils en haut, « M'enregistrer » + bascule Audio / Vidéo (le point rouge devient une petite caméra), un résumé
     (vrais chiffres de l'appareil : prises, minutes de jeu, libres), filtres, prises par jour avec leur fiche en étiquette
     ou « libre · la relier › ». Le labo de tests n'est plus dans le coffre (Profil › réglages › Tests).
   - Cadeau du jour : dans l'éditeur de Médi, un objet normal par jour (pas de style payant, pas d'essai). */
const CC1 = {f: 'all'};
const CC1_SVG = {cam: '<svg viewBox="0 0 22 20" aria-hidden="true"><rect x="1.5" y="5" width="13" height="10" rx="2.5"/><path d="M14.5 9l6-3v8l-6-3"/></svg>'};
function cc1DayLbl(at) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const t = d0.getTime(), D = 864e5;
  if (at >= t) return 'Aujourd’hui'; if (at >= t - D) return 'Hier';
  const d = new Date(at), y = d.getFullYear() !== d0.getFullYear();
  return d.toLocaleDateString('fr-FR', y ? {day: 'numeric', month: 'long', year: 'numeric'} : {day: 'numeric', month: 'long'});
}
const cc1Free = o => cofIsBox(o.s) && !(o.m.song && o.m.song.t);
function cc1Time(sec) { sec = Math.round(sec || 0); return sec < 60 ? sec + ' s' : Math.round(sec / 60) + ' min'; }
function cc1Dur(m) { const d = m.b ? m.b - (m.a || 0) : (m.dur || 0); return d ? fpDur(d) : ''; }
function cc1Row(o) {
  const {s, m} = o, v = m.kind === 'video', box = cofIsBox(s), free = cc1Free(o);
  const th = `<span class="fp-th${v ? '' : ' au poch c' + fpPochC(m)}" data-mid="${m.mediaId}" data-k="${m.kind}">${v ? `<video muted playsinline preload="metadata"></video><span class="fp-cam">${fpI('cam')}</span>` : fpPochSVG(m)}<span class="fp-pl">${FP_PLAY}</span><span class="fp-du"></span></span>`;
  const tag = free ? 'libre · la relier ›' : esc(cofLbl(o)) + (box ? ' ›' : '');
  return `<div class="cc1-row"><button type="button" class="cc1-th" onclick="cofTake('${s.id}','${m.id}',this)" aria-label="Lire ${esc(m.name || (v ? 'ma vidéo' : 'mon audio'))}">${th}</button>
    <div class="cc1-tx"><button type="button" class="cc1-nm" onclick="cofTake('${s.id}','${m.id}',this)">${esc(m.name || (v ? 'Ma vidéo' : 'Mon audio'))}</button>
      ${box ? `<button type="button" class="cc1-lk${free ? ' free' : ''}" onclick="cofLinkOpen('${m.id}')"><span>${tag}</span></button>` : `<span class="cc1-lk st"><span>${tag}</span></span>`}</div>
    <span class="cc1-du">${cc1Dur(m)}</span></div>`;
}
function cc1List() {
  const f = CC1.f, all = cofAll().filter(o => f === 'all' || (f === 'audio' && o.m.kind === 'audio') || (f === 'video' && o.m.kind === 'video') || (f === 'free' && cc1Free(o)));
  if (!all.length) return `<div class="cc1-empty">${mediSVG('curieuse', {size: 40})}<p>${cofAll().length ? 'Rien dans ce rangement pour l’instant.' : 'Joue, et garde-le ici : un audio ou une vidéo, avec ou sans fiche.'}</p></div>`;
  all.sort((x, y) => (y.m.at || 0) - (x.m.at || 0));   // 10/12 (Lucas) : par date, la plus récente en haut
  const groups = [];
  all.forEach(o => { const k = cc1DayLbl(o.m.at || 0), g = groups[groups.length - 1]; if (g && g.k === k) g.l.push(o); else groups.push({k, l: [o]}); });
  return groups.map(g => `<p class="cc1-day">${g.k}</p>${g.l.map(cc1Row).join('')}`).join('');
}
function cofHTML() {
  const all = cofAll(), kind = LS.get('gms_cof_k', 'audio'), vid = kind === 'video';
  const sec = all.reduce((a, o) => a + (o.m.b ? o.m.b - (o.m.a || 0) : (o.m.dur || 0)), 0), libres = all.filter(cc1Free).length;
  return `<div class="cof-tools">
      <button type="button" class="cof-tool" onclick="go('tuner')"><span class="ic acc-w">${COF_TUN}</span><span><b>Accordeur</b><small>Mi La Ré Sol Si Mi</small></span></button>
      <button type="button" class="cof-tool" onclick="cofMetro()"><span class="ic">${COF_MET()}</span><span><b>Métronome</b><small>Médi et la bande</small></span></button></div>
    <div class="cof-rec ccm-w${vid ? ' vid' : ''}" id="cc1-sw">
      <button type="button" class="cof-rb" id="cof-rb" onclick="cofRec()"><span class="tx"><b>M’enregistrer</b><small id="ccm-sub">${vid ? 'en vidéo' : 'en audio'}, sans créer de fiche</small></span></button>
      <button type="button" class="ccm" onclick="cofKind(LS.get('gms_cof_k', 'audio') === 'video' ? 'audio' : 'video')" aria-label="${vid ? 'En vidéo : toucher pour passer en audio' : 'En audio : toucher pour passer en vidéo'}"><span class="car"><span class="hc c1">${CCM_IC.mic}</span><span class="hc c2">${CCM_IC.cam}</span></span><span class="mk">${mediSVG('contente', {size: 40, anim: 'blink'})}</span></button>
      <button type="button" class="ccm-rdb" onclick="cofRec()" aria-label="M’enregistrer"><span class="ccm-rd" aria-hidden="true"></span></button></div>
    <div class="cc1-sum"><div><b>${all.length}</b><small>prise${all.length > 1 ? 's' : ''}</small></div><div><b>${sec ? cc1Time(sec) : '0 min'}</b><small>de jeu</small></div><div><b>${libres}</b><small>libre${libres > 1 ? 's' : ''}</small></div></div>
    <div class="cc1-flt" role="group" aria-label="Filtrer les prises" style="--k:${['all', 'audio', 'video', 'free'].indexOf(CC1.f)}"><span class="th" aria-hidden="true"></span>${[['all', 'Toutes'], ['audio', 'Audio'], ['video', 'Vidéo'], ['free', 'Libres']].map(([k, l]) => `<button type="button" aria-pressed="${CC1.f === k}" class="${CC1.f === k ? 'on' : ''}" onclick="cc1Filter('${k}')">${l}</button>`).join('')}</div>
    <div id="cc1-list">${cc1List()}</div>`;
}
/* 10/12 (Lucas) : plus de bascule Audio / Vidéo : Médi porte le micro ou la caméra en chapeau et tourne au toucher (comme le lecteur) */
const CCM_IC = {
  mic: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.2" y="2.2" width="5.6" height="9.6" rx="2.8"/><path d="M4.4 9.6a5.6 5.6 0 0 0 11.2 0M10 15.2v2.6"/></svg>',
  cam: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.8" y="5.6" width="11" height="9" rx="2.4"/><path d="M12.8 9.2l5.2-2.6v7.2l-5.2-2.6"/></svg>'};
function cofKind(k) {
  LS.set('gms_cof_k', k);
  const w = $('cc1-sw'); if (!w) return;
  w.classList.add('ready'); w.classList.toggle('vid', k === 'video');
  const b = w.querySelector('.ccm'), mk = w.querySelector('.ccm .mk'), sub = $('ccm-sub');
  if (b) b.setAttribute('aria-label', k === 'video' ? 'En vidéo : toucher pour passer en audio' : 'En audio : toucher pour passer en vidéo');
  if (sub) sub.textContent = (k === 'video' ? 'en vidéo' : 'en audio') + ', sans créer de fiche';
  if (mk) { mk.classList.remove('hop'); void mk.offsetWidth; mk.classList.add('hop'); }
}
function cc1Filter(k) {
  CC1.f = k; const f = document.querySelector('.cc1-flt'); if (f) f.style.setProperty('--k', ['all', 'audio', 'video', 'free'].indexOf(k));
  document.querySelectorAll('.cc1-flt button').forEach(b => { const on = b.getAttribute('onclick').includes("'" + k + "'"); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const l = $('cc1-list'); if (l) { l.innerHTML = cc1List(); cofHydrate(l); }
}

/* ═══════ Le cadeau du jour (éditeur de Médi) ═══════
   Un objet normal par jour (chapeau, tenue, accessoire), parmi ceux que Médi ne porte pas et qui n'ont pas déjà été donnés.
   Il est choisi au premier passage du jour dans l'éditeur ; on touche la boîte, il est gardé (porté et enregistré).
   Quand tout est donné, plus rien ne s'affiche. gms_gift = {day, id, taken, given: []}. */
const CC1_GIFT_CATS = ['hat', 'out', 'acc'];
const cc1Today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function cc1GiftPool(st, given) {
  const out = [];
  CC1_GIFT_CATS.forEach(c => { const cat = MP_CATS.find(x => x[0] === c); cat[2].forEach(([n, v, lock]) => { if (v && !lock && st[c] !== v && !given.includes(c + ':' + v)) out.push({c, v, n, id: c + ':' + v}); }); });
  return out;
}
function cc1GiftToday() {
  const g = LS.get('gms_gift', {}) || {}, day = cc1Today(), given = g.given || [];
  if (g.day === day && g.id) { const [c, v] = g.id.split(':'), cat = MP_CATS.find(x => x[0] === c), it = cat && cat[2].find(x => x[1] === v); return it ? {g, c, v, n: it[0], taken: !!g.taken} : null; }
  const pool = cc1GiftPool(Object.assign({}, mpGet() || MP_PRE[3]), given); if (!pool.length) return null;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  LS.set('gms_gift', {day, id: pick.id, taken: false, given});
  return {g: {day, id: pick.id, given}, c: pick.c, v: pick.v, n: pick.n, taken: false};
}
function cc1GiftHTML(G, open) {
  const left = cc1GiftPool(Object.assign({}, MP.st), [...((LS.get('gms_gift', {}) || {}).given || [])]).length;
  const tx = open ? `<b>Tu as gagné : ${esc(G.n)}</b><small>${left ? 'Reviens demain pour le suivant.' : 'Tu as tout reçu, bravo.'}</small>` : `<b>Le cadeau du jour</b><small>Ouvre-le : une pièce pour ton Médi.</small>`;
  return `<button type="button" class="cc1-gift${open ? ' open' : ''}" id="cc1-gift" ${open ? 'tabindex="-1"' : ''} onclick="cc1GiftOpen()" aria-label="${open ? 'Cadeau du jour ouvert' : 'Ouvrir le cadeau du jour'}"><span class="box" aria-hidden="true"><span class="bx"></span><span class="rib"></span><span class="lid"></span></span><span class="tx">${tx}</span></button>`;
}
function cc1GiftOpen() {
  const G = cc1GiftToday(); if (!G || G.taken) return;
  MP.st[G.c] = G.v; if (G.c === 'col') MP.st.mat = '';
  const given = [...(G.g.given || []), G.c + ':' + G.v];
  LS.set('gms_gift', {day: G.g.day, id: G.c + ':' + G.v, taken: true, given});
  const s = Object.assign({}, MP.st); delete s.aura; LS.set('gms_medi', s);   // offert : porté tout de suite
  mpEdRender();
  const h = $('cc1-gift'); if (h) { h.outerHTML = cc1GiftHTML(G, true); }
  const st = $('mp-stage'); if (st) { st.classList.remove('hop'); void st.offsetWidth; st.classList.add('hop'); }
}
(function cc1Init() {
  const _o = mpEdOpen;
  mpEdOpen = function () {
    const r = _o.apply(this, arguments);
    try {
      const G = cc1GiftToday(), row = document.querySelector('#mp-ed .mp-say');
      if (G && row) row.insertAdjacentHTML('afterend', `<div id="cc1-gift-w">${cc1GiftHTML(G, G.taken)}</div>`);
    } catch (e) {}
    return r;
  };
})();
