/* ═══════ Comptes (04/12, choix de Lucas : Supabase) : connexion Google, ou e-mail + code à 6 chiffres (sans mot de passe).
   Sans SDK : l'API d'auth de Supabase en fetch. SB_URL / SB_KEY = l'adresse du projet et sa clé publique « anon » : elle est faite pour être
   dans l'appli (elle désigne le projet, elle ne donne aucun droit) ; ce sont les règles RLS de Supabase qui protègent les données.
   Tant qu'elles sont vides, aucun bouton de connexion n'apparaît nulle part. Session : localStorage gms_session. ═══════ */
const SB_URL = 'https://vbdubsywwosarrudbsgp.supabase.co';   // projet créé par Lucas le 10/12/2026
const SB_KEY = 'sb_publishable_lY0Z9claSTV5dtktKVXnVA__euSTI78';   // clé publique (« publishable ») du projet : jamais la clé secrète
// 10/12 : branché seulement en mode test (?beta) tant que Lucas n'a pas essayé la connexion sur son téléphone
const sbOn = () => !!(SB_URL && SB_KEY); // 17/12 : comptes ouverts à tout le monde (Lucas)
const SB = {s: LS.get('gms_session', null)};
const sbUser = () => SB.s && SB.s.user || null;
async function sbFetch(path, o = {}) {
  const h = {apikey: SB_KEY, 'Content-Type': 'application/json'};
  if (o.auth && SB.s) h.Authorization = 'Bearer ' + SB.s.access_token;
  const r = await fetch(SB_URL + path, {method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.msg || j.error_description || j.message || 'Erreur ' + r.status), {status: r.status, code: j.error_code || j.code});
  return j;
}
function sbKeep(j) {
  SB.s = {access_token: j.access_token, refresh_token: j.refresh_token, exp: Date.now() + (+j.expires_in || 3600) * 1000, user: j.user || (SB.s && SB.s.user) || null};
  LS.set('gms_session', SB.s);
}
function sbForget() { SB.s = null; LS.set('gms_session', null); }
// la session dure une heure : on la renouvelle à l'ouverture et avant chaque appel qui en a besoin
async function sbFresh() {
  if (!sbOn() || !SB.s) return null;
  if (SB.s.exp - Date.now() > 60e3) return SB.s;
  try { sbKeep(await sbFetch('/auth/v1/token?grant_type=refresh_token', {method: 'POST', body: {refresh_token: SB.s.refresh_token}})); }
  catch (e) { if (e.status === 400 || e.status === 401) sbForget(); return null; }   // hors ligne : on garde la session, elle sera renouvelée plus tard
  return SB.s;
}

/* ── Google, en PKCE : on part sur la page de Google avec une empreinte d'un secret tiré au hasard et gardé sur l'appareil ;
   Supabase nous renvoie un code (?code=…) qui ne s'échange contre la session qu'avec ce secret. Un lien piégé qui contiendrait
   la session de quelqu'un d'autre (#access_token=…) n'est jamais accepté. ── */
const sbB64 = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sbGoogle(from, then) {
  if (!sbOn()) return;
  if (!navigator.onLine) { toast('Il faut internet pour te connecter.', true); return; }
  // 11/12 : si Google n'est pas activé côté Supabase, on le dit ici au lieu d'ouvrir une page d'erreur
  try { const st = await sbFetch('/auth/v1/settings'); if (!(st.external && st.external.google)) { toast('La connexion Google n’est pas encore prête. Essaie avec ton e-mail.', true); return; } } catch (e) {}
  if (natif()) return sbGoogleNat(from, then);   // 15/12 : dans l'appli Android, la fenêtre de Google du téléphone (plus bas)
  const v = sbB64(crypto.getRandomValues(new Uint8Array(48)));
  let ch = v, m = 'plain';
  try { ch = sbB64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); m = 's256'; } catch (e) {}
  LS.set('gms_sb_pkce', {v, t: Date.now()});
  if (from === 'onb') LS.set('gms_onboarded', true);
  LS.set('gms_sb_from', from || '');
  location.href = `${SB_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}&code_challenge=${ch}&code_challenge_method=${m}`;
}
(function sbBack() {
  const q = new URLSearchParams(location.search), hq = new URLSearchParams((location.hash || '').slice(1));
  const code = q.get('code'), err = q.get('error_description') || hq.get('error_description'), stray = hq.get('access_token');
  if (!code && !err && !stray) return;
  ['code', 'error', 'error_code', 'error_description', 'state'].forEach(k => q.delete(k));
  history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));   // le code et les erreurs ne restent pas dans l'adresse
  const pk = LS.get('gms_sb_pkce', null), from = LS.get('gms_sb_from', '');
  LS.set('gms_sb_pkce', null); LS.set('gms_sb_from', '');
  if (!sbOn()) return;
  const after = msg => setTimeout(() => { toast(msg); if (from === 'onb' && !mpGet()) mpPickOpen(); }, 900);
  // une connexion qu'on n'a pas demandée d'ici (pas de secret, ou plus de 15 min) : on ignore
  if (!code || !pk || !pk.v || Date.now() - pk.t > 15 * 60e3) { if (pk) after('La connexion n’a pas marché. Tu pourras réessayer depuis ton profil.'); return; }
  sbFetch('/auth/v1/token?grant_type=pkce', {method: 'POST', body: {auth_code: code, code_verifier: pk.v}})
    .then(j => { sbKeep(j); after('Te voilà connecté.'); })
    .catch(() => after('La connexion n’a pas marché. Tu pourras réessayer depuis ton profil.'));
})();

