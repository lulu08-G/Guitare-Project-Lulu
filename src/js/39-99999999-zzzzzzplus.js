/* ═══════ MÉDI+ (23/12, pour tout le monde ; maquette validée le 22/12) ═══════
   Où il vit : pastille dans le Profil, carte en tête des Réglages, la vitrine. Quand il se propose : le carnet se remplit (8, 9, 10 puis la 11e fiche ;
   3, 4, 5 prises puis la 6e), une option réservée de la vidéo, 7 et 30 jours joués, la fin de l'essai. Jamais plus d'une proposition par semaine hors du geste.
   PÉRIODE DE TEST : rien n'est payé (serveur : plus_test, 20261223120000_medi_plus.sql) et il n'y a pas encore de vraie pub : plsAchat et plsAd sont les
   deux seuls endroits à brancher (RevenueCat, AdMob). OUVERT.plus = false (39-8) coupe tout : plus de limite, plus aucune proposition.
   PLS.a = ce qu'on a ({form: mois | an | vie, essai, fin, source}), gardé sur le téléphone (gms_plus_a). « À vie » n'est JAMAIS redemandé au serveur :
   si l'appli s'arrête un jour, il reste ouvert (promis dans les conditions). Le reste (places gagnées, bulles fermées) : gms_plus, synchronisé. */
var PLS = Object.assign({bf: 0, bp: {}, non: {}, don: 0, vu: {}, prop: 0}, LS.get('gms_plus', null) || {}, {a: LS.get('gms_plus_a', null), form: 'an', carte: '', go: null, tm: 0});
function plsSave() { LS.set('gms_plus', {bf: PLS.bf, bp: PLS.bp, non: PLS.non, don: PLS.don, vu: PLS.vu, prop: PLS.prop}); }
function plsA_(a) { PLS.a = a && ['mois', 'an', 'vie'].includes(a.form) ? {form: a.form, essai: !!a.essai, fin: a.form === 'vie' ? null : +a.fin || 0, source: a.source || 'test'} : null; LS.set('gms_plus_a', PLS.a); }
Object.defineProperty(PLS, 'plan', {get() { const a = PLS.a; return !OUVERT.plus || !a ? 'free' : a.form === 'vie' ? 'vie' : a.fin > Date.now() ? (a.essai ? 'essai' : 'abo') : 'fini'; }});
Object.defineProperty(PLS, 'jr', {get() { return PLS.a && PLS.a.fin ? Math.max(1, Math.ceil((PLS.a.fin - Date.now()) / 864e5)) : 0; }});
const plsJours = () => { try { return +(TME && TME.toJSON().cpt.jours) || 0; } catch (e) { return 0; } };
const PLS_F = 10, PLS_P = 5;
/* « à toi » (choix de Lucas, 22/12) : seules comptent les fiches qu'on crée, qu'on modifie ou où on s'enregistre ; une fiche ajoutée sans y toucher ne compte pas */
const plsMien = s => !(s.fromCat || s.de) || !!s.mien;
const plsA = () => sheets.filter(s => !s._ko && plsMien(s)).length;
const plsSig = s => { let h = 7; const t = JSON.stringify([s.memo || '', (s.media || []).length, (s.parts || []).map(p => [p.name || '', p.note || '', (p.chords || []).map(c => [c.name || c.n || '', c.frets || c.f || 0, c.emb || 0, c.ea || 0, c.rf || 0]), rhHas(p.rhythm) ? p.rhythm.cells || p.rhythm.strokes : 0, (p.rhs || []).length, (p.rec && p.rec.mediaId) || 0])]); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h; };
const PLS_SG = new Map();   // l'empreinte des fiches ajoutées, telles qu'elles étaient à l'ouverture (rien d'écrit dans la fiche tant qu'on n'y touche pas)
function plsNote(s) { if (!OUVERT.plus || !s || !s.id || s._ko || plsMien(s)) return; const g = plsSig(s), z = sheets.find(x => x.id === s.id), o = PLS_SG.has(s.id) ? PLS_SG.get(s.id) : z && z !== s ? plsSig(z) : g;
  if (o !== g && !SY.quiet) { s.mien = 1; if (z) z.mien = 1; plsAMoi(s); } PLS_SG.set(s.id, g); }
