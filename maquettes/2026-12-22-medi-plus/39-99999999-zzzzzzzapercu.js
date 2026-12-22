/* ═══ L'APERÇU SEULEMENT (jamais dans l'appli) : carnet en mémoire, prises fabriquées, micro et caméra simulés, le plan « où et quand » ═══ */
{ const S = {sheets: new Map(), media: new Map(), meta: new Map()}, K = s => s === 'meta' ? 'k' : 'id';
  Object.assign(DB, {open: async () => {}, get: async (s, k) => S[s].get(k), all: async s => [...S[s].values()], put: async (s, v) => { S[s].set(v[K(s)], v); return v; }, del: async (s, k) => { S[s].delete(k); }}); }
{ const _p = DB.put; DB.put = async (st, v) => { if (st === 'sheets') plsNote(v); return _p(st, v); }; }
const AP = {pool: [], wav: {}, ix: null};
// une vraie suite d'accords grattée, en cordes pincées de synthèse (pour que les lecteurs et l'export aient un son)
function apWav(noms, sec, seed) {
  const sr = 22050, n = Math.floor(sec * sr), o = new Float32Array(n), base = [82.41, 110, 146.83, 196, 246.94, 329.63]; let rs = seed || 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 1073741823.5 - 1;
  const bt = .69, coups = [0, 1, 1.5, 2.5, 3, 3.5];
  for (let m = 0; m * 4 * bt < sec; m++) { const c = LIB.find(x => x.n === noms[m % noms.length]) || LIB[0];
    coups.forEach((t, q) => { c.f.forEach((f, i) => { if (f < 0) return; const fr = base[i] * Math.pow(2, f / 12), L = Math.round(sr / fr), b = Array.from({length: L}, rnd), d0 = Math.floor((m * 4 + t) * bt * sr + (q % 2 ? 5 - i : i) * .011 * sr); let p = 0, y = 0; for (let k = 0; k < sr * .95 && d0 + k < n; k++) { const v = b[p], w = b[(p + 1) % L]; b[p] = (v + w) * .4965; p = (p + 1) % L; y += .35 * (v - y); o[d0 + k] += y * (q ? .13 : .2) * Math.min(1, (sr * .95 - k) / 2500); } }); }); }
  let mx = 0; for (const v of o) mx = Math.max(mx, Math.abs(v)); const B = new DataView(new ArrayBuffer(44 + n * 2)), W = (p, s) => [...s].forEach((c, i) => B.setUint8(p + i, c.charCodeAt(0)));
  W(0, 'RIFF'); B.setUint32(4, 36 + n * 2, true); W(8, 'WAVEfmt '); B.setUint32(16, 16, true); B.setUint16(20, 1, true); B.setUint16(22, 1, true); B.setUint32(24, sr, true); B.setUint32(28, sr * 2, true); B.setUint16(32, 2, true); B.setUint16(34, 16, true); W(36, 'data'); B.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) B.setInt16(44 + i * 2, o[i] / mx * 24000, true); return new Blob([B], {type: 'audio/wav'});
}
// micro et caméra bloqués dans un aperçu : on joue une guitare à la place
{ const g = async c => { const ac = audio(); await ac.resume().catch(() => {}); const d = ac.createMediaStreamDestination(), b = await ac.decodeAudioData(await apWav(['Em7', 'G', 'Dsus4', 'Asus4'], 16, 31).arrayBuffer()), s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(d); s.start();
    const st = d.stream; if (c && c.video) { const v = document.createElement('canvas'); v.width = 360; v.height = 640; const x = v.getContext('2d'), im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mediSVG('contente', {size: 200, anim: 'still'}).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('class="mb"', 'fill="#ff8a2a"').replace(/class="ms"/g, 'fill="none" stroke="#121014" stroke-width="10" stroke-linecap="round"')); const t0 = performance.now(), id = setInterval(() => { const t = (performance.now() - t0) / 1000; x.fillStyle = '#34414a'; x.fillRect(0, 0, 360, 640); if (im.complete) x.drawImage(im, 80 + Math.sin(t * 4) * 10, 210 - Math.abs(Math.sin(t * 4.5)) * 24, 200, 208); }, 40); v.captureStream(25).getVideoTracks().forEach(t => { st.addTrack(t); const z = t.stop.bind(t); t.stop = () => { clearInterval(id); z(); }; }); } return st; };
  try { Object.defineProperty(navigator, 'mediaDevices', {configurable: true, value: {getUserMedia: g, enumerateDevices: async () => [], addEventListener() {}, removeEventListener() {}}}); } catch (e) {} }

