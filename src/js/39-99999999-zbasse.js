/* ═══ 14/12 (maquette du créateur, « Basse dans le rythme : oui ») : dans le rythme à la main, Médi porte un outil de plus,
   « Basse » = seulement la corde grave de l'accord (Sweet Home Alabama, Ai Se Eu Te Pego, Riptide…). Une case {d:'B'} :
   un point (la basse) et une petite flèche, partout où le rythme se dessine (Créer, fiche, calage, PDF, image partagée). ═══ */
R1_AR.B = '<svg viewBox="0 0 22 34" aria-hidden="true"><circle cx="11" cy="9" r="3.6" fill="currentColor" stroke="none"/><path d="M11 16V30M5.5 24.5l5.5 5.5 5.5-5.5"/></svg>';
const FLR_B = '<svg class="ar" width="14" height="24" viewBox="0 0 14 24" aria-hidden="true"><circle cx="7" cy="6" r="2.6" fill="currentColor" stroke="none"/><path d="M7 11V20M3.5 16.5L7 20.5l3.5-4"/></svg>';
R1_TOOLS.splice(2, 0, ['basse', 'Basse', 'seulement la corde grave', '<svg viewBox="0 0 16 20"><circle cx="8" cy="5" r="2.6" fill="currentColor" stroke="none"/><path d="M8 9.5V17M4.5 13.5L8 17l3.5-3.5"/></svg>']);
{ const _b = weBrush; weBrush = function (r, k) { if (we && we.tool === 'basse') return {d: 'B', a: 1}; return _b.apply(this, arguments); }; }
// le son (métronome / lecteur de rythme) : seulement la corde la plus grave jouée de l'accord
{ const _p = rhPlayCell; rhPlayCell = function (c, t, chord, capo, pm, mm) {
  if (c && c.d === 'B' && chord && chord.frets) {
    const i = chord.frets.findIndex(f => f >= 0); if (i < 0) return;
    const one = Object.assign({}, chord, {frets: chord.frets.map((f, k) => k === i ? f : -1)});
    return _p.call(this, {d: 'D', a: c.a}, t, one, capo, pm, mm);
  }
  return _p.apply(this, arguments);
}; }