setTimeout(() => { if (OUVERT.plus) sheets.forEach(s => { if (!s._ko && !plsMien(s) && !PLS_SG.has(s.id)) PLS_SG.set(s.id, plsSig(s)); }); }, 1500);
{ const _p = DB.put; DB.put = function (st, v) { if (st === 'sheets') try { plsNote(v); } catch (e) { console.error(e); } return _p.apply(this, arguments); }; }
{ const _k = koStrip; koStrip = function () { const c = _k.apply(this, arguments); delete c.mien; return c; }; }   // « à toi » ne part pas chez les autres
// la fiche qui dépasse est toujours gardée, et offerte : Médi n'en parle qu'après, une seule fois
function plsAMoi(s) { const n = plsA() + (sheets.some(x => x.id === s.id && x.mien) ? 0 : 1); if (plsOk() || n <= plsMaxF()) return; PLS.bf = n - PLS_F; PLS.don = 1; plsSave(); setTimeout(() => plsOffre(s.title), 1500); }
function plsOffre(t) {
  PLS.kind = null; PLS.go = null;
  plsShow(plsSay('contente', `<b>${esc(t || 'Celle-là')}, c’est ta ${plsA()}e fiche à toi !</b> Elle est gardée, je te l’offre. Pour les suivantes, tu choisis.`) + plsBt('or', 'plsP2()', 'Essayer 7 jours offerts', 'Puis un carnet sans fin. Rien à payer avant.') + plsBt('cr', 'plsHide()', 'Continuer gratuitement', 'Une petite pub à chaque nouvelle fiche à toi'), 'bas');
}
const plsOk = () => !OUVERT.plus || plsOn();   // rien ne limite
function plsVie() { return !!(PLS && PLS.plan === 'vie'); }   // les 8 packs de la vitrine : avec « À vie » seulement
function plsOn() { return !!(PLS && ['essai', 'abo', 'vie'].includes(PLS.plan)); }
const plsPrises = s => ((s && s.media) || []).filter(m => m.kind === 'video' || m.kind === 'audio').length;
const plsMaxF = () => PLS_F + PLS.bf, plsMaxP = s => PLS_P + (PLS.bp[s && s.id] || 0);
// l'icône : Médi et sa pastille « + » (I1)
function plsMedi(s, e, anim) {
  return mediSVG(e || 'neutre', {size: s, anim: anim || 'still', label: 'Médi+'}).replace('</svg>', '<circle cx="182" cy="40" r="36" class="pls-r"/><circle cx="182" cy="40" r="28" class="pls-c"/><path d="M182 26v28M168 40h28" class="pls-x"/></svg>');
}
const PLS_N = 'Médi<i class="pls-o">+</i>';
const plsNom = s => `<span class="pls-n">${plsMedi(s)}<span>${PLS_N}</span></span>`;

