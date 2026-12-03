/* ═══════ Le micro de débug (Lucas, 30/11) : seulement avec ?beta ═══════
   Un bouton au-dessus de tout, au milieu à gauche. On le touche, on parle (le téléphone écrit en direct),
   puis Annuler · Recommencer · Envoyer. L'envoi crée une note (issue GitHub, étiquette « retour », + « maintenant »
   si on veut qu'un agent passe tout de suite), avec le contexte : l'écran, la fiche ouverte, les derniers écrans,
   les dernières erreurs. La clé GitHub reste sur le téléphone (gms_dbg_tok), elle ne part que vers api.github.com.
   Les agents traitent les notes ouvertes, répondent dessous et les ferment (étiquette « traité ») : voir docs/AGENT-RETOURS.md. */
const DBG_REPO = 'lulu08-G/Guitare-Project-Lulu';
const DBG = {wait: [], rec: null, on: false, txt: '', live: '', now: false, err: [], nav: []};
// les dernières erreurs et les derniers écrans, pour que l'agent n'ait rien à chercher
(function dbgWatch() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const push = m => { DBG.err.push(new Date().toTimeString().slice(0, 8) + ' ' + String(m).slice(0, 300)); if (DBG.err.length > 8) DBG.err.shift(); };
  addEventListener('error', e => push((e.message || 'erreur') + (e.filename ? ` (${String(e.filename).split('/').pop()}:${e.lineno})` : '')));
  addEventListener('unhandledrejection', e => push('promesse : ' + (e.reason && (e.reason.message || e.reason))));
  const ce = console.error; console.error = function () { try { push([...arguments].map(x => x && x.message || x).join(' ')); } catch (e) {} return ce.apply(this, arguments); };
  if (typeof go === 'function') { const _go = go; go = function (v) { DBG.nav.push(new Date().toTimeString().slice(0, 5) + ' ' + v); if (DBG.nav.length > 8) DBG.nav.shift(); return _go.apply(this, arguments); }; }
})();
const DBG_MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>';
const dbgTok = () => { try { return localStorage.getItem('gms_dbg_tok') || ''; } catch (e) { return ''; } };
const dbgOut = () => { try { return JSON.parse(localStorage.getItem('gms_dbg_out') || '[]'); } catch (e) { return []; } };
const dbgOutSet = l => { try { localStorage.setItem('gms_dbg_out', JSON.stringify(l)); } catch (e) {} };

(function dbgInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'dbg-fab'; b.setAttribute('aria-label', 'Signaler quelque chose (micro)'); b.innerHTML = DBG_MIC;
  // on peut le glisser de haut en bas pour qu'il ne cache rien
  let y0 = null, t0 = 0, moved = false;
  b.addEventListener('pointerdown', e => { y0 = e.clientY; t0 = b.offsetTop; moved = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => { if (y0 == null) return; const dy = e.clientY - y0; if (Math.abs(dy) > 6) moved = true; if (moved) b.style.top = Math.max(60, Math.min(innerHeight - 120, t0 + dy)) + 'px'; });
  b.addEventListener('pointerup', () => { y0 = null; if (moved) { try { localStorage.setItem('gms_dbg_y', b.style.top); } catch (e) {} } });
  b.addEventListener('click', e => { if (moved) { e.preventDefault(); return; } DBG.on ? dbgStop() : dbgStart(); });
  try { const y = localStorage.getItem('gms_dbg_y'); if (y) b.style.top = y; } catch (e) {}
  document.body.appendChild(b); dbgFab();
  addEventListener('online', () => dbgFlush()); setTimeout(dbgFlush, 3000);
})();

