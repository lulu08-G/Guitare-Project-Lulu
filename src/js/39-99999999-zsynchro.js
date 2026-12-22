/* ═══════ Le carnet synchronisé (11/12, point 2 de docs/SUPABASE-SUITE.md) ═══════
   Connecté, tout le carnet est sauvegardé sur le compte à chaque changement et arrive en temps réel sur les autres téléphones.
   Pour tout le monde depuis le 17/12.
   - Sur le serveur, table `carnet` (supabase/migrations/20261211120000_carnet.sql) : une ligne par fiche (genre 'fiche') ou par
     préférence de SY_KEYS (genre 'reglage', contenu {v}) ; `maj` = l'heure du changement sur le téléphone ; le plus récent gagne.
   - Les prises audio / vidéo restent sur le téléphone : la fiche garde seulement leur référence.
   - Hors ligne : les changements attendent dans gms_sync_q et partent au retour d'internet.
   - 1re connexion sur ce téléphone (gms_sync_uid ≠ le compte) : fusion, rien n'est perdu (les fiches identiques, comme les fiches
     de l'équipe ajoutées sur chaque téléphone, ne sont pas doublées ; les préférences sont réunies).
   - Temps réel : un WebSocket Realtime (sans SDK) prévient qu'une ligne a changé, le téléphone va alors chercher les lignes. ═══════ */
const SY_KEYS = ['gms_prof', 'gms_groups', 'gms_likes', 'gms_medi', 'gms_perso', 'gms_mondes', 'gms_df', 'gms_coffre', 'gms_lefty', 'gms_mm', 'gms_mm2', 'gms_plus'];
const SY = {busy: false, merging: false, quiet: 0, ft: 0, err: 0};
const syQ = () => LS.get('gms_sync_q', {});        // 'genre:id' → {genre, id, contenu, maj, supprime}
const syMaj = () => LS.get('gms_sync_maj', {});    // 'genre:id' → maj de la version que ce téléphone a
const syReady = () => sbOn() && !!sbUser() && !!SB.s && LS.get('gms_sync_uid', '') === sbUser().id;
const syN = () => Object.keys(syQ()).length;

// tout ce qui s'écrit dans le carnet passe par là (sauf ce qui vient du serveur : SY.quiet)
function syPut(genre, id, contenu, supprime) {
  const k = genre + ':' + id, M = syMaj(), Q = syQ(), maj = Math.max(Date.now(), (M[k] || 0) + 1);
  let c = contenu;   // supprimée : seulement {pr}, l'empreinte (pour qu'un autre téléphone ne la recrée pas)
  if (c != null) { try { c = JSON.parse(JSON.stringify(c)); if (JSON.stringify(c).length > 1900000) { console.warn('synchro : trop gros', k); return; } } catch (e) { return; } }
  Q[k] = {genre, id, contenu: c, maj, supprime: !!supprime}; M[k] = maj;
  LS.set('gms_sync_q', Q); LS.set('gms_sync_maj', M);
  clearTimeout(SY.ft); SY.ft = setTimeout(syFlush, 1200);
}
{ const _set = LS.set; LS.set = function (k, v) { _set.call(LS, k, v); if (!SY.quiet && SY_KEYS.includes(k) && syReady()) syPut('reglage', k, {v}, false); }; }
{ const _put = DB.put, _del = DB.del;
  DB.put = function (store, v) { const r = _put.call(DB, store, v); if (store === 'sheets' && v && v.id && syReady()) { syPrSet(v); if (!SY.quiet) syPut('fiche', v.id, v, false); } return r; };
  DB.del = function (store, key) { const r = _del.call(DB, store, key); if (store === 'sheets' && key && !SY.quiet && syReady()) { const pr = LS.get('gms_sync_pr', {})[key]; syPut('fiche', key, pr ? {pr} : null, true); } return r; };
}

// envoi : par paquets de 25, seulement si internet ; ce qui a encore changé pendant l'envoi reste dans la file
async function syFlush() {
  if (SY.busy || SY.merging || !syReady() || !navigator.onLine) return;
  const all = Object.entries(syQ()); if (!all.length) { syPaint(); return; }
  SY.busy = true;
  try {
    if (!(await sbFresh())) return;
    for (let i = 0; i < all.length; i += 25) {
      const part = all.slice(i, i + 25);
      await sbFetch('/rest/v1/rpc/carnet_envoyer', {method: 'POST', auth: 1, body: {p_lignes: part.map(([, x]) => x)}});
      const Q = syQ(); part.forEach(([k, x]) => { if (Q[k] && Q[k].maj === x.maj) delete Q[k]; }); LS.set('gms_sync_q', Q);
    }
    SY.err = 0;
  } catch (e) { SY.err++; clearTimeout(SY.ft); SY.ft = setTimeout(syFlush, Math.min(300e3, 15e3 * SY.err)); }
  finally { SY.busy = false; syPaint(); }
}