/* ── les fenêtres : une feuille du bas, ou une page entière ── */
function plsShow(html, cls) {
  let o = $('pls'); if (!o) { o = document.createElement('div'); o.id = 'pls'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o && o.classList.contains('bas')) plsHide(); }); }
  const neuf = o.className !== 'on ' + cls; o.className = 'on ' + cls; o.innerHTML = `<div class="pls-b${neuf ? ' in' : ''}" role="dialog" aria-modal="true">${html}</div>`; document.body.classList.add('pls-lock');
}
function plsHide() { clearInterval(PLS.tm); const o = $('pls'); if (o) o.remove(); document.body.classList.remove('pls-lock'); }
const plsSay = (e, t) => `<div class="pls-say">${mediSVG(e, {size: 62, anim: 'jump'})}<div class="bulle">${t}</div></div>`;
const plsBt = (cls, fn, t, s) => `<button type="button" class="pls-bt ${cls}" onclick="${fn}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
NAVX.unshift(['#pls.bas', () => plsHide()], ['#pls.p2', () => plsP2X()]);

/* ── le carnet est rempli (L1 + L3), la 6e prise (Q2) ── */
function plsPlein(kind, go) {
  PLS.go = go; PLS.kind = kind; mes('plus_porte', kind); const F = kind === 'f', n = F ? plsA() : plsPrises(PLS.s), t = F ? '' : esc((PLS.s && PLS.s.title) || 'cette fiche');
  plsShow(plsSay('contente', F ? `<b>${n} fiches à toi, chapeau !</b> Pour en faire une de plus, tu choisis.` : `<b>${n} prises de ${t} : tu ne lâches rien !</b> Pour garder la suivante, tu choisis.`)
    + plsBt('or', 'plsP2(1)', 'Essayer 7 jours offerts', 'Puis un carnet sans fin. Rien à payer avant.')
    + plsBt('cr', 'plsAd()', 'Regarder une courte vidéo', F ? 'Tu gagnes une place de plus' : 'Tu gagnes une prise de plus')
    + (F ? '' : plsBt('gr', 'plsRemp()', 'Remplacer une ancienne prise', 'Gratuit, la nouvelle prend sa place'))
    + plsBt('nu', 'plsTard()', 'Plus tard'), 'bas');
}
function plsTard() { plsHide(); PLS.go = null; toast('Pas de souci. Une petite pub suffira quand tu voudras continuer.'); }
function plsSuite(m) { const g = PLS.go; PLS.go = null; plsHide(); if (g) setTimeout(g, 60); if (m) toast(m); }
// la pub (pas encore de vraie : AdMob se branche ici) : seulement si on l'a demandée, fermable tout de suite, et elle donne la place dans tous les cas
function plsAd() {
  let s = 5; const F = PLS.kind === 'f';
  plsShow(`<div class="pls-adt"><span>Annonce</span><em id="pls-s">Ta place arrive dans ${s} s</em></div><div class="pls-ad"><svg viewBox="0 0 320 380" aria-hidden="true"><circle cx="160" cy="165" r="78" class="r1"/><circle cx="160" cy="165" r="54" fill="#f6f1ea"/><path d="M142 143l46 22-46 22z" fill="#2a6f6a"/><text x="160" y="300">Ici, une courte vidéo</text><text x="160" y="328" class="p">pas de pub pendant les tests</text></svg></div><div class="pls-bar"><i></i></div><p class="pls-sm">Tu peux fermer quand tu veux : ta place est gardée.</p>${plsBt('or', 'plsAdX()', 'Fermer')}`, 'plein adv');
  clearInterval(PLS.tm); PLS.tm = setInterval(() => { s--; const e = $('pls-s'); if (e) e.textContent = s > 0 ? `Ta place arrive dans ${s} s` : 'Ta place est prête'; if (s <= 0) clearInterval(PLS.tm); }, 1000);
}
function plsAdX() {
  clearInterval(PLS.tm); mes('plus_pub', PLS.kind);
  if (PLS.kind === 'f') PLS.bf = Math.max(PLS.bf, plsA() - PLS_F) + 1; else { const k = PLS.s.id; PLS.bp[k] = Math.max(PLS.bp[k] || 0, plsPrises(PLS.s) - PLS_P) + 1; }
  plsSave();
  plsSuite(PLS.kind === 'f' ? 'Une place de plus, c’est fait. À toi de créer !' : 'Une prise de plus, c’est fait. À toi de jouer !');
}
/* remplacer une ancienne prise : on choisit, puis elle ne part que quand la nouvelle est gardée */
function plsRemp() {
  const ms = PLS.s.media.filter(m => m.kind === 'video' || m.kind === 'audio').slice().sort((a, b) => (b.at || 0) - (a.at || 0));
  plsShow(plsSay('curieuse', 'Laquelle laisse sa place ? Elle reste là <b>tant que tu n’as pas gardé la nouvelle.</b>') + `<div class="pls-rl">${ms.map(m => `<button type="button" class="pls-rm" data-m="${m.id}" onclick="plsRempSel(this)"><span class="ic">${fpI(m.kind === 'video' ? 'cam' : 'mic')}</span><span class="t"><b>${esc(m.name)}</b><small>${fpDur(m.dur)} · ${new Date(m.at).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'})}</small></span><i></i></button>`).join('')}</div>` + `<button type="button" class="pls-bt or" id="pls-rg" disabled onclick="plsRempGo()"><b>Remplacer celle-ci</b></button>` + plsBt('nu', `plsPlein('p', PLS.go)`, 'Retour'), 'bas');
}
function plsRempSel(b) { document.querySelectorAll('.pls-rm').forEach(x => x.classList.toggle('on', x === b)); PLS.rsel = b.dataset.m; $('pls-rg').disabled = false; }
function plsRempGo() { PLS.rem = {s: PLS.s.id, m: PLS.rsel}; const m = PLS.s.media.find(x => x.id === PLS.rsel); plsSuite(`« ${m.name} » laissera sa place à la nouvelle.`); }

/* ── la page Médi+ (P2) ── */
const PLS_FM = [['an', 'À l’année', '2,08 € par mois', '24,99 €', 1], ['mois', 'Au mois', 'Sans engagement', '2,99 €', 1], ['vie', 'À vie', 'Une fois, avec les 8 packs', '59,99 €', 0]];
function plsP2(back) {
  if (back !== 0) mes('plus_page', PLS.kind || PLS.carte || curView);
  if (PLS.plan === 'essai' || PLS.plan === 'abo') PLS.form = 'vie';
  PLS.back = back ? PLS.kind : (back === 0 ? PLS.back : null); PLS.offre = plsJours() >= 30 && !PLS.a; const v = PLS.form === 'vie', o = PLS.offre;
  const L = [['Fiches à toi', '10, puis une pub chacune', 'Sans fin, sans pub'], ['Prises par fiche', '5, puis une pub chacune', 'Sans fin, sans pub'], ['Tes vidéos', 'Avec ma signature', 'À toi'], ['Son amélioré', 'Non', 'Oui'], ['Studio', '2 pistes', 'Sans limite de sons, 4 vidéos'], ['Partage entre amis', '30 min de son', '3 h de son, 30 min de vidéo'], ['Packs de la vitrine', 'À l’unité', v ? 'Les 8 compris' : 'Les 8, à vie']], deja = PLS.plan === 'essai' || PLS.plan === 'abo';
  const y = document.querySelector('#pls.p2 .pls-b'), st = y ? y.scrollTop : 0;
  plsShow(`<button type="button" class="pls-xx" onclick="plsP2X()" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <h2>Ce qui change avec ${plsNom(32)}</h2>
    <table class="pls-t"><tr><th></th><th>Gratuit</th><th class="o">Médi+</th></tr>${L.map(l => `<tr><td>${l[0]}</td><td>${l[1]}</td><td><b>${l[2]}</b></td></tr>`).join('')}</table>
    <p class="pls-sm pls-at">À toi : créées, modifiées ou jouées au micro. Ajouter des fiches sans y toucher reste gratuit.</p>
    <div class="pls-fm" role="radiogroup" aria-label="Formule">${PLS_FM.filter(x => !deja || x[0] === 'vie').map(([k, n, s, p, t]) => `<button type="button" role="radio" aria-checked="${k === PLS.form}" onclick="PLS.form='${k}';plsP2(0)"><i></i><span class="t"><b>${n}${t ? '<em>7 jours offerts</em>' : ''}</b><small>${o && k === 'an' ? 'La 1re année, puis 24,99 €' : s}</small></span><span class="p">${o && k === 'an' ? '19,99 €' : p}</span></button>`).join('')}</div>
    ${plsBt('or', 'plsStore()', v ? 'Acheter à vie · 59,99 €' : 'Essayer 7 jours gratuits')}
    <p class="pls-sm">${v ? `Un seul paiement, rien à renouveler.${deja ? ' Pense à arrêter ton abonnement dans Google Play juste après.' : ''}` : `7 jours gratuits, puis ${px(PLS.form)}, renouvelé tout seul. Je te préviens 2 jours avant la fin de l’essai. Tu arrêtes quand tu veux dans Google Play, et tu gardes Médi+ jusqu’au bout de ce qui est payé.`}</p>
    ${v ? '<p class="pls-sm pls-vie"><b>À vie, même si l’appli s’arrête un jour.</b> Ton carnet sans limite, tes prises, le son amélioré et tes packs restent ouverts sur ton téléphone, sans internet. Ce qui passe par nos serveurs (Découvrir en ligne, partage entre amis, synchro) dure tant que le service existe.</p>' : ''}
    <p class="pls-sm pls-ess">Période de test : rien n’est payé.</p>
    <p class="pls-lk"><button type="button" onclick="plsRest()">Restaurer mes achats</button><button type="button" onclick="cguOpen('achats')">Conditions d’achat</button></p>`, 'plein p2');
  if (st) document.querySelector('#pls .pls-b').scrollTop = st;
}
function plsP2X() { if (PLS.back) plsPlein(PLS.back, PLS.go); else plsHide(); }
const px = f => PLS.offre && f === 'an' ? '19,99 € la 1re année, puis 24,99 € par an' : {an: '24,99 € par an', mois: '2,99 € par mois', vie: '59,99 €'}[f];
function plsStore() {
  const v = PLS.form === 'vie', f = PLS_FM.find(x => x[0] === PLS.form); mes('plus_achat_vu', PLS.form);
  $('pls').insertAdjacentHTML('beforeend', `<div class="pls-st"><div role="dialog" aria-label="Achat d’essai"><h4>Médi+ · ${f[1]}</h4><p>C’est un essai : rien n’est payé. Plus tard, la fenêtre du Play Store s’ouvrira ici.</p><p><b>${v ? px('vie') : '7 jours gratuits, puis ' + px(PLS.form)}</b></p><button type="button" onclick="plsAchat(this)">Faire comme si</button><button type="button" class="n" onclick="this.closest('.pls-st').remove()">Non merci</button></div></div>`);
}
async function plsAchat(b) {
  if (b) b.disabled = true; let a = null;
  if (koIn()) try { a = await koRpc('plus_test', {p_form: PLS.form}); } catch (e) {}   // sur le compte ; sans compte ou sans réseau, sur le téléphone seulement
  plsA_(a || {form: PLS.form, essai: PLS.form !== 'vie', fin: Date.now() + 7 * 864e5, source: 'test'}); PLS.carte = ''; mes('plus_achat', PLS.form); plsMaj();
  plsShow(`<div class="pls-bv">${plsMedi(148, 'contente', 'jump')}<h2>Bienvenue dans ${PLS_N}</h2><div class="bulle">Ton carnet n’a plus de dernière page.${PLS.plan === 'vie' ? ' Et les 8 packs de la vitrine sont à toi.' : ''}${PLS.plan === 'essai' ? ' Je te préviens 2 jours avant la fin de l’essai.' : ''}</div>${plsBt('or', 'plsBvOk()', PLS.go ? (PLS.kind === 'f' ? 'Créer ma fiche' : 'Enregistrer ma prise') : 'On y va')}</div>`, 'plein bv');
}
/* le compte et le téléphone d'accord. Rien n'est jamais retiré sur une panne, et « à vie » ne se retire jamais d'ici. Rend vrai si le compte a Médi+. */
async function plsSync() {
  if (!OUVERT.plus || !koIn() || navigator.onLine === false) return false;
  let a; try { a = await koRpc('plus_moi'); } catch (e) { return null; }
  if (a && a.form) { const x = JSON.stringify(PLS.a); if (!(plsVie() && a.form !== 'vie')) plsA_(a); if (JSON.stringify(PLS.a) !== x) plsMaj(); return !!a.on; }
  if (plsOn() && PLS.a.source === 'test') try { const b = await koRpc('plus_test', {p_form: PLS.a.form}); if (b && b.fin && PLS.a.fin) b.fin = Math.min(+b.fin, PLS.a.fin); plsA_(b); } catch (e) {}   // pris sans compte : il rejoint le compte
  return plsOn();
}
async function plsRest() {
  if (!koIn()) return toast('Connecte-toi d’abord : tes achats suivent ton compte.', true);
  const r = await plsSync(); toast(r === null ? 'Le serveur ne répond pas. Réessaie plus tard.' : r || plsOn() ? 'Médi+ est là.' : 'Aucun achat sur ce compte.', r === null); if (r && $('pls')) plsHide();
}
function plsBvOk() { if (PLS.go) return plsSuite(); plsHide(); }

/* ── Mon abonnement (G1, G2, G3) : la carte en tête des Réglages (A2) y mène ── */
function plsG() {
  const j = PLS.jr || 7, d = new Date((PLS.a && PLS.a.fin) || Date.now() + j * 864e5).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long'}), n = plsA(), m = plsMaxF(), fm = PLS.a ? PLS.a.form : 'an', c = fm === 'mois' ? ['au mois', '2,99 € par mois'] : ['à l’année', '24,99 € par an'];
  const cpt = `<p class="pls-sm">${koIn() ? 'Ton Médi+ suit ton compte sur tes autres téléphones.' : 'Connecte-toi pour retrouver Médi+ sur un autre téléphone.'}</p><p class="pls-lk"><button type="button" onclick="cguOpen('achats')">Conditions d’achat</button></p>`, stop = plsBt('gr', 'plsPlay()', PLS.a && PLS.a.source === 'play' ? 'Gérer ou arrêter dans Google Play' : 'Rendre Médi+ (période de test)');
  dpOpen('pls-g', `<h2>Mon abonnement</h2>` + (PLS.plan === 'essai' ? `<div class="pls-cd">${plsMedi(54, 'contente')}<span><b>Essai gratuit</b><small>Encore ${j} jour${j > 1 ? 's' : ''}, jusqu’au ${d}</small></span></div><div class="pls-cd"><span><b>Ensuite</b><small>Médi+ ${c[0]}, ${c[1]}, à partir du ${d}. Si tu arrêtes avant, tu ne paies rien.</small></span></div>${stop}${cpt}`
    : plsOn() ? `<div class="pls-cd">${plsMedi(54, 'contente')}<span><b>Médi+ ${PLS.plan === 'vie' ? 'à vie' : c[0]}</b><small>${PLS.plan === 'vie' ? 'Rien à renouveler' : 'Prochain paiement le ' + d}</small></span></div>${PLS.plan === 'vie' && PLS.a.source !== 'test' ? '' : stop}<p class="pls-sm">${PLS.plan === 'vie' ? 'Il reste ouvert sur ton téléphone, même si l’appli s’arrête un jour. ' : ''}Merci de faire vivre l’appli.</p>${cpt}`
    : `<div class="pls-cd col"><span><b>Gratuit</b><small>${n} fiche${n > 1 ? 's' : ''} à toi sur ${Math.max(m, n)}</small></span><span class="pls-j"><i style="width:${Math.min(100, n / m * 100)}%"></i></span><small>5 prises par fiche. Vidéos avec ma signature.</small></div>${plsBt('or', 'plsP2()', 'Découvrir Médi+')}${plsBt('nu', 'plsRest()', 'Restaurer mes achats')}`), 'pls-gp');
}
async function plsPlay() {
  if (PLS.a && PLS.a.source === 'play') { window.open('https://play.google.com/store/account/subscriptions?package=com.mediguitare.app', '_blank'); return; }
  const a = PLS.a; if (koIn()) try { await koRpc('plus_test', {p_form: null}); } catch (e) { toast('Pas de réseau. Réessaie plus tard.', true); return; }
  plsA_(null); if (a) plsPrive(); plsMaj(); toast('Médi+ est rendu. Tes fiches et tes prises restent là.');
}

/* ── une option réservée (R2, R3) : une petite bulle, pas la grande page ── */
function plsRes(k) {
  PLS.go = null; PLS.kind = null;
  plsShow(plsSay('curieuse', k === 'snd' ? 'Le son amélioré, <b>c’est dans Médi+.</b> Écoute-le d’abord sur ta prise, c’est cadeau.' : k === 'net' ? 'Montrer une vidéo à tes amis, <b>c’est dans Médi+</b> : 30 minutes, 2 minutes par vidéo. Un audio, lui, se partage gratuitement.' : k === 'netq' ? 'Tes 30 minutes en ligne sont prises. <b>Avec Médi+, tu as 3 heures.</b> Ou repasse une prise en privé, ça libère sa place.' : 'Ta vidéo sans ma signature, <b>c’est dans Médi+.</b> Avec, elle part tout de suite et c’est gratuit.')
    + (k === 'snd' ? plsBt('cr', 'plsEcoute()', 'Écouter 10 secondes') : '') + plsBt('or', 'plsP2()', 'Essayer 7 jours offerts') + plsBt('nu', 'plsHide()', k === 'me' ? 'Garder la signature' : 'Plus tard'), 'bas res');
}
async function plsEcoute() {
  plsHide(); const A = SHV.A; if (!A || !A.buf) return; shvStop(); EX2.snd = 'lab';
  const ac = SHV.pac || (SHV.pac = new AudioContext()); ac.resume().catch(() => {}); let n = ac.destination; try { n = await SHV.sink(ac, ac.destination); } catch (e) {}
  EX2.snd = 'raw'; const s = ac.createBufferSource(); s.buffer = A.buf; s.connect(n); s.start(0, A.a, 10); SHV.psrc = s; ex2Dance(true); toast('Voilà ta prise avec le son amélioré.'); s.onended = () => { if (SHV.psrc === s) { SHV.psrc = null; ex2Dance(false); } };
}
{ const _o = ex2Opt; ex2Opt = function (k, v) { if (!plsOk() && ((k === 'snd' && v === 'lab') || (k === 'me' && v === 'off'))) return plsRes(k); return _o.apply(this, arguments); }; }
{ const _t = ex2Tool; ex2Tool = function (k) { const r = _t.apply(this, arguments); if (!plsOk() && EX2.open === k) document.querySelectorAll(k === 'snd' ? '#ex2-sh [data-o="lab"]' : k === 'me' ? '#ex2-sh [data-o="off"]' : '#ex2-none').forEach(b => b.classList.add('pls-lk1')); return r; }; }

/* ── une prise passée en « Amis » : la vidéo, ou plus de 30 minutes de son ── */
{ const _s = kzSet; kzSet = async function (id, v) { const o = v === 'ami' && !plsOk() && kzFind(id); if (o && o.m.kind === 'video') return plsRes('net'); if (o && kzUsed('audio') + kzD(o.m) > 1800) return plsRes('netq'); return _s.apply(this, arguments); }; }

{ const _a = kzAsk; kzAsk = function (id) { const r = _a.apply(this, arguments), o = !plsOk() && kzFind(id), v = $('kz-vis'); if (o && v && o.m.kind === 'video') { const q = v.querySelector('.kz-q'), b = v.querySelectorAll('.ko-vr b')[1]; if (q) q.remove(); if (b) b.classList.add('pls-lk1'); } return r; }; }

/* ── les portes : tout ce qui ajoute une fiche ou une prise passe ici, AVANT de commencer ── */
const plsPorteF = go => { if (plsOk() || plsA() < plsMaxF()) return false; plsPlein('f', go); return true; };
// une fiche ajoutée qu'on veut faire sienne : la première au-delà de 10 est offerte (plsAMoi), les suivantes demandent avant de commencer
const plsPorteM = go => { if (!cur || cur._ko || cofIsBox(cur) || plsMien(cur) || !PLS.don) return false; return plsPorteF(go); };
{ const _e = flrEdit; flrEdit = function () { if (plsPorteM(() => _e())) return; return _e.apply(this, arguments); }; }
const plsPorteP = go => { if (plsOk() || !cur || cofIsBox(cur) || plsPrises(cur) < plsMaxP(cur)) return false; PLS.s = cur; plsPlein('p', () => { if (curView === 'ed') crEditEnter(); go(); }); return true; };
{ const _c = createAsk; createAsk = function (e) { const m = $('create-ask'); if (!(m && m.classList.contains('on')) && plsPorteF(() => _c())) { if (e) e.stopPropagation(); return; } return _c.apply(this, arguments); }; }
// les autres chemins vers une fiche neuve : « Nouvelle fiche de ce son », la page d'un morceau (« Créer ma version », avec un tuto), une vidéo partagée à Médi
{ const pt = o => function () { const a = arguments; if (plsPorteF(() => o.apply(null, a))) return; return o.apply(this, a); }; nfAsk = pt(nfAsk); moCreate = pt(moCreate); moTuto = pt(moTuto); prcNew = pt(prcNew); }
{ const _g = fpRecGo; fpRecGo = function (kind) { const a = arguments, el = FP.anchor; if (curView === 'sheet' && plsPorteM(() => { FP.anchor = $('fp-recb') || document.querySelector('.fp-recb') || el; _g.apply(null, a); })) { fpPopClose(); return; } if (kind !== 'rh' && !PLS.rem && plsPorteP(() => { FP.anchor = $('fp-recb') || document.querySelector('.fp-recb') || el; _g.apply(null, a); })) { fpPopClose(); return; } return _g.apply(this, a); }; }
{ const _i = impPick; impPick = function () { const a = arguments; if (curView !== 'cof' && !PLS.rem && plsPorteP(() => _i.apply(null, a))) { fpPopClose(); return; } return _i.apply(this, a); }; }
{ const _k = fpKeep; fpKeep = async function () {
  const s = cur, r = await _k.apply(this, arguments), q = PLS.rem; if (!q || !s || s.id !== q.s) return r; PLS.rem = null;
  const i = s.media.findIndex(m => m.id === q.m); if (i < 0) return r; const ed = curView === 'ed', m = s.media.splice(i, 1)[0];
  const vue = async () => { if (ed) crMpRender(); else { cur = s; await fpSave(); viewSheet(s.id); } };
  await vue(); toast(`« ${esc(m.name)} » a laissé sa place.`, false, async () => { s.media.splice(i, 0, m); PLS.bp[s.id] = Math.max(PLS.bp[s.id] || 0, plsPrises(s) - PLS_P); plsSave(); await vue(); });
  return r; }; }

/* ── les bulles douces (A3-1) : 8, 9, 10 fiches ; 3, 4, 5 prises. Une croix, et elle ne revient qu'au nombre suivant ── */
const plsBulle = (k, n, mx, t) => `<div class="pls-bl" role="note">${mediSVG('curieuse', {size: 44, anim: 'blink'})}<button type="button" class="t" onclick="plsInfo()"><span>${t}</span><span class="pls-j"><i style="width:${Math.min(100, n / mx * 100)}%"></i></span></button><button type="button" class="x" onclick="PLS.non['${k}']=${n};plsSave();this.parentNode.remove()" aria-label="Fermer">×</button></div>`;
function plsInfo() {
  plsShow(plsSay('contente', '<b>Une fiche à toi</b>, tu l’as créée, modifiée, ou tu t’es enregistré dessus. Les autres ne comptent pas. Après 10, deux façons de continuer.') + `<div class="pls-cd"><span class="k"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5l12 7.5-12 7.5z" fill="currentColor"/></svg></span><span><b>Une courte vidéo</b><small>Tu la regardes, tu gagnes une place de plus. C’est toi qui choisis quand.</small></span></div><div class="pls-cd">${plsMedi(40)}<span><b>${PLS_N}</b><small>Un carnet sans fin, 7 jours offerts pour essayer.</small></span></div>` + plsBt('cr', 'plsHide()', 'Compris') + plsBt('nu', 'plsP2()', 'Voir Médi+'), 'bas');
}
function plsHome() {
  const g = $('home-grid'); if (!g || !OUVERT.plus) return; plsMoment(); document.querySelectorAll('.pls-hm').forEach(x => x.remove()); const h = document.createElement('div'); h.className = 'pls-hm'; const n = plsA(), mx = plsMaxF(), r = mx - n;
  if (PLS.carte === 'r1') h.innerHTML = plsCarte('<b>7 jours joués !</b> Si l’appli te plaît, Médi+ la fait vivre.', 'plsP2()', 'Voir');
  else if (PLS.carte === 'r4') h.innerHTML = plsCarte('<b>Ton essai finit dans 2 jours.</b> Rien à faire pour continuer. Pour arrêter, c’est ici.', 'plsG()', 'Gérer');
  else if (!plsOn() && PLS.plan !== 'fini' && n >= 8 && PLS.non.f !== n) h.innerHTML = plsBulle('f', n, mx, r > 0 ? `<b>${n} fiches à toi sur ${mx}.</b> Celles que tu ajoutes sans y toucher ne comptent pas.` : `<b>${n} fiches à toi, bravo !</b> Pour en faire une de plus : une petite pub, ou Médi+.`);
  if (h.innerHTML) g.before(h);
}
const plsCarte = (t, fn, b) => `<div class="pls-bl r">${plsMedi(48, 'contente')}<span class="t">${t}</span><button type="button" class="v" onclick="plsVu();${fn}">${b}</button><button type="button" class="x" onclick="plsVu();this.closest('.pls-bl').remove()" aria-label="Fermer">×</button></div>`;
{ const _r = renderHome; renderHome = function () { const r = _r.apply(this, arguments); try { plsHome(); } catch (e) { console.error(e); } return r; }; }
const plsPv = h => { const s = curView === 'ed' ? draft : cur, n = plsPrises(s), mx = plsMaxP(s), t = h && h.querySelector('.fp-sh'); if (!t || plsOk() || PLS.plan === 'fini' || n < 3 || PLS.non['p' + s.id] === n) return; t.insertAdjacentHTML('afterend', plsBulle('p' + s.id, n, mx, n < mx ? `<b>${n} prises sur ${mx}.</b> Après, une petite pub t’en donnera une de plus.` : `<b>Tes ${n} prises sont là.</b> Pour la suivante : une petite pub, ou Médi+.`)); };
{ const _p = fpPerso; fpPerso = function () { const r = _p.apply(this, arguments); try { if (curView !== 'cof') plsPv($('fp-perso')); } catch (e) {} return r; }; }
{ const _p = crMpRender; crMpRender = function () { const r = _p.apply(this, arguments); try { plsPv($('cr-mp')); } catch (e) {} return r; }; }

