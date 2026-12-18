/* 17/12 (Lucas) : le badge Apple Music en règle (maquette https://claude.ai/artifact/CQ4unWvgVtyMPiAaEzZZZm).
   La pochette d'Apple reste nette ; son petit repère caché (amXs, .am-b.xs) dit où poser le badge officiel :
   Mes fiches : 12 px sur la ligne de l'artiste ; la fiche : 16 px à droite du titre ; fiches du moment : 16 px sous la pochette ;
   tuiles de Découvrir : 12 px sur la ligne de l'artiste, sous la pochette. Jamais sur l'image ni au-dessus. */
function amqWhere(x) {
  const cw = x.closest('.am-cw'); if (!cw) return [null]; let r;
  if ((r = cw.closest('.card-row'))) return [r.querySelector('.card-txt .sub'), 0];
  if ((r = cw.closest('.flr-head'))) return [r.querySelector('h2'), 4];
  if ((r = cw.closest('.dvv-vc'))) return [cw.closest('.dvv-cv'), 3];
  // une ligne de liste (tuile, Mon carnet…) : le badge va sur la ligne de l'artiste (le 1er <small> hors de la pochette)
  const bt = cw.closest('button, a, [role="button"], li'), sm = bt && [...bt.querySelectorAll('small')].find(e => !e.closest('.am-cw'));
  if (sm) return [sm, 1];
  return [cw, 5];   // ailleurs : juste à droite de la pochette
}
function amqNew(x, big) {
  const b = document.createElement('i');
  b.className = 'amq-b' + (big ? ' big' : ''); b.setAttribute('role', 'link'); b.tabIndex = 0; b.setAttribute('aria-label', 'Écouter sur Apple Music');
  b.onclick = e => { e.stopPropagation(); e.preventDefault(); amOpen(x); };
  b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') b.onclick(e); };
  b.onpointerdown = e => e.stopPropagation();
  x._amq = b; return b;
}
function amqPlace() {
  document.querySelectorAll('.am-b.xs:not([data-amq])').forEach(x => {
    const [l, m] = amqWhere(x); x.dataset.amq = '1'; if (!l) return;
    if (m === 0) { if (!l.querySelector('.amq-b')) l.appendChild(amqNew(x)).classList.add('amq-s'); return; }
    if (m === 3) { if (!l.querySelector('.amq-b')) l.appendChild(amqNew(x, 1)); return; }
    if (m === 5) {   // à droite de la pochette, centré sur elle
      if (l.nextElementSibling && l.nextElementSibling.classList.contains('amq-b')) return;
      const b = amqNew(x), pc = l.parentElement ? getComputedStyle(l.parentElement) : {};
      if (/flex/.test(pc.display) && !/column/.test(pc.flexDirection)) { b.style.marginLeft = '6px'; b.style.alignSelf = 'center'; }   // rangée : à droite
      else { b.style.alignSelf = pc.textAlign === 'center' ? 'center' : 'flex-start'; b.style.display = 'block'; }   // colonne : dessous
      l.after(b); return;
    }
    if (!l.classList.contains('amq-l')) {   // une ligne de texte : le texte se raccourcit, le badge reste au bout
      const t = document.createElement('span'); t.className = 'amq-t';
      while (l.firstChild) t.appendChild(l.firstChild);
      l.appendChild(t); l.classList.add('amq-l');
      if (getComputedStyle(l).textAlign === 'center') l.classList.add('amq-c');
    }
    if (!l.querySelector('.amq-b')) l.appendChild(amqNew(x, m === 4));
  });
}
let amqT = 0;
new MutationObserver(() => { if (!amqT) amqT = requestAnimationFrame(() => { amqT = 0; amqPlace(); }); }).observe(document.documentElement, {childList: true, subtree: true});
