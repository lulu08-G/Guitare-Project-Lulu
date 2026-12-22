/* ═══════ LA TOURNÉE : dix arrêts. Un geste fait, Médi avance et ouvre une boîte. Tous les trois arrêts, la boîte est grande. ═══════ */
const ARR = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30].map((j, i) => ({j, i: i + 1, t: i === 9 ? 'fin' : i % 3 === 2 ? 'grand' : 'petit'}));
/* les mêmes six gestes que les grands défis : on fait celui qu'on veut, il compte pour les deux */
const choixDe = n => [0, 1, 2].map(i => FAMS[(n * 2 + i * 2 + (n + i) % 2) % 6]).filter((f, i, a) => a.indexOf(f) === i);
/* la boîte aux yeux de Médi (papier : un motif au choix quand on l'offre) */
function boite(o = {}) {
  const MB_ = {etl: c => [[36, 96, 11], [82, 100, 6], [124, 104, 7], [166, 128, 11], [36, 158, 8], [78, 172, 8], [128, 170, 9], [30, 70, 6], [70, 74, 9], [140, 72, 8], [172, 78, 6]].map(([x, y, r]) => `<path d="${mpStar(x, y, r)}" fill="${c}"/>`).join('')}; const c = o.c || '#ff8a2a', r = o.r || (o.grand ? '#ffd84a' : '#f6f1ea'), mo = o.mot ? (MB_[o.mot] || MOTS[o.mot])(o.c2 || '#ffffff') : '', g = o.grand, id = 'bx' + (boite.n = (boite.n || 0) + 1);
  const nd = `<path d="M100 50C74 14 30 12 34 36C38 56 74 56 100 50ZM100 50C126 14 170 12 166 36C162 56 126 56 100 50Z" fill="${r}"/><path d="M58 32Q72 36 86 46M142 32Q128 36 114 46" stroke="${ombre(r, .5)}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><ellipse cx="100" cy="50" rx="15" ry="12" fill="${r}"/>`;
  const oe = o.ferme ? '<path d="M62 134q10 9 20 0M118 134q10 9 20 0" stroke="#16101c" stroke-width="7" fill="none" stroke-linecap="round"/>' : '<g class="bo-oe"><rect x="64" y="116" width="15" height="29" rx="7.500" fill="#16101c"/><rect x="121" y="116" width="15" height="29" rx="7.500" fill="#16101c"/><circle cx="69" cy="122" r="3.400" fill="#fff"/><circle cx="126" cy="122" r="3.400" fill="#fff"/></g>';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bo" viewBox="-10 -10 220 220" aria-hidden="true"><defs>${vol(id + 'v', {k: 1.1, op: .42, hi: .4})}<clipPath id="${id}c"><rect x="22" y="80" width="156" height="110" rx="16"/></clipPath><clipPath id="${id}d"><rect x="12" y="52" width="176" height="42" rx="13"/></clipPath></defs>
  ${o.ouverte ? `<ellipse cx="100" cy="86" rx="70" ry="13" fill="#3a1806"/>` : ''}<g class="bo-c"><g filter="url(#${id}v)"><rect x="22" y="80" width="156" height="110" rx="16" fill="${c}"/><g clip-path="url(#${id}c)">${mo}${g ? `<path d="M0 168H200" stroke="${r}" stroke-width="13"/>` : ''}<rect x="90" y="70" width="20" height="124" fill="${r}"/></g></g>${o.mot ? `<path d="M71.500 123.500V137.500M128.500 123.500V137.500" stroke="${c}" stroke-width="38" stroke-linecap="round"/>` : ''}${oe}</g>
  ${o.ouverte ? '' : `<g class="bo-l"><g filter="url(#${id}v)"><rect x="12" y="52" width="176" height="42" rx="13" fill="${clair(c, .35)}"/><g clip-path="url(#${id}d)">${o.mot ? mo : ''}<rect x="88" y="46" width="24" height="54" fill="${r}"/></g>${nd}</g></g>`}</svg>`;
}
const flight = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 220 220" aria-hidden="true"><defs>${vol('fcv', {k: 1.1, op: .5, hi: .35, bord: '#6ab8ff'})}</defs><ellipse cx="100" cy="100" rx="104" ry="96" fill="#6ab8ff" opacity=".18"/><g filter="url(#fcv)"><rect x="10" y="62" width="180" height="122" rx="14" fill="#23202c"/><path d="M10 104H190" stroke="#0c0a10" stroke-width="5"/><path d="M10 88V76Q10 62 24 62H36M164 62H176Q190 62 190 76V88M10 160V170Q10 184 24 184H36M164 184H176Q190 184 190 170V160" stroke="#cfd6e6" stroke-width="10" fill="none"/><rect x="74" y="44" width="52" height="20" rx="9" fill="none" stroke="#cfd6e6" stroke-width="8"/><rect x="42" y="95" width="22" height="20" rx="4" fill="#cfd6e6"/><rect x="136" y="95" width="22" height="20" rx="4" fill="#cfd6e6"/></g><path d="M106 112L86 144H100L92 172L122 134H106L114 112Z" fill="#ffe14a" stroke="#fff" stroke-width="3.500" stroke-linejoin="round"/></svg>`;
const boiteImg = (cle, o) => `<img src="${garde('bo' + cle, () => cle === 'fin' ? flight : boite(o))}" alt="">`;

/* le paysage : dix collines, une route, la grande scène au bout */
const TR = {h: 1760, x: k => 195 + (k % 2 ? -78 : 78), y: k => 1600 - k * 139};
const routeD = (() => { let d = 'M195 1790C195 1720 195 1690 195 1640', px = 195, py = 1640; for (let k = 1; k <= 10; k++) { const x = k === 10 ? 195 : TR.x(k), y = TR.y(k); d += `C${px} ${py - 62} ${x} ${y + 66} ${x} ${y}`; px = x; py = y; } return d; })();
function paysage() {
  const co = [['#1b2a5e', '#24387a'], ['#3b2566', '#4c3180'], ['#5a2a5e', '#713575'], ['#7a3350', '#95425f'], ['#5a2a5e', '#6f3673'], ['#2f3f7a', '#3b4f95'], ['#1f5a66', '#2a7280'], ['#1f6652', '#2b8068'], ['#2a5a3e', '#38744f'], ['#2a4a4a', '#365f5c'], ['#1c3040', '#264054']];
  _d = []; let s = B(-40, -20, 480, 700, G([[0, '#0a0c26'], [.45, '#2a1c56'], [.8, '#7a2f6a'], [1, '#ff8a5a']]));
  s += etoiles(90, 11, 330) + C(322, 92, 25, '#fff0d0') + halo(322, 92, 90, '#fff0d0', .45);
  for (let i = 0; i < 11; i++) { const y = 300 + i * 143, [a, b] = co[i], u = i % 2 ? 1 : -1; s += F(`M-20 ${y + 40 * u}Q90 ${y - 50} 200 ${y - 6}T410 ${y - 34 * u}V${y + 260}H-20Z`, a) + F(`M-20 ${y + 40 * u}Q90 ${y - 50} 200 ${y - 6}T410 ${y - 34 * u}V${y - 34 * u + 10}Q300 ${y + 16} 200 ${y + 5}T-20 ${y + 40 * u + 12}Z`, b);
    const cx = i % 2 ? 330 : 56, r = alea(i * 77 + 5);
    if (i < 1) s += '';
    else if (i % 5 === 1) s += [0, 1, 2, 3].map(j => { const x = cx - 46 + j * 30, h = 40 + r() * 46; return B(x, y + 40 - h, 25, h + 14, mix(a, '#0a0c20', .45), 2) + semis(5, j * 13 + i, q => B(x + 4 + Math.floor(q() * 3) * 6.5, y + 46 - h + Math.floor(q() * 5) * 9, 4, 5, '#ffd38a')); }).join('');
    else if (i % 5 === 2) s += [0, 1].map(j => { const x = cx - 24 + j * 52, h = 46 + j * 18; return T(`M${x} ${y + 60}V${y + 60 - h}M${x} ${y + 44}h-14v-14M${x} ${y + 36}h13v-15`, mix(a, '#0a1a14', .4), 11); }).join('');
    else if (i % 5 === 3) s += [0, 1, 2, 3].map(j => sapin(cx - 50 + j * 32, y + 62 + (j % 2) * 10, 62 + r() * 30, mix(a, '#07131a', .5), mix(a, '#0a1c24', .32))).join('');
    else if (i % 5 === 4) s += B(cx - 34, y + 14, 62, 40, mix(a, '#0a0c20', .4), 3) + F(`M${cx - 44} ${y + 18}L${cx - 3} ${y - 16}L${cx + 38} ${y + 18}Z`, '#c9562a') + B(cx - 20, y + 26, 13, 13, '#ffd38a', 2) + B(cx + 4, y + 26, 13, 13, '#ffd38a', 2) + halo(cx - 2, y + 34, 46, '#ffb765', .4);
    else s += [0, 1, 2].map(j => { const x = cx - 40 + j * 38; return B(x - 3, y + 34, 6, 26, '#3a2418') + C(x, y + 22, 19 - j * 2, mix(a, '#0b2a18', .45)) + C(x - 5, y + 15, 10, mix(b, '#2a6a3a', .3)); }).join(''); }
  s += halo(195, 240, 190, '#ff8a5a', .6, 120) + F('M80 178Q195 118 310 178V192H80Z', '#1a1024') + B(84, 184, 13, 96, '#1a1024') + B(293, 184, 13, 96, '#1a1024') + [120, 158, 195, 232, 270].map((x, i) => `<path d="M${x} 186L${x - 34 + i * 6} 296H${x + 10 + i * 6}Z" fill="${['#ff5f8f', '#ffd84a', '#fff', '#5fe0ff', '#b9a7ff'][i]}" opacity=".3"/>` + C(x, 186, 6, '#fff3d6')).join('') + B(66, 276, 258, 26, '#2a1a38', 6) + B(66, 276, 258, 6, '#ff8a2a', 3);
  s += semis(42, 23, r => { const x = 74 + r() * 242; return C(x.toFixed(0), (310 + r() * 14).toFixed(0), (5 + r() * 4).toFixed(1), '#120a1c'); });
  s += `<path d="${routeD}" fill="none" stroke="#0e0a16" stroke-opacity=".4" stroke-width="60" stroke-linecap="round" transform="translate(0 7)"/><path d="${routeD}" fill="none" stroke="#5a5068" stroke-width="54" stroke-linecap="round"/><path d="${routeD}" fill="none" stroke="#2a2433" stroke-width="47" stroke-linecap="round"/>`;
  const df = `<defs>${_d.join('')}</defs>`; _d = []; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 ${TR.h}" width="780" height="${TR.h * 2}">${df}${s}</svg>`;
}
const aGagner = () => PIECES.filter(p => p.r === 'cadeau' && !aMoi(p));
const suivante = n => { const L = aGagner(), pas = 7; return Array.from({length: Math.min(n, L.length)}, (_, i) => L[(E.t.n * 5 + Object.keys(E.t.pris).length * 11 + i * pas) % L.length]).filter((p, i, a) => a.indexOf(p) === i); };
function tournee(el, o) {
  el.className += ' tr'; const w = el.clientWidth, k = w / 390, J = () => E.t.j, pro = () => ARR.find(a => !E.t.pris[a.i]);
  el.innerHTML = `<div class="tr-d"><div class="tr-f" style="height:${TR.h * k}px"><img class="tr-p" src="${garde('paysage', paysage)}" alt=""><svg class="tr-l" viewBox="0 0 390 ${TR.h}"><path class="t1" d="${routeD}"/><path class="t2" d="${routeD}"/></svg><div class="tr-a"></div><div class="tr-m"></div></div></div>
   <div class="haut">${rond('ret', 'ret', 'Retour')}<div class="tr-t omb"><h1>Ta tournée</h1><p></p></div><button class="tr-e" data-a="ecl" aria-label="Les éclats de La Foudre">${eclats(E.ecl)}<b>${E.ecl} / 3</b></button></div><div class="tr-b"></div>`;
  const P = $('.t2', el), Lg = P.getTotalLength(), D = $('.tr-d', el), F0 = $('.tr-f', el);
  // la longueur de route où tombe chaque arrêt
  const pos = [0]; { let a = 1, n = 520; for (let i = 0; i <= n && a <= 10; i++) { const q = P.getPointAtLength(Lg * i / n); if (q.y <= TR.y(a) + .8) { pos[a] = Lg * i / n; a++; } } pos[0] = 120; for (; a <= 10; a++) pos[a] = Lg; }
  const la = j => { if (j <= 0) return pos[0]; const i = Math.min(9, Math.ceil(j / 3) - 1); return pos[i] + (pos[i + 1] - pos[i]) * ((j / 3 - i) * .66); };   // il s'arrête juste avant la boîte
  let ici = Math.min(J(), E.t.vj || 0); const cen = () => { const h = D.clientHeight, b = $('.tr-b', el).offsetHeight; return Math.max(170, 80 + (h - b - 80) * .72); };
  const place = j => { const L0 = la(j), q = P.getPointAtLength(L0), M = $('.tr-m', el); P.style.strokeDasharray = `${L0} ${Lg}`; M.style.transform = `translate(${q.x * k}px,${q.y * k}px)`; return q.y * k; };
  const rempli = () => {
    const p = pro(); $('.tr-t p', el).textContent = `Arrêt ${Math.min(10, J() / 3)} sur 10`;
    $('.tr-a', el).innerHTML = ARR.map(a => { const x = (a.i === 10 ? 195 : TR.x(a.i)) * k, y = TR.y(a.i) * k, pr = E.t.pris[a.i], ici_ = p && p.i === a.i, pret = ici_ && J() >= a.j, g = a.t === 'grand'; return `<button class="ar ${a.t} ${pr ? 'fait' : ''} ${ici_ ? 'ici' : ''} ${pret ? 'pret' : ''} ${a.i % 2 ? 'g' : 'd'}" data-i="${a.i}" style="left:${x}px;top:${y}px" aria-label="Arrêt ${a.i}">${pr ? `<span class="ga">${PAR[pr] ? vignette(PAR[pr], E.st) : ''}</span>${boiteImg('ouv', {ouverte: 1, ferme: 1})}` : a.t === 'fin' ? boiteImg('fin') : g ? boiteImg('gr', {grand: 1, c: '#ff8a2a'}) : boiteImg('pt', {})}${pr || a.t === 'fin' || ici_ ? `<span class="jr">${pr ? (PAR[pr] ? PAR[pr].n : 'Vide') : a.t === 'fin' ? 'Un éclat de légende' : pret ? 'Ouvre-la' : 'La prochaine'}</span>` : ''}</button>`; }).join('');
    const n = p ? p.j - J() : 0, B0 = $('.tr-b', el);
    B0.innerHTML = !p ? `<h2>Tournée finie.</h2><p>La prochaine part quand tu veux.</p><button class="bt or" data-a="neuve">Repartir en tournée</button>` : n <= 0 ? `<h2>${p.t === 'fin' ? 'Tu y es. La grande scène.' : p.t === 'grand' ? 'Une grande boîte.' : 'Une boîte t’attend.'}</h2><p>${p.t === 'fin' ? 'Au fond du flight-case, un éclat de La Foudre.' : p.t === 'grand' ? 'Tu choisis parmi trois.' : 'Elle a bougé quand tu es arrivé.'}</p><button class="bt or" data-a="ouvrir">L’ouvrir</button>`
      : `<h2>${E.t.jour === tmJour() ? 'La suite demain.' : 'Un geste, une boîte.'}</h2><p>${E.t.jour === tmJour() ? 'Une boîte par jour au plus. Tu t’arrêtes un mois ? Rien ne bouge.' : 'Celui que tu veux, une boîte par jour au plus. Tu t’arrêtes un mois ? Rien ne bouge.'}</p><div class="dfs">${choixDe((E.t.n - 1) * 10 + p.i).map(f => { const v = E.cpt[f.k], n = SEUILS.findIndex(s => v < s), q = n < 0 ? null : PAR[f.p[n]]; return `<button data-d="${q ? q.id : f.p[8]}" style="--f:${f.c}"><span class="fp">${PIC()}</span><span><b>${f.fait}</b>${q ? `<i>Palier ${mille(SEUILS[n])} : ${q.n}</i>` : ''}</span><em>${q ? mille(v) + ' / ' + mille(SEUILS[n]) : mille(v)}</em></button>`; }).join('')}</div><button class="lk tous" data-a="defis">Tous tes défis</button>`; };
  $('.tr-m', el).innerHTML = `<span class="mm"><i></i>${mediFixe(E.st, 260)}</span>`;
  rempli(); const y = place(ici); requestAnimationFrame(() => D.scrollTop = y - cen());
  const avance = async () => { const de_ = ici, vers_ = J(), t0 = performance.now(), M = $('.tr-m', el); E.t.vj = vers_; sauve(); M.classList.add('va'); await new Promise(f => { const pas = t => { const u = CALME ? 1 : Math.min(1, (t - t0) / 850), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; ici = de_ + (vers_ - de_) * e; const q = place(ici); D.scrollTop += (q - cen() - D.scrollTop) * .16; if (u < 1 && el.isConnected) requestAnimationFrame(pas); else f(); }; requestAnimationFrame(pas); }); M.classList.remove('va'); vibre(20); rempli(); };
  if (ici < J()) setTimeout(() => el.isConnected && avance(), 500);   // ce que tu as fait depuis la dernière fois
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'ret') return retour(); if (a === 'ecl') return va('eclat', {}); if (a === 'defis') return va('defis'); if (b.dataset.d) return va('defis', {id: b.dataset.d}); if (a === 'neuve') { E.t = {n: E.t.n + 1, j: 0, vj: 0, jour: E.t.jour, pris: {}}; sauve(); return va('tournee'); }
    const p = pro(); if (a === 'ouvrir' || (b.dataset.i && p && +b.dataset.i === p.i && J() >= p.j)) return p.t === 'fin' ? va('eclat', {neuf: 1}) : va('cadeau', {t: p.t, i: p.i});
    if (b.dataset.i) { b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); vibre(10); } };
}

