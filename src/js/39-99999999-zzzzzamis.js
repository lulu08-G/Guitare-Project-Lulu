/* ═══ Le Hub, les badges « pass de scène », les amis, les profils publics, Privée / Amis / Publique (22/12, choix de Lucas)
   Maquette réelle : https://claude.ai/artifact/JpYYemQguL9LJtUtFkFaRN. Serveur : supabase/migrations/20261222120000_amis.sql.
   Pour tout le monde : l'onglet « Hub » (logo aux deux Médi, prises en rangée, outils dans la ligne du titre) et les badges.
   Pour tout le monde aussi depuis le 22/12 soir (koOn) : pseudo, amis, profils, fiches partagées, signaler, bloquer.
   Une fiche partagée part SANS ses prises. Rien d'inventé : sans serveur ou sans compte, la partie amis explique quoi faire. ═══ */
const KO = {me: LS.get('gms_ko_me', null), amis: LS.get('gms_ko_amis', []), pub: LS.get('gms_ko_pub', {}), q: LS.get('gms_ko_q', {}), t: 0, lien: {}, tm: {}};
const koOn = () => sbOn();   // 22/12 soir (Lucas : « go tout mettre en prod ») : pour tout le monde
const koIn = () => koOn() && !!sbUser();
const koReady = () => koIn() && !!(KO.me && KO.me.pseudo);
async function koRpc(fn, body) { if (!(await sbFresh())) throw Object.assign(new Error('pas connecté'), {status: 401}); return sbFetch('/rest/v1/rpc/' + fn, {method: 'POST', auth: 1, body: body || {}}); }
const koErr = e => { const m = String(e && e.message || ''); toast(/pseudo_pris/.test(m) ? 'Ce pseudo est déjà pris.' : /pseudo_forme/.test(m) ? 'Ce pseudo ne va pas : 3 à 20 lettres, chiffres, points ou tirets bas.' : /trop_de/.test(m) ? 'Tu en as déjà beaucoup. Fais un peu de place d’abord.' : navigator.onLine === false ? 'Pas de réseau. Réessaie plus tard.' : 'Ça n’a pas marché. Réessaie plus tard.', true); };
/* tout ce qui vient d'un autre téléphone est remis en forme avant d'être dessiné */
const koPs = p => /^[a-z0-9._]{3,20}$/.test(p || '') ? p : '';
const koSt = m => { const o = {}; if (m && typeof m === 'object' && !Array.isArray(m)) for (const k of Object.keys(m).slice(0, 30)) { const v = m[k]; if (/^[a-zA-Z0-9_]{1,16}$/.test(k) && (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && /^[#a-zA-Z0-9_.-]{0,24}$/.test(v)))) o[k] = v; }
  if (!/^#[0-9a-fA-F]{3,8}$/.test(o.col || '')) o.col = '#ff8a2a'; if (o.col2 != null && !/^#[0-9a-fA-F]{3,8}$/.test(o.col2)) delete o.col2; return o; };
const koBClean = a => (Array.isArray(a) ? a : []).map(b => { const K = b && KO_BK.find(x => x.k === b.k); return K && K.ns.includes(+b.n) ? {k: K.k, n: +b.n, t: K.ns.indexOf(+b.n)} : null; }).filter(Boolean).slice(0, 40);
const koFC = f => f && typeof f === 'object' ? {id: txtCut(f.id, 200), titre: txtCut(f.titre, 200), artiste: txtCut(f.artiste, 200), vis: f.vis === 'ami' ? 'ami' : 'pub', ch: (Array.isArray(f.accords) ? f.accords : []).map(c => txtCut(c, 12)).filter(Boolean).slice(0, 12)} : null;
const koU = c => ({n: koPs(c && c.pseudo), st: koSt(c && c.medi), bio: txtCut(c && c.bio, 120), lien: ['moi', 'ami', 'envoyee', 'recue'].includes(c && c.lien) ? c.lien : '', nf: +(c && c.nf) || 0, na: +(c && c.na) || 0, der: koFC(c && c.der), badges: koBClean(c && c.badges)});
const koQ = n => koPs(n);
const koPl = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const koSave = () => { LS.set('gms_ko_me', KO.me); LS.set('gms_ko_amis', KO.amis); LS.set('gms_ko_pub', KO.pub); LS.set('gms_ko_q', KO.q); };
const koFr = () => KO.amis.map(koU).filter(u => u.n && u.lien === 'ami');
const koInc = () => KO.amis.map(koU).filter(u => u.n && u.lien === 'recue');

const KO_IC = {ok: '<path d="M5 12l4 4 10-10"/>', dots: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>', eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', flag: '<path d="M6 21V4h11l-2 4 2 4H6"/>', block: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>', globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', ami: `<g transform="translate(1.5 7) scale(.052)" stroke-width="36"><path d="${MEDI_BODY}"/></g><g transform="translate(10.5 3.5) scale(.062)" stroke-width="31"><path d="${MEDI_BODY}" fill="var(--ko-bg,var(--bg))"/></g>`};
const koIc = (n, z = 18) => `<svg class="ds-i" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${KO_IC[n]}</svg>`;
const KO_MD = `<svg class="ko-md" width="20" height="22" viewBox="0 0 200 220" aria-hidden="true"><g transform="rotate(-14 100 110)"><path d="${MEDI_BODY}" fill="currentColor"/><path d="M66 92 Q80 78 94 92M120 92 Q134 78 148 92" stroke="var(--gold)" stroke-width="15" fill="none" stroke-linecap="round"/></g></svg>`;
const KO_BK = [
  {k: 'jours', c: '#ff8a2a', nm: 'jours joués', lab: n => n + ' j', ns: [7, 30, 100, 365], ic: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.6 3.5-9.3 2 1.2 3.2 3 3.5 5 .9-.8 1.5-2 1.6-3.3 2.4 1.8 4.4 4.6 4.4 7.6 0 3.6-2.6 6.2-6.5 6.2z"/>'},
  {k: 'fiches', c: '#8fe0c0', nm: 'fiches', lab: n => '' + n, ns: [5, 10, 25, 50], ic: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M10 12h5M10 15.5h5"/>'},
  {k: 'prises', c: '#b9a7ff', nm: 'prises', lab: n => '' + n, ns: [5, 20, 50, 100], ic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v3.5"/>'},
  {k: 'accords', c: '#f6f1ea', nm: 'accords', lab: n => '' + n, ns: [10, 25, 50], ic: '<path d="M6.5 5h11M6.5 5v15M12 5v15M17.5 5v15M6.5 10h11M6.5 15h11"/><circle cx="12" cy="7.5" r="1.5" fill="currentColor"/>'},
  {k: 'partages', c: '#8ec5ff', nm: 'partages', lab: n => '' + n, ns: [1, 10, 50], ic: '<path d="M12 14V4M8 7.500l4-4 4 4M5 12v7.500h14V12"/>'}
];
const KO_INK = '#121014', koBNm = (K, n) => n > 1 ? K.nm : K.nm.replace(/s( |$)/g, '$1');
function koBdg(b, z = 56) {   // le pass de scène (style 11), sans fond
  const K = KO_BK.find(x => x.k === b.k), c = K.c, W = K.nm.split(' ')[0].toUpperCase(), num = '' + b.n;
  return `<svg class="ko-bdg" width="${z}" height="${z}" viewBox="0 0 64 64" role="img" aria-label="${b.n} ${koBNm(K, b.n)}"><path d="M22 1l10 14 10-14" fill="none" stroke="#f6f1ea" stroke-opacity=".7" stroke-width="3" stroke-linejoin="round"/><g transform="rotate(-5 32 36)"><rect x="14" y="13" width="36" height="48" rx="6" fill="${c}" stroke="${KO_INK}" stroke-width="2"/><rect x="25" y="17.5" width="14" height="4" rx="2" fill="${KO_INK}"/><path d="M14 48h36v7a6 6 0 01-6 6H20a6 6 0 01-6-6z" fill="${KO_INK}" fill-opacity=".9"/><text x="32" y="43" text-anchor="middle" font-size="${num.length > 2 ? 15 : 20}" fill="${KO_INK}" style="font-family:var(--display);font-weight:800">${num}</text><text x="32" y="56.5" text-anchor="middle" font-size="5" fill="${c}" letter-spacing=".8" style="font-family:var(--sans);font-weight:800">${W}</text></g></svg>`;
}

/* ── les badges : que des choses comptées pour de vrai sur ce téléphone ── */
const koCount = () => { let d = 0, p = 0; try { d = (dfSt().days || []).length; } catch (e) {} try { p = cofAll().length; } catch (e) {}
  const S = sheets.filter(s => !s._ko); return {jours: d, fiches: S.length, prises: p, accords: new Set(S.flatMap(s => dvvChords(s))).size, partages: +LS.get('gms_npart', 0) || 0}; };
function koBMine() { const c = koCount(), out = []; KO_BK.forEach(K => K.ns.forEach((v, t) => { if (c[K.k] >= v) out.push({k: K.k, n: v, t}); })); return out.sort((a, b) => b.t - a.t); }
const koBKey = b => b.k + ':' + b.n;
function koBShown(l) {   // les 5 montrés : ceux choisis, sinon le plus haut de chaque famille
  const pick = LS.get('gms_ko_show', null);
  if (Array.isArray(pick)) { const s = l.filter(b => pick.includes(koBKey(b))); if (s.length) return s.slice(0, 5); }
  const seen = new Set(), best = l.filter(b => !seen.has(b.k) && seen.add(b.k)); return best.concat(l.filter(b => !best.includes(b))).slice(0, 5);
}
function koBStrip(l, top, who) {
  const more = l.length - top.length;
  if (!l.length) return who === '@me' ? `<button type="button" class="pf-bdg ko-b0" onclick="koBAll('@me')"><small>Tes badges arriveront ici.</small></button>` : '';
  return `<button type="button" class="pf-bdg stick ko-b1" onclick="koBAll('${who}')" aria-label="${who === '@me' ? 'Mes badges' : 'Ses badges'}">${top.map((b, i) => `<span style="transform:rotate(${[-8, 5, -3, 7, -5][i]}deg)">${koBdg(b, 52)}</span>`).join('')}${more > 0 ? `<i>+${more}</i>` : ''}</button>`;
}
function koBAll(who) {
  const mine = who === '@me', l = mine ? koBMine() : (KO.cur && KO.cur.n === who ? KO.cur.badges : []), sh = mine ? koBShown(l).map(koBKey) : [], c = mine ? koCount() : null;
  const next = mine ? KO_BK.map(K => { const n = K.ns.find(v => c[K.k] < v); return n ? `<div class="ko-nx"><span>${koBdg({k: K.k, n}, 34)}</span><span><b>${n} ${koBNm(K, n)}</b><i><u style="width:${Math.round(c[K.k] / n * 100)}%"></u></i></span><small>${c[K.k]} sur ${n}</small></div>` : ''; }).join('') : '';
  dpOpen('ko-bdgs', `<h2 class="ko-t2">${mine ? 'Mes badges' : 'Ses badges'}${l.length ? ' · ' + l.length : ''}</h2>${mine && l.length ? '<p class="ko-bh">Touche un badge pour le montrer sur ton profil. Cinq au plus.</p>' : ''}
    <div class="ko-bg">${l.map(b => { const K = KO_BK.find(x => x.k === b.k), on = mine && sh.includes(koBKey(b)); return `<${mine ? 'button type="button"' : 'div'} class="ko-bc${on ? ' on' : ''}" ${mine ? `onclick="koBTog('${koBKey(b)}')" aria-pressed="${on}"` : ''}>${koBdg(b, 60)}<small>${b.n} ${koBNm(K, b.n)}</small>${mine ? `<em>${on ? 'Montré' : 'Montrer'}</em>` : ''}</${mine ? 'button' : 'div'}>`; }).join('')}</div>
    ${mine ? `<h3 class="ko-h">Les prochains</h3>${next || '<p class="pf-empty">Tu les as tous.</p>'}` : ''}`, 'ko-sheet ko-bsh');
}
function koBTog(key) { const l = koBMine(); let sh = koBShown(l).map(koBKey);
  if (sh.includes(key)) sh = sh.filter(k => k !== key); else { if (sh.length >= 5) { toast('Cinq badges au plus. Retires-en un d’abord.', true); return; } sh.push(key); }
  LS.set('gms_ko_show', sh); koBAll('@me'); try { if (curView === 'plus') renderPlus(); } catch (e) {} koProfSync(); }

/* ── le serveur : mon profil, mes amis ── */
const koMyBio = () => txtCut(pfGet().bio || '', 120);
const koMyBadges = () => koBShown(koBMine()).map(b => ({k: b.k, n: b.n}));
async function koProfSync(force) {   // ma carte chez nous suit ce téléphone (phrase, Médi, badges montrés)
  if (!koReady()) return; const b = {p_pseudo: null, p_bio: koMyBio(), p_medi: koSt(mpMe()), p_badges: koMyBadges()}, h = JSON.stringify(b);
  if (!force && LS.get('gms_ko_ph', '') === h) return;
  try { await koRpc('profil_enregistrer', b); LS.set('gms_ko_ph', h); } catch (e) {}
}
async function koLoad(force) {
  if (!koIn() || KO.busy || (!force && Date.now() - KO.t < 30e3)) return; KO.busy = true;
  try {
    if (!KO.me || force === 2) { const me = await koRpc('profil_moi'); if (me && koPs(me.pseudo)) { KO.me = {pseudo: me.pseudo}; const P = pfGet(); if (P.n !== me.pseudo) { P.n = me.pseudo; LS.set('gms_prof', P); }
      const on = {}, nj = {}; (Array.isArray(me.fiches) ? me.fiches : []).forEach(f => { on[f.id] = f.vis; if (+f.nj > 0) nj[f.id] = +f.nj; }); KO.pub = on; KO.nj = nj; } else KO.me = null; }
    if (KO.me) { const l = await koRpc('amis_liste'); KO.amis = Array.isArray(l) ? l : []; KO.t = Date.now(); KO.lien = {}; koProfSync(); koFlush(); }
    koSave();
  } catch (e) { if (e && e.status === 404) KO.off = true; }
  KO.busy = false; koPaint();
}
function koPaint() { try { koKFill(); koListFill(); if (curView === 'plus') koMine(); } catch (e) {} }

/* ── le pseudo : choisi une fois, avec les règles du partage ── */
function koRules() { dpOpen('ko-rules', `<h2 class="ko-t2">Les règles du partage</h2><div class="ko-rl"><p><b>Tes fiches à toi.</b> Partage ce que tu as écrit : tes accords, ton rythme, tes notes.</p><p><b>Pas de paroles de chansons.</b> Elles appartiennent à leurs auteurs.</p><p><b>Du respect.</b> Rien d’insultant, de haineux ou de choquant, ni dans un pseudo ni dans une fiche.</p><p><b>Pas de faux compte.</b> On ne se fait pas passer pour quelqu’un d’autre.</p><p><b>Tu gardes la main.</b> Une fiche repasse en privé quand tu veux, et tout part si tu supprimes ton compte.</p><p>Une fiche ou un profil signalé peut être retiré. Chaque profil a « Signaler » et « Bloquer » derrière ses trois points.</p></div>`, 'ko-sheet'); }
function koNeed(then) {   // avant tout geste d'ami : un compte, puis un pseudo
  if (!koOn()) return false;
  if (!koIn()) { KO.then = then; dpOpen('ko-log', `<div class="ko-say">${mediSVG('content', {size: 44})}<p>Pour retrouver tes amis, il te faut un compte. C’est le même qui garde ton carnet.</p></div>${sbBtnsHTML('amis', 'koLogged')}`, 'ko-sheet'); return false; }
  if (!KO.me) { koPseudoAsk(then); return false; }
  return true;
}
function koLogged() { const o = $('ko-log'); if (o) dpClose(o); const t = KO.then; KO.then = null; koLoad(2).then(() => { if (koIn() && !KO.me) koPseudoAsk(t); else if (t) t(); }); }
function koPseudoAsk(then) { KO.then = then || null;
  dpOpen('ko-ps', `<div class="ko-say">${mediSVG('content', {size: 44})}<p>Choisis ton pseudo. C’est le nom que verront les autres guitaristes.</p></div>
    <label class="ko-q ko-psf"><span>@</span><input type="text" id="ko-psi" maxlength="20" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ton_pseudo" oninput="koPsIn(this)" onkeydown="if(event.key==='Enter')koPsGo()"></label>
    <p class="ko-bh" id="ko-psh">3 à 20 lettres, chiffres, points ou tirets bas.</p>
    <button type="button" class="mp-btn" id="ko-psb" onclick="koPsGo()" disabled>Garder</button>
    <p class="ko-tn">En gardant ce pseudo, tu acceptes <button type="button" class="ko-lk" onclick="koRules()">les règles du partage</button>.</p>`, 'ko-sheet');
  setTimeout(() => { const i = $('ko-psi'); if (i) i.focus(); }, 350); }
function koPsIn(i) { const v = i.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '_').replace(/[^a-z0-9._]/g, ''); if (v !== i.value) i.value = v; const b = $('ko-psb'); if (b) b.disabled = !koPs(v); }
async function koPsGo() { const i = $('ko-psi'), b = $('ko-psb'), v = i && i.value; if (!koPs(v) || !b || b.disabled) return; b.disabled = true;
  try { const r = await koRpc('profil_enregistrer', {p_pseudo: v, p_bio: koMyBio(), p_medi: koSt(mpMe()), p_badges: koMyBadges()});
    KO.me = {pseudo: koPs(r && r.pseudo) || v}; const P = pfGet(); P.n = KO.me.pseudo; LS.set('gms_prof', P); koSave(); mes('pseudo_choisi');
    dpClose($('ko-ps')); toast('C’est noté, ' + KO.me.pseudo + '.'); const t = KO.then; KO.then = null; KO.t = 0; koLoad(1); try { if (curView === 'plus') renderPlus(); } catch (e) {} if (t) t();
  } catch (e) { b.disabled = false; koErr(e); } }

/* ── le bouton Ajouter / Demande envoyée / Accepter / Ami ── */
const koLien = u => KO.lien[u.n] != null ? KO.lien[u.n] : u.lien;
function koBtn(u, small) {
  const s = koLien(u); if (s === 'moi') return '';
  const lab = s === 'ami' ? koIc('ok', 16) + 'Ami' : s === 'envoyee' ? koIc('clock', 15) + (small ? 'Envoyée' : 'Demande envoyée') : s === 'recue' ? koIc('ok', 16) + 'Accepter' : KO_MD + (small ? 'Ajouter' : 'Ajouter en ami');
  return `<button type="button" class="ko-btn ${s === 'ami' ? 'fr' : s === 'envoyee' ? 'rq' : s === 'recue' ? 'acc' : 'add'}${small ? ' sm' : ''}" data-ko="${u.n}" data-l="${s}" aria-pressed="${s === 'ami'}">${lab}</button>`;
}
async function koTap(n, s) {
  if (!koNeed(() => koTap(n, s))) return;
  if (s === 'ami') { dpOpen('ko-rm', `<div class="ko-say">${mediSVG('neutre', {size: 44})}<p>Retirer ${n} de tes amis ? Vous ne verrez plus vos fiches réservées aux amis.</p></div><div class="ko-two"><button type="button" class="mp-btn dk" onclick="dpClose($('ko-rm'))">Garder</button><button type="button" class="mp-btn" onclick="dpClose($('ko-rm'));koDo('${n}','ami_retirer')">Retirer</button></div>`, 'ko-sheet'); return; }
  koDo(n, s === 'envoyee' ? 'ami_retirer' : s === 'recue' ? 'ami_repondre' : 'ami_demander', s === 'recue' ? {p_oui: true} : null);
}
async function koDo(n, fn, more) {
  try { const r = await koRpc(fn, Object.assign({p_pseudo: n}, more || {})); KO.lien[n] = typeof r === 'string' ? r : '';
    if (fn === 'ami_demander') mes('ami_demande'); if (KO.lien[n] === 'ami') { mes('ami_accepte'); toast(n + ' et toi, vous êtes amis.'); son('pret'); } else if (fn === 'ami_demander' && KO.lien[n] === 'envoyee') toast('Demande envoyée à ' + n + '.');
    koSync(); KO.t = 0; koLoad(1); if (KO.cur && KO.cur.n === n && $('ko-prof')) koProf(n);
  } catch (e) { koErr(e); } }
function koSync() { document.querySelectorAll('[data-ko]').forEach(b => { const n = b.dataset.ko, t = document.createElement('div'); t.innerHTML = koBtn({n, lien: b.dataset.l}, b.classList.contains('sm')); if (t.firstChild) b.replaceWith(t.firstChild); }); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ko]'); if (b) { e.stopPropagation(); e.preventDefault(); koTap(b.dataset.ko, KO.lien[b.dataset.ko] != null ? KO.lien[b.dataset.ko] : b.dataset.l); } }, true);
async function koAns(n, ok) { try { const r = await koRpc('ami_repondre', {p_pseudo: n, p_oui: !!ok}); KO.lien[n] = typeof r === 'string' ? r : ''; if (ok && r === 'ami') { mes('ami_accepte'); toast(n + ' et toi, vous êtes amis.'); son('pret'); } KO.amis = KO.amis.filter(c => ok || c.pseudo !== n); KO.t = 0; koPaint(); koLoad(1); } catch (e) { koErr(e); } }

/* ── le profil d'un guitariste ── */
const koStats = u => `${koPl(u.nf, 'fiche')}\n${koPl(u.na, 'ami')}`;
const koFi = (n, f, right) => `<button type="button" class="ko-fi" onclick="koFiche('${n}',${koReg(f.id)})">${dsPoch(f.titre, 56, 12)}<span><b>${esc(f.titre || 'Sans titre')}</b><small>${esc(f.artiste || '')}</small><span class="dvv-cns">${f.ch.slice(0, 5).map(c => `<span>${esc(c)}</span>`).join('')}</span></span>${right || ''}</button>`;
const KO_REG = []; const koReg = id => { KO_REG.push(id); if (KO_REG.length > 400) KO_REG.splice(0, 200, ...new Array(200)); return KO_REG.length - 1; };
function koVide(k) {   // Médi passe la tête derrière un carnet : ouvert et vide, ou fermé par un ruban
  const medi = `<g class="ko-vm"><g transform="translate(74 6) rotate(14) scale(.3)"><path d="${MEDI_BODY}" fill="var(--gold)"/><g class="ko-ve"><ellipse cx="74" cy="92" rx="9" ry="13" fill="#121014"/><ellipse cx="122" cy="92" rx="9" ry="13" fill="#121014"/></g></g></g>`;
  const L = 'fill="none" stroke="var(--cream)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  if (k === 'rien') return `<svg class="ko-vi" width="190" height="124" viewBox="0 0 190 124" aria-hidden="true">${medi}<path d="M95 52c-16-9-40-10-62-4v64c22-6 46-5 62 4 16-9 40-10 62-4V48c-22-6-46-5-62 4z" fill="var(--bg)" ${L.replace('fill="none" ', '')}/><path d="M95 52v64" ${L}/><g ${L} stroke-opacity=".28" stroke-dasharray="1 7"><path d="M45 66c13-2.500 27-2 39 2M45 80c13-2.500 27-2 39 2M45 94c13-2.500 27-2 39 2M106 68c12-4 26-4.500 39-2M106 82c12-4 26-4.500 39-2M106 96c12-4 26-4.500 39-2"/></g></svg>`.replace(/\.500/g, '.5');
  return `<svg class="ko-vi" width="190" height="124" viewBox="0 0 190 124" aria-hidden="true">${medi}<rect x="52" y="44" width="86" height="72" rx="9" fill="var(--bg)" ${L.replace('fill="none" ', '')}/><path d="M66 44v72" ${L} stroke-opacity=".35"/><path d="M52 80h86" stroke="var(--gold)" stroke-width="7"/><rect x="88" y="70" width="22" height="20" rx="5" fill="var(--bg)" stroke="var(--gold)" stroke-width="2.4"/><path d="M93 70v-4a6 6 0 0112 0v4" fill="none" stroke="var(--gold)" stroke-width="2.4"/></svg>`;
}
async function koProf(n) {
  n = koPs(n); if (!n) return; if (!koNeed(() => koProf(n))) return;
  if (KO.me && n === KO.me.pseudo) return koPubOpen();
  { const o0 = $('ko-prof'); if (!o0 || !o0.classList.contains('on')) dpOpen('ko-prof', `<div class="ko-wait">${mediSVG('neutre', {size: 56, anim: 1})}</div>`, 'mp-full ko-prof'); }
  let r; try { r = await koRpc('profil_voir', {p_pseudo: n}); } catch (e) { const o = $('ko-prof'); if (o) dpClose(o); return koErr(e); }
  if (!$('ko-prof')) return;
  if (!r) { $('ko-prof').querySelector('.dp-b').innerHTML = `<div class="ko-vide">${koVide('rien')}<div class="ko-say ko-sayc">${mediSVG('neutre', {size: 40})}<p>Ce profil n’existe pas, ou plus.</p></div></div>`; return; }
  const u = koU(r), isF = u.lien === 'ami', sh = (Array.isArray(r.fiches) ? r.fiches : []).map(koFC).filter(Boolean), hid = +r.cachees || 0, top = u.badges.slice(0, 5); KO.cur = u; KO.lien[n] = u.lien; mes('profil_vu');
  const head = `<section class="pf-cover p1 ko-cv" style="--tint:${u.st.col}"><button type="button" class="pf-gear ko-more" onclick="koMore('${n}','')" aria-label="Signaler ou bloquer">${koIc('dots', 20)}</button>
    <div class="pf-ch"><span class="pf-medi">${mpSVG(u.st, 104, {anim: 1})}</span><div class="pf-id"><h2 class="pf-nm">${esc(u.n)}</h2><p class="ko-bio">${esc(u.bio)}</p><div class="ko-sl"><small class="pf-st">${koStats(u)}</small><span class="ko-ci">${koBtn(u, true)}</span></div></div></div>
    ${sh.length ? koBStrip(u.badges, top, n) : ''}</section>`;
  const body = sh.length ? `<h3 class="ko-h${top.length ? ' ko-hp' : ''}">Ses fiches · ${sh.length}</h3><div class="ko-fl">${sh.map(f => koFi(n, f, f.vis === 'ami' ? `<i class="ko-tg">${koIc('ami', 14)}Amis</i>` : '')).join('')}</div>${hid ? `<p class="ko-hid">${koIc('ami', 16)}${hid > 1 ? hid + ' autres fiches, pour ses amis.' : 'Une autre fiche, pour ses amis.'}</p>` : ''}`
    : `<div class="ko-vide">${koVide(hid ? 'amis' : 'rien')}<div class="ko-say ko-sayc">${mediSVG('neutre', {size: 40})}<p>${hid ? `${esc(u.n)} garde ses fiches pour ses amis. Deviens son ami pour les voir.` : `${esc(u.n)} n’a encore rien partagé. Ses fiches arriveront ici.`}</p></div></div>`;
  $('ko-prof').querySelector('.dp-b').innerHTML = head + body;
}
function koMore(n, fid) {
  dpOpen('ko-more', `<h2 class="ko-t2">${esc(n)}</h2><button type="button" class="ko-row" onclick="dpClose($('ko-more'));koSig('${n}',${fid === '' ? -1 : fid})">${koIc('flag')}<span><b>${fid === '' ? 'Signaler ce profil' : 'Signaler cette fiche'}</b><small>Un contenu qui ne va pas, un faux compte</small></span></button><button type="button" class="ko-row" onclick="dpClose($('ko-more'));koBlock('${n}',1)">${koIc('block')}<span><b>Bloquer</b><small>Vous ne vous verrez plus</small></span></button>`, 'ko-sheet');
}
function koSig(n, fi) { const R = [['droits', 'Ce n’est pas à cette personne', 'Une fiche copiée, des paroles, quelque chose qui t’appartient'], ['contenu', 'Un contenu choquant', 'Insultes, haine, images ou mots qui n’ont rien à faire ici'], ['personne', 'Un faux compte', 'Il se fait passer pour quelqu’un, ou il embête les gens'], ['autre', 'Autre chose', 'Dis-le-nous, on regarde']];
  dpOpen('ko-sig', `<h2 class="ko-t2">Qu’est-ce qui ne va pas ?</h2>${R.map(r => `<button type="button" class="ko-row" onclick="koSigGo('${n}',${fi},'${r[0]}')"><span><b>${r[1]}</b><small>${r[2]}</small></span>${dsIc('rt', 14)}</button>`).join('')}`, 'ko-sheet'); }
async function koSigGo(n, fi, r) { dpClose($('ko-sig')); try { await koRpc('signaler', {p_pseudo: n, p_fiche: fi >= 0 ? KO_REG[fi] || '' : '', p_raison: r, p_detail: ''}); mes('signalement', r); koHide(n, fi >= 0 ? KO_REG[fi] : ''); toast(fi >= 0 ? 'Merci. Tu ne la verras plus, et on regarde ça.' : 'Merci. On regarde ça, et on retire si besoin.'); } catch (e) { koErr(e); } }
async function koBlock(n, on) { try { await koRpc('bloquer', {p_pseudo: n, p_oui: !!on}); if (on) { mes('blocage'); ['ko-fiche', 'ko-prof'].forEach(id => { const o = $(id); if (o) dpClose(o); }); toast(n + ' et toi, vous ne vous verrez plus.'); } else { toast(n + ' est débloqué.'); koBlocked(); } KO.t = 0; koLoad(1); } catch (e) { koErr(e); } }
async function koBlocked() { let l = []; try { l = await koRpc('blocages_liste'); } catch (e) { return koErr(e); } l = (Array.isArray(l) ? l : []).map(koPs).filter(Boolean);
  dpOpen('ko-blk', `<h2 class="ko-t2">Personnes bloquées</h2>${l.length ? l.map(n => `<div class="ko-u"><span class="ko-ut"><b>${n}</b></span><button type="button" class="ko-btn fr sm" onclick="koBlock('${n}',0)">Débloquer</button></div>`).join('') : '<p class="pf-empty">Personne.</p>'}`, 'ko-sheet'); }

/* ── la fiche de quelqu'un s'ouvre dans la même vue de lecture que les miennes : koFiche, dans 39-99999999-zzzzzzprises.js ── */
// « Ajouter à mon carnet » prend toute la fiche, sans question (Lucas, 29/12) : accords, flèches, calage, notes, et entre amis son rythme enregistré.
// rec.de : ce rythme est à lui, il ne compte pas dans mes défis et ne repart jamais avec ma fiche. Ses autres prises restent chez lui.
async function koAdd() { const src = KO.sheet, b = $('ko-add'); if (!src || (b && b.disabled)) return; const g = cur && cur._ko === KO.from ? (cur.parts || []).map(p => p.rec) : [], de = koPs(KO.from);
  const s = sheetClean(src), now = Date.now(), ids = []; let rate = 0; s.id = uid(); s.createdAt = now; s.updatedAt = now; s.media = []; delete s.stu; delete s._ph; s.de = de;
  if (b) { b.disabled = true; if (g.some(Boolean)) b.innerHTML = DVV_CARNET + 'Je la prends…'; }
  for (let i = 0; i < s.parts.length; i++) { const p = s.parts[i], t = g[i]; delete p.rec; delete p.recAlt;
    if (t && String(t.mediaId || '').startsWith('ko:')) { const id = uid(), f = await DB.get('media', t.mediaId).catch(() => null); if (f && f.blob && await mediaPut({id, blob: f.blob, type: f.blob.type})) { ids.push(id); p.rec = {mediaId: id, start: t.start, end: t.end, dur: t.dur, at: t.at, de}; } else rate++; }
    if (p.cal && p.cal.k === 'snd' && !p.rec) delete p.cal; }
  const lost = () => ids.forEach(id => DB.del('media', id)), back = () => { const b2 = $('ko-add'); if (b2) { b2.disabled = false; b2.innerHTML = DVV_CARNET + 'Ajouter à mon carnet'; } };
  sheets.push(s); try { await DB.put('sheets', s); } catch (e) { sheets = sheets.filter(z => z.id !== s.id); lost(); back(); toast('Pas encore ajoutée : ton téléphone est plein. Fais un peu de place, puis réessaie.', true); return; }
  mes('fiche_ajoutee', 'ami', sheets.length); if (b) b.innerHTML = DVV_OK + 'Dans ton carnet';
  toast(rate ? 'Elle est dans ton carnet, mais son rythme enregistré n’est pas venu.' : 'Elle est dans ton carnet. Change ce que tu veux, la sienne ne bouge pas.', false, async () => { sheets = sheets.filter(z => z.id !== s.id); await DB.del('sheets', s.id); lost(); back(); }); }

/* ── Privée / Amis / Publique : la pastille sous le titre de la fiche (elle ouvre trois lignes expliquées) ── */
const KO_V = {prv: ['lock', 'Privée', 'Dans ton carnet seulement'], ami: ['ami', 'Amis', 'Tes amis la voient sur ton profil'], pub: ['globe', 'Publique', 'Tout le monde, et dans Découvrir']};
const koVisOf = s => s && (s.vis === 'ami' || s.vis === 'pub') ? s.vis : 'prv';
const koVis = id => koVisOf(sheets.find(s => s.id === id));
const koPP = id => { const v = koVis(id), V = KO_V[v]; return `<button type="button" class="ko-pp ${v}" data-kv="${id}" aria-label="${V[1]} : toucher pour changer"><span class="k">${koIc(V[0], 15)}</span>${V[1]}<svg class="ds-i ko-ch" width="11" height="11" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`; };
function koVisAsk(id) { if (!koNeed(() => koVisAsk(id))) return; const v = koVis(id);
  dpOpen('ko-vis', `<h2 class="ko-t2">Qui voit cette fiche ?</h2>${Object.keys(KO_V).map(k => `<button type="button" class="ko-row ko-vr${k === v ? ' on' : ''}" onclick="dpClose($('ko-vis'));koVisSet('${id}','${k}')"><span class="k">${koIc(KO_V[k][0], 18)}</span><span><b>${KO_V[k][1]}</b><small>${KO_V[k][2]}</small></span>${k === v ? koIc('ok', 18) : ''}</button>`).join('')}<p class="ko-tn">Tes prises ne partent pas avec elle.</p>`, 'ko-sheet'); }
async function koVisSet(id, v) { const s = sheets.find(x => x.id === id); if (!s || koVisOf(s) === v) return;
  if (v === 'prv') delete s.vis; else s.vis = v; s.updatedAt = Date.now(); await DB.put('sheets', s); mes('fiche_vis', v);
  document.querySelectorAll('[data-kv="' + id + '"]').forEach(x => { const t = document.createElement('div'); t.innerHTML = koPP(id); x.replaceWith(t.firstChild); }); if ($('ko-pub')) koPubFill();
  toast(v === 'pub' ? 'Tout le monde peut la voir, sans tes prises.' : v === 'ami' ? 'Tes amis la voient sur ton profil.' : 'Elle est de nouveau privée.'); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kv]'); if (!b) return; e.stopPropagation(); e.preventDefault(); koVisAsk(b.dataset.kv); }, true);
{ const _h = flrHead; flrHead = function (s) { const x = _h.apply(this, arguments); try { const t = document.querySelector('#flr-head .flr-ht'); if (t && koOn() && s && s.id && sheets.some(z => z.id === s.id) && !t.querySelector('[data-kv]')) t.insertAdjacentHTML('beforeend', koPP(s.id)); } catch (e) {} return x; }; }
/* ce qui part : la fiche sans ses prises, sans sa photo de pochette */
function koStrip(s) { const c = JSON.parse(JSON.stringify(s)); delete c.media; delete c.stu; delete c.xcal; delete c.vis; delete c.afinir; delete c.de; if (c.song) { const d = c.song.artD || '', ph = !!c.song.ph || (d.startsWith('data:') && !moCvPick(c.song).ap); delete c.song.ph; if (d && !MO_AP.test(d)) delete c.song.artD; if (ph) c._ph = 1; }   // la pochette d'Apple choisie part, sa photo à lui jamais (_ph : il en avait une)
  (c.parts || []).forEach(p => { const q = calPropre(p.cal), my = p.rec && !p.rec.de; delete p.rec; delete p.recAlt; if (q && (q.k === 'arw' || my)) p.cal = q; else delete p.cal; }); c._acc = dvvChords(s).slice(0, 12); c._cle = moKey(s.title || '', s.artist || ''); return c; }
function koQueue(id) { if (!koOn()) return; KO.q[id] = 1; LS.set('gms_ko_q', KO.q); clearTimeout(KO.ft); KO.ft = setTimeout(koFlush, 1500); }
async function koFlush() {
  if (!koReady() || KO.fl) return; KO.fl = true;
  for (const id of Object.keys(KO.q)) { const s = sheets.find(x => x.id === id), v = koVisOf(s);
    try { if (v === 'prv') { if (KO.pub[id]) await koRpc('fiche_partager', {p_id: id, p_vis: 'prv', p_contenu: null}); delete KO.pub[id]; }
      else { const c = koStrip(s); if (JSON.stringify(c).length > 380000) { toast('Cette fiche est trop lourde pour être partagée.', true); delete s.vis; await DB.put('sheets', s); } else { await koRpc('fiche_partager', {p_id: id, p_vis: v, p_contenu: c}); KO.pub[id] = v; } }
      delete KO.q[id];
    } catch (e) { if (/retiree/.test(String(e && e.message)) && s) {   // 23/12 : retirée par l'équipe (tableau.html) : elle redevient privée ici, rien n'est perdu
        delete s.vis; delete KO.pub[id]; delete KO.q[id]; await DB.put('sheets', s); delete KO.q[id]; toast('« ' + txtCut(s.title || 'Cette fiche', 40) + ' » a été retirée du partage. Elle reste dans ton carnet.', true); continue; }
      if (e && e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429) delete KO.q[id]; else break; } }
  KO.fl = false; koSave();
}
{ const _put = DB.put, _del = DB.del;
  DB.put = function (store, v) { const r = _put.apply(DB, arguments); try { if (store === 'sheets' && v && v.id && (koVisOf(v) !== 'prv' || KO.pub[v.id])) koQueue(v.id); } catch (e) {} return r; };
  DB.del = function (store, key) { const r = _del.apply(DB, arguments); try { if (store === 'sheets' && key && KO.pub[key]) koQueue(key); } catch (e) {} return r; }; }
window.addEventListener('online', () => { koFlush(); });
/* déconnexion : plus rien des amis sur ce téléphone ; un autre compte repart de zéro */
{ const _f = sbForget; sbForget = function () { KO.me = null; KO.amis = []; KO.nj = {}; KO.pub = {}; KO.q = {}; KO.t = 0; KO.lien = {}; koSave(); LS.set('gms_ko_ph', ''); return _f.apply(this, arguments); }; }

/* ── mon Profil : mes badges, mes amis, mon profil public ── */
function koMine() {
  const pb = $('plus-body'); if (!pb) return; const cv = pb.querySelector('.pf-cover'), l = koBMine();
  if (cv) { const bd = cv.querySelector('.pf-bdg'); if (bd && !bd.classList.contains('ko-b1') && !bd.classList.contains('ko-b0')) bd.outerHTML = koBStrip(l, koBShown(l), '@me'); }
  const st = pb.querySelector('.pf-st'); if (st) st.textContent = st.textContent.replace(/\d+ badges?$/, koPl(l.length, 'badge'));
  const ch = pb.querySelector('.pf-chips'); if (!ch || !koOn()) return;
  let r = pb.querySelector('.ko-me'); if (!r) { r = document.createElement('div'); r.className = 'ko-me'; ch.after(r); }
  const fr = koFr(), inc = koInc();
  r.innerHTML = (cv ? '' : `<div class="ko-mb">${koBStrip(l, koBShown(l), '@me')}</div>`) + `<button type="button" class="ko-mf" onclick="koList()"><span class="ko-mi">${fr.length ? `<span class="ko-stk">${fr.slice(0, 2).map(u => dvvAv(u, 28)).join('')}</span>` : `<svg class="ds-i ko-hu" width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">${KO_HUB(0)}</svg>`}</span><span class="ko-mt"><b>Mes amis</b><small>${koReady() ? (fr.length ? koPl(fr.length, 'ami') : 'Cherche un pseudo, ou envoie ton lien') : koIn() ? 'Choisis ton pseudo' : 'Connecte-toi pour les retrouver'}</small></span>${inc.length ? `<i class="ko-n" aria-label="${koPl(inc.length, 'demande')}">${inc.length}</i>` : ''}${dsIc('rt', 14)}</button><button type="button" class="ko-mf" onclick="koPubOpen()"><span class="ko-mi">${koIc('eye', 24)}</span><span class="ko-mt"><b>Mon profil public</b><small>Ce que les autres voient de toi</small></span>${dsIc('rt', 14)}</button>`;
}
{ const _p = pfRender; pfRender = function () { const x = _p.apply(this, arguments); try { koMine(); koLoad(); } catch (e) { console.error(e); } return x; }; }
function koRow(u, right, sub) { return `<div class="ko-u" role="button" tabindex="0" onclick="if(!event.target.closest('button'))koProf('${u.n}')">${dvvAv(u, 44)}<span class="ko-ut"><b>${esc(u.n)}</b><small>${sub || koPl(u.nf, 'fiche')}</small></span>${right}</div>`; }
const koReq = u => `<div class="ko-rq">${koRow(u, `<span class="ko-yn"><button type="button" class="ko-acc" onclick="koAns('${u.n}',1)">${koIc('ok', 16)}Accepter</button><button type="button" class="ko-no" onclick="koAns('${u.n}',0)" aria-label="Refuser">${koIc('x', 16)}</button></span>`, 'veut être ton ami')}</div>`;
const KO_URL = 'https://lulu08-g.github.io/Guitare-Project-Lulu/';
const koInvB = () => `<button type="button" class="ko-ivp" onclick="koInvite()">${koIc('link', 16)}Inviter</button>`;
async function koInvite() { if (!koNeed(koInvite)) return; const url = KO_URL + '?ami=' + KO.me.pseudo, text = 'Retrouve-moi sur Médi, mon carnet de guitare : ' + KO.me.pseudo; mes('ami_invite');
  try { if (navigator.share) { await navigator.share({title: 'Médi', text, url}); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Ton lien est copié. Colle-le où tu veux.'); } catch (e) { toast(url); } }
function koFindIn(id, fill) { clearTimeout(KO.st); const q = (($(id) || {}).value || '').toLowerCase().replace(/[^a-z0-9._]/g, ''); KO.fq = q; if (q.length < 2) { KO.find = null; window[fill](); return; }
  KO.st = setTimeout(async () => { try { const l = await koRpc('profils_chercher', {p_q: q}); if (KO.fq === q) { KO.find = (Array.isArray(l) ? l : []).map(koU).filter(u => u.n); window[fill](); } } catch (e) {} }, 350); }
const koQH = (id, fill) => `<label class="ko-q">${dsIc('search', 18)}<input type="search" id="${id}" placeholder="Chercher un pseudo" autocomplete="off" autocapitalize="none" oninput="koFindIn('${id}','${fill}')"></label>`;
const koFound = () => KO.find.length ? KO.find.map(u => koRow(u, koBtn(u, true))).join('') : `<p class="pf-empty">Personne avec ce pseudo. Envoie-lui ton lien avec « Inviter ».</p>`;
function koList() { if (!koNeed(koList)) return; KO.find = null; dpOpen('ko-list', `<div class="ko-hr"><h2 class="ko-t1">Mes amis</h2>${koInvB()}</div>${koQH('ko-lq', 'koListFill')}<div id="ko-lb"></div>`, 'mp-full ko-list'); koListFill(); koLoad(); }
function koListFill() { const b = $('ko-lb'); if (!b) return; if (KO.find) { b.innerHTML = koFound(); return; } const fr = koFr(), inc = koInc(), out = KO.amis.map(koU).filter(u => u.n && u.lien === 'envoyee');
  b.innerHTML = (inc.length ? `<h3 class="ko-h">Demandes <i class="ko-n">${inc.length}</i></h3>` + inc.map(koReq).join('') : '') + `<h3 class="ko-h">Mes amis · ${fr.length}</h3>` + (fr.length ? fr.map(u => koRow(u, dsIc('rt', 14), u.der ? `a partagé « ${esc(u.der.titre)} »` : '')).join('') : `<p class="pf-empty">Pas encore d’ami ici. Cherche un pseudo, ou envoie ton lien.</p>`)
    + (out.length ? `<h3 class="ko-h">Demandes envoyées</h3>` + out.map(u => koRow(u, koBtn(u, true))).join('') : '') + `<button type="button" class="ko-lk ko-blk" onclick="koBlocked()">Personnes bloquées</button>`; }

/* ── mon profil public : ce que voient les autres ── */
function koPubOpen() { if (!koNeed(koPubOpen)) return; dpOpen('ko-pub', '<div id="ko-pubb"></div>', 'mp-full ko-prof ko-pub'); koPubFill(); koProfSync(); }
function koPubFill() {
  const b = $('ko-pubb'); if (!b) return;
  const P = pfGet(), me = mpMe(), all = sheets.slice().sort((a, c) => (a.title || '').localeCompare(c.title || '')), G = k => all.filter(s => koVisOf(s) === k), A = G('pub'), F = G('ami'), Z = G('prv'), l = koBMine(), top = koBShown(l);
  const row = s => `<div class="ko-fi ko-my">${dsPoch(s.title, 56, 12)}<span><b>${esc(s.title || 'Sans titre')}</b><small>${esc(s.artist || '')}</small></span>${koPP(s.id)}</div>`;
  b.innerHTML = `<div class="ko-say">${mediSVG('neutre', {size: 44})}<p>Voilà ce que voient les autres. Tes prises ne sortent pas de ton téléphone.</p></div>
    <section class="pf-cover p1 ko-cv" style="--tint:${me.col}"><div class="pf-ch"><span class="pf-medi">${mpSVG(me, 104, {anim: 1})}</span><div class="pf-id"><h2 class="pf-nm">${esc(KO.me.pseudo)}</h2><p class="ko-bio">${esc(P.bio || '')}</p><small class="pf-st">${koPl(A.length + F.length, 'fiche')} · ${koPl(koFr().length, 'ami')}</small></div></div></section>
    <button type="button" class="ko-bl" onclick="koBAll('@me')"><b>Badges montrés</b><span>${top.map(x => koBdg(x, 42)).join('')}</span><i>Choisir</i>${dsIc('rt', 13)}</button>
    <h3 class="ko-h">${koIc('globe', 15)} Pour tout le monde · ${A.length}</h3><div class="ko-fl">${A.map(row).join('') || '<p class="pf-empty">Aucune fiche publique pour l’instant.</p>'}</div>
    <h3 class="ko-h">${koIc('ami', 15)} Pour tes amis · ${F.length}</h3><div class="ko-fl">${F.map(row).join('') || '<p class="pf-empty">Aucune fiche réservée à tes amis.</p>'}</div>
    <h3 class="ko-h ko-dim">${koIc('lock', 15)} Dans ton carnet seulement · ${Z.length}</h3><div class="ko-fl ko-prv">${Z.map(row).join('')}</div>
    <button type="button" class="ko-lk ko-blk" onclick="koRules()">Les règles du partage</button>`;
}

/* ── le Hub : m'enregistrer, mes prises en rangée, mes amis ── */
function koKFill() { const ks = $('ko-ks'); if (!ks) return; const rd = String(koReady());
  if (ks.dataset.r !== rd) { ks.dataset.r = rd; ks.innerHTML = `<h3 class="ko-h">Mes amis<span class="sp"></span>${koReady() ? koInvB() : ''}</h3>${koReady() ? koQH('ko-kq', 'koKFill') : ''}<div id="ko-kb"></div>`; }
  const b = $('ko-kb'); if (!b) return;
  if (!koIn()) { b.innerHTML = `<div class="ko-say">${mediSVG('content', {size: 44})}<p>Retrouve tes amis guitaristes ici, et les fiches qu’ils partagent.</p></div><button type="button" class="mp-btn" onclick="koNeed(koPaint)">Me connecter</button>`; return; }
  if (!KO.me) { b.innerHTML = `<div class="ko-say">${mediSVG('content', {size: 44})}<p>Il te faut un pseudo pour que tes amis te trouvent.</p></div><button type="button" class="mp-btn" onclick="koNeed(koPaint)">Choisir mon pseudo</button>`; return; }
  if (KO.find) { b.innerHTML = koFound(); return; }
  const fr = koFr(), inc = koInc(), der = fr.filter(u => u.der).slice(0, 4);
  b.innerHTML = (fr.length ? `<div class="ko-tls">${fr.map(u => `<button type="button" class="ko-tile" onclick="koProf('${u.n}')">${dvvAv(u, 46)}<b>${esc(u.n)}</b><small>${koPl(u.nf, 'fiche')}</small></button>`).join('')}</div>` : '<p class="pf-empty">Pas encore d’ami ici. Cherche un pseudo, ou envoie ton lien.</p>')
    + (inc.length ? `<h3 class="ko-h ko-h2">Demandes <i class="ko-n">${inc.length}</i></h3>` + inc.map(koReq).join('') : '')
    + (der.length ? `<h3 class="ko-h ko-h2">Leurs dernières fiches</h3><div class="ko-nv">${der.map(u => koFi(u.n, u.der, `<span class="ko-cw">${dvvAv(u, 28)}</span>`)).join('')}</div>` : '');
}
function koAllTakes() { const h = $('ko-kall'); if (!h) return; const o = dpOpen('ko-takes', '<h2 class="ko-t1">Mes prises</h2><div id="ko-tk"></div>', 'mp-full ko-list'); const t = $('ko-tk'); while (h.firstChild) t.appendChild(h.firstChild);
  new MutationObserver((m, ob) => { if (!document.body.contains(o)) { ob.disconnect(); try { if (curView === 'cof') cofRender(); } catch (e) {} } }).observe(document.body, {childList: true}); }
function koCof() {
  const body = $('cof-body'); if (!body || body.querySelector('#ko-kp')) return;
  if ($('ko-tk')) return;   // « Tout voir » est ouvert : la liste complète y vit
  ['.cc1-sum', '.cof-tools'].forEach(q => { const e = body.querySelector(q); if (e) e.remove(); });
  const rec = body.querySelector('.cof-rec'); if (!rec) return; const all = cofAll();
  const full = document.createElement('div'); full.id = 'ko-kall'; ['.cv-bar', '.cc1-flt', '#cc1-list'].forEach(q => { const e = body.querySelector(q); if (e) full.appendChild(e); });
  const kp = document.createElement('div'); kp.id = 'ko-kp';
  const more = all.length > 3 ? `<button type="button" class="ko-all" onclick="koAllTakes()">Tout voir · ${all.length}${dsIc('rt', 13)}</button>` : '';
  kp.innerHTML = `<h3 class="ko-h">Mes prises<span class="sp"></span>${more}</h3><div class="ko-kr">${all.slice(0, 8).map(o => `<button type="button" class="ko-kt" onclick="cofTake('${o.s.id}','${o.m.id}',this)"><span class="fp-th${o.m.kind === 'video' ? '' : ' au poch c' + fpPochC(o.m)}" data-mid="${o.m.mediaId}" data-k="${o.m.kind}">${o.m.kind === 'video' ? `<video muted playsinline preload="metadata"></video><span class="fp-cam">${fpI('cam')}</span>` : fpPochSVG(o.m)}<span class="fp-du">${cc1Dur(o.m)}</span></span><b>${esc(o.m.name || (o.m.kind === 'video' ? 'Ma vidéo' : 'Mon audio'))}</b></button>`).join('') || '<p class="pf-empty">Ta première prise arrivera ici.</p>'}</div>`;
  full.style.display = 'none'; kp.appendChild(full); rec.after(kp);
  cofHydrate(kp.querySelector('.ko-kr'));   // l'image d'une vidéo, l'onde d'un audio (comme la liste complète)
  if (koOn()) { const ks = document.createElement('div'); ks.id = 'ko-ks'; kp.after(ks); KO.find = null; koKFill(); koLoad(); }
}
{ const _r = cofRender; cofRender = function () { const x = _r.apply(this, arguments); try { koCof(); } catch (e) { console.error(e); } return x; }; }

/* ── l'onglet : « Hub », le logo aux deux Médi ; accordeur et métronome écrits dans la ligne du titre ── */
const KO_HBM = 'M12 20.5c-.9 0-6.5-6.4-6.9-10.1C4.7 6.7 7.9 4 12 4s7.3 2.7 6.9 6.4c-.4 3.7-6 10.1-6.9 10.1z';
const KO_HUB = f => `<g class="hb-b"><g transform="translate(8 11) rotate(-16) scale(.7) translate(-12 -12)"><path class="${f ? 'fl dim' : ''}" d="${KO_HBM}"/>${f ? '' : '<path d="M10.2 9v2.6M14.2 9v2.6" stroke-width="2.6"/>'}</g></g><g class="hb-f"><g transform="translate(15 13) rotate(8) scale(.8) translate(-12 -12)"><path class="${f ? 'fl ed' : 'bgf'}" d="${KO_HBM}"/><path class="${f ? 'inks' : ''}" d="M10.2 9v2.6M14.2 9v2.6" stroke-width="2.7"/></g></g>`;
function koHub() {
  VIEW_TITLE.cof = 'Hub'; COF_BOX.title = 'Hub';
  const b = $('tb-train'); if (b) { const sv = b.querySelectorAll('svg'), sp = b.querySelector('span'); if (sp) sp.textContent = 'Hub'; if (sv[0]) sv[0].innerHTML = KO_HUB(0); if (sv[1]) sv[1].innerHTML = KO_HUB(1); }
  const n = $('nl-train'); if (n) { const sv = n.querySelector('svg'); if (sv) sv.innerHTML = KO_HUB(0); if (n.lastChild && n.lastChild.nodeType === 3) n.lastChild.textContent = 'Hub'; }
  const t = document.querySelector('.nav-tools'); if (t && !t.querySelector('.ko-top')) t.insertAdjacentHTML('beforeend', `<span class="ko-top">${fhTools()}</span>`);   // le même haut que Mes fiches
}
{ const _pb = pbTab; pbTab = function () { _pb.apply(this, arguments); try { koHub(); } catch (e) {} }; }
try { koHub(); } catch (e) {}

/* ── Découvrir : les versions publiques des autres sur la page d'un morceau ; l'ami derrière un lien d'invitation ── */
{ const _o = dvvOpen; dvvOpen = function (i) { const v = DVV_REG.get(i); if (v && v.kind === 'ko') return koFiche(v.who.n, koReg(v.fid)); return _o.apply(this, arguments); }; }
{ const _s = dvvSong; dvvSong = function (s) { const re = KO.re; KO.re = 0; if (!re) KO.vc = null; const x = _s.apply(this, arguments); if (!re) try { koSong(s.k || moKey(s.t, s.a), s); } catch (e) {} return x; }; }
{ const _v = dvvVersions; dvvVersions = function (sk) { const l = _v.apply(this, arguments); l.forEach(v => { if (v.kind === 'me' && KO.nj && KO.nj[v.id]) v.lk = KO.nj[v.id]; }); return KO.vc && KO.vc.sk === sk ? l.concat(KO.vc.l) : l; }; }
// 23/12 (Lucas) : tes amis en haut (après Médi et ta version), avant les inconnus
const koEst = v => v.kind === 'ko' && koFr().some(u => u.n === v.who.n);
{ const _t = dvvSorted; dvvSorted = function () { const l = _t.apply(this, arguments); if (DVV.mode !== 'lk') return l; const h = v => v.kind === 'medi' ? 0 : v.kind === 'me' ? 1 : koEst(v) ? 2 : 3; return l.slice().sort((a, b) => h(a) - h(b)); }; }
{ const _c = dvvCard; dvvCard = function (v) { const h = _c.apply(this, arguments); return koEst(v) ? h.replace('</b></span>', '</b><span class="dvv-moi">dans tes amis</span></span>') : h; }; }
// 28/12 : aimer la version de quelqu'un (compté chez nous, un J'aime par compte) ; elle change partout où elle est affichée
const koLkEl = e => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
function koLkPaint(n, id, on, nj, pop) {
  if (KO.vc) KO.vc.l.forEach(v => { if (v.fid === id && v.who.n === n) { v.liked = on; v.lk = nj; } });
  document.querySelectorAll('.dvv-vc').forEach(c => { const m = /dvvOpen\((\d+)\)/.exec(c.getAttribute('onclick') || ''), v = m && DVV_REG.get(+m[1]); if (!v || v.kind !== 'ko' || v.fid !== id || v.who.n !== n) return; v.liked = on; v.lk = nj;
    const a = c.querySelector('.lt-lk'); if (a) { a.outerHTML = ltLike(nj, +m[1], on); const b = c.querySelector('.lt-lk'); if (pop && on) koLkEl(b); } });
  const d = $('ko-like'); if (d && d.dataset.k === n + ' ' + id) { d.classList.toggle('on', on); d.setAttribute('aria-pressed', on); d.dataset.nj = nj; d.setAttribute('aria-label', `J’aime, ${nj} en tout`); if (pop && on) koLkEl(d); }
}
async function koLike(n, id, on, nj) {
  if (!koNeed(() => koLike(n, id, on, nj)) || KO.lkb === n + id) return; KO.lkb = n + id; koLkPaint(n, id, on, Math.max(0, nj + (on ? 1 : -1)), true); if (on) son('aime');
  try { const r = await koRpc('fiche_aimer', {p_pseudo: n, p_id: id, p_oui: on}); if (!r) { koLkPaint(n, id, false, 0); toast('Cette fiche n’est plus partagée.', true); } else koLkPaint(n, id, r.aime === true, Math.max(0, +r.nj || 0)); if (r && on) mes('aime', 'autre'); }
  catch (e) { koLkPaint(n, id, !on, nj); koErr(e); } KO.lkb = ''; }
// 28/12 : ce que tu signales disparaît tout de suite pour toi (le serveur fait pareil ; à 3 comptes, pour tout le monde)
function koHide(n, id) { if (!id || String(id).startsWith('prise:')) return; if (KO.vc) KO.vc.l = KO.vc.l.filter(v => !(v.fid === id && v.who.n === n));
  if (KO.cur && KO.cur.n === n) KO.cur = null; KO.t = 0; koLoad(1); if (cur && cur._ko === n && KO.gid === id) history.back(); }
async function koSong(sk, s) { if (!koReady() || !sk) return; let l; try { l = await koRpc('fiches_du_morceau', {p_cle: sk}); } catch (e) { return; }
  const ov = $('ds-song'); if (DVV.sk !== sk || !ov || ov.classList.contains('off') || !Array.isArray(l) || !l.length) return;
  const n0 = []; l.forEach(r => { const f = koFC(r), n = koPs(r.pseudo); if (f && n && !n0.some(v => v.fid === f.id && v.who.n === n)) n0.push({kind: 'ko', who: {n, st: koSt(r.medi)}, fid: f.id, ti: 'La version de ' + n, sub: f.artiste, ch: f.ch, lk: Math.max(0, +r.nj || 0), liked: r.aime === true, pr: 0}); });
  if (!n0.length) return; KO.vc = {sk, l: n0};
  // un morceau que ni Médi ni toi n'avez : la page disait « Personne ne l'a encore écrite » et ces versions ne s'affichaient pas (corrigé le 23/12)
  KO.re = 1; try { ov.querySelectorAll('.dvs-dock').forEach(e => e.remove()); dvvSong({...s, k: sk}); } finally { KO.re = 0; }
  ov.querySelectorAll('.dvv-soon').forEach(e => e.remove()); }
function koBoot() {
  try { const q = new URLSearchParams(location.search), a = koPs((q.get('ami') || '').toLowerCase()); if (a) { LS.set('gms_ko_inv', a); history.replaceState(null, '', location.pathname); if (!q.has('ici')) invAppli(a); } } catch (e) {}
  koInvGo();
}
function koInvGo() {   // l'ami derrière un lien d'invitation : son profil, dès qu'on est connecté
  if (!koOn()) return; koLoad(2).then(() => { const a = LS.get('gms_ko_inv', ''); if (a) { LS.set('gms_ko_inv', ''); koProf(a); } });
}
setTimeout(koBoot, 1800);
// 22/12 : avant ce jour, une photo de pochette partait avec la fiche partagée (jamais affichée chez les autres) ; on renvoie ces fiches une fois, sans elle
setTimeout(() => { try { if (!koOn() || LS.get('gms_ko_maj', 0) || !koReady()) return; sheets.forEach(s => { if (!s._ko && koVisOf(s) !== 'prv' && ((s.song && String(s.song.artD || '').startsWith('data:')) || (s.parts || []).some(p => p.cal))) koQueue(s.id); }); LS.set('gms_ko_maj', 1); } catch (e) {} }, 6000);
/* les partages comptent pour un badge */
{ const _s = shSend; shSend = async function () { const r = await _s.apply(this, arguments); try { if (r !== false) LS.set('gms_npart', (+LS.get('gms_npart', 0) || 0) + 1); } catch (e) {} return r; }; }