/* ── 15/12 : Google dans l'appli Android. La fenêtre de connexion du téléphone (Credential Manager, MediPlugin.google)
   donne une preuve de Google (jeton d'identité) que Supabase accepte telle quelle : pas de page web, pas d'adresse de Supabase
   à l'écran. Un nombre tiré au hasard (nonce) est envoyé à Google sous forme d'empreinte et à Supabase en clair : une preuve
   volée ailleurs ne sert à rien ici. ── */
async function sbGoogleNat(from, then) {
  const raw = sbB64(crypto.getRandomValues(new Uint8Array(32)));
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)))].map(b => b.toString(16).padStart(2, '0')).join('');
  let client = '', r;
  try { const l = await sbFetch('/rest/v1/reglages_publics?select=valeur&cle=eq.google_web_client'); client = (l[0] && l[0].valeur) || ''; } catch (e) {}
  if (!client) { toast('La connexion Google n’est pas encore prête. Essaie avec ton e-mail.', true); return; }
  try { r = await window.Capacitor.nativePromise('Medi', 'google', {client, nonce: hash}); }
  catch (e) {
    if (/annule/.test(String((e && (e.code || e.message)) || ''))) return;   // il a fermé la fenêtre : rien à dire
    toast('La connexion Google n’a pas marché. Essaie avec ton e-mail.', true); return;
  }
  try { sbKeep(await sbFetch('/auth/v1/token?grant_type=id_token', {method: 'POST', body: {provider: 'google', id_token: r.idToken, nonce: raw}})); }
  catch (e) { toast('La connexion Google n’a pas marché. Essaie avec ton e-mail.', true); return; }
  if (from === 'onb') LS.set('gms_onboarded', true);
  toast('Te voilà connecté.');
  if (typeof then === 'function') then();
  if (from === 'onb' && !mpGet()) setTimeout(mpPickOpen, 900);
}

