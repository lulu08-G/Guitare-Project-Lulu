/* ═══ Les prises partagées avec ses amis (22/12, choix de Lucas sur https://claude.ai/artifact/SQ8SV1gh364ap9NjvfeAw8)
   MODE TEST seulement (kzOn) tant que Lucas ne l'a pas essayé sur l'APK. Serveur : supabase/migrations/20261222200000_prises_partagees.sql.
   Toute prise naît privée ; « Amis » l'envoie dans le bucket « prises » (chemin <compte>/<id du son>), lue par ses amis seulement.
   Audio : 30 min en ligne. Vidéo : avec Médi+ (30 min, 2 min par vidéo ; 20261223120000).
   Le rythme enregistré des parties suit une fiche partagée. La fiche d'un ami s'ouvre dans la vraie vue de lecture (invitée :
   elle vit dans « sheets » le temps de la lecture avec _ko, jamais écrite : DB.put la refuse, cofAll l'ignore). Préfixe kz. ═══ */
const KZ = {tk: [], st: LS.get('gms_kz_st', null), mine: LS.get('gms_kz_mine', []), de: {}, blobs: new Map(), run: Promise.resolve(), t: 0};
const kzOn = () => koOn() && OUVERT.prises;   // pour tout le monde depuis le 22/12 (39-8)
const KZ_V = {prv: ['lock', 'Privée', 'Sur ton téléphone seulement'], ami: ['ami', 'Amis', 'Tes amis l’ont sur ton profil']};
const KZ_ID = /^[A-Za-z0-9_-]{1,80}$/, KZ_PATH = /^[0-9a-f-]{36}\/[A-Za-z0-9_-]{1,80}$/;
const kzD = m => m.b ? m.b - (m.a || 0) : (m.dur || 0);
const kzIs = m => !!m && m.vis === 'ami';
const kzFind = id => cofAll().find(o => o.m.id === id);
const kzMax = g => KZ.st ? +(g === 'video' ? KZ.st.max_video : KZ.st.max_audio) || 0 : (g === 'video' ? 0 : 1800);
const kzUsed = g => cofAll().filter(o => kzIs(o.m) && o.m.kind === g).reduce((t, o) => t + kzD(o.m), 0) + (g === 'audio' ? kzRy().reduce((t, w) => t + w.duree, 0) : 0);
const kzMin = s => s < 60 ? Math.round(s) + ' s' : Math.round(s / 60) + ' min';
const kzBar = g => { const u = kzUsed(g), mx = kzMax(g) || 1800; return `<div class="kz-q"><span><b>${kzMin(u)}</b> ${g === 'video' ? 'de vidéo ' : ''}en ligne sur ${kzMin(mx)}</span><i><u style="width:${Math.max(u ? 3 : 0, Math.min(100, u / mx * 100))}%"></u></i></div>`; };
const kzPP = (m, st) => { const v = kzIs(m) ? 'ami' : 'prv', V = KZ_V[v]; return `<button type="button" class="ko-pp kz-pp ${st ? 'ami kz-go' : v}" data-kz="${m.id}" aria-label="${V[1]} : toucher pour changer"><span class="k">${koIc(st ? 'clock' : V[0], 15)}</span>${st || V[1]}<svg class="ds-i ko-ch" width="11" height="11" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`; };

/* ── le serveur de fichiers (Supabase Storage, sans SDK) ── */
async function kzHead() { if (!(await sbFresh())) throw Object.assign(new Error('pas connecté'), {status: 401}); return {apikey: SB_KEY, Authorization: 'Bearer ' + SB.s.access_token}; }
const kzUrl = p => SB_URL + '/storage/v1/object/' + p;
async function kzPutFile(id, blob, genre) { const h = await kzHead(), t = /^(audio|video)\//.test(blob.type || '') ? blob.type.split(';')[0] : genre === 'video' ? 'video/mp4' : 'audio/webm';
  const r = await fetch(kzUrl('prises/' + sbUser().id + '/' + id), {method: 'POST', headers: Object.assign(h, {'Content-Type': t, 'x-upsert': 'true'}), body: blob}); if (!r.ok) throw Object.assign(new Error('envoi ' + r.status), {status: r.status}); }