// réception : les lignes changées depuis la dernière fois (10 s de marge : une écriture lente arrive parfois après une plus récente)
async function syRows(since) {
  const out = [], L = 500;
  for (let off = 0; off < 100000; off += L) {
    const q = `/rest/v1/carnet?select=genre,id,contenu,maj,supprime,serveur_le&order=serveur_le.asc&limit=${L}&offset=${off}` + (since ? '&serveur_le=gt.' + encodeURIComponent(since) : '');
    const r = await sbFetch(q, {auth: 1}); out.push(...r); if (r.length < L) break;
  }
  return out;
}
async function syPull() {
  if (SY.merging || !syReady() || !navigator.onLine) return;
  try {
    if (!(await sbFresh())) return;
    const at = LS.get('gms_sync_at', ''), since = at ? new Date(Date.parse(at) - 10e3).toISOString() : '';
    const rows = await syRows(since);
    await syApply(rows);
  } catch (e) {}
}
// une fiche qui vient du serveur prend sa place dans le carnet du téléphone (sans repartir vers le serveur)
async function syApply(rows, merge) {
  const M = syMaj(), Q = syQ(), seen = new Set(); let at = LS.get('gms_sync_at', ''), fic = false;
  SY.quiet++;
  try {
    for (const r of rows) {
      if (r.serveur_le && (!at || r.serveur_le > at)) at = r.serveur_le;
      const k = r.genre + ':' + r.id;
      if (Q[k] && Q[k].maj >= r.maj) continue;             // ce téléphone a plus récent : il l'enverra
      if (!merge && (M[k] || 0) >= r.maj) continue;         // déjà là (ou c'est notre propre envoi qui revient)
      if (r.genre === 'fiche') {
        const i = sheets.findIndex(s => s.id === r.id);
        if (r.supprime) {
          if (i >= 0) { const s = sheets[i]; sheets.splice(i, 1); await DB.del('sheets', r.id); await syDropMedia(s); }
        } else if (r.contenu && r.contenu.id === r.id) {
          if (i >= 0) sheets[i] = r.contenu; else sheets.push(r.contenu);
          await DB.put('sheets', r.contenu);
        }
        fic = true; seen.add(r.id);
      } else if (r.genre === 'reglage' && SY_KEYS.includes(r.id)) {
        if (r.id === 'gms_mondes' && TM_PRET && r.contenu && !r.supprime) tmRecu(r.contenu.v);   // les mondes de Médi (mode test) : on réunit, rien de gagné ne se perd
        else if (r.supprime || !r.contenu) localStorage.removeItem(r.id);
        else LS.set(r.id, merge ? syFuse(LS.get(r.id, null), r.contenu.v) : r.contenu.v);
      }
      M[k] = r.maj; delete Q[k];
    }
  } finally { SY.quiet--; }
  LS.set('gms_sync_maj', M); LS.set('gms_sync_q', Q); if (at) LS.set('gms_sync_at', at);
  if (fic) syRefresh(seen);
}
// les prises d'une fiche supprimée sur un autre téléphone partent aussi d'ici (comme « Supprimer » sur ce téléphone)
async function syDropMedia(s) {
  try {
    for (const m of (s.media || [])) if (m && m.mediaId) await DB.del('media', m.mediaId);
    for (const p of (s.parts || [])) for (const r of [p.rec, ...(p.recAlt || [])]) if (r && r.mediaId) await DB.del('media', r.mediaId);
  } catch (e) {}
}
function syRefresh(ids) {
  try {
    if (curView === 'home') renderHome();
    else if (curView === 'sheet' && cur && ids.has(cur.id)) { if (sheets.some(s => s.id === cur.id)) viewSheet(cur.id, true); else go('home'); }
  } catch (e) {}
}
// deux préférences réunies : listes sans doublon (même id = même élément), objets clé par clé, sinon celle du compte
function syFuse(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    const key = x => x && typeof x === 'object' && x.id != null ? 'id:' + x.id : JSON.stringify(x), out = [...b], have = new Set(b.map(key));
    a.forEach(x => { if (!have.has(key(x))) { have.add(key(x)); out.push(x); } }); return out;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = Object.assign({}, a); Object.keys(b).forEach(k => { o[k] = k in a ? syFuse(a[k], b[k]) : b[k]; }); return o;
  }
  return b === undefined || b === null ? a : b;
}
// l'empreinte d'une fiche sans ses identifiants ni ses dates : deux fiches de l'équipe ajoutées sur deux téléphones sont « la même »
function syEmpr(s) {
  const z = x => Array.isArray(x) ? x.map(z) : x && typeof x === 'object'
    ? Object.keys(x).filter(k => !/^(id|createdAt|updatedAt|at|mediaId)$/.test(k)).sort().reduce((o, k) => (o[k] = z(x[k]), o), {}) : x;
  try { return JSON.stringify(z(s)); } catch (e) { return ''; }
}