/* ── E-mail : on reçoit un code à 6 chiffres (maquette E). Le modèle d'e-mail de Supabase doit contenir {{ .Token }}. ── */
const SBM = {mail: '', then: null};
function sbMail(then) {
  if (!sbOn()) return;
  SBM.then = then || null;
  let o = $('sbm'); if (o) o.remove();
  o = document.createElement('div'); o.id = 'sbm'; o.className = 'sbm'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Connexion avec mon e-mail');
  document.body.appendChild(o); sbmMail();
}
function sbmClose() { const o = $('sbm'); if (o) o.remove(); }
const sbmTop = back => `<div class="sbm-top"><button type="button" class="btn-icon sbm-back" onclick="${back}" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button></div>`;
function sbmMail() {
  $('sbm').innerHTML = `${sbmTop('sbmClose()')}<div class="sbm-mid"><h2>Ton e-mail</h2>
    <div class="medi-row">${mediSVG('curieuse', {size: 40})}<div class="bulle" id="sbm-say">Je t’envoie un code. Pas de mot de passe à retenir.</div></div>
    <input id="sbm-in" class="sbm-in" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="ton e-mail" value="${esc(SBM.mail)}" onkeydown="if(event.key==='Enter')sbmSend()"></div>
    <button type="button" class="sbm-go" id="sbm-go" onclick="sbmSend()">Recevoir le code</button>`;
  setTimeout(() => { const i = $('sbm-in'); if (i) i.focus(); }, 60);
}
async function sbmSend() {
  const v = ($('sbm-in') ? $('sbm-in').value : SBM.mail).trim(), say = $('sbm-say');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { if (say) say.textContent = 'Il manque quelque chose dans ton e-mail.'; return; }
  SBM.mail = v; const b = $('sbm-go'); if (b) { b.disabled = true; b.textContent = 'J’envoie…'; }
  try { await sbFetch('/auth/v1/otp', {method: 'POST', body: {email: v, create_user: true}}); sbmCode(); }
  catch (e) {
    if (b) { b.disabled = false; b.textContent = 'Recevoir le code'; }
    if (say) say.textContent = e.status === 429 ? 'Trop d’envois d’un coup. Attends une minute et réessaie.' : navigator.onLine ? 'Je n’arrive pas à envoyer le code. Réessaie dans un instant.' : 'Il faut internet pour recevoir le code.';
  }
}
function sbmCode() {
  $('sbm').innerHTML = `${sbmTop('sbmMail()')}<div class="sbm-mid"><h2>Le code</h2>
    <div class="medi-row">${mediSVG('concentree', {size: 40})}<div class="bulle" id="sbm-say">Regarde tes e-mails : six chiffres, de ma part.</div></div>
    <label class="sbm-code" for="sbm-c">${'<span></span>'.repeat(6)}<input id="sbm-c" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Le code à 6 chiffres" oninput="sbmTyped(this)"></label>
    <button type="button" class="sbm-again" onclick="sbmSend()">Renvoyer le code</button></div>
    <button type="button" class="sbm-go" id="sbm-go" onclick="sbmCheck()">Terminé</button>`;
  sbmTyped($('sbm-c')); setTimeout(() => $('sbm-c') && $('sbm-c').focus(), 60);
}
function sbmTyped(i) {
  i.value = i.value.replace(/\D/g, '').slice(0, 6);
  [...document.querySelectorAll('#sbm .sbm-code span')].forEach((s, k) => { s.textContent = i.value[k] || ''; s.classList.toggle('cur', k === Math.min(i.value.length, 5)); });
  if (i.value.length === 6) sbmCheck();
}
async function sbmCheck() {
  const i = $('sbm-c'), say = $('sbm-say'), b = $('sbm-go');
  if (!i || i.value.length < 6) { if (say) say.textContent = 'Il me faut les six chiffres.'; return; }
  if (b) b.disabled = true;
  try {
    sbKeep(await sbFetch('/auth/v1/verify', {method: 'POST', body: {type: 'email', email: SBM.mail, token: i.value}}));
    sbmClose(); toast('Te voilà connecté.'); const t = SBM.then; SBM.then = null; if (t) t();
  } catch (e) {
    if (b) b.disabled = false; i.value = ''; sbmTyped(i);
    if (say) say.textContent = e.status === 403 || e.status === 400 ? 'Ce code ne marche pas, ou il a expiré. Vérifie, ou demande-en un autre.' : 'Je n’arrive pas à vérifier le code. Réessaie dans un instant.';
  }
}

/* ── Les boutons de connexion (accueil B, réglages) ── */
const SB_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const SB_MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M4 7.5l8 6 8-6"/></svg>';
function sbBtnsHTML(from, then, later) {
  return `<div class="sb-btns"><button type="button" class="sb-g" onclick="sbGoogle('${from}', ${then})">${SB_G}Continuer avec Google</button>
    <button type="button" class="sb-m" onclick="sbMail(${then})">${SB_MAIL}Continuer avec mon e-mail</button>
    ${later ? `<button type="button" class="sb-later" onclick="${later}">Plus tard, je reste sur ce téléphone</button>` : ''}
    <p class="sb-note">Ton compte garde tes fiches à l’abri et les ramène sur un autre téléphone. Tes prises restent sur ce téléphone.</p></div>`;
}
async function sbOut() {
  try { await sbFresh(); if (SB.s) await sbFetch('/auth/v1/logout', {method: 'POST', auth: 1}); } catch (e) {}
  sbForget(); toast('Tu es déconnecté. Tes fiches restent sur ce téléphone.');
  if ($('pf-set')) { dpClose($('pf-set')); setTimeout(pfSettings, 280); }
}
// la section « Mon compte » en tête des réglages du Profil (renderPlus, 24-5) ; rien tant que Supabase n'est pas branché
function sbSetHTML() {
  if (!sbOn()) return '';
  const u = sbUser(), re = "dpClose($('pf-set'));setTimeout(pfSettings,280)";
  const row = u
    ? `<div class="mo-row sb-me"><span class="mo-i">${mpAvatar(mpMe(), 32)}</span><span class="mo-t"><b>Connecté</b><small>${esc(u.email || '')}</small></span></div>
       <div class="mo-row sb-sy"><span class="mo-t"><b>Synchro</b><small id="sy-state">${esc(syStateTxt())}</small></span></div>
       <button type="button" class="mo-row" onclick="sbOut()"><span class="mo-t"><b>Me déconnecter</b><small>Tes fiches restent sur ce téléphone</small></span></button>
       <button type="button" class="mo-row sb-del" onclick="syDelAsk()"><span class="mo-t"><b>Supprimer mon compte</b><small>Ton carnet part du serveur, sans retour</small></span></button>`
    : `<div class="sb-in">${sbBtnsHTML('set', `()=>{${re}}`, '')}</div>`;
  return `<section class="mo-g sb-set"><h2>Mon compte</h2><div class="mo-box">${row}</div></section>`;
}
if (sbOn() && SB.s) sbFresh();