/* la boîte à toucher, la même pour la tournée et pour les défis : vrai au troisième toucher */
const boiteA = grand => `<button class="grb" aria-label="Ouvrir la boîte"><span class="lu"></span>${boite({grand})}</button>`;
function touche(G0, N, m) {
  const n = G0._n = (G0._n || 0) + 1; if (n > 3) return false;
  vibre(12 + n * 8); G0.classList.remove('t1', 't2', 't3'); void G0.offsetWidth; G0.classList.add('t' + n); m.geste('hop');
  if (n < 3) $('i', N).textContent = n === 1 ? 'Encore.' : 'Ça vient…';
  return n === 3;
}
/* ── ouvrir une boîte : trois touchers. Grande boîte : trois pièces, on en choisit une ── */
function cadeau(el, o) {
  const grand = o.t === 'grand', L = suivante(grand ? 3 : 1), rentre = () => o.chez ? ferme() : va('tournee'); el.className += ' cad'; let choix = null;
  if (!L.length) { if (o.i) E.t.pris[o.i] = 'rien'; sauve(); dire('Tu as déjà tout ce que je mets dans mes boîtes. Chapeau.'); return rentre(); }
  el.innerHTML = `<div class="sc"></div><div class="voile" style="height:70%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}</div><div class="nom omb"><b>${o.nom || (grand ? 'La grande boîte' : 'Une boîte')}</b><i>Touche-la.</i></div>${boiteA(grand)}<div class="trio"></div><div class="fin"></div>`;
  const m = new Monde($('.sc', el), Object.assign({}, E.st, {eye: 'ro'}), {sol: .47, k: .72}), G0 = $('.grb', el), N = $('.nom', el), dit = (a, b) => N.innerHTML = `<b>${a}</b><i>${b || ''}</i>`;
  const prend = p => { E.inv[p.id] = 1; if (o.i) E.t.pris[o.i] = p.id; sauve(); son('cadeau'); mesure('medi_boite', p.id); m.set(poser(E.st, p), {geste: 'saut'}); vibre(30); const F = $('.fin', el); F.innerHTML = '<button class="bt or" data-a="mettre">Le garder sur lui</button><button class="bt so" data-a="plus">Plus tard</button>'; F.classList.add('on'); choix = p; };
  G0.onclick = async () => { if (!touche(G0, N, m)) return; await pause(CALME ? 10 : 420); if (!el.isConnected) return; G0.classList.add('parti'); m.set(Object.assign({}, E.st, {eye: 'etoile'}), {geste: 'saut'});
    const T0 = $('.trio', el); T0.className = 'trio on n' + L.length; T0.innerHTML = L.map((p, i) => `<button class="pz" data-p="${p.id}" style="--i:${i}" aria-label="${p.n}">${vignette(p, E.st)}</button>`).join('');
    if (!grand) { dit(L[0].n, L[0].mot); await pause(900); if (el.isConnected) prend(L[0]); } else dit('Choisis-en une', 'Les deux autres reviendront dans une prochaine boîte.'); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'ret' || a === 'plus') return rentre(); if (a === 'mettre') { E.st = poser(E.st, choix); sauve(); return rentre(); }
    if (b.dataset.p && grand && !choix) { const p = PAR[b.dataset.p]; $$('.pz', el).forEach(q => q.classList.toggle('on', q === b)); dit(p.n, p.mot); m.set(poser(Object.assign({}, E.st, {eye: 'etoile'}), p), {geste: 'hop'}); vibre(14); const F = $('.fin', el); F.innerHTML = '<button class="bt or" data-a="prendre">Je prends celle-là</button>'; F.classList.add('on'); el._p = p; }
    if (a === 'prendre' && el._p && !choix) { $$('.pz', el).forEach(q => { if (q.dataset.p !== el._p.id) q.classList.add('off'); }); prend(el._p); } });
}