// une fiche de l'équipe (ou l'exemple) que ce téléphone a ajoutée au démarrage et que personne n'a touchée
const sySeed = s => Math.abs((+s.updatedAt || 0) - (+s.createdAt || 0)) < 1000 && (s.fromCat || (typeof CAT_NOTE === 'string' && (s.memo || '').includes(CAT_NOTE)) || /^Capo 2 obligatoire\. Laisser sonner/.test(s.memo || ''));
const syTA = s => ((s.title || '') + '|' + (s.artist || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9|]/g, '');
const syHasMedia = s => (s.media || []).length > 0 || (s.parts || []).some(p => p.rec || (p.recAlt || []).length);
// l'empreinte courte d'une fiche, gardée par id (une fiche supprimée l'emporte avec elle sur le serveur)
function syPrint(s) { const t = syEmpr(s); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(16) + '-' + t.length; }
function syPrSet(s) { const P = LS.get('gms_sync_pr', {}); P[s.id] = syPrint(s); LS.set('gms_sync_pr', P); }
// 1re connexion de ce compte sur ce téléphone : on réunit les deux carnets
async function syMerge() {
  if (SY.merging || !sbOn() || !sbUser() || !navigator.onLine) return;
  SY.merging = true;
  try {
    if (!(await sbFresh())) return;
    const uid = sbUser().id, rows = await syRows('');
    const R = rows.filter(r => r.genre === 'fiche'), byId = new Map(R.map(r => [r.id, r]));
    const prints = new Map(); R.filter(r => !r.supprime && r.contenu).forEach(r => { const p = syEmpr(r.contenu); if (p && !prints.has(p)) prints.set(p, r.id); });
    const names = new Set(R.filter(r => !r.supprime && r.contenu).map(r => syTA(r.contenu)));
    const dead = new Set(R.filter(r => r.supprime && r.contenu && r.contenu.pr).map(r => r.contenu.pr));
    LS.set('gms_sync_pr', Object.fromEntries(sheets.filter(s => !s._ko).map(s => [s.id, syPrint(s)])));
    LS.set('gms_sync_q', {}); LS.set('gms_sync_maj', {}); LS.set('gms_sync_at', '');
    const M = {}, Q = {};
    SY.quiet++;
    try {
      for (const s of sheets.filter(s => !s._ko)) {   // une fiche seulement regardée (un ami, Médi) n'est pas à moi
        const r = byId.get(s.id), t = +s.updatedAt || +s.createdAt || 1;
        if (!r) {
          const twin = prints.get(syEmpr(s));
          if (twin && !syHasMedia(s) && !sheets.some(x => x.id === twin)) { sheets.splice(sheets.indexOf(s), 1); await DB.del('sheets', s.id); continue; }   // déjà sur le compte : on garde celle du compte
          if (!syHasMedia(s) && sySeed(s) && names.has(syTA(s))) { sheets.splice(sheets.indexOf(s), 1); await DB.del('sheets', s.id); continue; }   // le compte a déjà ce morceau (peut-être modifié ailleurs)
          if (!syHasMedia(s) && dead.has(syPrint(s))) { sheets.splice(sheets.indexOf(s), 1); await DB.del('sheets', s.id); continue; }   // supprimée sur un autre téléphone (une fiche de l'équipe recréée ici)
          Q['fiche:' + s.id] = {genre: 'fiche', id: s.id, contenu: JSON.parse(JSON.stringify(s)), maj: t, supprime: false}; M['fiche:' + s.id] = t;
        } else if (!r.supprime && t > r.maj) { Q['fiche:' + s.id] = {genre: 'fiche', id: s.id, contenu: JSON.parse(JSON.stringify(s)), maj: t, supprime: false}; M['fiche:' + s.id] = t; }
        else if (r.supprime) { Q['fiche:' + s.id] = {genre: 'fiche', id: s.id, contenu: JSON.parse(JSON.stringify(s)), maj: Math.max(t, r.maj + 1), supprime: false}; M['fiche:' + s.id] = Q['fiche:' + s.id].maj; }   // supprimée ailleurs mais encore ici : on la garde (rien n'est perdu)
      }
    } finally { SY.quiet--; }
    LS.set('gms_sync_q', Q); LS.set('gms_sync_maj', M);
    await syApply(rows.filter(r => !(r.genre === 'fiche' && r.supprime)), true);
    // préférences : réunies, puis renvoyées
    const now = Date.now(), Q2 = syQ(), M2 = syMaj();
    SY_KEYS.forEach(k => { const v = LS.get(k, null); if (v != null) { Q2['reglage:' + k] = {genre: 'reglage', id: k, contenu: {v}, maj: now, supprime: false}; M2['reglage:' + k] = now; } });
    LS.set('gms_sync_q', Q2); LS.set('gms_sync_maj', M2);
    LS.set('gms_sync_uid', uid);
    const n = sheets.length; renderHome(); syRt();
    setTimeout(() => toast(`Ton carnet est relié à ton compte : ${n} fiche${n > 1 ? 's' : ''}.`), 300);
  } catch (e) { console.warn('synchro', e); }
  finally { SY.merging = false; syFlush(); }
}