/* ── parler ── */
function dbgPanel(html) {
  let p = $('dbg-p');
  if (!p) { p = document.createElement('div'); p.id = 'dbg-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Signaler'); document.body.appendChild(p); }
  p.innerHTML = html; return p;
}
function dbgClose() { dbgHalt(); const p = $('dbg-p'); if (p) p.remove(); $('dbg-fab') && $('dbg-fab').classList.remove('on'); }
function dbgHalt() { DBG.on = false; if (DBG.rec) { try { DBG.rec.onend = null; DBG.rec.stop(); } catch (e) {} DBG.rec = null; } }
function dbgStart(keep) {
  stopPlay && stopPlay();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!keep) { DBG.txt = ''; DBG.live = ''; }
  if (!SR) { dbgReview('Le micro ne sait pas écrire sur ce navigateur : écris ta remarque.'); return; }
  DBG.on = true; $('dbg-fab').classList.add('on');
  dbgPanel(`<div class="dbg-h">${mediSVG('curieuse', {size: 34, anim: 'blink'})}<b>Je t’écoute…</b><span class="dbg-dot"></span></div>
    <p class="dbg-live" id="dbg-live">${esc(DBG.txt) || '<i>Parle, j’écris.</i>'}</p>
    <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgClose()">Annuler</button><button type="button" class="dbg-b or" onclick="dbgStop()">Arrêter</button></div>`);
  const r = new SR(); DBG.rec = r; r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true;
  r.onresult = e => {
    let fin = '', tmp = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else tmp += t; }
    if (fin) DBG.txt = (DBG.txt + ' ' + fin).replace(/\s+/g, ' ').trim();
    DBG.live = tmp; const l = $('dbg-live'); if (l) l.innerHTML = esc(DBG.txt) + (tmp ? ` <i>${esc(tmp)}</i>` : '');
  };
  r.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { dbgHalt(); dbgReview('Le micro est refusé : autorise-le dans Chrome, ou écris ta remarque.'); } };
  r.onend = () => { if (DBG.on) try { r.start(); } catch (e) {} };   // Chrome coupe après un silence : on relance tant qu'on n'a pas touché « Arrêter »
  try { r.start(); } catch (e) {}
}
function dbgStop() {
  if (DBG.live) DBG.txt = (DBG.txt + ' ' + DBG.live).trim();
  dbgHalt(); $('dbg-fab') && $('dbg-fab').classList.remove('on'); dbgReview();
}
// après « Arrêter » : le texte (modifiable), le contexte, l'option agent, Annuler · Recommencer · Envoyer
function dbgReview(msg) {
  const c = dbgCtx();
  dbgPanel(`<div class="dbg-h">${mediSVG('contente', {size: 34})}<b>${msg ? esc(msg) : 'Je l’envoie ?'}</b></div>
    <textarea id="dbg-t" rows="4" placeholder="Ce que tu as remarqué">${esc(DBG.txt)}</textarea>
    <div class="dbg-ctx">${esc(c.where)}</div>
    <button type="button" class="dbg-now${DBG.now ? ' on' : ''}" role="switch" aria-checked="${DBG.now}" onclick="DBG.now=!DBG.now;this.classList.toggle('on',DBG.now);this.setAttribute('aria-checked',DBG.now)"><i></i>Faire passer un agent tout de suite</button>
    <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgClose()">Annuler</button><button type="button" class="dbg-b" onclick="dbgStart()">Recommencer</button><button type="button" class="dbg-b or" onclick="dbgSend()">Envoyer</button></div>
    <button type="button" class="dbg-link" onclick="dbgList()">Mes retours${dbgOut().length ? ` · ${dbgOut().length} en attente d’envoi` : ''}</button>`);
}
function dbgCtx() {
  const s = typeof cur !== 'undefined' && cur && cur.title ? cur : null;
  const open = [...document.querySelectorAll('.dp-ov:not(.off),#fp-pop,#ft,#cma,#fp-cam,.modal.on,.sheet-modal.on')].map(e => e.id || e.className.split(' ')[0]).filter(Boolean);
  const where = `Écran : ${curView}${s && curView === 'sheet' ? ` · fiche « ${s.title} »` : ''}${open.length ? ' · ouvert : ' + open.join(', ') : ''}`;
  return {where, s, open};
}
function dbgBody(txt, c) {
  const L = [];
  L.push('## Ce que Lucas a dit', '', txt || '(vide)', '', '## Contexte (automatique)', '');
  L.push(`- ${c.where}`);
  if (c.s) L.push(`- Fiche : « ${c.s.title} » (id ${c.s.id}${typeof svPart !== 'undefined' && svPart != null ? `, partie ${svPart}` : ''}, ${(c.s.parts || []).length} partie(s))`);
  L.push(`- Derniers écrans : ${DBG.nav.join(' → ') || '—'}`);
  L.push(`- Appareil : ${innerWidth}×${innerHeight}, ${navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 140)}`);
  L.push(`- Adresse : ${location.pathname}${location.search} · ${new Date().toLocaleString('fr-FR')}`);
  L.push('', '## Dernières erreurs', '', DBG.err.length ? DBG.err.map(e => '- `' + e.replace(/`/g, "'") + '`').join('\n') : '- aucune');
  return L.join('\n');
}

/* ── envoyer ── */
async function dbgSend() {
  const t = ($('dbg-t') && $('dbg-t').value || '').trim(); if (!t) { toast('Dis ou écris quelque chose d’abord', true); return; }
  DBG.txt = t;
  if (!dbgTok()) { dbgKey(); return; }
  const c = dbgCtx(), it = {title: 'Retour : ' + t.replace(/\s+/g, ' ').slice(0, 70) + (t.length > 70 ? '…' : ''), body: dbgBody(t, c), labels: ['retour', ...(DBG.now ? ['maintenant'] : [])]};
  // 02/12 (Lucas : « on ne voit pas si ça part ») : le panneau reste ouvert et dit où en est l'envoi
  dbgHalt(); $('dbg-fab') && $('dbg-fab').classList.remove('on');
  dbgPanel(`<div class="dbg-h">${mediSVG('curieuse', {size: 34, anim: 'blink'})}<b>J’envoie…</b><span class="dbg-dot"></span></div><p class="dbg-small">${esc(it.title.replace(/^Retour : /, ''))}</p>`);
  const n = await dbgPost(it);
  if (n) {
    DBG.txt = '';
    dbgPanel(`<div class="dbg-h">${mediSVG('contente', {size: 34})}<b>C’est arrivé : note n° ${n}, à ${new Date().toTimeString().slice(0, 5)}.</b></div>
      <p class="dbg-small">${DBG.now ? 'Un agent va passer dessus.' : 'Elle attend dans « Mes retours ».'}</p>
      <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgList()">Mes retours</button><button type="button" class="dbg-b or" onclick="dbgClose()">Fermer</button></div>`);
  } else {
    const o = dbgOut(); o.push(it); dbgOutSet(o); dbgFab();
    dbgPanel(`<div class="dbg-h">${mediSVG('concentree', {size: 34})}<b>Pas parti : je le garde et je réessaie dès que le réseau revient.</b></div>
      <p class="dbg-small">${o.length} retour(s) en attente d’envoi.</p>
      <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgFlush(true)">Réessayer</button><button type="button" class="dbg-b or" onclick="dbgClose()">Fermer</button></div>`);
  }
}
async function dbgPost(it) {
  try {
    const r = await fetch(`https://api.github.com/repos/${DBG_REPO}/issues`, {method: 'POST', headers: {Authorization: 'Bearer ' + dbgTok(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json'}, body: JSON.stringify(it)});
    if (r.status === 401 || r.status === 403) { toast('La clé GitHub est refusée : remets-en une.', true); try { localStorage.removeItem('gms_dbg_tok'); } catch (e) {} return false; }
    if (!r.ok) return false;
    try { return (await r.json()).number || true; } catch (e) { return true; }
  } catch (e) { return false; }
}
async function dbgFlush(manual) {
  const o = dbgOut(); if (!o.length || !dbgTok() || (!manual && !navigator.onLine)) return;
  const left = []; for (const it of o) if (!(await dbgPost(it))) left.push(it);
  dbgOutSet(left); dbgFab();
  if (o.length > left.length) toast(`${o.length - left.length} retour(s) envoyé(s)`);
  else if (manual) toast('Toujours pas parti : vérifie le réseau.', true);
  if (manual && $('dbg-p')) dbgList();
}
// la pastille sur le bouton micro : combien de retours attendent d'être envoyés
function dbgFab() { const b = $('dbg-fab'); if (!b) return; const k = dbgOut().length; b.dataset.n = k || ''; b.classList.toggle('wait', !!k); }
// la clé GitHub : une seule fois, elle reste sur ce téléphone
function dbgKey() {
  dbgPanel(`<div class="dbg-h">${mediSVG('curieuse', {size: 34})}<b>Il me faut ta clé GitHub (une seule fois)</b></div>
    <ol class="dbg-ol"><li>Ouvre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → nouvelle clé</a>.</li>
      <li>Dépôt : seulement <b>Guitare-Project-Lulu</b>. Autorisation : <b>Issues → Read and write</b>.</li><li>Crée-la, copie-la, colle-la ici.</li></ol>
    <input id="dbg-k" type="password" autocomplete="off" placeholder="github_pat_…" aria-label="Clé GitHub">
    <p class="dbg-small">Elle reste sur ce téléphone et ne sert qu’à créer tes notes.</p>
    <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgReview()">Retour</button><button type="button" class="dbg-b or" onclick="dbgKeySave()">Garder la clé</button></div>`);
}
function dbgKeySave() {
  const k = ($('dbg-k').value || '').trim(); if (k.length < 20) { toast('Cette clé a l’air incomplète', true); return; }
  try { localStorage.setItem('gms_dbg_tok', k); } catch (e) {}
  dbgReview(); setTimeout(() => { const t = $('dbg-t'); if (t) t.value = DBG.txt; dbgSend(); }, 0);
}

/* ── mes retours : l'état de chaque note, la réponse de l'agent ── */
async function dbgList() {
  dbgHalt();
  const p = dbgPanel(`<div class="dbg-h">${mediSVG('contente', {size: 34})}<b>Mes retours</b></div><div class="dbg-ls"><p class="dbg-small">Je regarde…</p></div>
    <div class="dbg-act"><button type="button" class="dbg-b" onclick="dbgClose()">Fermer</button></div>`);
  let l = [];
  try { const r = await fetch(`https://api.github.com/repos/${DBG_REPO}/issues?labels=retour&state=all&per_page=20`, {headers: dbgTok() ? {Authorization: 'Bearer ' + dbgTok()} : {}}); l = r.ok ? await r.json() : []; } catch (e) {}
  const box = p.querySelector('.dbg-ls'); if (!box) return;
  const out = dbgOut().map(it => `<div class="dbg-it"><span class="dbg-st w">à envoyer</span><b>${esc(it.title.replace(/^Retour : /, ''))}</b></div>`).join('');
  const wait = l.filter(i => i.state === 'open' && !i.labels.some(x => x.name === 'maintenant' || x.name === 'en-cours'));
  box.innerHTML = out + (wait.length > 1 ? `<button type="button" class="dbg-go all" onclick="dbgGoAll()">Faire passer un agent sur les ${wait.length} notes</button>` : '') + (l.length ? l.map(i => {
    const lb = i.labels.map(x => x.name), st = i.state === 'closed' ? ['ok', 'traité'] : lb.includes('en-cours') ? ['c', 'en cours'] : lb.includes('maintenant') ? ['n', 'agent demandé'] : ['w', 'personne n’est passé'];
    return `<div class="dbg-row"><button type="button" class="dbg-it" onclick="dbgOne(${i.number},this)"><span class="dbg-st ${st[0]}">${st[1]}</span><b>${esc(i.title.replace(/^Retour : /, ''))}</b><small>arrivé le ${new Date(i.created_at).toLocaleDateString('fr-FR')} à ${new Date(i.created_at).toTimeString().slice(0, 5)} · n° ${i.number}</small></button>${st[0] === 'w' ? `<button type="button" class="dbg-go" data-n="${i.number}" onclick="dbgGo([${i.number}])">Faire passer</button>` : ''}</div>`;
  }).join('') : (out ? '' : '<p class="dbg-small">Rien pour l’instant.</p>'));
  DBG.wait = wait.map(i => i.number);
}
// « Faire passer » : l'étiquette « maintenant » lance l'agent (action GitHub .github/workflows/retours.yml)
async function dbgGo(ns) {
  if (!dbgTok()) { DBG.txt = DBG.txt || ''; dbgKey(); return; }
  let ok = 0;
  for (const n of ns) { try { const r = await fetch(`https://api.github.com/repos/${DBG_REPO}/issues/${n}/labels`, {method: 'POST', headers: {Authorization: 'Bearer ' + dbgTok(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json'}, body: JSON.stringify({labels: ['maintenant']})}); if (r.ok) ok++; } catch (e) {} }
  toast(ok ? 'Un agent arrive. Ça prend quelques minutes.' : 'Pas réussi : vérifie le réseau ou ta clé.', !ok);
  if (ok) dbgList();
}
function dbgGoAll() { if (DBG.wait && DBG.wait.length) dbgGo(DBG.wait); }
async function dbgOne(n, el) {
  if (el.nextElementSibling && el.nextElementSibling.classList.contains('dbg-ans')) { el.nextElementSibling.remove(); return; }
  const a = document.createElement('div'); a.className = 'dbg-ans'; a.textContent = '…'; el.after(a);
  try { const r = await fetch(`https://api.github.com/repos/${DBG_REPO}/issues/${n}/comments`, {headers: dbgTok() ? {Authorization: 'Bearer ' + dbgTok()} : {}}); const c = r.ok ? await r.json() : [];
    const last = c[c.length - 1];
    a.innerHTML = last ? esc(last.body).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>') : 'Pas encore de réponse.';
  } catch (e) { a.textContent = 'Pas de réseau.'; }
}
// le retour du téléphone ferme d'abord le panneau
if (typeof navCloseTop === 'function') { const _nct = navCloseTop; navCloseTop = function () { if ($('dbg-p')) { dbgClose(); return true; } return _nct.apply(this, arguments); }; }

/* ── 02/12 : « ce que l'accordeur entend » (bêta seulement). Les sons de synthèse ne reproduisent pas ce que Lucas
   vit sur son téléphone (cordes aiguës mal comprises) : ce bouton envoie 8 s du micro de l'accordeur, réduites
   (~4 kHz, 8 bits, loi µ : ~43 Ko de texte) + ce que l'accordeur affichait, dans une issue « Accordeur : écoute ».
   Le banc d'essai (hors dépôt) les rejoue. Rien n'est gardé dans l'appli. ── */
function tnCapBtn() {
  if (!fsBeta() || !IS_ADMIN || $('tn-cap')) return;   // 03/12 : pour Lucas seulement (?admin)
  const h = $('tuner-strings'); if (!h) return;
  h.insertAdjacentHTML('afterend', '<button type="button" class="btn btn-ghost btn-sm" id="tn-cap" style="margin-top:14px" onclick="tnCap()">Envoyer 8 s d’écoute (test)</button>');
}
if (typeof renderTunerStrings === 'function') { const _rts = renderTunerStrings; renderTunerStrings = function () { const r = _rts.apply(this, arguments); try { tnCapBtn(); } catch (e) {} return r; }; }
let tnCapOn = false;
async function tnCap() {
  if (tnCapOn) return;
  if (!dbgTok()) { dbgKey(); return; }
  if (!tunerStream) { toast('Le micro n’écoute pas encore.', true); return; }
  tnCapOn = true;
  const b = $('tn-cap'), ac = audio(), sr = ac.sampleRate, R = Math.max(1, Math.round(sr / 4000));
  const src = ac.createMediaStreamSource(tunerStream), sp = ac.createScriptProcessor(4096, 1, 1), mute = ac.createGain();
  mute.gain.value = 0;
  const al = 1 - Math.exp(-2 * Math.PI * 1500 / sr), out = [], seen = [];
  let l1 = 0, l2 = 0, l3 = 0, k = 0;
  sp.onaudioprocess = e => { const x = e.inputBuffer.getChannelData(0); for (let i = 0; i < x.length; i++) { l1 += al * (x[i] - l1); l2 += al * (l1 - l2); l3 += al * (l2 - l3); if (++k === R) { k = 0; out.push(l3); } } };
  src.connect(sp); sp.connect(mute); mute.connect(ac.destination);
  const t0 = performance.now();
  await new Promise(done => { const iv = setInterval(() => {
    const t = (performance.now() - t0) / 1000, n = $('tn-note');
    seen.push(t.toFixed(1) + ' ' + (n ? n.textContent.replace(/\s+/g, ' ').trim() : ''));
    if (b) b.textContent = 'J’écoute, joue comme d’habitude… ' + Math.max(0, Math.ceil(8 - t));
    if (t >= 8 || !tunerStream) { clearInterval(iv); done(); }
  }, 100); });
  try { src.disconnect(); sp.disconnect(); mute.disconnect(); } catch (e) {}
  sp.onaudioprocess = null;
  let pk = 1e-6; for (const v of out) if (Math.abs(v) > pk) pk = Math.abs(v);
  const g = .95 / pk; let bin = '';
  for (const v of out) { const y = Math.max(-1, Math.min(1, v * g)); bin += String.fromCharCode(Math.round(127.5 + 127.5 * Math.sign(y) * Math.log(1 + 255 * Math.abs(y)) / Math.log(256))); }
  const body = ['## Écoute de l’accordeur (automatique)', '',
    `- ${out.length} échantillons à ${(sr / R).toFixed(1)} Hz (micro ${sr} Hz), gain ${g.toFixed(3)}, loi µ 8 bits`,
    `- Mode : ${tn.auto ? 'auto' : 'corde choisie n° ' + tn.target}`,
    `- Appareil : ${navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 140)}`,
    '', '## Ce que l’accordeur affichait', '', '```', seen.filter((s, i) => !i || s.slice(s.indexOf(' ')) !== seen[i - 1].slice(seen[i - 1].indexOf(' '))).join('\n').slice(0, 6000), '```',
    '', '## Son', '', '```', btoa(bin), '```'].join('\n');
  if (b) b.textContent = 'J’envoie…';
  const ok = await dbgPost({title: 'Accordeur : écoute du ' + new Date().toLocaleString('fr-FR'), body});
  toast(ok ? 'Écoute envoyée, merci.' : 'L’envoi n’a pas marché (réseau ?). Réessaie.', !ok);
  if (b) b.textContent = 'Envoyer 8 s d’écoute (test)';
  tnCapOn = false;
}