async function kzDelFile(id) { const h = await kzHead(); await fetch(kzUrl('prises/' + sbUser().id + '/' + id), {method: 'DELETE', headers: h}); }
// supprimer son compte : la base efface les lignes, pas les fichiers ; ils partent d'ici, avant (même chose dans supprimer-compte.html)
async function kzDelAll() { const u = sbUser().id, J = {'Content-Type': 'application/json'};
  for (let k = 0; k < 20; k++) { const r = await fetch(kzUrl('list/prises'), {method: 'POST', headers: Object.assign(await kzHead(), J), body: JSON.stringify({prefix: u + '/', limit: 200})}); if (!r.ok) throw new Error('liste ' + r.status);
    const l = (await r.json()).map(f => u + '/' + f.name); if (!l.length) return; const d = await fetch(kzUrl('prises'), {method: 'DELETE', headers: Object.assign(await kzHead(), J), body: JSON.stringify({prefixes: l})}); if (!d.ok) throw new Error('retrait ' + d.status); }
  throw new Error('trop de fichiers'); }
async function kzGetBlob(path) { if (!KZ_PATH.test(path)) return null; if (KZ.blobs.has(path)) return KZ.blobs.get(path);
  const r = await fetch(kzUrl('authenticated/prises/' + path), {headers: await kzHead()}); if (!r.ok) return null; const b = await r.blob();
  KZ.blobs.set(path, b); if (KZ.blobs.size > 8) KZ.blobs.delete(KZ.blobs.keys().next().value); return b; }

/* ── ce qui doit être en ligne : mes prises « Amis », et le rythme enregistré des parties de mes fiches partagées ── */
// s.vk : la fiche a été partagée en sachant que le rythme enregistré part avec elle (avant le 22/12 au soir, Médi disait le contraire)
{ const _s = koVisSet; koVisSet = function (id, v) { const s = sheets.find(x => x.id === id); if (s && kzOn() && v !== 'prv') s.vk = 1; return _s.apply(this, arguments); }; }
function kzRy() { const out = []; (sheets || []).forEach(s => { if (s._ko || koVisOf(s) === 'prv') return; (s.parts || []).forEach((p, k) => { const r = p.rec; if (!r || r.de || !KZ_ID.test(r.mediaId || '') || !(s.vk || KZ.mine.includes(r.mediaId))) return; const a = +r.start || 0, b = +r.end || +r.dur || 0;
    if (b - a > 0) out.push({id: r.mediaId, fiche: s.id, partie: k, nom: txtCut(p.name || '', 80), titre: txtCut(s.title || '', 200), genre: 'audio', duree: +(b - a).toFixed(2), debut: a, fin: b}); }); }); return out; }
function kzWant() { const out = new Map();
  cofAll().forEach(({s, m}) => { if (kzIs(m) && KZ_ID.test(m.mediaId || '') && kzD(m) > 0 && !out.has(m.mediaId)) out.set(m.mediaId, {id: m.mediaId, fiche: cofIsBox(s) ? '' : s.id, partie: null, nom: txtCut(m.name || '', 80), titre: txtCut(cofIsBox(s) ? (m.song && m.song.t || '') : s.title || '', 200), genre: m.kind === 'video' ? 'video' : 'audio', duree: +kzD(m).toFixed(2), debut: +m.a || 0, fin: +m.b || 0}); });
  kzRy().forEach(w => { if (!out.has(w.id)) out.set(w.id, w); }); LS.get('gms_kz_non', []).forEach(id => { const o = cofAll().find(z => z.m.mediaId === id); if (!(o && kzIs(o.m))) out.delete(id); }); return out; }
