/* ═══════ La fiche (bêta, 03/12, Lucas : « plus épuré, simple à comprendre et cohérent ») ═══════
   - En haut : un seul cœur (plus de « + » ni de petits logos de groupes) et Partager, côte à côte dans la même pastille.
     Le cœur s'ouvre sur « Ranger » ; il est plein dès que la fiche est dans les favoris ou dans un groupe.
   - « Ranger » : une seule liste de cases à cocher (Favoris, tes groupes, puis les idées de groupes pas encore créées) ;
     cocher une idée crée le groupe. « + Nouveau groupe » s'ouvre sur place (un nom, c'est tout : plus de choix de logo).
   - La fiche en lecture : un arpège prend deux places, aligné sur les doigtés, son nom n'est plus coupé. */
const FRG_SUG = [['À apprendre', 'cible'], ['À étudier', 'livre'], ['Feu de camp', 'feu'], ['Je connais par cœur', 'par']];
const FRG = {nw: false, fresh: true};
/* 03/12 (Lucas : « moins générique ») : les logos des groupes = Médi au trait, un détail chacun */
const FRG_PICK = (eyes, x = '') => `<g transform="rotate(-14 12 12)"><path d="M12 22.4C10.8 22.4 4 13.8 3.5 8.8 3 4.2 6.8 1.8 12 1.8s9 2.4 8.5 7C20 13.8 13.2 22.4 12 22.4z"/>${eyes}</g>${x}`;
const FRG_EY = {
  n: '<rect class="f" x="8.9" y="7.4" width="2" height="4.2" rx="1"/><rect class="f" x="13.4" y="7.4" width="2" height="4.2" rx="1"/>',
  up: '<rect class="f" x="9.3" y="6.2" width="2" height="4.2" rx="1"/><rect class="f" x="13.8" y="6.2" width="2" height="4.2" rx="1"/>',
  ok: '<path d="M8.6 10.2q1.2-1.8 2.4 0M13.2 10.2q1.2-1.8 2.4 0"/>',
  zz: '<path d="M8.6 9.4h2.4M13.2 9.4h2.4"/>'
};
const FRG_IC = {
  fav: '<g transform="rotate(-14 12 12)"><path class="f" d="M12 22.4C10.8 22.4 4 13.8 3.5 8.8 3 4.2 6.8 1.8 12 1.8s9 2.4 8.5 7C20 13.8 13.2 22.4 12 22.4z"/><rect class="k" x="8.9" y="7.4" width="2" height="4.2" rx="1"/><rect class="k" x="13.4" y="7.4" width="2" height="4.2" rx="1"/></g>',
  cible: FRG_PICK(FRG_EY.up, '<path d="M20.2 2.6a1.6 1.6 0 113 .6c-.4.6-1.4.9-1.4 1.8M21.8 6.9v.1"/>'),
  livre: FRG_PICK('<circle cx="9.9" cy="9.4" r="2.3"/><circle cx="14.4" cy="9.4" r="2.3"/><path d="M12.2 9.2h0"/><rect class="f" x="9.3" y="8.6" width="1.3" height="1.9" rx=".6"/><rect class="f" x="13.8" y="8.6" width="1.3" height="1.9" rx=".6"/>'),
  feu: FRG_PICK(FRG_EY.ok, '<path d="M20.6 23c-1.7 0-2.8-1.1-2.8-2.6 0-1.5 1.2-2.3 1.6-3.6.4.7.7 1.1 1.3 1.4.1-1 .4-1.9 1.3-2.7.1 1.4 1.5 2.4 1.5 4.5 0 1.8-1.2 3-2.9 3z"/>'),
  par: FRG_PICK(FRG_EY.ok, '<path class="f" d="M19.6 4.3c.5-.9 2.2-.9 2.2.5 0 1.2-2.2 2.5-2.2 2.5s-2.2-1.3-2.2-2.5c0-1.4 1.7-1.4 2.2-.5z"/>'),
  etoile: FRG_PICK(FRG_EY.n),
  note: FRG_PICK(FRG_EY.n, '<path d="M20 9.5V3.2l3-.8v5.4"/><circle class="f" cx="19" cy="9.6" r="1.2"/><circle class="f" cx="22" cy="8" r="1.2"/>'),
  lune: FRG_PICK(FRG_EY.zz)
};
if (fsBeta()) Object.assign(FS_GIC, FRG_IC);
const frgIc = g => fsGIcon(g.ic === 'etoile' && /par c(œ|oe)ur/i.test(g.n) ? 'par' : g.ic);
const FRG_FAV = `<svg class="fsg-ic frg-ic" viewBox="0 0 24 24" aria-hidden="true">${FRG_IC.fav}</svg>`;
const frgOn = () => fsBeta();
const frgFull = () => !!(cur && (cur.favorite || (cur.groups || []).some(id => fsGroupsAll().some(g => g.id === id))));
function frgHead() {
  if (!frgOn()) return;
  const fav = $('sv-fav'), wrap = fav && fav.closest('.fs-fav'); if (!wrap) return;
  const sh = document.querySelector('#v-sheet .sv-share');
  if (sh && sh.parentNode !== wrap) wrap.appendChild(sh);
  if (!fav._frg) { fav._frg = 1; fav.setAttribute('onclick', 'fsGroups(event)'); fav.setAttribute('aria-label', 'Ranger la fiche : favoris et groupes'); fav.setAttribute('title', 'Ranger'); }
  wrap.classList.add('frg');
  const on = frgFull(); fav.classList.toggle('on', on);
  const svg = fav.querySelector('svg'); if (svg) svg.setAttribute('fill', on ? 'currentColor' : 'none');
}
{ const _f = svRenderFavBtn; svRenderFavBtn = function () { const r = _f.apply(this, arguments); try { frgHead(); } catch (e) {} return r; }; }
{ const _d = fsGroupDots; fsGroupDots = function () { const r = _d.apply(this, arguments); try { frgHead(); } catch (e) {} return r; }; }
{ const _v = viewSheet; viewSheet = function () { const r = _v.apply(this, arguments); Promise.resolve(r).then(() => { try { frgHead(); } catch (e) {} }); return r; }; }