/* ── Temps réel (Realtime de Supabase, protocole Phoenix, sans SDK) : une seule connexion, plusieurs abonnements ── */
const RT = {ws: null, ref: 0, hb: 0, rt: 0, tok: '', subs: {}};
function rtSend(topic, event, payload) { try { if (RT.ws && RT.ws.readyState === 1) RT.ws.send(JSON.stringify({topic, event, payload, ref: String(++RT.ref)})); } catch (e) {} }
function rtJoin(topic) {
  const s = RT.subs[topic]; if (!s) return;   // sans compte : la clé publique (rôle anon), seulement pour ce que RLS ouvre à tous
  const pl = {config: {broadcast: {self: false}, presence: {key: ''}, postgres_changes: s.pc}}; if (SB.s) pl.access_token = SB.s.access_token;
  rtSend(topic, 'phx_join', pl);
}
// sbRtOn('realtime:…', [{event:'*', schema:'public', table:'…', filter?}], fonction appelée à chaque changement)
function sbRtOn(topic, pc, cb) { RT.subs[topic] = {pc, cb}; if (RT.ws && RT.ws.readyState === 1) rtJoin(topic); else rtOpen(); }
function sbRtOff(topic) { if (!RT.subs[topic]) return; delete RT.subs[topic]; rtSend(topic, 'phx_leave', {}); if (!Object.keys(RT.subs).length) rtClose(); }
function rtOpen() {
  if (RT.ws || !sbOn() || !navigator.onLine || document.hidden || !Object.keys(RT.subs).length) return;
  let ws; try { ws = new WebSocket(SB_URL.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB_KEY) + '&vsn=1.0.0'); } catch (e) { return; }
  RT.ws = ws; RT.tok = SB.s ? SB.s.access_token : '';
  ws.onopen = () => {
    Object.keys(RT.subs).forEach(rtJoin);
    clearInterval(RT.hb);
    RT.hb = setInterval(async () => {
      rtSend('phoenix', 'heartbeat', {});
      const s = await sbFresh();   // la session dure une heure : le canal reçoit la nouvelle
      if (s && s.access_token !== RT.tok) { RT.tok = s.access_token; Object.keys(RT.subs).forEach(t => rtSend(t, 'access_token', {access_token: RT.tok})); }
    }, 25e3);
    Object.values(RT.subs).forEach(s => { try { s.cb(); } catch (e) {} });   // rattraper ce qui a changé pendant qu'on n'écoutait pas
  };
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    const s = RT.subs[m.topic]; if (!s || m.event !== 'postgres_changes') return;
    clearTimeout(s.t); s.t = setTimeout(() => { try { s.cb(m.payload); } catch (x) {} }, 350);
  };
  ws.onclose = () => { clearInterval(RT.hb); if (RT.ws === ws) RT.ws = null; clearTimeout(RT.rt); if (Object.keys(RT.subs).length) RT.rt = setTimeout(rtOpen, 5e3); };
  ws.onerror = () => { try { ws.close(); } catch (x) {} };
}
function rtClose() { clearTimeout(RT.rt); clearInterval(RT.hb); const w = RT.ws; RT.ws = null; if (w) { w.onclose = null; try { w.close(); } catch (e) {} } }
function syRt() { if (syReady()) sbRtOn('realtime:gms-carnet', [{event: '*', schema: 'public', table: 'carnet', filter: 'user_id=eq.' + sbUser().id}], () => syPull()); }

