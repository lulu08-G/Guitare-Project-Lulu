/* ═══════ LABO : JUGER LE PILOTE « 1 TUTO = 1 FICHE » (10/12, livraison de l'agent Supabase de Lucas) ═══════
   Mode test seulement (le Labo). Des agents ont regardé 20 tutos courts et tiré une fiche par tuto, au format de Créer :
   docs/labo/pilote-fiches-10-12.json (lu à la demande, pas dans index.html). Pour chaque tuto : la vidéo, ce que l'agent a noté
   (« À vérifier » en tête), la fiche (le rendu du PDF), et le jugement de Lucas : Bonne / À corriger / À jeter, ou
   D'accord / Pas d'accord avec le verdict quand il n'y a pas de fiche, plus une note libre.
   « Corriger la fiche » l'ouvre dans Créer comme une copie de test (draft._lab = 'pil') : « Terminé » la garde avec le jugement,
   jamais dans Mes fiches. Jugements : gms_pilote_juge {video: {jugement, note, fiche_corrigee, at}}.
   « Exporter mes jugements » : [{video, jugement, note, fiche_corrigee | null}] pour l'agent.
   11/12 : les fiches que l'agent du ZBook dépose sur le serveur (deposer_fiche_medi → table fiches_medi_a_juger) arrivent ici en
   temps réel, rangées par lot ; leurs jugements partent sur le serveur (juger_fiche_medi). Période de test (11/12) : sans compte,
   en mode test seulement (migration 20261211140000_a_juger_ouvert.sql, à refermer avant les stores : docs/AVANT-SORTIE.md).
   22/12 : les lots du jour (fiches faites par recherche, vidéos non regardées) = docs/labo/fiches-22-12.json, jugements sur le téléphone ;
   les accords lus dans une source (confiance ≥ 0,8) sont rangés à part de ceux à comparer au tuto.
   PIL.src = 'serveur' (les dépôts), 'lot' (22/12) ou 'fichier' (le pilote du 10/12, jugements sur le téléphone). Clé d'un tuto : pilK. */
