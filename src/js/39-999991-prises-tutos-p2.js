/* ═══════ Mes prises / Tutos vides : Médi au trait « P2 » (bêta, 03/12, choix de Lucas) ═══════
   Maquette https://claude.ai/artifact/ApQzWvmAX41bnGbYVESq4B. Partout où il y a les cartes vides « Filme-toi une fois… »
   et « Un tuto pour l'apprendre ? » (Créer, Modifier, la fiche) : à la place du Médi orange, Médi au trait (comme le
   menu Créer S1). Prises : il se filme avec un téléphone tendu (rond orange, petit flash). Tutos : un écran qui se lit,
   la barre orange avance, Médi hoche la tête. Le geste se joue quand la carte arrive à l'écran (au plus toutes les 20 s). */
const P2_EY = '<g class="p2-ey"><rect x="72" y="64" width="20" height="42" rx="10"/><rect x="124" y="64" width="20" height="42" rx="10"/></g>';
const p2Medi = (x, y, s, cls) => `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${s})"><g transform="rotate(-14 100 110)"><path class="p2-bd" d="${S1_BODY}"/>${P2_EY}</g></g></g>`;
const P2_PRISE = () => `<svg class="p2-ic" viewBox="0 0 210 210" aria-hidden="true">${p2Medi(-12, 34, .64, 'p2-hop')}<rect class="p2-ln" x="128" y="48" width="62" height="104" rx="12"/><circle class="p2-dot" cx="159" cy="128" r="11"/><rect class="p2-fl" x="128" y="48" width="62" height="104" rx="12"/></svg>`;
const P2_TUTO = () => `<svg class="p2-ic" viewBox="0 0 210 210" aria-hidden="true"><g class="p2-nod">${p2Medi(-10, 40, .62, '')}</g><rect class="p2-ln" x="96" y="40" width="108" height="78" rx="14"/><path class="p2-tri" d="M136 58v30l26-15z"/><path class="p2-tr" d="M110 104h80"/><path class="p2-pg" d="M110 104h80"/></svg>`;
const P2 = {t: {}};
const p2Io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const s = e.target, k = s.dataset.p2; p2Io.unobserve(s);
  if (Date.now() - (P2.t[k] || 0) < 20000) { s.classList.add('done'); return; }
  P2.t[k] = Date.now(); s.classList.add('go'); setTimeout(() => { s.classList.remove('go'); s.classList.add('done'); }, 2600);
}), {threshold: .7}) : null;
// 03/12 (Lucas : « standardiser ») : Mes prises vide = la même carte que les tutos (pointillés, Médi, « + »), plus de
// bouton « Enregistrer » en haut tant qu'il n'y a pas de prise ; le « + » ouvre le même choix (audio / vidéo).
function p2RecCard() {
  document.querySelectorAll('.fp-sec').forEach(sec => {
    const b = sec.querySelector('.fp-sh .fp-recb'), e = sec.querySelector(':scope > .fp-empty');
    if (!b || !e || !/Filme-toi/.test(e.textContent || '')) return;
    const fn = (b.getAttribute('onclick') || '').replace(/"/g, '&quot;');
    e.insertAdjacentHTML('afterend', `<button type="button" class="fp-dash p2 p2d p2-rec" onclick="${fn}" aria-label="Enregistrer une prise">${P2_PRISE()}<span>Filme-toi une fois : dans trois mois, tu sauras comment tu le jouais.</span><i aria-hidden="true">+</i></button>`);
    e.remove(); b.hidden = true; sec.classList.add('p2-none');
    const s = sec.querySelector('.p2-rec svg.p2-ic'); s.dataset.p2 = 'p'; if (p2Io) p2Io.observe(s); else s.classList.add('done');
  });
}
function p2Dress() {
  p2RecCard();
  document.querySelectorAll('.fp-empty:not(.p2d), .fp-dash:not(.p2d)').forEach(el => {
    el.classList.add('p2d');
    const t = el.textContent || '', k = /Filme-toi/.test(t) ? 'p' : /Un tuto pour/.test(t) ? 't' : '';
    const m = k && el.querySelector('svg.medi'); if (!m) return;
    m.insertAdjacentHTML('afterend', k === 'p' ? P2_PRISE() : P2_TUTO()); m.remove();
    const s = el.querySelector('svg.p2-ic'); s.dataset.p2 = k; el.classList.add('p2');
    if (p2Io) p2Io.observe(s); else s.classList.add('done');
  });
}
(function p2Init() {
  if (!(typeof fsBeta === 'function' && fsBeta()) || typeof MutationObserver !== 'function') return;
  let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { p2Dress(); } catch (e) {} }); }).observe(document.body, {childList: true, subtree: true});
  p2Dress();
})();