const AP_T = ['Wonderwall', 'Hallelujah', 'Knockin', 'Je l’aime à mourir', 'Zombie', 'Hotel California', 'Let Her Go', 'Perfect', 'Mistral gagnant', 'Morgane de toi', 'Lady Melody', 'How to Save a Life', 'Foule sentimentale', 'Les Champs'];
const AP_P = [['Premier essai', 24, 21], ['Le refrain, plus lent', 18, 14], ['Avec le capo', 27, 9], ['Presque', 22, 4], ['La bonne', 25, 1], ['Encore une', 20, 0]];
async function apInit() {
  const M = [...CATALOG, ...CATALOG_V1];
  for (const t of AP_T) { const x = M.find(z => z.t.startsWith(t)); if (x) AP.pool.push(await catAdd(x)); }
  for (let i = 0; i < AP_P.length; i++) await DB.put('media', {id: 'ap-m' + i, blob: apWav(i % 2 ? ['G', 'D', 'Em', 'C'] : ['Em7', 'G', 'Dsus4', 'Asus4'], AP_P[i][1], 11 + i * 97), type: 'audio/wav'});
}
async function apSet(o) {   // le carnet et l'abonnement de la scène
  if (!AP.pool.length) await apInit();
  document.querySelectorAll('.dp-ov').forEach(x => x.remove()); document.body.classList.remove('dp-lock'); plsHide(); try { shvClose(); } catch (e) {} try { fpPopClose(); } catch (e) {} try { createAskClose(true); } catch (e) {} const sp = $('sh-pop'); if (sp) sp.classList.remove('on');
  for (let i = 0; i < 5; i++) if (document.body.classList.contains('tm-on')) { gmBack(true); await new Promise(r => setTimeout(r, 60)); }
  document.querySelectorAll('.ap-nt').forEach(x => x.remove());
  Object.assign(PLS, {plan: 'free', form: 'an', bf: 0, bp: {}, non: {}, carte: '', go: null, rem: null, offre: 0, don: 0, jr: 7, back: null, kind: null}, o.pls || {});
  for (const s of await DB.all('sheets')) await DB.del('sheets', s.id);
  kzGuestOff(); const L = AP.pool.slice(0, (o.n || 6) + (o.aj || 0)).map(clone); if (o.aj) L.slice(o.n).forEach(s => { s.fromCat = true; delete s.sg; }); if (o.aj && o.jo) L.unshift(L.pop()); const now = Date.now(); L.forEach((s, i) => { s.updatedAt = s.createdAt = now - i * 864e5; });
  SB.s = null; L[0].media = AP_P.slice(0, o.p || 0).map((q, i) => ({id: 'ap-' + i, mediaId: 'ap-m' + i, name: q[0], kind: 'audio', at: now - q[2] * 864e5 - 36e5, dur: q[1]}));
  sheets.length = 0; for (const s of L) { sheets.push(s); await DB.put('sheets', s); }
  draft = null; cur = null; try { tmTest.cpt('fiches', 0); } catch (e) {}
}
const AP_S = [
  ['Toujours là, sans insister', [
    ['Une pastille dans ton Profil', 'En haut, à côté de la molette', async () => { await apSet({n: 6}); go('plus'); }, 'Touche « Médi+ » en haut'],
    ['Une carte en haut des Réglages', 'Où tu en es, et la page Médi+', async () => { await apSet({n: 6}); go('plus'); setTimeout(pfSettings, 500); }, 'Touche la carte'],
    ['La vitrine de Médi', 'Les 8 packs : à l’unité, ou avec Médi+ à vie', async () => { await apSet({n: 6}); go('plus'); setTimeout(() => tmTest.va('vitrine'), 500); }, 'Touche le bandeau, ou un pack']]],
  ['Quand le carnet se remplit', [
    ['8 fiches à toi sur 10', 'Mes fiches, à 8, 9 et 10', async () => { await apSet({n: 8, aj: 4}); go('home'); }, 'Touche la bulle de Médi', 1],
    ['Créer la 11e', 'Au moment où tu touches Créer', async () => { await apSet({n: 10, aj: 2}); go('home'); }, 'Touche « Créer »'],
    ['Ajouter sans compter', 'Déjà 10 à toi : tu en ajoutes quand même', async () => { await apSet({n: 10, aj: 2}); go('home'); await kzMedi(CATALOG.findIndex(x => !dsMine(x))); }, 'Touche « Ajouter »', 1],
    ['La 11e, en t’enregistrant', 'Sur une fiche ajoutée : ta prise est gardée', async () => { await apSet({n: 10, aj: 2, jo: 1}); apFiche(); }, 'Enregistre-toi, puis Garder', 1],
    ['La 3e prise d’une fiche', 'Au-dessus de Mes prises', async () => { await apSet({n: 6, p: 3}); apFiche(); }, 'Touche la bulle de Médi'],
    ['La 6e prise d’une fiche', 'Dans Modifier, quand tu enregistres', async () => { await apSet({n: 6, p: 5}); apEdit(); }, 'Enregistrer, puis Audio']]],
  ['Quand tu touches une option réservée', [
    ['Partager ta vidéo', 'Le son amélioré, et sans ma signature', async () => { await apSet({n: 6, p: 3}); cur = sheets[0]; viewSheet(cur.id); setTimeout(() => shvOpen(), 500); }, 'Touche « Son » ou « Médi »'],
    ['Montrer une vidéo à tes amis', 'Le son est gratuit, la vidéo est dans Médi+', apVid, 'Touche « Privée », puis « Amis »']]],
  ['Un mot de Médi, une fois', [
    ['7 jours joués', 'Une carte dans Mes fiches', async () => { await apSet({n: 6, pls: {carte: 'r1'}}); go('home'); }, 'Voir, ou la croix'],
    ['30 jours joués', 'Une offre dans ton Profil', async () => { await apSet({n: 7, pls: {carte: 'r5'}}); go('plus'); setTimeout(() => scrollTo({top: 330, behavior: 'smooth'}), 900); }, 'Descends un peu']]],
  ['Une fois abonné', [
    ['L’essai commence', 'La bienvenue, puis plus une pub', async () => { await apSet({n: 6}); go('home'); PLS.form = 'an'; plsAchat(); }, 'Le carnet est sans fin'],
    ['2 jours avant la fin', 'Une notification, et une carte', async () => { await apSet({n: 12, pls: {plan: 'essai', jr: 2, carte: 'r4'}}); go('home'); setTimeout(apNotif, 700); }, 'Touche « Gérer »'],
    ['Mon abonnement', 'Changer de formule, arrêter', async () => { await apSet({n: 12, pls: {plan: 'abo'}}); go('plus'); setTimeout(() => { pfSettings(); plsG(); }, 500); }, 'Ferme : la carte des Réglages'],
    ['Si tu arrêtes', 'Tes fiches restent toutes là', async () => { await apSet({n: 14, pls: {plan: 'fini'}}); go('home'); setTimeout(plsFin, 500); }, 'Puis touche « Créer »']]],
  ['À part : prendre la fiche d’un ami', [
    ['Avec son rythme, ou sans', 'Médi te demande, une seule fois', () => apAmi(1, 0), 'Touche « Ajouter »', 1],
    ['Sa pochette est sa photo', 'Elle ne vient pas, Médi le dit', () => apAmi(0, 1), 'Touche « Ajouter »', 1]]]];
