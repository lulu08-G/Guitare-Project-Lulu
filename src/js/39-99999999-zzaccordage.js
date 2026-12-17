/* 17/12, accordage A (choix de Lucas, maquette réelle https://claude.ai/artifact/Nc1XrJSWm7J8ht2xJD1L7Z) :
   en haut de Créer / Modifier, le capo comme avant, puis l'accordage et le tempo en tout petit, gris, avec une icône
   (clé, métronome), en blanc une fois réglés. L'accordage s'ouvre en feuille (liste + « Autre »), « Standard » ne s'écrit pas sur la fiche. */
const AC_TU = [['Standard', 'EADGBE'], ['Drop D', 'DADGBE'], ['Un demi-ton plus bas', 'E♭A♭D♭G♭B♭E♭'], ['Open G', 'DGDGBD'], ['Open D', 'DADF♯AD'], ['DADGAD', 'DADGAD']];
const AC_SH = { 'Un demi-ton plus bas': '−½ ton' };
const AC_KEY = '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.5" cy="10" r="3.5"/><path d="M10 10h8M15 10v3M18 10v2"/></svg>';
const AC_MET = '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 2.5h5l3.5 15h-12z"/><path d="M10 13l4-8"/></svg>';
const acTun = () => (draft && draft.tuning && !/^\s*standard\s*$/i.test(draft.tuning)) ? draft.tuning : '';
// les notes qui changent par rapport à l'accordage standard, en orange
const acNotes = n => { const a = n.match(/[A-G][♭♯]?/g), r = 'EADGBE'; return a.map((x, i) => x !== r[i] ? '<i>' + x + '</i>' : x).join(' '); };

function acMeta() {
  const m = $('ed-meta'); if (!m || !draft) return;
  const t = acTun();
  m.innerHTML = edCapoHTML()
    + `<button type="button" class="ac-sm ac-tun${t ? ' on' : ''}" onclick="acSheet()" aria-label="Accordage : ${esc(t || 'Standard')}">${AC_KEY}<span>${esc(AC_SH[t] || t || 'Standard')}</span></button><i class="ac-sep" aria-hidden="true"></i>`
    + `<label class="ac-sm ac-tp${draft.bpm ? ' on' : ''}">${AC_MET}<input type="number" inputmode="numeric" min="30" max="300" placeholder="Tempo" value="${draft.bpm || ''}" aria-label="Tempo en BPM" oninput="acBpm(this)"></label>`;
  m.classList.add('ac-meta');
}
function acBpm(i) { draft.bpm = +i.value || 0; const f = $('f-bpm'); if (f) f.value = i.value; i.parentNode.classList.toggle('on', !!draft.bpm); }

function acSheet() {
  const cur = draft.tuning || 'Standard', known = AC_TU.some(x => x[0] === cur);
  const d = document.createElement('div'); d.className = 'ac-sh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Accordage');
  d.innerHTML = `<div class="ac-card"><div class="ac-grab"></div><h3>Accordage</h3><p>Pour tout le morceau. « Standard » ne s’écrit pas sur la fiche.</p>`
    + AC_TU.map(x => `<button type="button" class="ac-row${x[0] === cur ? ' sel' : ''}" data-t="${x[0]}"><b>${x[0]}</b><span>${acNotes(x[1])}</span></button>`).join('')
    + `<input class="ac-oth" placeholder="Autre (ex. Open E)" value="${known ? '' : esc(cur)}" aria-label="Autre accordage"><button type="button" class="ac-ok">Terminé</button></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
  const close = () => {
    const v = d.querySelector('.ac-oth').value.trim(); if (v) draft.tuning = v;
    const f = $('f-tuning'); if (f) f.value = draft.tuning || 'Standard';
    d.classList.remove('in'); setTimeout(() => d.remove(), 300); acMeta();
  };
  d._close = close;   // le retour du téléphone ferme la feuille comme « Terminé »
  d.onclick = e => {
    const r = e.target.closest('.ac-row');
    if (r) { draft.tuning = r.dataset.t; d.querySelector('.ac-oth').value = ''; d.querySelectorAll('.ac-row').forEach(x => x.classList.toggle('sel', x === r)); setTimeout(close, 180); }
    else if (e.target === d || e.target.closest('.ac-ok')) close();
  };
}

NAVX.unshift(['.ac-sh.in', () => { const d = document.querySelector('.ac-sh.in'); if (d && d._close) d._close(); }]);
{ const o = renderParts; renderParts = function () { const r = o.apply(this, arguments); acMeta(); return r; }; }
// capo remis à zéro avec « − » : « sans », comme au premier affichage (avant : « — »)
{ const o = edCapoSync; edCapoSync = function () { o.apply(this, arguments); const v = draft.capo || 0;
  document.querySelectorAll('.ed-capo b').forEach(b => { b.classList.toggle('none', !v); b.textContent = v || 'sans'; }); }; }
