/* ═══════ 09/12, lot 1 (choix de Lucas sur https://claude.ai/artifact/XXn6jU58ChMFrq4vWgb26m) ═══════
   - Ranger : une ligne de groupes qui défile ; Favoris pareil que les autres (Médi au trait, étoile en bas à droite,
     jamais rempli d'orange) ; « Créer un nouveau groupe » = un bouton qui ouvre le champ du nom.
   - Plusieurs fiches d'un même morceau : on choisit la fiche dans Mes fiches (son nom sous le titre), plus dans la fiche ;
     dans Modifier, « Nom de cette fiche » (s.vname ; sinon « 1re fiche », « 2e fiche »…).
   - Mes fiches : plus de cœur sur les fiches ; le logo du groupe sur la pochette (Médi étoile pour Favoris).
   - Page d'un morceau : en bas, une seule pilule « Créer ma version » avec Médi dedans (bas C).
   - Découvrir : sur chaque version, Médi orange + pastille cœur rose + le nombre de J'aime (même 0) ; Médi rose si tu as aimé. */

// Favoris : Médi au trait + une étoile pleine en bas à droite (comme la flamme de « Feu de camp »)
const FRG_STAR = (() => { const cx = 18.9, cy = 18.7, R = 5.1, r = 2.2; let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(2) + ' ' + (cy + q * Math.sin(a)).toFixed(2); } return d + 'z'; })();
FS_GIC.favs = FRG_PICK(FRG_EY.n, `<path class="f fv-st" d="${FRG_STAR}"/>`);

/* ── Ranger ── */
fsGroupsRender = function () {
  const m = $('fs-grp'); if (!m || !cur) return;
  const gs = fsGroupsAll(), mine = cur.groups || [], q = n => n.replace(/'/g, '\\\'');
  const sug = FRG_SUG.filter(([n]) => !gs.some(g => g.n.toLowerCase() === n.toLowerCase()));
  const chip = (on, ic, n, act) => `<button type="button" class="rc2-c${on ? ' on' : ''}" aria-pressed="${on}" onclick="${act}">${ic}<span>${esc(n)}</span></button>`;
  const line = chip(!!cur.favorite, fsGIcon('favs'), 'Favoris', 'fsFavTog()') + gs.map(g => chip(mine.includes(g.id), frgIc(g), g.n, `fsGroupTog('${g.id}')`)).join('')
    + sug.map(([n, ic]) => chip(false, fsGIcon(ic), n, `frgSug('${q(n)}','${ic}')`)).join('');
  const nw = FRG.nw ? `<div class="rc2-n"><input id="fsg-n" type="text" maxlength="24" placeholder="Le nom du groupe" aria-label="Le nom du nouveau groupe" onkeydown="if(event.key==='Enter')frgNew()"><button type="button" class="rc2-ok" onclick="frgNew()">Créer</button></div>`
    : `<button type="button" class="rc2-add" onclick="frgAdd()"><span aria-hidden="true">+</span>Créer un nouveau groupe</button>`;
  const old = m.querySelector('.rc2-l');
  if (old && !FRG.fresh) { const x = old.scrollLeft; old.innerHTML = line; old.scrollLeft = x; m.querySelector('.rc2-nw').innerHTML = nw; }
  else m.innerHTML = `<div class="fsg-box frg-box rc2"><div class="ca-grab"></div>
    <div class="rc2-l" role="group" aria-label="Ranger « ${esc(cur.title)} »">${line}</div><div class="rc2-nw">${nw}</div></div>`;
  FRG.fresh = false;
  if (FRG.nw) { const i = $('fsg-n'); if (i) i.focus(); }
};