async function apAmi(ry, ph) {   // une fiche d'exemple, comme celle d'un ami
  await apSet({n: 6}); SB.s = {user: {id: '00000000-0000-4000-8000-000000000000', email: ''}}; KO.me = {pseudo: 'lulu'}; go('home');
  const s = clone(AP.pool.find(x => x.title.startsWith(ry ? 'Let Her Go' : 'Perfect'))); if (!ry) s.parts.forEach(p => { p.rhythm = null; }); s.media = []; s.links = []; if (ph) s._ph = 1; KO.sheet = clone(s); KO.from = 'zoe'; KO.cur = null;
  if (ry) { s.parts[0].rec = {mediaId: 'ko:ap', start: 0, end: 18, dur: 18, at: Date.now() - 864e5}; s.media = [{id: 'k1', mediaId: 'ko:ap', kind: 'audio', name: 'Ma version', at: Date.now() - 864e5, dur: 18}]; }
  if (!await DB.get('media', 'ko:ap')) await DB.put('media', {id: 'ko:ap', blob: apWav(['G', 'D', 'Em', 'C'], 18, 301), type: 'audio/wav'});
  const u = {n: 'zoe', lien: 'ami'}; await kzGuest(s, 'zoe', `<div class="dvv-au kz-gbar">${dvvAv(koU({pseudo: 'zoe'}), 40)}<span class="dvv-aut"><b>zoe</b><small>${ry ? 'avec ses prises' : 'sans ses prises'}</small></span></div>`, `<div class="ds-act dvv-dock ko-dock kz-gdock"><button type="button" class="ds-add" id="ko-add" onclick="koAdd()">${DVV_CARNET}Ajouter à mon carnet</button></div>`);
}
function apFiche() { viewSheet(sheets[0].id); setTimeout(() => { const h = $('fp-perso'); if (h) scrollTo({top: h.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth'}); }, 700); }
function apEdit() { editSheet(sheets[0].id); setTimeout(() => { const h = $('cr-mp'); if (h) scrollTo({top: h.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth'}); }, 700); }
function apNotif() { const d = document.createElement('div'); d.className = 'ap-nt'; d.innerHTML = `${plsMedi(34)}<span><b>Ton essai Médi+ finit dans 2 jours</b><small>Rien à faire pour continuer. Pour arrêter : Réglages, Médi+.</small></span>`; d.onclick = () => { d.remove(); plsG(); }; document.body.appendChild(d); setTimeout(() => d.remove(), 7000); }
function apPlan() {
  plsHide(); let o = $('ap'); if (o) return o.classList.add('on');
  o = document.createElement('div'); o.id = 'ap'; let i = 0;
  o.innerHTML = `<div class="ap-b"><header>${plsMedi(76, 'contente', 'jump')}<h1>Où et quand on voit ${PLS_N}</h1><p>C’est ta vraie appli. Touche un moment, essaie-le, puis reviens ici avec « Plan ».</p></header>
    ${AP_S.map(([t, L], g) => `<section><h2>${t}</h2><div class="ap-l">${L.map((x, k) => `<button type="button" onclick="apGo(${g},${k})"><i>${++i}</i><span><b>${x[0]}${x[4] ? '<em>Nouveau</em>' : ''}</b><small>${x[1]}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}</div></section>`).join('')}
    <section><h2>Où on ne le voit jamais</h2><p>À l’ouverture de l’appli, dans Découvrir, le Hub, l’accordeur et le métronome, et pendant que tu joues ou que tu t’enregistres. Une proposition par semaine au plus, et rien les trois premiers jours, sauf si tu arrives à ta 11e fiche à toi.</p></section>
    <section><h2>Ce qui a changé</h2><ul><li>Seules les fiches à toi comptent dans les 10 : créées, modifiées, ou enregistrées. En ajouter reste gratuit et sans fin.</li><li>La prise ou le changement qui fait la 11e est toujours gardé, et offert. Médi en parle après.</li><li>À partir de la 12e, il demande avant de commencer : une petite pub et c’est gratuit, ou Médi+. Jamais de blocage.</li><li>Le cadeau des trois premiers jours est retiré : il ne sert plus.</li></ul></section><section><h2>Et depuis le 17 décembre</h2><ul><li>« Toute la loge » est devenu « les 8 packs de la vitrine ». Les légendes et les récompenses des défis se gagnent en jouant, elles ne s’achètent pas.</li><li>Le compteur « 8 sur 10 » à côté du titre n’a plus de place : il est dans la bulle.</li><li>La pastille est posée dans le nouveau Profil.</li></ul></section>
    <section><h2>Simulé ici</h2><p>La fenêtre de Google, la pub (5 secondes), le micro et la caméra, tous les prix, la connexion, tes amis, et le menu Partager du téléphone. Les morceaux et les prises sont des exemples, les pochettes sont celles de Médi.</p></section></div>`;
  document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
}
async function apGo(g, k) {
  const x = AP_S[g][1][k]; $('ap').classList.remove('on'); let p = $('ap-p'); if (!p) { p = document.createElement('button'); p.type = 'button'; p.id = 'ap-p'; p.onclick = apPlan; document.body.appendChild(p); }
  p.innerHTML = `<b>Plan</b><span>${x[3]}</span>`; await x[2]();
}
const AP_VID = '';
/* une vidéo dans les prises, et un compte d'exemple, pour « Qui voit cette vidéo ? » */
sbFresh = async () => false;
async function apVid() {
  await apSet({n: 6, p: 3}); SB.s = {user: {id: '00000000-0000-4000-8000-000000000000', email: ''}}; KO.me = {pseudo: 'lulu'}; apKz();
  if (!await DB.get('media', 'ap-vid')) { const b = atob(AP_VID), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); await DB.put('media', {id: 'ap-vid', blob: new Blob([u], {type: 'video/webm'}), type: 'video/webm'}); }
  const s = sheets[0]; s.media.push({id: 'ap-v', mediaId: 'ap-vid', name: 'Ma version', kind: 'video', at: Date.now() - 36e5, dur: 6}); await DB.put('sheets', s);
  viewSheet(s.id); setTimeout(() => { const b = document.querySelector('#fp-perso [onclick*="ap-v\'"]'); if (b) b.click(); }, 900);
}
function apKz() { KZ.st = plsOn() ? {max_audio: 10800, max_video: 1800, max_video_prise: 120} : {max_audio: 1800, max_video: 0, max_video_prise: 120}; }
kzSync = async () => { apKz(); cofAll().forEach(o => { if (kzIs(o.m) && !KZ.mine.includes(o.m.mediaId)) KZ.mine.push(o.m.mediaId); }); return {}; };
{ const _m = plsMaj; plsMaj = function () { apKz(); return _m.apply(this, arguments); }; }
/* le menu Partager du téléphone est bloqué dans un aperçu : on montre la fin du geste, sans fabriquer la vidéo pour de vrai */
function apEnvoi(nom) { document.querySelectorAll('.ap-sh').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'pls-st ap-sh'; d.innerHTML = `<div><span class="sim">Fenêtre simulée : c’est ton téléphone qui l’affiche</span><h4>Partager</h4><p>${esc(nom)}</p><p>Ici, tu choisis où l’envoyer : un message, Instagram, tes fichiers…</p><button type="button" onclick="this.closest('.ap-sh').remove()">Fermer</button></div>`; d.onclick = e => { if (e.target === d) d.remove(); }; document.body.appendChild(d); }
shSend = async (b, n) => { apEnvoi(n); return true; };
gmSave = (b, n) => { apEnvoi(n); return true; };
gmPrint = () => apEnvoi('Ta fiche en PDF');
shvShare = async function () {
  if (SHV.busy || !SHV.A) return; shvStop(); ex2Close(); SHV.busy = true; const pg = $('ex2-prog');
  pg.innerHTML = `${mediSVG('concentree', {size: 56, anim: 'breathe'})}<div><b>Je fabrique ta vidéo…</b><div class="ex2-pb"><i id="shv-bi"></i></div><small>Elle est fabriquée dans ton téléphone.</small></div>`; pg.classList.add('on');
  for (let i = 1; i <= 24; i++) { await new Promise(r => setTimeout(r, 100)); const b = $('shv-bi'); if (b) b.style.width = Math.round(i / 24 * 100) + '%'; }
  SHV.busy = false; pg.classList.remove('on'); pg.innerHTML = ''; if (SHV.A) apEnvoi(shFile(cur, 'mp4'));
};
setTimeout(apPlan, 300);