const kzArg = w => ({p_id: w.id, p_fiche: w.fiche || '', p_partie: w.partie, p_nom: w.nom, p_titre: w.titre, p_genre: w.genre, p_duree: w.duree, p_debut: w.debut, p_fin: w.fin});
const kzSame = (w, r) => (w.fiche || '') === (r.fiche || '') && w.partie === (r.partie == null ? null : +r.partie) && w.nom === r.nom && w.titre === r.titre && Math.abs(w.duree - r.duree) < .05 && Math.abs(w.debut - r.debut) < .05 && Math.abs(w.fin - r.fin) < .05;
/* le serveur est mis d'accord avec ce téléphone. Ne retire du serveur que ce que CE téléphone a envoyé (KZ.mine). Rend {id du son : erreur}. */
function kzSync() { KZ.run = KZ.run.then(kzSyncGo, kzSyncGo); return KZ.run; }
async function kzSyncGo() { const err = {}; if (!kzOn() || !koReady() || navigator.onLine === false) return err;
  let st; try { st = await koRpc('prises_miennes'); } catch (e) { return err; }
  const srv = new Map((Array.isArray(st && st.prises) ? st.prises : []).map(r => [r.id, r])), want = kzWant(); let ch = 0;
  for (const [id, w] of want) { const r = srv.get(id);
    try { if (!r) { const rec = await DB.get('media', id); if (!rec || !rec.blob) continue;
        if (rec.blob.size > (w.genre === 'video' ? 25 : 12) * 1048576) { err[id] = 'prise_lourde'; continue; }
        await kzPutFile(id, rec.blob, w.genre);
        try { await koRpc('prise_partager', kzArg(w)); } catch (e) { try { await kzDelFile(id); } catch (x) {} throw e; }
        if (!KZ.mine.includes(id)) KZ.mine.push(id); ch = 1; }
      else if (!kzSame(w, r)) { await koRpc('prise_partager', kzArg(w)); ch = 1; }
    } catch (e) { err[id] = String(e && e.message || 'erreur'); if (/retiree/.test(err[id])) await kzNon(id); } }
  for (const id of srv.keys()) if (!want.has(id) && KZ.mine.includes(id)) { try { await kzDelFile(id); await koRpc('prise_retirer', {p_id: id}); KZ.mine = KZ.mine.filter(x => x !== id); ch = 1; } catch (e) {} }
  if (ch) { try { st = await koRpc('prises_miennes'); } catch (e) {} }
  KZ.st = st && typeof st === 'object' ? {max_audio: +st.max_audio || 1800, max_video: +st.max_video || 0, max_video_prise: +st.max_video_prise || 120} : KZ.st;
  LS.set('gms_kz_st', KZ.st); LS.set('gms_kz_mine', KZ.mine); return err; }
// 23/12 : une prise retirée par l'équipe (tableau.html) redevient privée ici et ne repart plus
async function kzNon(id) { LS.set('gms_kz_non', [...new Set([...LS.get('gms_kz_non', []), id])].slice(-200)); KZ.mine = KZ.mine.filter(x => x !== id);
  for (const o of cofAll()) if (o.m.mediaId === id && o.m.vis) { delete o.m.vis; await kzKeep(o); } }
function kzSoon() { if (!kzOn()) return; clearTimeout(KZ.t); KZ.t = setTimeout(() => { if (kzWant().size || KZ.mine.length) kzSync(); }, 4000); }
window.addEventListener('online', kzSoon);
setTimeout(() => { if (kzOn() && koIn()) kzSync(); }, 6000);

/* ── Privée / Amis : la pastille sous le nom de la prise ouverte ── */
const kzWhy = (m, v) => v !== 'ami' ? '' : !kzD(m) ? 'Je ne connais pas la durée de cette prise. Rogne-la une fois, puis réessaie.'
  : m.kind === 'video' && !kzMax('video') ? 'La vidéo en ligne, c’est avec Médi+. Ton audio, lui, se partage déjà.'
  : m.kind === 'video' && kzD(m) > ((KZ.st && KZ.st.max_video_prise) || 120) + 1 ? 'Une vidéo en ligne dure deux minutes au plus. Rogne-la d’abord.'
  : kzUsed(m.kind) + kzD(m) > kzMax(m.kind) ? `Tes ${kzMin(kzMax(m.kind))} en ligne sont prises. Repasse une prise en privé d’abord.` : '';
function kzAsk(id) { if (!koNeed(() => kzAsk(id))) return; const o = kzFind(id); if (!o) return; const v = kzIs(o.m) ? 'ami' : 'prv';
  dpOpen('kz-vis', `<h2 class="ko-t2">${o.m.kind === 'video' ? 'Qui voit cette vidéo ?' : 'Qui entend cette prise ?'}</h2>${Object.keys(KZ_V).map(k => `<button type="button" class="ko-row ko-vr${k === v ? ' on' : ''}" onclick="dpClose($('kz-vis'));kzSet('${id}','${k}')"><span class="k">${koIc(KZ_V[k][0], 18)}</span><span><b>${KZ_V[k][1]}</b><small>${KZ_V[k][2]}</small></span>${k === v ? koIc('ok', 18) : ''}</button>`).join('')}
    ${kzBar(o.m.kind === 'video' ? 'video' : 'audio')}<p class="ko-tn">Elle reste sur ton téléphone, et tu la repasses en privé quand tu veux.</p>`, 'ko-sheet'); if (!KZ.st) kzSync(); }