/* ── les éclats : trois tournées, trois morceaux, une légende entière ── */
const ECL = ['0 0,62% 0,48% 34%,58% 46%,0 58%', '62% 0,100% 0,100% 60%,70% 52%,58% 46%,48% 34%', '0 58%,58% 46%,70% 52%,100% 60%,100% 100%,0 100%'];
const eclats = (n, neuf) => { const s = legSt('foudre'), M = mediFixe(s, 300, MONDES.l_foudre); return `<span class="ecl"><span class="om">${M}</span>${ECL.map((c, i) => i < n ? `<span class="mo ${neuf && i === n - 1 ? 'neuf_' : ''}" style="clip-path:polygon(${c})">${M}</span>` : '').join('')}</span>`; };
function eclat(el, o) {
  el.className += ' cad ecp'; const neuf = o.neuf; o.neuf = 0; if (neuf) { E.ecl = Math.min(3, E.ecl + 1); E.t.pris[10] = 'leg:foudre'; sauve(); son('defi'); }
  const montre = (n, neuf) => { el.innerHTML = `<div class="sc"></div><div class="voile" style="height:46%"></div><div class="haut">${rond('ret', 'ret', 'Retour')}</div><div class="nom omb"><b>${n >= 3 ? 'La Foudre' : neuf ? 'Un éclat de plus' : 'La Foudre'}</b><i>${n >= 3 ? 'Ne jamais lui prêter ton ampli.' : `${n} éclat${n > 1 ? 's' : ''} sur 3. Un au bout de chaque tournée.`}</i></div>${n >= 3 ? '' : `<div class="gre">${eclats(n, neuf)}</div>`}<div class="fin on">${n >= 3 ? '<button class="bt or" data-a="por">La porter</button><button class="bt so" data-a="ret">Plus tard</button>' : '<button class="bt so" data-a="ret">Revenir à ma tournée</button>'}</div>`;
    const m = new Monde($('.sc', el), n >= 3 ? legSt('foudre') : Object.assign({}, ST0, {dec: 'l_foudre'}), {sol: .62, k: 1.1, actif: true}); if (n < 3) $('.md-med', el).style.visibility = 'hidden'; else { m.geste('entre'); setTimeout(() => { m.pouvoir(); vibre(60); }, 500); $('.sc', el).onclick = () => m.pouvoir(); } };
  montre(E.ecl, neuf);
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (a === 'ret') va('tournee'); if (a === 'por') { E.st = Object.assign({}, E.st, {leg: 'foudre', dec: 'l_foudre'}); sauve(); ferme(); } };
}

Object.assign(ECR, {tournee, cadeau, eclat});