/* ── Plusieurs fiches d'un même morceau ── */
const vbKey = s => moKey(String(s.title || '').replace(/\s*\(\d+\)$/, ''), s.artist);
const vbSame = s => { const k = vbKey(s); return sheets.filter(x => vbKey(x) === k).sort((a, b) => (a.created || a.createdAt || 0) - (b.created || b.createdAt || 0)); };
const vbName = (s, L) => s.vname || (k => `${k + 1}${k ? 'e' : 're'} fiche`)(Math.max(0, (L || vbSame(s)).findIndex(x => x.id === s.id)));
// dans la fiche : seulement son nom, devant « artiste · capo… » (on change de fiche depuis Mes fiches)
{ const _h = flrHead; flrHead = function (s) {
  const r = _h.apply(this, arguments);
  try { const L = vbSame(s), p = document.querySelector('#flr-head .flr-ht p'); if (L.length > 1 && p) p.insertAdjacentHTML('afterbegin', `<span class="vb-nm">${esc(vbName(s, L))} · </span>`); } catch (e) {}
  return r;
}; }
// Modifier, quand le morceau a plusieurs fiches (Lucas) : le titre ne s'écrit plus, c'est un menu déroulant « Wonderwall ▾ »
// qui liste les fiches du morceau (« 1re fiche », « Version feu de camp »…) ; dessous, « Nom de cette fiche »
{ const _e = flrEdit; flrEdit = function () { const r = _e.apply(this, arguments); setTimeout(vbEdName, 60); return r; }; }
// l'éditeur sert à toutes les fiches : on remet le titre normal à chaque ouverture
function vbEdReset() { ['vb-tt', 'vb-menu'].forEach(id => { const e = $(id); if (e) e.remove(); }); const v = $('f-vname'); if (v) v.closest('.vb-ed').remove(); const ti = $('f-title'); if (ti) ti.style.display = ''; }
['editSheet', 'newSheet'].forEach(n => { const _f = window[n]; if (typeof _f === 'function') window[n] = function () { vbEdReset(); return _f.apply(this, arguments); }; });
const vbBase = s => String(s.title || '').replace(/\s*\(\d+\)$/, '');
const vbChs = s => [...new Set((s.parts || []).flatMap(p => (p.chords || []).filter(c => !rfIs(c)).map(c => c.name)))].slice(0, 5).join(' · ');
function vbEdName() {
  const s = draft && sheets.find(x => x.id === draft.id), a = $('f-artist'), ti = $('f-title'); if (!s || !a || !ti || $('f-vname')) return;
  const L = vbSame(s); if (L.length < 2) return;
  ti.style.display = 'none';
  ti.insertAdjacentHTML('beforebegin', `<button type="button" class="vb-tt" id="vb-tt" onclick="vbMenu(event)" aria-haspopup="menu" aria-expanded="false">${esc(vbBase(s))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button>`);
  a.closest('.ed-ta').insertAdjacentHTML('afterend', `<label class="vb-ed"><span>Nom de cette fiche</span><input id="f-vname" type="text" maxlength="28" value="${esc(s.vname || '')}" placeholder="${esc(vbName(Object.assign({}, s, {vname: ''}), L))}" oninput="draft.vname=this.value.trim()"></label>`);
}
function vbMenu(e) {
  e && e.stopPropagation(); const o = $('vb-menu'), bt = $('vb-tt'); if (o) { o.remove(); bt && bt.setAttribute('aria-expanded', 'false'); return; }
  const s = sheets.find(x => x.id === draft.id); if (!s || !bt) return; const L = vbSame(s);
  bt.setAttribute('aria-expanded', 'true');
  bt.closest('.ed-ta').insertAdjacentHTML('afterbegin', `<div class="vb-menu" id="vb-menu" role="menu">${L.map(x => `<button type="button" role="menuitem" class="${x.id === s.id ? 'on' : ''}" onclick="vbGo('${x.id}')">
    <span class="vb-l"><b>${esc(x.id === s.id && draft.vname ? draft.vname : vbName(x, L))}</b><small>${esc(vbChs(x))}${x.capo ? ' · capo ' + x.capo : ' · sans capo'}</small></span>${x.id === s.id ? '<i class="vb-ck" aria-label="ouverte"></i>' : ''}</button>`).join('')}</div>`);
  setTimeout(() => document.addEventListener('click', vbOff, {once: true}), 0);
}
function vbOff(e) { const m = $('vb-menu'); if (m && !m.contains(e.target)) { m.remove(); const b = $('vb-tt'); if (b) b.setAttribute('aria-expanded', 'false'); } }
// une autre fiche du morceau : elle s'ouvre dans Modifier (on demande d'abord pour les changements pas enregistrés)
function vbGo(id) {
  const m = $('vb-menu'); if (m) m.remove(); if (!draft || id === draft.id) return;
  const go2 = async () => { rcCleanup(); stopPlay(); edBarReset(); edClean(); await viewSheet(id); flrEdit(); };
  if (edDirty()) edLeaveAsk(go2); else go2();
}
NAVX.unshift(['#vb-menu', () => { const m = $('vb-menu'); if (m) m.remove(); }]);