/* ── le Profil (A1 : la pastille, R5 : l'offre du 1er mois) et les Réglages (A2) ── */
function plsProfil() {
  const t = $('tmm-tete'); if (!OUVERT.plus || curView !== 'plus' || !t || !t.shadowRoot) return; const g = t.shadowRoot.querySelector('.haut [data-a="reg"]'); if (!g) return;
  let b = t.shadowRoot.querySelector('.pls-pa');
  if (!b) { b = document.createElement('a'); b.className = 'pls-pa'; b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', 'Médi+'); b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px 0 8px;margin-right:8px;border-radius:99px;background:rgba(18,16,20,.62);color:#f6f1ea;font:800 16px var(--display);cursor:pointer'; b.onclick = e => { e.stopPropagation(); plsOn() ? plsG() : plsP2(); }; g.before(b); }
  b.innerHTML = `<style>.pls-pa .mb{fill:#ff8a2a}.pls-pa .me{fill:#121014}.pls-pa .pls-r{fill:#1b1a22}.pls-pa .pls-c{fill:#f6f1ea}.pls-pa .pls-x{stroke:#ff8a2a;stroke-width:9;stroke-linecap:round;fill:none}</style>${plsMedi(26)}<span>Médi<span style="color:#ff8a2a">+</span></span>`;
  document.querySelectorAll('.pls-r5').forEach(x => x.remove()); plsMoment();
  if (PLS.carte === 'r5') { const c = document.querySelector('#plus-body .pf-chips'); if (c) c.insertAdjacentHTML('beforebegin', `<div class="pls-r5">${plsMedi(66, 'contente', 'jump')}<p><b>30 jours joués, bravo.</b><small>Pour fêter ça : ta 1re année de Médi+ à 19,99 € au lieu de 24,99 €.</small></p>${plsBt('or', 'plsVu();PLS.form=&quot;an&quot;;plsP2()', 'Voir l’offre')}${plsBt('nu', "plsVu();this.closest('.pls-r5').remove()", 'Plus tard')}</div>`); }
}
{ const _r = renderPlus; renderPlus = function () { const r = _r.apply(this, arguments); setTimeout(plsProfil, 30); return r; }; }
{ const _g = go; go = function () { const r = _g.apply(this, arguments); setTimeout(plsProfil, 60); return r; }; }
{ const _s = pfSettings; pfSettings = function () {
  const r = _s.apply(this, arguments), b = document.querySelector('#pf-set .pf-setb'); if (!b || !OUVERT.plus) return r; const n = plsA();
  b.insertAdjacentHTML('afterbegin', `<section class="pls-a2"><button type="button" class="pls-cd" onclick="plsG()">${plsMedi(54, 'contente')}<span><b>${PLS_N}</b><small>${PLS.plan === 'essai' ? `Essai gratuit, encore ${PLS.jr} jours` : plsOn() ? 'Merci de faire vivre l’appli' : `Gratuit : ${n} fiche${n > 1 ? 's' : ''} à toi sur ${Math.max(plsMaxF(), n)}, 5 prises par fiche`}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>${plsOn() ? '' : plsBt('or', 'plsP2()', 'Découvrir Médi+')}</section>`);
  return r; }; }
