/* ═══ 14/12 (Lucas : « Coller une tab, dans un bouton sur l'écran actuel, sans le rallonger ») :
   dans l'écran des notes de l'arpège, un bouton « Coller une tab » au bout de la ligne des mesures (2/4 … 6/8).
   Il ouvre une fenêtre par-dessus : on colle une tablature trouvée sur internet, Médi la pose sur les cordes,
   une note par case (h / p / / deviennent des liens, x une note étouffée), à la suite de ce qui est déjà écrit. ═══ */
const TB_IC = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="3" width="11" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 3V1.8h5V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 8h5M7.5 11h5M7.5 14h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

// lit une tab texte : des groupes de 6 lignes (Mi aigu en haut), chaque colonne qui commence une case = une note
function tbParse(txt) {
  const L = String(txt || '').split(/\r?\n/).map(l => l.replace(/\t/g, '  '));
  const isS = l => /^\s*[eEbBgGdDaA][#b]?\s*[|:]?[-0-9hpbrx\/\\~|.()\s]*-[-0-9hpbrx\/\\~|.()\s]*$/i.test(l) && /-{2,}/.test(l);
  const blocks = []; let cur = [];
  L.forEach(l => { if (isS(l)) { cur.push(l); if (cur.length === 6) { blocks.push(cur); cur = []; } } else cur = []; });
  const steps = [];
  blocks.forEach(B => {
    const body = B.map(l => l.replace(/^\s*[a-gA-G][#b]?\s*[|:]?/, '')), W = Math.max(...body.map(l => l.length));
    for (let x = 0; x < W; x++) {
      const st = [];
      body.forEach((l, r) => {
        const ch = l[x], prev = l[x - 1];
        if (/[0-9]/.test(ch) && !/[0-9]/.test(prev || '')) { let f = ch; if (/[0-9]/.test(l[x + 1] || '') && +(ch + l[x + 1]) <= 24) f += l[x + 1]; st.push({s: 5 - r, f: +f, _r: r, _x: x}); }
        else if (/[xX]/.test(ch)) st.push({s: 5 - r, f: 'x'});
      });
      if (st.length) steps.push({st, body, x});
    }
  });
  // liens : h / p / glissé entre une note et la suivante sur sa corde
  steps.forEach((S, i) => S.st.forEach(n => {
    if (n._x == null) return;
    const l = S.body[n._r], after = l.slice(n._x + String(n.f).length, n._x + String(n.f).length + 2), m = (after.match(/^[-]*([hpHP\/\\])/) || [])[1];
    if (m) n.l = /[hH]/.test(m) ? 'h' : /[pP]/.test(m) ? 'p' : 'g';
  }));
  return steps.map(S => S.st.map(n => { const o = {s: n.s, f: n.f}; if (n.l) o.l = n.l; return o; }));
}
function tbOpen() {
  let m = $('tb-ov');
  if (!m) { m = document.createElement('div'); m.id = 'tb-ov'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Coller une tab'); m.addEventListener('click', e => { if (e.target === m) tbClose(); }); document.body.appendChild(m); }
  m.innerHTML = `<div class="tb-box"><div class="tb-hd">${mediSVG('curieuse', {size: 40, anim: 'blink'})}<p>Colle une tab trouvée sur internet : je la pose sur les cordes, une note par case.</p></div>
    <textarea class="tb-ta" spellcheck="false" autocapitalize="off" aria-label="La tab" placeholder="e|-----0-----|\nB|---1---1---|\nG|-2-------2-|\nD|-----------|\nA|0----------|\nE|-----------|"></textarea>
    <p class="tb-st" aria-live="polite"></p>
    <div class="tb-ft"><button type="button" class="tb-b" onclick="tbClose()">Annuler</button><button type="button" class="tb-ok" onclick="tbGo()" disabled>Médi la pose</button></div></div>`;
  const ta = m.querySelector('.tb-ta'), sv = m.querySelector('.tb-st'), ok = m.querySelector('.tb-ok');
  ta.addEventListener('input', () => { const n = tbParse(ta.value).length; ok.disabled = !n; sv.textContent = ta.value.trim() ? (n ? `J’y vois ${n} note${n > 1 ? 's' : ''}.` : 'Je ne trouve pas les six cordes (e B G D A E).') : ''; });
  requestAnimationFrame(() => { m.classList.add('on'); });
}
function tbClose() { const m = $('tb-ov'); if (m) { m.classList.remove('on'); setTimeout(() => m.remove(), 200); } }
function tbGo() {
  const m = $('tb-ov'), c = rfC(); if (!m || !c) return;
  const S = tbParse(m.querySelector('.tb-ta').value); if (!S.length) return;
  let N = c.arpN || []; while (N.length && !(N[N.length - 1] || []).length) N.pop();
  N = N.concat(S); const spm = rfSpm(c); while (N.length % spm || !N.length) N.push([]);
  c.arpN = N; RF.sel = null; tbClose(); rfRender();
  if (typeof rxSay === 'function') { rxSay(`${S.length} note${S.length > 1 ? 's' : ''} posée${S.length > 1 ? 's' : ''}. Vérifie, et retouche si besoin.`); rfRender(); }
}
// le bouton, au bout de la ligne des mesures
{ const _r = rfRender; rfRender = function () {
  const r = _r.apply(this, arguments);
  const sg = document.querySelector('#rf-sh .rf-sig');
  if (sg && !sg.querySelector('.tb-go')) sg.insertAdjacentHTML('beforeend', `<button type="button" class="tb-go" onclick="tbOpen()" aria-label="Coller une tab">${TB_IC}<span>Coller une tab</span></button>`);
  return r;
}; }