function kzSwap(id, st) { const o = kzFind(id); if (!o) return; document.querySelectorAll('[data-kz="' + id + '"]').forEach(x => { const t = document.createElement('div'); t.innerHTML = kzPP(o.m, st); x.replaceWith(t.firstChild); }); }
async function kzKeep(o) { if (cofIsBox(o.s)) cofSave(); else { o.s.updatedAt = Date.now(); await DB.put('sheets', clone(o.s)); } }
async function kzSet(id, v) { const o = kzFind(id); if (!o || (kzIs(o.m) ? 'ami' : 'prv') === v) return;
  if (navigator.onLine === false) { toast('Pas de réseau. Réessaie plus tard.', true); return; }
  const why = kzWhy(o.m, v); if (why) { toast(why, true); return; }
  if (v === 'ami') { o.m.vis = 'ami'; kzSwap(id, 'Envoi…'); } else delete o.m.vis;
  await kzKeep(o); const err = (await kzSync())[o.m.mediaId];
  if (v === 'ami' && (err || !KZ.mine.includes(o.m.mediaId))) { delete o.m.vis; await kzKeep(o); kzSwap(id); kzSigns();
    toast(/retiree/.test(err) ? 'Cette prise a été retirée du partage. Elle reste sur ton téléphone.' : /quota_plein/.test(err) ? 'Ta place en ligne est prise. Repasse une prise en privé d’abord.' : /video_plus/.test(err) ? 'La vidéo en ligne, c’est avec Médi+.' : /video_longue/.test(err) ? 'Une vidéo en ligne dure deux minutes au plus. Rogne-la d’abord.' : /prise_lourde/.test(err) ? 'Cette prise est trop lourde pour partir en ligne.' : 'Elle n’est pas partie. Réessaie plus tard.', true); return; }
  mes('prise_vis', v); kzSwap(id); kzSigns(); if ($('ko-pub')) koPubFill();
  toast(v === 'ami' ? 'Tes amis l’ont maintenant sur ton profil.' : 'Elle est de nouveau privée. Plus personne ne l’a.'); if (v === 'ami') son('pret'); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-kz]'); if (!b) return; e.stopPropagation(); e.preventDefault(); if (!b.classList.contains('kz-go')) kzAsk(b.dataset.kz); }, true);
/* le petit signe sur la pochette : seulement si la prise est en ligne */
function kzSigns() { if (!kzOn()) return; const on = new Set(cofAll().filter(o => kzIs(o.m)).map(o => o.m.mediaId));
  document.querySelectorAll('.fp-th[data-mid]').forEach(t => { const s = t.querySelector('.kz-sg'), y = on.has(t.dataset.mid); if (y && !s) t.insertAdjacentHTML('beforeend', `<i class="kz-sg" aria-label="Tes amis l’ont">${koIc('ami', 15)}</i>`); else if (!y && s) s.remove(); }); }
{ const _h = cofHydrate; cofHydrate = function () { const r = _h.apply(this, arguments); try { kzSigns(); } catch (e) {} return r; }; }
{ const _f = fpMediaPop; fpMediaPop = function (id) { const r = _f.apply(this, arguments); try { const o = kzFind(id), nm = document.querySelector('#fp-pop .l1c-nm'); if (o && nm && kzOn() && !nm.querySelector('[data-kz]')) nm.insertAdjacentHTML('beforeend', kzPP(o.m)); setTimeout(kzSigns, 60); } catch (e) {} return r; }; }
{ const _a = koVisAsk; koVisAsk = function () { const r = _a.apply(this, arguments); const t = kzOn() && document.querySelector('#ko-vis .ko-tn'); if (t) t.textContent = 'Le rythme enregistré de ses parties part avec elle, pour tes amis, et reste dans leur copie s’ils l’ajoutent à leur carnet. Tes autres prises, tu les choisis une par une.'; return r; }; }
/* mon profil public : mes prises en ligne et la place qu'elles prennent */
{ const _p = koPubFill; koPubFill = function () { const r = _p.apply(this, arguments); const b = $('ko-pubb'); if (!b || !kzOn()) return r;
    const say = b.querySelector('.ko-say p'); if (say) say.textContent = 'Voilà ce que voient les autres. Une prise ne part que si tu la passes en « Amis ».';
    const l = cofAll().filter(o => kzIs(o.m)), h = b.querySelector('h3.ko-h'), vid = l.some(o => o.m.kind === 'video');
    if (h) h.insertAdjacentHTML('beforebegin', `<h3 class="ko-h">${koIc('ami', 15)} Tes prises en ligne · ${l.length}</h3>${kzBar('audio')}${vid ? kzBar('video') : ''}<div class="ko-fl">${l.map(o => `<div class="ko-fi ko-my kz-my"><span class="fp-th au poch c${fpPochC(o.m)}">${fpPochSVG(o.m)}</span><span><b>${esc(o.m.name || (o.m.kind === 'video' ? 'Ma vidéo' : 'Mon audio'))}</b><small>${[cofIsBox(o.s) ? '' : esc(o.s.title || ''), fpDur(kzD(o.m))].filter(Boolean).join(' · ')}</small></span>${kzPP(o.m)}</div>`).join('') || '<p class="pf-empty">Aucune prise en ligne. Ouvre une prise, puis touche « Privée ».</p>'}</div>`);
    return r; }; }

