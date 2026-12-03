/* ═══════ Embellir un accord : « Quand » en une petite mesure (bêta, 03/12, Lucas : « plus compact et esthétique ») ═══════
   À la place des 5 pastilles (Sur le 1, Juste après, Sur le 3, À la fin, À chaque coup) : une mesure 1 et 2 et 3 et 4 et,
   on touche l'endroit où tombe le geste (point orange), ou « Tous » = à chaque coup. Valeurs gardées dans e.at :
   '1', '1et', '2', '2et', '3', '3et', '4', 'fin' (= le « et » du 4, la fin de la mesure), 'tout'. */
const CGQ = [['1', '1'], ['1et', 'et'], ['2', '2'], ['2et', 'et'], ['3', '3'], ['3et', 'et'], ['4', '4'], ['fin', 'et']];
function cgqHTML() {
  const all = CG.at === 'tout';
  return `<span class="cgq-l">Quand</span><div class="cgq-bar${all ? ' all' : ''}" role="radiogroup" aria-label="À quel moment de la mesure">${CGQ.map(([v, l], k) =>
    `<button type="button" role="radio" aria-checked="${CG.at === v}" class="${CG.at === v ? 'on' : ''}${k % 2 ? ' et' : ''}" onclick="CG.at='${v}';cgRender()" aria-label="${k % 2 ? 'Le « et » après le ' + l.replace('et', CGQ[k - 1][1]) : 'Sur le ' + l}"><i></i><span>${l}</span></button>`).join('')}</div>
    <button type="button" class="cgq-all${all ? ' on' : ''}" aria-pressed="${all}" onclick="CG.at='${all ? '1et' : 'tout'}';cgRender()">Tous</button>`;
}
{ const _r = cgRender; cgRender = function () {
  const r = _r.apply(this, arguments);
  try { const q = document.querySelector('#fp-pop .cg-at'); if (q) { q.classList.add('cgq'); q.innerHTML = cgqHTML(); } } catch (e) {}
  return r;
}; }

/* 03/12 (Lucas) : dans les embellissements, plus de bouton ▶ ni de sons de synthèse (ni en touchant le manche, ni
   Médi « Écouter » à côté du nom de l'accord) ; et la corbeille ne passe plus sous la croix de l'infobulle. */
cgPlay = function () {};
{ const _r = cgRender; cgRender = function () {
  const r = _r.apply(this, arguments);
  try { const pl = document.querySelector('#fp-pop .cg-pl'); if (pl) pl.remove(); } catch (e) {}
  return r;
}; }
{ const _p = crChordPop; crChordPop = function () {
  const r = _p.apply(this, arguments);
  try { const pl = document.querySelector('#fp-pop .lb3-pl'); if (pl) pl.remove(); } catch (e) {}
  return r;
}; }