{ const _g = fsGroups; fsGroups = function (e) { FRG.nw = false; FRG.fresh = true; return _g.apply(this, arguments); }; }
{ const _r = fsGroupsRender; fsGroupsRender = function () {
  if (!frgOn()) return _r.apply(this, arguments);
  const m = $('fs-grp'); if (!m || !cur) return;
  const gs = fsGroupsAll(), mine = cur.groups || [];
  const row = (on, ic, n, act) => `<button type="button" class="fsg-row${on ? ' on' : ''}" aria-pressed="${on}" onclick="${act}">${ic}<span>${esc(n)}</span><i class="fsg-ck" aria-hidden="true"></i></button>`;
  const sug = FRG_SUG.filter(([n]) => !gs.some(g => g.n.toLowerCase() === n.toLowerCase()));
  const q = n => n.replace(/'/g, '\\\'');
  const list = `${row(!!cur.favorite, FRG_FAV, 'Favoris', 'fsFavTog()')}
      ${gs.map(g => row(mine.includes(g.id), frgIc(g), g.n, `fsGroupTog('${g.id}')`)).join('')}
      ${sug.map(([n, ic]) => row(false, fsGIcon(ic), n, `frgSug('${q(n)}','${ic}')`)).join('')}
      ${FRG.nw ? `<div class="frg-in"><input id="fsg-n" type="text" maxlength="24" placeholder="Le nom du groupe" onkeydown="if(event.key==='Enter')frgNew()"><button type="button" class="frg-ok" onclick="frgNew()">Créer</button></div>`
        : `<button type="button" class="fsg-row frg-add" onclick="frgAdd()"><span class="frg-plus" aria-hidden="true">+</span><span>Nouveau groupe</span></button>`}`;
  // la feuille ne se redessine pas en entier quand on coche (sinon elle « recharge ») : seule la liste change
  const box = m.querySelector('.frg-box .fsg-list');
  if (box && !FRG.fresh) box.innerHTML = list;
  else m.innerHTML = `<div class="fsg-box frg-box"><div class="ca-grab"></div>
    <h3>Ranger « ${esc(cur.title)} »</h3>
    <div class="fsg-list">${list}</div>
    <button type="button" class="frg-done" onclick="fsGroupsClose()">Terminé</button></div>`;
  FRG.fresh = false;
  if (FRG.nw) { const i = $('fsg-n'); if (i) i.focus(); }
}; }
function frgAdd() { FRG.nw = true; fsGroupsRender(); }
async function frgSug(n, ic) { await fsGroupNew(n, ic); }
async function frgNew() {
  const el = $('fsg-n'), n = el ? el.value.trim() : ''; if (!n) { if (el) el.focus(); return; }
  FRG.nw = false; await fsGroupNew(n, 'etoile');
}
// Favoris coché / décoché dans la liste : le cœur du haut suit
{ const _t = fsFavTog; fsFavTog = async function () { await _t.apply(this, arguments); try { frgHead(); } catch (e) {} }; }

// 03/12 (Lucas) : dans la fiche, un arpège prend la place d'un accord par mesure (4 au plus, une rangée)
{ const _d = rfSheetDress; rfSheetDress = function () {
  const r = _d.apply(this, arguments);
  try { if (fsBeta() && cur) (cur.parts || []).forEach((p, i) => { const row = document.querySelector('#pvb-' + i + ' .chords-row'); if (!row) return;
    row.querySelectorAll('.chord-cell').forEach((el, j) => { const c = p.chords[j]; if (!rfIs(c) || !el.classList.contains('rf')) return;
      const n = Math.max(1, Math.min(4, Math.ceil(((c.arpN || []).length || rfSpm(c)) / rfSpm(c)))); el.style.gridColumn = 'span ' + n; el.classList.toggle('rf1', n === 1); }); }); } catch (e) {}
  return r;
}; }