/* ── ce téléphone garde ses habitudes : rien d'une fiche invitée n'est écrit, et le serveur suit les changements ── */
{ const _put = DB.put, _del = DB.del, _get = DB.get;
  DB.put = function (store, v) { if (store === 'sheets' && v && (v._ko || /^ko_/.test(v.id || ''))) return Promise.resolve(v); const r = _put.apply(DB, arguments); if (store === 'sheets') kzSoon(); return r; };
  DB.del = function (store) { const r = _del.apply(DB, arguments); if (store === 'sheets') kzSoon(); return r; };
  DB.get = function (store, key) { if (store === 'media' && typeof key === 'string' && key.slice(0, 3) === 'ko:') return kzGetBlob(key.slice(3)).then(b => b ? {id: key, blob: b} : undefined, () => undefined); return _get.apply(DB, arguments); }; }
{ const _c = cofAll; cofAll = function () { return _c.apply(this, arguments).filter(o => !o.s._ko); }; }
{ const _s = fpSave; fpSave = async function () { if (cur && cur._ko) return; const r = await _s.apply(this, arguments); kzSoon(); return r; }; }
{ const _d = syDelGo; syDelGo = async function () { try { if (KZ.mine.length && navigator.onLine !== false) for (const id of KZ.mine.slice()) { try { await kzDelFile(id); } catch (e) {} } KZ.mine = []; LS.set('gms_kz_mine', []); } catch (e) {} return _d.apply(this, arguments); }; }
{ const _f = sbForget; sbForget = function () { KZ.st = null; KZ.de = {}; KZ.blobs.clear(); LS.set('gms_kz_st', null); return _f.apply(this, arguments); }; }

/* ── chez un ami : ses prises (profil), sa fiche dans la vraie vue de lecture ── */
const kzT = t => t && typeof t === 'object' && KZ_ID.test(t.id || '') && KZ_PATH.test(t.chemin || '') ? {id: t.id, path: t.chemin, fiche: txtCut(t.fiche || '', 200), partie: t.partie == null ? null : Math.max(0, Math.min(60, +t.partie || 0)), nom: txtCut(t.nom, 80), titre: txtCut(t.titre, 200), v: t.genre === 'video', d: Math.max(0, Math.min(1800, +t.duree || 0)), a: Math.max(0, +t.debut || 0), b: Math.max(0, +t.fin || 0), le: +t.le || 0} : null;
async function kzDe(n) { const c = KZ.de[n]; if (c && Date.now() - c.t < 60e3) return c.l; let l = []; try { l = await koRpc('prises_de', {p_pseudo: n}); } catch (e) { return c ? c.l : []; }
  l = (Array.isArray(l) ? l : []).map(kzT).filter(Boolean); KZ.de[n] = {t: Date.now(), l}; return l; }