// ce qui arrive d'un autre téléphone (39-…-zsynchro) : on garde le plus favorable
{ const _s = LS.set; LS.set = function (k, v) { const r = _s.apply(LS, arguments); if (k === 'gms_plus' && SY.quiet && v) { PLS.bf = Math.max(PLS.bf, +v.bf || 0); PLS.don = PLS.don || +v.don || 0; Object.keys(v.bp || {}).forEach(i => { PLS.bp[i] = Math.max(PLS.bp[i] || 0, +v.bp[i] || 0); }); PLS.vu = Object.assign({}, v.vu, PLS.vu); PLS.prop = Math.max(PLS.prop, +v.prop || 0); } return r; }; }
function plsMaj() { try { if (kzOn()) kzSync(); } catch (e) {} try { if (curView === 'home') renderHome(); else if (curView === 'plus') renderPlus(); else if (curView === 'sheet' || curView === 'fiche') fpPerso(); } catch (e) {} const s = $('pf-set'); if (s) { s.remove(); pfSettings(); } const g = $('pls-g'); if (g) { g.remove(); plsG(); } if (EX2.open) { const k = EX2.open; EX2.open = null; ex2Tool(k); } if (window.plsVit) plsVit(); }

/* ── le bon moment : une carte à la fois, jamais les 3 premiers jours joués, jamais deux la même semaine (la fin de l'essai passe toujours) ── */
function plsMoment() {
  const p = PLS.plan, j = plsJours(), V = PLS.vu;
  if (p === 'essai') { PLS.carte = PLS.jr <= 2 && V.r4 !== PLS.a.fin ? 'r4' : ''; return; }
  if (p !== 'free') { PLS.carte = ''; return; }
  if (PLS.carte === 'r1' || PLS.carte === 'r5') return;
  if (Date.now() - PLS.prop < 7 * 864e5) return;
  PLS.carte = j >= 30 && !V.r5 ? 'r5' : j >= 7 && !V.r1 ? 'r1' : '';
}
function plsVu() { const c = PLS.carte; if (!c) return; PLS.vu[c] = c === 'r4' ? PLS.a && PLS.a.fin : 1; if (c === 'r5') PLS.vu.r1 = 1; PLS.prop = Date.now(); PLS.carte = ''; plsSave(); }