const PIL = {d: null, fd: null, ld: null, sd: null, src: 'fichier', st: '', sJ: {}, pend: {}, err: '', fix: -1, tk: 0};
const PIL_GR = [['vert', 'Fiches sûres'], ['orange', 'À vérifier'], ['a_part', 'Leçons de rythme'], ['rouge', 'Pas de fiche']];
const PIL_V = {vert: 'Sûre', orange: 'À vérifier', a_part: 'Leçon de rythme', rouge: 'Pas de fiche'};
const PIL_J = {bonne: 'Bonne', sans_rythme: 'Bonne sans le rythme', a_corriger: 'À corriger', a_jeter: 'À jeter', tuto_nul: 'Tuto pas efficace', verdict_ok: 'D’accord', verdict_faux: 'Pas d’accord'};
const PIL_IC = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/><path d="M14.5 17.5l1.6 1.6 3.4-3.6" stroke="var(--gold)"/></svg>';
const pilSrv = () => PIL.src === 'serveur';
const pilLot = () => PIL.src === 'lot';
const pilTas = () => PIL.src !== 'fichier';   // rangé en tas « Avec rythme / Accords seulement »
const pilJ = () => pilSrv() ? PIL.sJ : LS.get('gms_pilote_juge', {});
const pilK = t => t._id ? 'd' + t._id : t.video;
// 15/12 : la fiche a-t-elle un rythme (des cases remplies) ? Ces fiches-là demandent l'oreille de Lucas, les autres se lisent
const pilRhOk = r => !!(r && Array.isArray(r.cells) && r.cells.some(c => c));
const pilRh = t => !!(t.fiche && (t.fiche.parts || []).some(p => pilRhOk(p.rhythm) || (p.rhs || []).some(x => pilRhOk(x.r))));
const pilSur = t => +(t.confiance || {}).accords >= .8;
const pilT = t => (t.fiche && t.fiche.title) || t.titre_video || t.video || 'Fiche n° ' + t._id;
async function pilLoad() {
  if (!PIL.ld) try { const r = await fetch('docs/labo/fiches-22-12.json', {cache: 'no-cache'}); const d = r.ok && await r.json(); if (d && Array.isArray(d.tutos)) PIL.ld = {tutos: d.tutos.map(t => Object.assign(t, {_lot: (t.themes || []).slice(0, 2).join(', ')}))}; } catch (e) {}
  if (PIL.fd) return PIL.fd;
  try { const r = await fetch('docs/labo/pilote-fiches-10-12.json', {cache: 'no-cache'}); if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json(); if (!d || !Array.isArray(d.tutos)) throw new Error('format'); PIL.fd = d; }
  catch (e) { PIL.err = String(e && e.message || e); }
  return PIL.fd;
}
/* ── les dépôts de l'agent, sur le serveur ── */
async function pilSrvLoad() {
  if (!sbOn()) { PIL.st = 'off'; return; }
  try {
    await sbFresh();   // connecté ou non : la clé publique suffit pendant la période de test
    const rows = await sbFetch('/rest/v1/fiches_medi_a_juger?select=*&order=depose_le.asc,id.asc&limit=1000', {auth: 1});
    const old = PIL.sd ? PIL.sd.tutos.length : -1;
    PIL.sd = {tutos: rows.map(r => Object.assign({}, r.resultat, {_id: r.id, _lot: r.lot, _at: r.depose_le}))};
    const J = {}; rows.forEach(r => { const k = 'd' + r.id; J[k] = PIL.pend[k] ? PIL.sJ[k] : {jugement: r.verdict, note: r.note || '', fiche_corrigee: r.fiche_corrigee, at: r.juge_le}; });
    PIL.sJ = J; PIL.st = 'ok';
    if (old >= 0 && rows.length > old) toast(rows.length - old > 1 ? `${rows.length - old} nouvelles fiches de l’agent.` : 'Une nouvelle fiche de l’agent.');
    sbRtOn('realtime:gms-a-juger', [{event: '*', schema: 'public', table: 'fiches_medi_a_juger'}], pilSrvLive);
  } catch (e) { PIL.st = 'err'; PIL.err = String(e && e.message || e); }
}
// un dépôt ou un jugement (d'ici ou d'ailleurs) : on recharge ; la liste se redessine, un tuto ouvert garde ce qu'on y tape
async function pilSrvLive() {
  if (!/^pil/.test(lab.view)) { sbRtOff('realtime:gms-a-juger'); return; }
  await pilSrvLoad();
  if (pilSrv()) PIL.d = PIL.sd;
  const h = $('lab-body'); if (h && lab.view === 'pil') h.innerHTML = pilListHTML();
}
function pilUse(src) { PIL.src = src === 'serveur' && PIL.sd ? 'serveur' : src === 'lot' && PIL.ld ? 'lot' : 'fichier'; PIL.d = pilSrv() ? PIL.sd : pilLot() ? PIL.ld : PIL.fd; }
// un jugement part sur le serveur 0,6 s après le dernier changement (la note se tape)
function pilSrvSave(k) {
  PIL.pend[k] = true; clearTimeout(PIL['t' + k]);
  PIL['t' + k] = setTimeout(async () => {
    const j = PIL.sJ[k] || {};
    try { await sbFresh(); await sbFetch('/rest/v1/rpc/juger_fiche_medi', {method: 'POST', auth: 1, body: {p_id: +k.slice(1), p_verdict: j.jugement || null, p_note: j.note || '', p_fiche_corrigee: j.fiche_corrigee || null}}); delete PIL.pend[k]; }
    catch (e) { toast('Ton jugement n’est pas parti. Vérifie internet, je réessaie.', true); setTimeout(() => pilSrvSave(k), 15e3); }
  }, 600);
}
function pilCardHTML() {
  const J = LS.get('gms_pilote_juge', {}), n = Object.values(J).filter(j => j && j.jugement).length;
  const sd = PIL.sd && PIL.sd.tutos.length, sn = sd ? Object.values(PIL.sJ).filter(j => j && j.jugement).length : 0;
  return `<button type="button" class="lsn-card" onclick="labGo('pil')"><span class="lsn-ci">${PIL_IC}</span><span class="lsn-cc"><small>Les lots du 22/12</small><b>Fiches de Médi</b><small>${sd ? `${sd} dépôt${sd > 1 ? 's' : ''} de l’agent${sn ? ` · ${sn} jugé${sn > 1 ? 's' : ''}` : ''}` : `20 tutos à juger${n ? ` · ${n} jugé${n > 1 ? 's' : ''}` : ''}`}</small></span></button>`;
}
async function pilShow(h) {
  const tk = ++PIL.tk;
  if (!PIL.d) {
    h.innerHTML = '<div class="pil"><p class="pil-sub">Je charge le pilote…</p></div>';
    await Promise.all([pilLoad(), pilSrvLoad()]); if (tk !== PIL.tk || !/^pil/.test(lab.view)) return;
    pilUse(PIL.ld ? 'lot' : PIL.sd && PIL.sd.tutos.length ? 'serveur' : 'fichier');
  }
  if (!PIL.d) { h.innerHTML = `<div class="pil"><div class="rp-top"><div><small>Le labo</small><h1>Fiches de Médi</h1></div></div><p class="pil-sub">Le pilote ne se charge pas (${esc(PIL.err)}). Il faut être en ligne.</p></div>`; return; }
  if (lab.view === 'pil') { h.innerHTML = pilListHTML(); return; }
  const i = +lab.view.slice(4); if (!PIL.d.tutos[i]) { labGo('pil'); return; }
  h.innerHTML = pilOneHTML(i); pilAfter(i);
}
// 15/12 : trois tas au lieu des lots : avec rythme (à écouter), accords seulement (à lire), déjà jugées
function pilGroups(T) {
  const J = pilJ(), I = T.map((t, i) => i), dn = i => !!(J[pilK(T[i])] || {}).jugement;
  return [['Avec rythme', 'À écouter : ouvre le tuto si tu as un doute.', I.filter(i => !dn(i) && pilRh(T[i]))],
    ...(pilLot() ? [['Accords plutôt sûrs', 'À lire : pas besoin de la vidéo si tu connais le morceau.', I.filter(i => !dn(i) && T[i].fiche && !pilRh(T[i]) && pilSur(T[i]))],
      ['Accords à comparer au tuto', 'La grille habituelle du morceau, ou une source moins claire.', I.filter(i => !dn(i) && T[i].fiche && !pilRh(T[i]) && !pilSur(T[i]))]]
      : [['Accords seulement', 'À lire : pas besoin de la vidéo si tu connais le morceau.', I.filter(i => !dn(i) && T[i].fiche && !pilRh(T[i]))]]),
    ['Sans fiche', '', I.filter(i => !dn(i) && !T[i].fiche)],
    ['Déjà jugées', '', I.filter(dn)]];
}
// le suivant à juger, dans le même tas d'abord
function pilNext(i) {
  const T = PIL.d.tutos; if (!pilTas()) return i + 1 < T.length ? i + 1 : -1;
  const G = pilGroups(T).slice(0, -1), g = G.find(x => x[2].includes(i)), L = (g ? g[2] : []).concat(...G.map(x => x[2]));
  return L.find(k => k !== i) ?? -1;
}
function pilListHTML() {
  const T = PIL.d.tutos, J = pilJ(), n = T.filter(t => J[pilK(t)] && J[pilK(t)].jugement).length;
  const row = (t, i) => {
    const j = J[pilK(t)] || {}, st = j.jugement ? PIL_J[j.jugement] + (j.fiche_corrigee ? ' · corrigée' : '') : j.note ? 'note envoyée' : 'pas encore jugé';
    return `<button type="button" class="pil-row${j.jugement ? ' done' : ''}" onclick="labGo('pil:${i}')"><img src="https://i.ytimg.com/vi/${encodeURIComponent(t.video || '')}/default.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span class="pil-rt"><b>${esc(pilT(t))}</b><small>${pilTas() ? esc(t._lot || '') + (t.maj ? ' · relue le 15/12' : '') : esc(PIL_V[t.verdict] || t.verdict || '')}${t.fiche ? '' : ' · sans fiche'} · <em>${esc(st)}</em></small></span><span class="pil-chev" aria-hidden="true">›</span></button>`;
  };
  const fn = PIL.fd ? PIL.fd.tutos.length : 0, sn = PIL.sd ? PIL.sd.tutos.length : 0;
  const tab = (k, l) => `<button type="button" aria-pressed="${PIL.src === k}" onclick="pilUse('${k}');labGo('pil')">${l}</button>`;
  const tabs = `<div class="pil-src" role="group" aria-label="Quelles fiches">${PIL.ld ? tab('lot', `22/12 · ${PIL.ld.tutos.length}`) : ''}${PIL.st === 'ok' ? tab('serveur', `Agent · ${sn}`) : ''}${fn ? tab('fichier', `Pilote · ${fn}`) : ''}</div>`;
  const why = PIL.st === 'err' ? `Les dépôts de l’agent ne se chargent pas (${esc(PIL.err)}).` : '';
  const groups = pilTas()
    ? pilGroups(T).map(([l, s, L]) => L.length ? `<h2 class="pil-h">${l}<span>${L.length}</span></h2>${s ? `<p class="pil-gs">${s}</p>` : ''}${L.map(i => row(T[i], i)).join('')}` : '').join('')
      || '<p class="pil-sub">Rien de déposé pour l’instant. Les fiches de l’agent apparaîtront ici dès qu’il les envoie.</p>'
    : PIL_GR.map(([v, l]) => { const L = T.map((t, i) => [t, i]).filter(([t]) => t.verdict === v); return L.length ? `<h2 class="pil-h">${l}<span>${L.length}</span></h2>${L.map(([t, i]) => row(t, i)).join('')}` : ''; }).join('');
  return `<div class="pil" id="pil-list"><div class="rp-top"><div><small>Le labo · ${pilSrv() ? 'en direct du serveur' : pilLot() ? 'les lots du 22/12' : 'pilote du 10/12'}</small><h1>Fiches de Médi</h1></div></div>
    ${tabs}${why ? `<p class="pil-sub pil-why">${why}</p>` : ''}
    <p class="pil-sub">${pilSrv() ? `Un toucher par fiche suffit. Commence par celles qui ont un rythme ; les autres se lisent sans la vidéo. Ton jugement part tout de suite sur le serveur.` : pilLot() ? `Fiches faites avec des recherches : les vidéos existent, mais personne ne les a regardées. Tes jugements restent sur ce téléphone : à la fin, « Exporter mes jugements ».` : `Des agents ont regardé ${T.length} tutos courts et tiré une fiche par tuto. Juge chaque résultat : rien ne part dans l’appli avant toi.`}</p>
    <div class="pil-cnt"><span><b>${n}</b> jugé${n > 1 ? 's' : ''} sur ${T.length}</span><span class="pil-bar"><i style="width:${T.length ? Math.round(n / T.length * 100) : 0}%"></i></span></div>
    ${groups}
    <div class="pil-foot"><button type="button" class="pil-btn" onclick="pilExport()">Exporter mes jugements</button></div></div>`;
}
function pilOneHTML(i) {
  const T = PIL.d.tutos, t = T[i], j = pilJ()[pilK(t)] || {}, f = j.fiche_corrigee || t.fiche, c = t.confiance || {};
  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  const conf = Object.keys(c).map(k => `<span>${esc(k)} <b>${Math.round((+c[k] || 0) * 100)} %</b></span>`).join('');
  const rh = pilRh(t);
  const choix = t.fiche ? [['bonne', 'Bonne'], ...(rh ? [['sans_rythme', 'Bonne sans le rythme']] : []), ['a_corriger', 'À corriger'], ['a_jeter', 'À jeter'], ['tuto_nul', 'Tuto pas efficace']] : [['verdict_ok', 'D’accord'], ['verdict_faux', 'Pas d’accord']];
  return `<div class="pil pil-one" id="pil-one">
    <div class="pil-top"><button type="button" class="pil-bk" onclick="labGo('pil')" aria-label="Retour à la liste"><svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg></button><small>Tuto ${i + 1} sur ${T.length}</small></div>
    <h1 class="pil-t">${esc(pilT(t))}${t.fiche && t.fiche.artist ? `<small>${esc(t.fiche.artist)}</small>` : ''}</h1>
    <p class="pil-v">${t._lot ? `<span class="pil-vn">${esc(t._lot)}</span>` : ''}${t.verdict ? `<span class="pil-vb v-${esc(t.verdict)}">${esc(PIL_V[t.verdict] || t.verdict)}</span>` : ''}${t.fiche ? '' : '<span class="pil-vn">sans fiche</span>'}</p>
    ${/^[\w-]{6,20}$/.test(t.video || '') ? `<div class="pil-vid off" id="pil-vid"><button type="button" class="pil-btn${rh ? '' : ' g'}" onclick="pilVid('${esc(t.video)}')">${rh ? 'Écouter le rythme dans le tuto' : 'Voir le tuto (si tu as un doute)'}</button></div>` : ''}
    <p class="pil-vt">${esc(t.titre_video || '')}${safeUrl(t.url) ? ` · <a href="${esc(safeUrl(t.url))}" target="_blank" rel="noopener">ouvrir sur YouTube</a>` : ''}</p>
    ${t.maj && t.maj.length ? `<section class="pil-sec pil-maj"><h2>Relue le 15/12${t.rythme === 'retire' ? ' · rythme retiré' : ''}</h2><ul>${li(t.maj)}</ul></section>` : ''}
    ${t.a_verifier && t.a_verifier.length ? `<section class="pil-av"><h2>À vérifier</h2><ul>${li(t.a_verifier)}</ul></section>` : ''}
    <section class="pil-sec"><h2>${pilLot() ? 'D’où ça vient' : 'Ce que l’agent a vu'}</h2><ul>${li(t.raisons)}</ul>${conf ? `<div class="pil-conf">Confiance : ${conf}</div>` : ''}</section>
    ${t.limites_appli && t.limites_appli.length ? `<section class="pil-sec"><h2>Ce que l’appli ne sait pas noter</h2><ul>${li(t.limites_appli)}</ul></section>` : ''}
    ${f ? `<section class="pil-sec"><h2>${j.fiche_corrigee ? 'La fiche, corrigée par toi' : 'La fiche'}</h2><div class="pil-pv" id="pil-pv"></div>
      <div class="pil-fa"><button type="button" class="pil-btn" onclick="pilFix(${i})">Corriger la fiche</button>${j.fiche_corrigee ? `<button type="button" class="pil-btn g" onclick="pilUnfix(${i})">Reprendre celle de l’agent</button>` : ''}</div></section>` : ''}
    <section class="pil-sec pil-jg"><h2>Ton jugement</h2>${t.fiche ? `<p class="pil-q">${rh ? 'Les accords et le rythme sont justes ?' : 'Les accords te semblent justes ?'}</p>` : `<p class="pil-q">Le verdict « ${esc(PIL_V[t.verdict] || t.verdict || 'sans fiche')} » te semble juste ?</p>`}
      <div class="pil-ch" role="group" aria-label="Ton jugement">${choix.map(([k, l]) => `<button type="button" data-j="${k}" aria-pressed="${j.jugement === k}" onclick="pilSet(${i},'${k}')">${l}</button>`).join('')}</div>
      <textarea id="pil-note" rows="3" maxlength="4000" placeholder="Ce qui est faux, ou ce que tu veux dire…">${esc(j.note || '')}</textarea>
      <button type="button" class="pil-btn pil-send" onclick="pilNote(${i})">Envoyer la note</button></section>
    <div class="pil-nav"><button type="button" class="pil-btn g" onclick="labGo('pil')">La liste</button>${pilNext(i) >= 0 ? `<button type="button" class="pil-btn" onclick="labGo('pil:${pilNext(i)}')">Fiche suivante</button>` : ''}</div></div>`;
}
function pilAfter(i) {
  const t = PIL.d.tutos[i], j = pilJ()[pilK(t)] || {}, f = j.fiche_corrigee || t.fiche, box = $('pil-pv');
  if (f && box) {
    try {
      printOpts = printOpts || {};
      Object.assign(printOpts, {mode: 1, num: true, style: 'fiche', fmt: 'a4', toc: false, theme: 'app', tips: false, rh: true, notes: true, size: 'compacte'});
      box.innerHTML = `<div class="pg pf-app pf2 ck1-pg2">${pSongHTML(Object.assign({}, f, {media: []}), 0)}</div>`;
      const pg = box.firstElementChild, w = pg.offsetWidth; pg.style.zoom = w ? Math.min(1, (box.clientWidth - 2) / w) : 1;
    } catch (e) { box.innerHTML = `<p class="pil-err">La fiche ne s’affiche pas : ${esc(String(e && e.message || e))}</p>`; }
  }
  const n = $('pil-note');
  if (n) n.addEventListener('input', () => { clearTimeout(n._t); n._t = setTimeout(() => pilSave(pilK(t), {note: n.value.trim()}), 400); });
}
function pilSave(v, o) { const J = pilJ(); J[v] = Object.assign(J[v] || {}, o, {at: Date.now()}); if (pilSrv()) pilSrvSave(v); else LS.set('gms_pilote_juge', J); }
function pilSet(i, k) {
  const t = PIL.d.tutos[i], j = pilJ()[pilK(t)] || {}, on = j.jugement !== k, n = $('pil-note');
  pilSave(pilK(t), {jugement: on ? k : null, note: n ? n.value.trim() : j.note || ''});
  document.querySelectorAll('#pil-one .pil-ch button').forEach(b => b.setAttribute('aria-pressed', on && b.dataset.j === k));
  if (on && typeof son === 'function') son('coche');
  // un jugement net (pas « À corriger », qui demande une note) : on passe tout seul à la suivante
  clearTimeout(PIL.nx);
  if (on && k !== 'a_corriger' && k !== 'verdict_faux') { const nx = pilNext(i); if (nx >= 0) PIL.nx = setTimeout(() => { if (lab.view === 'pil:' + i) labGo('pil:' + nx); }, 650); }
}
// une note seule, sans jugement (Lucas : « des fois je veux juste dire quelque chose »)
function pilNote(i) {
  const t = PIL.d.tutos[i], n = $('pil-note'), v = n ? n.value.trim() : '';
  if (!v) { toast('Écris d’abord ta note.', true); if (n) n.focus(); return; }
  clearTimeout(n._t); pilSave(pilK(t), {note: v});
  toast(pilSrv() ? 'Note envoyée.' : 'Note gardée.');
}
// la vidéo ne se charge qu'à la demande (moins de pubs YouTube, moins de temps)
function pilVid(v) {
  const b = $('pil-vid'); if (!b) return;
  b.classList.remove('off');
  b.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(v)}?playsinline=1&rel=0&modestbranding=1&autoplay=1" title="Le tuto" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
}
function pilFix(i) {
  const t = PIL.d.tutos[i], j = pilJ()[pilK(t)] || {}, f = j.fiche_corrigee || t.fiche; if (!f) return;
  const n = $('pil-note'); if (n && n.value.trim() !== (j.note || '')) pilSave(pilK(t), {note: n.value.trim()});
  draft = clone(f); draft._lab = 'pil'; draft.media = []; PIL.fix = i;
  openEditor('Corriger la fiche');
  toast('Copie de test : « Terminé » la garde avec ton jugement, pas dans tes fiches.');
}
function pilUnfix(i) {
  const t = PIL.d.tutos[i], k = pilK(t), J = pilJ(); if (!J[k]) return;
  const old = J[k].fiche_corrigee; pilSave(k, {fiche_corrigee: null}); labGo('pil:' + i);
  toast('La fiche de l’agent est revenue.', false, () => { pilSave(k, {fiche_corrigee: old}); labGo('pil:' + i); });
}
async function pilExport() {
  if (!PIL.d) { await pilLoad(); pilUse('fichier'); }
  const J = pilJ(), out = (PIL.d ? PIL.d.tutos : []).filter(t => J[pilK(t)] && (J[pilK(t)].jugement || J[pilK(t)].note || J[pilK(t)].fiche_corrigee))
    .map(t => { const j = J[pilK(t)]; return {video: t.video, jugement: j.jugement || null, note: j.note || '', fiche_corrigee: j.fiche_corrigee || null}; });
  if (!out.length) { toast('Juge au moins un tuto d’abord.', true); return; }
  const txt = JSON.stringify(out, null, 1), name = pilLot() ? 'jugements-fiches-22-12.json' : 'jugements-pilote-10-12.json';
  try { const f = new File([txt], name, {type: 'application/json'}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: 'Mes jugements'}); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); toast(`Jugements copiés (${out.length}) : colle-les dans un message.`); return; } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'application/json'})); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ── branchements : une carte dans le Labo, ses deux vues, le retour, et « Terminé » qui garde la copie corrigée ── */
{ const _h = labHomeHTML; labHomeHTML = function () { return _h.apply(this, arguments).replace('<div class="lab-cards">', '<div class="lab-cards">' + pilCardHTML()); }; }
{ const _r = labRender; labRender = function () { const h = $('lab-body'); if (h && /^pil/.test(lab.view)) { pilShow(h); return; } if (typeof sbRtOff === 'function') sbRtOff('realtime:gms-a-juger'); return _r.apply(this, arguments); }; }
NAVX.unshift(['#pil-one', () => labGo('pil')]);
{ const _sv = saveSheet; saveSheet = async function (...a) {
  if (!draft || draft._lab !== 'pil') return _sv.apply(this, a);
  const i = PIL.fix, t = PIL.d && PIL.d.tutos[i]; if (!t) return;
  const ti = $('f-title').value.trim(), ar = $('f-artist').value.trim();
  if (ti) draft.title = ti; draft.artist = ar || draft.artist;
  if (($('f-chords').value || '').trim()) addChordLine();
  const d = clone(draft); delete d._lab; d.media = []; d.id = t.fiche ? t.fiche.id : d.id; d.updatedAt = Date.now();
  const j = pilJ()[pilK(t)] || {};
  pilSave(pilK(t), {fiche_corrigee: d, jugement: j.jugement || 'a_corriger'});
  edClean(); NAV.force = true; go('labo'); NAV.force = false; labGo('pil:' + i);
  toast('Fiche corrigée, gardée avec ton jugement.');
}; }