const kzGo = `<span class="kz-gm" aria-hidden="true">${flrMi(30, 'gmi')}<i><svg width="9" height="9" viewBox="0 0 24 24"><path d="M8 4.5l12 7.5-12 7.5z" fill="currentColor"/></svg></i></span>`;
const kzRow = (n, t) => { KZ.tk.push({n, t}); if (KZ.tk.length > 200) KZ.tk.splice(0, 100, ...new Array(100)); let h = 0; for (const c of t.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `<button type="button" class="ko-fi kz-tk" onclick="kzListen(${KZ.tk.length - 1},this)"><span class="fp-th au poch c${h % 4}">${fpPochSVG(t)}${t.v ? `<span class="fp-cam">${fpI('cam')}</span>` : ''}</span><span><b>${esc(t.nom || (t.v ? 'Sa vidéo' : 'Sa prise'))}</b><small>${[esc(t.titre), fpDur(t.d)].filter(Boolean).join(' · ')}</small></span>${kzGo}</button>`; };
{ const _p = koProf; koProf = async function (n) { const r = await _p.apply(this, arguments); if (!kzOn()) return r; try { n = koPs(n); const o = $('ko-prof'); if (!o || !KO.cur || KO.cur.n !== n || KO.cur.lien !== 'ami') return r;
      const l = (await kzDe(n)).filter(t => t.partie == null); if (!l.length || $('ko-prof') !== o || !KO.cur || KO.cur.n !== n || o.querySelector('.kz-sec')) return r;
      const cv = o.querySelector('.ko-cv'), em = o.querySelector('.ko-vide'), sec = `<div class="kz-sec"><h3 class="ko-h ko-hp">Ses prises · ${l.length}</h3><div class="ko-fl">${l.map(t => kzRow(n, t)).join('')}</div></div>`;
      if (em) em.outerHTML = sec; else if (cv) cv.insertAdjacentHTML('afterend', sec); const h = o.querySelector('.kz-sec + h3.ko-h'); if (h) h.classList.remove('ko-hp'); } catch (e) { console.error(e); } return r; }; }
async function kzListen(i, el) { const o = KZ.tk[i]; if (!o) return; const t = o.t, len = t.b ? t.b - t.a : t.d; stopPlay(); L1C.id = null; L1C.nb = -1;
  const pop = fpPopOpen(el, `<div class="l1c-nm kz-ln"><span class="fp-nm"><b>${esc(t.nom || (t.v ? 'Sa vidéo' : 'Sa prise'))}</b></span><small class="fp-meta">${[esc(o.n), esc(t.titre), fpDur(len)].filter(Boolean).join(' · ')}</small></div>
    ${t.v ? `<div class="fp-vid l1c-vid"><video playsinline preload="metadata"></video><button type="button" class="l1c-fs" onclick="fpFull()" aria-label="Plein écran">${l1cIc('full')}</button></div>` : ''}
    <div class="flr-way has l1c-pl" id="l1c-w" data-m="snd" style="--dz:.667s"><span class="flr-tg fx" aria-hidden="true"><span class="car"><span class="hc c1">${FLR_SON}</span></span><span class="mk">${flrMi(24, 'mkm')}</span></span>
      <div class="flr-stage"><div class="flr-snd" role="slider" tabindex="0" aria-label="Position dans sa prise" onpointerdown="fpScrubDown(event)"><span class="flr-band"></span><span class="flr-cols">${flrCols(null)}</span><span class="flr-ball"><span></span></span><span class="flr-dust"><b></b><b></b><b></b></span><span class="flr-tm">0:00 / ${fpDur(len)}</span></div>
      <button type="button" class="flr-go" onclick="fpToggle()" aria-label="${t.v ? 'Voir sa vidéo' : 'Écouter sa prise'}"><span class="notes"><b>♪</b><b>♫</b></span><span class="gm">${flrMi(34, 'gmi')}</span><span class="bd"><svg class="ip" width="10" height="10" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z"/></svg><svg class="iz" width="9" height="9" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg></span></button></div></div>
    <button type="button" class="ko-lk kz-sig" onclick="fpPopClose();koSig('${o.n}',${koReg('prise:' + t.id)})">${koIc('flag', 15)}Signaler cette prise</button>`, 'fp-media l1c kz-pop');
  const mid = 'ko:' + t.path, url = await mediaURL(mid); if ($('fp-pop') !== pop) return; if (!url) { fpPopClose(); toast('Cette prise n’est plus en ligne.', true); return; }
  const a = t.v ? pop.querySelector('video') : new Audio(); if (t.v) fpVidFit(pop.querySelector('.fp-vid'), a);
  a.src = url; a.addEventListener('loadedmetadata', () => { fpPlace(); l1cPaint(); }, {once: true}); fpPlInit(a, t.a, t.b); if (FP.pl) FP.pl.loop = true; if (!t.b) a.loop = true; FP.adj = false; mes('prise_ami_ecoutee', t.v ? 'video' : 'audio');
  try { const buf = await recBuffer(mid); if ($('fp-pop') === pop && buf) { const c = pop.querySelector('.flr-cols'); if (c) c.innerHTML = flrCols(fpPeaks(buf, t.a, Math.min(t.b || buf.duration, buf.duration), FLR_N)); } } catch (e) {}
  fpPlace(); l1cPaint(); }
// 22/12 (Lucas : « on doit avoir le même format ») : la fiche d'un ami, d'un inconnu ou de Médi s'ouvre dans MA vue de lecture, pour tout le monde
function kzGuestOff(back) { const g = sheets.find(s => s._ko), b = KZ.back; document.body.classList.remove('kz-guest'); document.querySelectorAll('.kz-gbar,.kz-gdock').forEach(e => e.remove()); if (!g) return; { const e = $('fp-tutos'); if (e) e.style.display = ''; }
  KZ.back = null; sheets = sheets.filter(s => !s._ko); if (cur && cur._ko) cur = null; if (back && b) setTimeout(b, 60); }
// une autre fiche prend sa place : le retour du téléphone mène à l'écran d'avant, pas à une fiche qui n'est plus là
function kzGuestSwap() { if (!sheets.some(s => s._ko)) return; kzGuestOff(); try { history.replaceState({v: KZ.from || 'disc', id: null}, ''); } catch (e) {} }
{ const _g = go; go = function (v) { if (v !== 'sheet' && sheets.some(s => s._ko)) kzGuestOff(NAV.pop); return _g.apply(this, arguments); }; }
{ const _v = viewSheet; viewSheet = async function (id) { const g = sheets.find(s => s._ko), sw = g && g.id !== id; if (sw) kzGuestSwap(); const r = await _v.apply(this, arguments); if ((sw || KZ.sw) && cur && cur.id === id) { KZ.sw = 0; navPush('sheet'); } return r; }; }
// sur PC, la liste reste à côté : une fiche seulement regardée n'y est pas
{ const _r = renderHome; renderHome = function () { const all = sheets; if (!all.some(s => s._ko)) return _r.apply(this, arguments); sheets = all.filter(s => !s._ko); try { return _r.apply(this, arguments); } finally { sheets = all; } }; }
function kzDockFit() { const d = document.querySelector('.kz-gdock'), v = $('v-sheet'); if (d && v) d.style.left = innerWidth < 900 ? '' : Math.round(v.getBoundingClientRect().left) + 'px'; }
addEventListener('resize', kzDockFit);
{ const _x = svExit; svExit = function () { if (cur && cur._ko) { stopPlay(); history.back(); return; } return _x.apply(this, arguments); }; }
{ const _m = moSong; moSong = function (s) { KZ.song = s; return _m.apply(this, arguments); }; }
// s : la fiche, qui : le pseudo ou « medi », bar : qui l'a écrite, dock : le bas de l'écran
async function kzGuest(s, qui, bar, dock) {
  const on = id => { const o = $(id); return o && !o.classList.contains('off'); }, song = on('ds-song') && KZ.song, prof = on('ko-prof') && KO.cur && KO.cur.n;
  if (sheets.some(x => x._ko)) { kzGuestSwap(); KZ.sw = 1; } else KZ.from = curView;
  KZ.back = song || prof ? () => { if (song) moSong(song); if (prof) koProf(prof); } : null;
  s.id = 'ko_' + uid(); s._ko = qui; sheets.push(s); document.querySelectorAll('.dp-ov').forEach(o => dpClose(o)); document.body.classList.add('kz-guest');
  await viewSheet(s.id); if (!cur || cur.id !== s.id) { kzGuestOff(); return false; } kzGuestDress(); window.scrollTo(0, 0);
  const hd = $('flr-head'), v = $('v-sheet'); if (hd) hd.insertAdjacentHTML('afterend', bar); if (v) v.insertAdjacentHTML('beforeend', dock); kzDockFit(); return true; }
// bloquer quelqu'un ferme sa fiche
{ const _b = koBlock; koBlock = async function (n, on) { const r = await _b.apply(this, arguments); if (on && cur && cur._ko === n) { KZ.back = null; history.back(); } return r; }; }
async function kzMedi(k) { const x = CATALOG[k]; if (!x) return;
  const s = catSheet(x); s.links = [];   // ses tutos sont déjà sur la page du morceau
  const ok = await kzGuest(s, 'medi', `<div class="dvv-au kz-gbar">${dvvAv('medi', 40)}<span class="dvv-aut"><b>${esc(dvvName('medi'))} <span class="dvv-off">Officiel</span></b><small>Préparée par Médi, à vérifier à l’oreille</small></span></div>`,
    dvvDock(`id="ds-like" onclick="dsLike(${k})"`, `id="ds-add" onclick="dsAdd(${k})"`, '').replace('dvv-dock', 'dvv-dock kz-gdock'));
  if (ok) dsVerSync(k); }
function kzGuestDress() { if (!cur || !cur._ko) return; const v = $('v-sheet'); if (!v) return;
  v.querySelectorAll('#flr-head *').forEach(e => e.childNodes.forEach(x => { if (x.nodeType === 3 && /^\s*\d+(re|e) fiche · /.test(x.textContent)) x.textContent = x.textContent.replace(/^\s*\d+(re|e) fiche · /, ''); }));
  v.querySelectorAll('.fp-sh b').forEach(e => { if (e.textContent.trim() === 'Mes prises') e.textContent = 'Ses prises'; });
  const sec = v.querySelector('.fp-sec'); if (sec) sec.style.display = (cur.media || []).length ? '' : 'none';
  const tu = $('fp-tutos'); if (tu) tu.style.display = (cur.links || []).length ? '' : 'none'; }
{ const _p = fpPerso; fpPerso = function () { const r = _p.apply(this, arguments); try { kzGuestDress(); } catch (e) {} return r; }; }
async function koFiche(n, fi) {
  const id = KO_REG[fi]; n = koPs(n); if (!id || !n || !koNeed(() => koFiche(n, fi))) return;
  let c, l; try { c = await koRpc('fiche_voir', {p_pseudo: n, p_id: id}); l = kzOn() ? (await kzDe(n)).filter(t => t.fiche === id) : []; } catch (e) { return koErr(e); }
  const aim = !!c && c._aime === true, nj = Math.max(0, +(c && c._nj) || 0), s = c && sheetClean(c); if (!s) { toast('Cette fiche n’est plus partagée.', true); return; }
  s.media = []; delete s.vis; delete s._nj; delete s._aime; (s.parts || []).forEach(p => { delete p.rec; delete p.recAlt; const q = calPropre(p.cal); if (q) p.cal = q; else delete p.cal; }); if (s.song) { delete s.song.ph; if (!MO_AP.test(s.song.artD || '')) delete s.song.artD; }
  KO.sheet = JSON.parse(JSON.stringify(s)); KO.from = n; KO.gid = id;
  l.forEach(t => { const mid = 'ko:' + t.path; if (t.partie != null) { const p = (s.parts || [])[t.partie]; if (p && !t.v) p.rec = {mediaId: mid, start: t.a, end: t.b || t.a + t.d, dur: t.b || t.a + t.d, at: t.le}; }
    else s.media.push({id: 'k' + t.id, mediaId: mid, kind: t.v ? 'video' : 'audio', name: t.nom, at: t.le, dur: t.b || t.d, a: t.a, b: t.b}); });
  const u = KO.cur && KO.cur.n === n ? KO.cur : koU((KO.amis.find(a => a.pseudo === n)) || {pseudo: n});
  const ok = await kzGuest(s, n, `<div class="dvv-au kz-gbar" role="link" tabindex="0" onclick="if(!event.target.closest('button'))koProf('${n}')">${dvvAv(u, 40)}<span class="dvv-aut"><b>${esc(n)}</b><small>${l.length ? 'avec ses prises' : 'sans ses prises'}</small></span>${koBtn(u, true)}<button type="button" class="ko-fm" onclick="koMore('${n}',${fi})" aria-label="Signaler ou bloquer">${koIc('dots', 20)}</button></div>`,
    dvvDock(`id="ko-like" data-k="${esc(n + ' ' + id)}" data-nj="${nj}" onclick="koLike('${n}',KO_REG[${fi}],!this.classList.contains('on'),+this.dataset.nj)"`, 'id="ko-add" onclick="koAdd()"', `${DVV_CARNET}Ajouter à mon carnet`).replace('dvv-dock', 'dvv-dock ko-dock kz-gdock'));
  if (ok) koLkPaint(n, id, aim, nj);
  if (ok) mes('fiche_ami_ouverte'); }
{ const _f = koFlush; koFlush = async function () { const r = await _f.apply(this, arguments); kzSoon(); return r; }; }
