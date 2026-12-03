/* ═══════ La fiche (bêta, 03/12, Lucas : « plus épuré, simple à comprendre et cohérent ») ═══════
   - En haut : un seul cœur (plus de « + » ni de petits logos de groupes) et Partager, côte à côte dans la même pastille.
     Le cœur s'ouvre sur « Ranger » ; il est plein dès que la fiche est dans les favoris ou dans un groupe.
   - « Ranger » : une seule liste de cases à cocher (Favoris, tes groupes, puis les idées de groupes pas encore créées) ;
     cocher une idée crée le groupe. « + Nouveau groupe » s'ouvre sur place (un nom, c'est tout : plus de choix de logo).
   - La fiche en lecture : un arpège prend deux places, aligné sur les doigtés, son nom n'est plus coupé. */
const FRG_SUG = [['À apprendre', 'cible'], ['À étudier', 'livre'], ['Feu de camp', 'feu'], ['Je connais par cœur', 'etoile']];
const FRG = {nw: false};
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

{ const _g = fsGroups; fsGroups = function (e) { FRG.nw = false; return _g.apply(this, arguments); }; }
{ const _r = fsGroupsRender; fsGroupsRender = function () {
  if (!frgOn()) return _r.apply(this, arguments);
  const m = $('fs-grp'); if (!m || !cur) return;
  const gs = fsGroupsAll(), mine = cur.groups || [];
  const row = (on, ic, n, act) => `<button type="button" class="fsg-row${on ? ' on' : ''}" aria-pressed="${on}" onclick="${act}">${ic}<span>${esc(n)}</span><i class="fsg-ck" aria-hidden="true"></i></button>`;
  const sug = FRG_SUG.filter(([n]) => !gs.some(g => g.n.toLowerCase() === n.toLowerCase()));
  const q = n => n.replace(/'/g, '\\\'');
  m.innerHTML = `<div class="fsg-box frg-box"><div class="ca-grab"></div>
    <h3>Ranger « ${esc(cur.title)} »</h3>
    <div class="fsg-list">${row(!!cur.favorite, FS_HEART_O, 'Favoris', 'fsFavTog()')}
      ${gs.map(g => row(mine.includes(g.id), fsGIcon(g.ic), g.n, `fsGroupTog('${g.id}')`)).join('')}
      ${sug.map(([n, ic]) => row(false, fsGIcon(ic), n, `frgSug('${q(n)}','${ic}')`)).join('')}
      ${FRG.nw ? `<div class="frg-in"><input id="fsg-n" type="text" maxlength="24" placeholder="Le nom du groupe" onkeydown="if(event.key==='Enter')frgNew()"><button type="button" class="frg-ok" onclick="frgNew()">Créer</button></div>`
        : `<button type="button" class="fsg-row frg-add" onclick="frgAdd()"><span class="frg-plus" aria-hidden="true">+</span><span>Nouveau groupe</span></button>`}</div>
    <button type="button" class="frg-done" onclick="fsGroupsClose()">OK</button></div>`;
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