/* ── la fin de Médi+ (F1, F2) : dite une fois ; les vidéos montrées aux amis repassent en privé ── */
async function plsPrive() { let n = 0; for (const o of cofAll()) if (o.m.kind === 'video' && o.m.vis === 'ami') { delete o.m.vis; n++; await kzKeep(o); } if (n && kzOn()) kzSync(); return n; }
async function plsFini() { if (PLS.plan !== 'fini' || $('pls') || $('bv')) return; const v = await plsPrive(); plsA_(null); mes('plus_fini'); plsMaj(); plsFin(v); }
function plsFin(v) {
  plsShow(plsSay('neutre', `Ton Médi+ s’est arrêté. <b>Tes ${sheets.length} fiches et toutes tes prises restent à toi</b>, rien n’est effacé. Tu continues gratuitement, avec une petite pub à chaque nouvelle fiche à toi.${v ? ' Les vidéos montrées à tes amis repassent en privé.' : ''}`) + plsBt('cr', 'plsHide()', 'D’accord') + plsBt('nu', 'plsP2()', 'Revenir à Médi+'), 'bas');
}
setTimeout(async () => { if (!OUVERT.plus) return; await plsSync(); plsFini(); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && OUVERT.plus && PLS.a) plsSync().then(plsFini); });
{ const _k = sbKeep; let u = (sbUser() || {}).id; sbKeep = function () { const r = _k.apply(this, arguments), n = (sbUser() || {}).id; if (n && n !== u) { u = n; setTimeout(plsSync, 1500); } return r; }; }