/* ── Mes fiches : le logo du groupe sur la pochette, le nom de la fiche quand le morceau en a plusieurs ── */
function vbHome() {
  document.querySelectorAll('#v-home .card[data-id]').forEach(card => {
    const s = sheets.find(x => x.id === card.dataset.id), t = card.querySelector('.tile'); if (!s || !t) return;
    const o = card.querySelector('.lt-gb'); if (o) o.remove();
    const g = s.favorite ? 'favs' : (fsGroupsAll().find(g => (s.groups || []).includes(g.id)) || {}).ic;
    if (g) { t.style.position = 'relative'; t.insertAdjacentHTML('beforeend', `<span class="lt-gb" aria-label="${s.favorite ? 'Dans tes favoris' : 'Rangée dans un groupe'}">${fsGIcon(g)}</span>`); }
    const L = vbSame(s), sub = card.querySelector('.sub');
    if (L.length > 1 && sub && !sub.querySelector('.vb-tag')) sub.insertAdjacentHTML('beforeend', `<span class="vb-tag">${esc(vbName(s, L))}</span>`);
  });
}
{ const _r = renderHome; renderHome = function () { const r = _r.apply(this, arguments); try { vbHome(); } catch (e) { console.error(e); } return r; }; }
{ const _f = fsFilters; fsFilters = function () { const r = _f.apply(this, arguments); const fv = document.querySelector('#home-filters .filt[data-f="fav"]'); if (fv) fv.innerHTML = `${fsGIcon('favs')}Favoris · ${sheets.filter(s => s.favorite).length}`; return r; }; }

/* ── Découvrir : Médi + pastille cœur + le nombre de J'aime sur chaque version (les tiens seulement, tant qu'il n'y a pas les comptes) ── */
const LT_HP = 'M10 17s-6.5-3.9-6.5-8.6A3.6 3.6 0 0110 6.3a3.6 3.6 0 016.5 2.1C16.5 13.1 10 17 10 17z';
const ltLike = n => `<span class="lt-lk${n ? ' on' : ''}" aria-label="${n} J’aime${n ? ', dont le tien' : ''}">${mediSVG('contente', {size: 20, anim: 'still'})}<i><svg width="9" height="9" viewBox="0 0 20 20" aria-hidden="true"><path d="${LT_HP}"/></svg></i><b>${n}</b></span>`;
{ const _c = dvvCard; dvvCard = function (v) {
  let h = _c.apply(this, arguments);
  if (v.kind === 'test') return h;
  const lk = ltLike(v.liked || v.lk ? 1 : 0);
  h = h.replace(/<span class="on">[\s\S]*?<\/svg><\/span>/, '');
  return h.includes('class="dvv-st"') ? h.replace('<span class="dvv-st">', `<span class="dvv-st">${lk}`) : h.replace(/<\/button>$/, `<span class="dvv-st">${lk}</span></button>`);
}; }
