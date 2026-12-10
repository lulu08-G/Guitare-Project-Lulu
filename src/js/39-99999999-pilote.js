/* ═══════ LABO : JUGER LE PILOTE « 1 TUTO = 1 FICHE » (10/12, livraison de l'agent Supabase de Lucas) ═══════
   Mode test seulement (le Labo). Des agents ont regardé 20 tutos courts et tiré une fiche par tuto, au format de Créer :
   docs/labo/pilote-fiches-10-12.json (lu à la demande, pas dans index.html). Pour chaque tuto : la vidéo, ce que l'agent a noté
   (« À vérifier » en tête), la fiche (le rendu du PDF), et le jugement de Lucas : Bonne / À corriger / À jeter, ou
   D'accord / Pas d'accord avec le verdict quand il n'y a pas de fiche, plus une note libre.
   « Corriger la fiche » l'ouvre dans Créer comme une copie de test (draft._lab = 'pil') : « Terminé » la garde avec le jugement,
   jamais dans Mes fiches. Jugements : gms_pilote_juge {video: {jugement, note, fiche_corrigee, at}}.
   « Exporter mes jugements » : [{video, jugement, note, fiche_corrigee | null}] pour l'agent. Rien n'est écrit dans Supabase. */
const PIL = {d: null, err: '', fix: -1, tk: 0};
const PIL_GR = [['vert', 'Fiches sûres'], ['orange', 'À vérifier'], ['a_part', 'Leçons de rythme'], ['rouge', 'Pas de fiche']];
const PIL_V = {vert: 'Sûre', orange: 'À vérifier', a_part: 'Leçon de rythme', rouge: 'Pas de fiche'};
const PIL_J = {bonne: 'Bonne', a_corriger: 'À corriger', a_jeter: 'À jeter', verdict_ok: 'D’accord', verdict_faux: 'Pas d’accord'};
const PIL_IC = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/><path d="M14.5 17.5l1.6 1.6 3.4-3.6" stroke="var(--gold)"/></svg>';
const pilJ = () => LS.get('gms_pilote_juge', {});
const pilT = t => (t.fiche && t.fiche.title) || t.titre_video || t.video;
async function pilLoad() {
  if (PIL.d) return PIL.d;
  try { const r = await fetch('docs/labo/pilote-fiches-10-12.json', {cache: 'no-cache'}); if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json(); if (!d || !Array.isArray(d.tutos)) throw new Error('format'); PIL.d = d; }
  catch (e) { PIL.err = String(e && e.message || e); }
  return PIL.d;
}
function pilCardHTML() {
  const J = pilJ(), n = Object.values(J).filter(j => j && j.jugement).length;
  return `<button type="button" class="lsn-card" onclick="labGo('pil')"><span class="lsn-ci">${PIL_IC}</span><span class="lsn-cc"><small>Pilote du 10/12</small><b>Fiches de Médi</b><small>20 tutos à juger${n ? ` · ${n} jugé${n > 1 ? 's' : ''}` : ''}</small></span></button>`;
}
async function pilShow(h) {
  const tk = ++PIL.tk;
  if (!PIL.d) { h.innerHTML = '<div class="pil"><p class="pil-sub">Je charge le pilote…</p></div>'; await pilLoad(); if (tk !== PIL.tk || !/^pil/.test(lab.view)) return; }
  if (!PIL.d) { h.innerHTML = `<div class="pil"><div class="rp-top"><div><small>Le labo</small><h1>Fiches de Médi</h1></div></div><p class="pil-sub">Le pilote ne se charge pas (${esc(PIL.err)}). Il faut être en ligne.</p></div>`; return; }
  if (lab.view === 'pil') { h.innerHTML = pilListHTML(); return; }
  const i = +lab.view.slice(4); if (!PIL.d.tutos[i]) { labGo('pil'); return; }
  h.innerHTML = pilOneHTML(i); pilAfter(i);
}
function pilListHTML() {
  const T = PIL.d.tutos, J = pilJ(), n = T.filter(t => J[t.video] && J[t.video].jugement).length;
  const row = (t, i) => {
    const j = J[t.video] || {}, st = j.jugement ? PIL_J[j.jugement] + (j.fiche_corrigee ? ' · corrigée' : '') : 'pas encore jugé';
    return `<button type="button" class="pil-row${j.jugement ? ' done' : ''}" onclick="labGo('pil:${i}')"><img src="https://i.ytimg.com/vi/${encodeURIComponent(t.video)}/default.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span class="pil-rt"><b>${esc(pilT(t))}</b><small>${esc(PIL_V[t.verdict] || t.verdict)}${t.fiche ? '' : ' · sans fiche'} · <em>${esc(st)}</em></small></span><span class="pil-chev" aria-hidden="true">›</span></button>`;
  };
  return `<div class="pil" id="pil-list"><div class="rp-top"><div><small>Le labo · pilote du 10/12</small><h1>Fiches de Médi</h1></div></div>
    <p class="pil-sub">Des agents ont regardé ${T.length} tutos courts et tiré une fiche par tuto. Juge chaque résultat : rien ne part dans l’appli avant toi.</p>
    <div class="pil-cnt"><span><b>${n}</b> jugé${n > 1 ? 's' : ''} sur ${T.length}</span><span class="pil-bar"><i style="width:${Math.round(n / T.length * 100)}%"></i></span></div>
    ${PIL_GR.map(([v, l]) => { const L = T.map((t, i) => [t, i]).filter(([t]) => t.verdict === v); return L.length ? `<h2 class="pil-h">${l}<span>${L.length}</span></h2>${L.map(([t, i]) => row(t, i)).join('')}` : ''; }).join('')}
    <div class="pil-foot"><button type="button" class="pil-btn" onclick="pilExport()">Exporter mes jugements</button></div></div>`;
}
function pilOneHTML(i) {
  const T = PIL.d.tutos, t = T[i], j = pilJ()[t.video] || {}, f = j.fiche_corrigee || t.fiche, c = t.confiance || {};
  const li = a => (a || []).map(x => `<li>${esc(x)}</li>`).join('');
  const conf = Object.keys(c).map(k => `<span>${esc(k)} <b>${Math.round((+c[k] || 0) * 100)} %</b></span>`).join('');
  const choix = t.fiche ? [['bonne', 'Bonne'], ['a_corriger', 'À corriger'], ['a_jeter', 'À jeter']] : [['verdict_ok', 'D’accord'], ['verdict_faux', 'Pas d’accord']];
  return `<div class="pil pil-one" id="pil-one">
    <div class="pil-top"><button type="button" class="pil-bk" onclick="labGo('pil')" aria-label="Retour à la liste"><svg viewBox="0 0 20 20" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg></button><small>Tuto ${i + 1} sur ${T.length}</small></div>
    <h1 class="pil-t">${esc(pilT(t))}${t.fiche && t.fiche.artist ? `<small>${esc(t.fiche.artist)}</small>` : ''}</h1>
    <p class="pil-v"><span class="pil-vb v-${esc(t.verdict)}">${esc(PIL_V[t.verdict] || t.verdict)}</span>${t.fiche ? '' : '<span class="pil-vn">sans fiche</span>'}</p>
    <div class="pil-vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(t.video)}?playsinline=1&rel=0&modestbranding=1" title="${esc(t.titre_video || 'Le tuto')}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>
    <p class="pil-vt">${esc(t.titre_video || '')}${safeUrl(t.url) ? ` · <a href="${esc(safeUrl(t.url))}" target="_blank" rel="noopener">ouvrir sur YouTube</a>` : ''}</p>
    ${t.a_verifier && t.a_verifier.length ? `<section class="pil-av"><h2>À vérifier</h2><ul>${li(t.a_verifier)}</ul></section>` : ''}
    <section class="pil-sec"><h2>Ce que l’agent a vu</h2><ul>${li(t.raisons)}</ul>${conf ? `<div class="pil-conf">Confiance : ${conf}</div>` : ''}</section>
    ${t.limites_appli && t.limites_appli.length ? `<section class="pil-sec"><h2>Ce que l’appli ne sait pas noter</h2><ul>${li(t.limites_appli)}</ul></section>` : ''}
    ${f ? `<section class="pil-sec"><h2>${j.fiche_corrigee ? 'La fiche, corrigée par toi' : 'La fiche'}</h2><div class="pil-pv" id="pil-pv"></div>
      <div class="pil-fa"><button type="button" class="pil-btn" onclick="pilFix(${i})">Corriger la fiche</button>${j.fiche_corrigee ? `<button type="button" class="pil-btn g" onclick="pilUnfix(${i})">Reprendre celle de l’agent</button>` : ''}</div></section>` : ''}
    <section class="pil-sec pil-jg"><h2>Ton jugement</h2>${t.fiche ? '<p class="pil-q">La fiche reflète-t-elle le tuto ?</p>' : `<p class="pil-q">Le verdict « ${esc(PIL_V[t.verdict] || t.verdict)} » te semble juste ?</p>`}
      <div class="pil-ch" role="group" aria-label="Ton jugement">${choix.map(([k, l]) => `<button type="button" data-j="${k}" aria-pressed="${j.jugement === k}" onclick="pilSet(${i},'${k}')">${l}</button>`).join('')}</div>
      <textarea id="pil-note" rows="3" maxlength="4000" placeholder="Ce qui est faux, la bonne valeur…">${esc(j.note || '')}</textarea></section>
    <div class="pil-nav"><button type="button" class="pil-btn g" onclick="labGo('pil')">La liste</button>${i + 1 < T.length ? `<button type="button" class="pil-btn" onclick="labGo('pil:${i + 1}')">Tuto suivant</button>` : ''}</div></div>`;
}
function pilAfter(i) {
  const t = PIL.d.tutos[i], j = pilJ()[t.video] || {}, f = j.fiche_corrigee || t.fiche, box = $('pil-pv');
  if (f && box) {
    try {
      printOpts = printOpts || {};
      Object.assign(printOpts, {mode: 1, num: true, style: 'fiche', fmt: 'a4', toc: false, theme: 'app', tips: false, rh: true, notes: true, size: 'compacte'});
      box.innerHTML = `<div class="pg pf-app pf2 ck1-pg2">${pSongHTML(Object.assign({}, f, {media: []}), 0)}</div>`;
      const pg = box.firstElementChild, w = pg.offsetWidth; pg.style.zoom = w ? Math.min(1, (box.clientWidth - 2) / w) : 1;
    } catch (e) { box.innerHTML = `<p class="pil-err">La fiche ne s’affiche pas : ${esc(String(e && e.message || e))}</p>`; }
  }
  const n = $('pil-note');
  if (n) n.addEventListener('input', () => { clearTimeout(n._t); n._t = setTimeout(() => pilSave(t.video, {note: n.value.trim()}), 400); });
}
function pilSave(v, o) { const J = pilJ(); J[v] = Object.assign(J[v] || {}, o, {at: Date.now()}); LS.set('gms_pilote_juge', J); }
function pilSet(i, k) {
  const t = PIL.d.tutos[i], j = pilJ()[t.video] || {}, on = j.jugement !== k, n = $('pil-note');
  pilSave(t.video, {jugement: on ? k : null, note: n ? n.value.trim() : j.note || ''});
  document.querySelectorAll('#pil-one .pil-ch button').forEach(b => b.setAttribute('aria-pressed', on && b.dataset.j === k));
  if (on && typeof son === 'function') son('coche');
}
function pilFix(i) {
  const t = PIL.d.tutos[i], j = pilJ()[t.video] || {}, f = j.fiche_corrigee || t.fiche; if (!f) return;
  const n = $('pil-note'); if (n && n.value.trim() !== (j.note || '')) pilSave(t.video, {note: n.value.trim()});
  draft = clone(f); draft._lab = 'pil'; draft.media = []; PIL.fix = i;
  openEditor('Corriger la fiche');
  toast('Copie de test : « Terminé » la garde avec ton jugement, pas dans tes fiches.');
}
function pilUnfix(i) {
  const t = PIL.d.tutos[i], J = pilJ(); if (!J[t.video]) return;
  const old = J[t.video].fiche_corrigee; delete J[t.video].fiche_corrigee; LS.set('gms_pilote_juge', J); labGo('pil:' + i);
  toast('La fiche de l’agent est revenue.', false, () => { pilSave(t.video, {fiche_corrigee: old}); labGo('pil:' + i); });
}
async function pilExport() {
  if (!PIL.d) await pilLoad();
  const J = pilJ(), out = (PIL.d ? PIL.d.tutos : []).filter(t => J[t.video] && (J[t.video].jugement || J[t.video].note || J[t.video].fiche_corrigee))
    .map(t => { const j = J[t.video]; return {video: t.video, jugement: j.jugement || null, note: j.note || '', fiche_corrigee: j.fiche_corrigee || null}; });
  if (!out.length) { toast('Juge au moins un tuto d’abord.', true); return; }
  const txt = JSON.stringify(out, null, 1), name = 'jugements-pilote-10-12.json';
  try { const f = new File([txt], name, {type: 'application/json'}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: 'Mes jugements du pilote'}); return; } }
  catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(txt); toast(`Jugements copiés (${out.length}) : colle-les dans un message.`); return; } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: 'application/json'})); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ── branchements : une carte dans le Labo, ses deux vues, le retour, et « Terminé » qui garde la copie corrigée ── */
{ const _h = labHomeHTML; labHomeHTML = function () { return _h.apply(this, arguments).replace('<div class="lab-cards">', '<div class="lab-cards">' + pilCardHTML()); }; }
{ const _r = labRender; labRender = function () { const h = $('lab-body'); if (h && /^pil/.test(lab.view)) { pilShow(h); return; } return _r.apply(this, arguments); }; }
NAVX.unshift(['#pil-one', () => labGo('pil')]);
{ const _sv = saveSheet; saveSheet = async function (...a) {
  if (!draft || draft._lab !== 'pil') return _sv.apply(this, a);
  const i = PIL.fix, t = PIL.d && PIL.d.tutos[i]; if (!t) return;
  const ti = $('f-title').value.trim(), ar = $('f-artist').value.trim();
  if (ti) draft.title = ti; draft.artist = ar || draft.artist;
  if (($('f-chords').value || '').trim()) addChordLine();
  const d = clone(draft); delete d._lab; d.media = []; d.id = t.fiche ? t.fiche.id : d.id; d.updatedAt = Date.now();
  const j = pilJ()[t.video] || {};
  pilSave(t.video, {fiche_corrigee: d, jugement: j.jugement || 'a_corriger'});
  edClean(); NAV.force = true; go('labo'); NAV.force = false; labGo('pil:' + i);
  toast('Fiche corrigée, gardée avec ton jugement.');
}; }