/* ── branchements ── */
// au démarrage (fin de 40-boot) : fusion si ce compte n'a jamais été relié ici, sinon envoi de la file + réception
function syStart() { SY.booted = true; syBoot(); }
function syBoot() {
  if (!SY.booted || !sbOn() || !sbUser()) return;
  if (!syReady()) { syMerge(); return; }
  syFlush(); syRt();
}
// connexion : on relie le carnet ; déconnexion : on coupe (les fiches restent sur le téléphone)
{ const _k = sbKeep; sbKeep = function () { const was = sbUser() && sbUser().id; const r = _k.apply(this, arguments); const now = sbUser() && sbUser().id; if (now && now !== was) setTimeout(syBoot, 400); return r; }; }
{ const _f = sbForget; sbForget = function () { rtClose(); RT.subs = {}; ['gms_sync_q', 'gms_sync_maj', 'gms_sync_pr', 'gms_sync_at', 'gms_sync_uid'].forEach(k => LS.set(k, /_(q|maj|pr)$/.test(k) ? {} : '')); return _f.apply(this, arguments); }; }
window.addEventListener('online', () => { if (!SY.booted) return; if (!syReady()) { if (sbOn() && sbUser()) syMerge(); return; } syFlush(); syPull(); rtOpen(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) rtClose(); else if (SY.booted && sbOn()) { rtOpen(); if (syReady()) { syFlush(); syPull(); } } });

// l'état, dans « Mon compte » (réglages)
function syStateTxt() {
  if (!syReady()) return SY.merging ? 'Je relie ton carnet…' : 'Ton carnet n’est pas encore relié.';
  const n = syN();
  return !n ? 'Ton carnet est à jour sur ton compte.' : `${n} changement${n > 1 ? 's' : ''} à envoyer${navigator.onLine ? '…' : ' dès que tu as internet'}.`;
}
function syPaint() { const e = $('sy-state'); if (e) e.textContent = syStateTxt(); }

// Supprimer mon compte (obligatoire pour les stores) : Médi demande, puis le compte et son carnet partent du serveur
function syDelAsk() {
  let m = $('sy-del'); if (m) m.remove();
  m = document.createElement('div'); m.id = 'sy-del'; m.className = 'on'; m.setAttribute('role', 'alertdialog'); m.setAttribute('aria-modal', 'true');
  m.addEventListener('click', e => { if (e.target === m) m.remove(); });
  m.innerHTML = `<div class="sh-box fh-askb">${mediSVG('curieuse', {size: 60, anim: 'still'})}<p class="bulle">Tu supprimes ton compte ? Ton carnet et tes prises partagées partent du serveur, sans retour. Tes fiches restent sur ce téléphone.</p>
    <div class="fh-btns"><button type="button" class="mp-btn dk" onclick="$('sy-del').remove()">Garder</button><button type="button" class="mp-btn fh-go" onclick="syDelGo()">Supprimer</button></div></div>`;
  document.body.appendChild(m); const b = m.querySelector('.mp-btn.dk'); if (b) b.focus();
}
async function syDelGo() {
  const m = $('sy-del'); if (m) m.remove();
  if (!navigator.onLine) { toast('Il faut internet pour supprimer ton compte.', true); return; }
  try { await sbFresh(); await kzDelAll(); await sbFetch('/rest/v1/rpc/supprimer_mon_compte', {method: 'POST', auth: 1, body: {}}); }
  catch (e) { toast('Je n’arrive pas à supprimer ton compte. Réessaie dans un instant.', true); return; }
  sbForget(); toast('Ton compte est supprimé. Tes fiches restent sur ce téléphone.');
  if ($('pf-set')) { dpClose($('pf-set')); setTimeout(pfSettings, 280); }
}
