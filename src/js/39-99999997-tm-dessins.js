/* ═══════ « Ton Médi » (maquette validée par Lucas le 10/12/2026), 1/2 : LES DESSINS ═══════
   https://claude.ai/artifact/LLepo7qShqCCy3KmmJ49A8 (copie maquettes/11-ton-medi-10-12.html, scènes 11 à 15, recopiées sans retouche)
   Les nouvelles pièces (chapeaux, tenues, objets, yeux, décors, onze auras) et les retouches des pièces d'origine se branchent
   dans MP_PLUS (39-9972) et TM_DECORS. Seulement en mode test (?beta, IS_TEST) : hors du mode test, Médi est dessiné comme avant. */
var TM_DECORS = {};
if (IS_TEST) {
/* ═══════ 11 · PIÈCES DE TÊTE ET DÉCORS (dessins seulement, aucun écran, aucun CSS) ═══════
   Branche dans le kit, sans rien modifier :
     MP_PLUS.hat  feutre · gavroche · paille · ranger · porkpie · meche
     MP_PLUS.eye  rock (les yeux classiques + deux sourcils froncés, de travers)
     DECORS       rideau · camp · porche · amplis   (cadre 360 × 240, sol vers y = 200, centre calme : Médi est posé dessus)
   Style des pièces : celui de mpSVG (aplats, formes rondes, UN reflet clair en trait arrondi, une ombre de la même teinte, aucun dégradé).
   Repère des chapeaux : Médi droit, sommet du crâne à y = 8 ; un chapeau se pose entre y −45 et y 45, il ne descend pas sous y 59 (les yeux sont à 62).
   Décors : un plateau large et bas ne garde que le bas du cadre (y > 65 environ), un carré que le milieu (x de 60 à 300) : l'essentiel est donc en bas et près du centre.
   Aucune marque, aucun logo, aucun artiste. Les couleurs en dur sont celles des dessins. */
(function () {
  const reflet = (d, op) => `<path d="${d}" stroke="#fff" stroke-opacity="${op || '.28'}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const trait = (d, c, w, plus) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${plus || ''}/>`;

  /* ── CHAPEAUX ── */

  // Feutre cabossé : feutre mou brun-gris, calotte pincée et bosselée, ruban sombre, bord un peu tordu
  MP_PLUS.hat.feutre = () =>
    `<path d="M-4 37Q4 20 46 25Q100 35 152 23Q190 12 204 23Q208 36 182 43Q140 53 100 49Q54 46 22 51Q-10 51 -4 37Z" fill="#75655a"/>`
    + trait('M8 43Q56 36 100 41Q150 45 196 30', '#5f5148', 4)
    + `<path d="M50 32Q43 -14 62 -32Q77 -45 93 -32Q101 -26 110 -34Q130 -46 144 -28Q157 -10 150 30Q100 40 50 32Z" fill="#8d7b6c"/>`
    + trait('M97 -27Q89 -12 96 6', '#6f5f53', 6) + trait('M127 -30Q136 -18 132 -4', '#6f5f53', 5)
    + `<path d="M49 12Q100 24 151 10L150 30Q100 40 50 32Z" fill="#3b2f33"/>`
    + reflet('M63 2Q59 -20 73 -30');

  // Gavroche : casquette plate en tweed, à huit pans, petit bouton dessus, courte visière
  MP_PLUS.hat.gavroche = () =>
    `<path d="M38 30Q100 50 164 30Q168 50 104 59Q44 54 38 30Z" fill="#5a5347"/>`
    + trait('M60 49Q102 58 146 47', '#746c5e', 3)
    + `<path d="M18 26Q6 2 46 -16Q100 -36 154 -18Q196 0 184 26Q152 40 100 40Q48 40 18 26Z" fill="#8a8172"/>`
    + ['M100 -27Q50 -22 17 14', 'M100 -27Q68 -6 46 36', 'M100 -27Q90 4 82 39', 'M100 -27Q110 4 120 39', 'M100 -27Q132 -6 156 36', 'M100 -27Q150 -22 185 14'].map(d => trait(d, '#6d6558', 3)).join('')
    + trait('M58 4l5 5 5-5M92 14l5 5 5-5M132 6l5 5 5-5M150 22l5 5 5-5M112 -12l5 5 5-5M30 16l5 5 5-5', '#a39a8a', 2.2)
    + reflet('M40 10Q46 -8 74 -17')
    + `<circle cx="100" cy="-27" r="8" fill="#6d6558"/><circle cx="98" cy="-29" r="2.5" fill="#a39a8a"/>`;

  // Chapeau de paille : clair, large bord, ruban (plus de brins qui dépassent : à 60 px ils faisaient des saletés)
  MP_PLUS.hat.paille = () =>
    `<ellipse cx="100" cy="31" rx="110" ry="18" fill="#e9c877"/>`
    + trait('M-1 35Q100 56 201 35', '#cfa652', 4)
    + trait('M6 26Q20 21 34 20M166 20Q180 21 194 26', '#f3dc9d', 2.5)
    + `<path d="M54 30Q52 -24 76 -31Q100 -36 124 -31Q148 -24 146 30Q100 40 54 30Z" fill="#f0d48c"/>`
    + trait('M60 -8Q100 0 140 -8', '#cfa652', 3, ' stroke-dasharray="9 7"')
    + `<path d="M53 8Q100 19 147 8L146 30Q100 40 54 30Z" fill="#b3482f"/>`
    + reflet('M66 0Q64 -18 80 -25');

  // Chapeau de ranger : calotte à quatre bosses, bord plat et rigide, cordon
  MP_PLUS.hat.ranger = () =>
    `<ellipse cx="100" cy="33" rx="116" ry="10" fill="#6e6a42"/>`
    + trait('M-10 37Q100 47 210 37', '#58552f', 3.5)
    + `<path d="M56 30Q52 -6 66 -26Q78 -43 100 -45Q122 -43 134 -26Q148 -6 144 30Q100 38 56 30Z" fill="#8a8554"/>`
    + `<path d="M95 -33Q76 -29 69 -3Q82 5 92 -6Q98 -18 95 -33Z" fill="#767246"/><path d="M105 -33Q124 -29 131 -3Q118 5 108 -6Q102 -18 105 -33Z" fill="#767246"/>`
    + `<path d="M55.5 13Q100 22 144.5 13L144 30Q100 38 56 30Z" fill="#4a3524"/>`
    + trait('M56 21Q100 30 144 21', '#d9b44a', 3)
    + `<circle cx="92" cy="33" r="4.5" fill="#d9b44a"/><circle cx="104" cy="34" r="4.5" fill="#d9b44a"/>`
    + reflet('M61 6Q60 -10 68 -21');

  // Petit chapeau de blues (pork pie) : calotte plate et basse, bord court relevé, ruban ; bleu nuit
  MP_PLUS.hat.porkpie = () =>
    `<path d="M28 25Q100 42 172 25Q180 33 172 41Q100 58 28 41Q20 33 28 25Z" fill="#2b3766"/>`
    + trait('M31 29Q100 46 169 29', '#5261a0', 3.5)
    + `<path d="M55 30Q52 -3 61 -7Q100 -13 139 -7Q148 -3 145 30Q100 40 55 30Z" fill="#36457c"/>`
    + `<ellipse cx="100" cy="-5" rx="36" ry="5.5" fill="#263159"/>`
    + `<path d="M54 15Q100 26 146 15L145 30Q100 40 55 30Z" fill="#7b89bf"/>`
    + reflet('M63 9Q62 3 65 -1');

  // Mèche rebelle : une banane de rockeur, cheveux noirs brillants en vague vers l'avant
  MP_PLUS.hat.meche = () =>
    `<g transform="translate(0 4.3) scale(1 .92)">`
    + `<path d="M14 52Q8 14 50 -2Q100 -14 150 -2Q192 14 186 52Q184 60 178 54Q168 35 140 30Q100 24 60 30Q32 35 22 54Q16 60 14 52Z" fill="#33335a"/>`
    + `<path d="M18 34Q1 -14 46 -42Q108 -73 178 -52Q213 -40 208 -13Q203 4 186 -1Q156 -10 140 5Q126 20 100 28Q58 38 18 34Z" fill="#45457a"/>`
    + trait('M72 22Q86 -8 130 -22Q162 -30 187 -19', '#33335a', 5)
    + trait('M120 -50Q158 -56 187 -37', '#8f93cf', 6)
    + reflet('M38 4Q42 -26 88 -43')
    + `</g>`;

  /* ── YEUX ── */

  // Sourcils de rockeur : les yeux classiques, tassés et coupés en biais, sous deux sourcils épais, froncés (le droit plus haut : de travers).
  // Les sourcils restent sous y 54 : ils ne disparaissent sous aucun chapeau.
  MP_PLUS.eye.rock = (st, encre) =>
    `<path d="M66 74L88 82V95A11 11 0 0 1 66 95Z" fill="${encre}"/><path d="M118 81L140 74V95A11 11 0 0 1 118 95Z" fill="${encre}"/>`
    + `<path d="M59 60L92 72M113 69L145 59" stroke="${encre}" stroke-width="9.5" fill="none" stroke-linecap="round"/>`;

  /* ── DÉCORS (360 × 240, sol vers y = 200) ── */
  const miroir = s => `<g transform="translate(360 0) scale(-1 1)">${s}</g>`;

  // Rideau de scène : deux pans de velours bordeaux tirés sur les côtés, un plancher, un rond de lumière plat au sol
  TM_DECORS.rideau = () => {
    const pan = `<path d="M0 0H116Q112 72 88 124Q84 132 90 140Q104 172 98 206H0Z" fill="#8c2136"/>`
      + trait('M34 26Q34 92 44 126M70 26Q68 84 66 124M30 144Q26 180 30 204M62 144Q70 176 66 204', '#6b1727', 5)
      + trait('M96 26Q92 70 80 108', '#a33148', 4)
      + trait('M0 126Q50 138 90 131', '#c79a4a', 6) + `<path d="M84 134l10 22-12-2z" fill="#c79a4a"/>`;
    return `<rect width="360" height="240" fill="#251a22"/>`
      + `<rect y="200" width="360" height="40" fill="#4b382e"/><rect y="200" width="360" height="4" fill="#5c463a"/>`
      + trait('M46 204L28 240M126 204L116 240M234 204L244 240M314 204L332 240', '#3a2b23', 2)
      + `<ellipse cx="180" cy="219" rx="94" ry="14" fill="#6a5443"/>`
      + pan + miroir(pan)
      + `<path d="M0 0H360V24Q330 40 300 24Q270 40 240 24Q210 40 180 24Q150 40 120 24Q90 40 60 24Q30 40 0 24Z" fill="#6b1727"/>`;
  };

  // Nuit de camp : ciel nuit, quelques étoiles, sapins en silhouette, un petit feu sur le côté, une bûche
  const sapin = (x, y, h, c) => { const w = h * .42; let s = `<rect x="${x - 3}" y="${y - 10}" width="6" height="12" fill="${c}"/>`;
    [0, .3, .58].forEach((k, i) => { const b = y - 6 - h * k, t = b - h * (.46 - i * .04), l = w * (1 - k * .7); s += `<path d="M${x - l} ${b.toFixed(1)}Q${x} ${(b + 5).toFixed(1)} ${x + l} ${b.toFixed(1)}L${x} ${t.toFixed(1)}Z" fill="${c}"/>`; });
    return s; };
  TM_DECORS.camp = () =>
    `<rect width="360" height="240" fill="#18203a"/>`
    + `<circle cx="84" cy="74" r="14" fill="#e9e2c8"/><circle cx="91" cy="70" r="12.5" fill="#18203a"/>`
    + [[24, 22, 2], [118, 16, 1.6], [150, 44, 2.2], [208, 22, 1.8], [252, 48, 2.2], [296, 18, 2], [338, 52, 1.6], [186, 62, 1.5], [36, 96, 1.6], [322, 96, 1.8], [276, 84, 2.2], [120, 104, 1.6], [300, 118, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6f1ea" opacity=".8"/>`).join('')
    + `<path d="M0 152Q60 122 130 142Q200 160 262 134Q322 114 360 140V204H0Z" fill="#1f2a4a"/>`
    + sapin(22, 204, 150, '#0e1626') + sapin(82, 204, 104, '#111b2c') + sapin(334, 204, 164, '#0e1626') + sapin(240, 204, 70, '#111b2c')
    + `<path d="M0 204Q180 192 360 204V240H0Z" fill="#1d2426"/>`
    // la bûche pour s'asseoir, à gauche
    + `<rect x="64" y="200" width="58" height="22" rx="11" fill="#5a4232"/><ellipse cx="115" cy="211" rx="8" ry="11" fill="#8a6c4e"/><ellipse cx="115" cy="211" rx="3.5" ry="5" fill="none" stroke="#5a4232" stroke-width="2"/>`
    + trait('M74 205h22', '#fff', 3, ' stroke-opacity=".18"')
    // le petit feu, à droite
    + `<g transform="translate(-12 0)"><ellipse cx="284" cy="219" rx="44" ry="8" fill="#33302a"/>`
    + trait('M266 220L302 210M268 210L302 220', '#4a3324', 7)
    + `<path d="M284 214Q266 206 274 190Q278 196 282 192Q280 178 290 168Q292 182 298 188Q304 196 300 206Q296 214 284 214Z" fill="#d9662a"/>`
    + `<path d="M285 213Q276 208 280 198Q284 202 287 190Q294 198 293 206Q292 212 285 213Z" fill="#f0b24a"/>`
    + `<circle cx="302" cy="170" r="2" fill="#d9662a"/><circle cx="276" cy="160" r="1.6" fill="#d9662a"/></g>`;

  // Porche au crépuscule : planches, un poteau, une rambarde, ciel orangé en aplats, un rocking-chair en silhouette sur le côté
  TM_DECORS.porche = () => {
    const bois = '#33272b', chaise = '#241b20';
    let bal = ''; for (let x = 20; x < 360; x += 28) if (x < 60 || x > 84) bal += `<rect x="${x}" y="152" width="5" height="36" fill="${bois}"/>`;
    return `<rect width="360" height="240" fill="#51456a"/>`
      + `<path d="M0 66Q90 56 180 66Q270 76 360 62V240H0Z" fill="#9a5a66"/>`
      + `<path d="M0 116Q100 104 200 116Q290 126 360 112V240H0Z" fill="#c98a62"/>`
      + `<circle cx="112" cy="168" r="22" fill="#eec187"/>`
      + `<path d="M0 174Q90 146 180 168Q270 188 360 154V204H0Z" fill="#6b4a5a"/>`
      + `<rect y="146" width="360" height="7" fill="${bois}"/><rect y="186" width="360" height="6" fill="${bois}"/>${bal}`
      + `<rect y="198" width="360" height="42" fill="#5d4635"/><rect y="198" width="360" height="4" fill="#77593f"/>`
      + trait('M40 202L24 240M112 202L104 240M180 202V240M248 202L256 240M320 202L336 240', '#47352a', 2)
      + `<rect width="360" height="16" fill="#2b2126"/>`
      + `<rect x="62" y="0" width="17" height="200" fill="${bois}"/><path d="M79 16H110Q84 22 79 48Z" fill="${bois}"/><path d="M62 16H34Q58 22 62 48Z" fill="${bois}"/>`
      // le rocking-chair, à droite
      + `<g transform="translate(-12 0)">` + trait('M262 98L270 178M298 94L302 178', chaise, 5) + trait('M258 100Q279 86 301 95', chaise, 8)
      + trait('M273 104L277 158M285 100L288 158', chaise, 4)
      + trait('M264 160H312', chaise, 8) + trait('M267 138H314', chaise, 5) + trait('M310 138V160M308 162L306 194M270 162L274 194', chaise, 5)
      + trait('M250 190Q286 208 326 188', chaise, 6) + `</g>`;
  };

  // Mur d'amplis : des amplis empilés derrière, grilles, potards, un câble au sol
  TM_DECORS.amplis = () => {
    const corps = '#111015', grille = '#332e30', hp = '#2a2628', lise = '#6a6258', panneau = '#8f8674';
    const baffle = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${corps}"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="3" fill="${grille}" stroke="${lise}" stroke-width="1.5"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 2 - 16}" fill="${hp}"/>`;
    const tete = (x, y, w, h) => { let p = ''; for (let i = 0; i < 5; i++) p += `<circle cx="${x + 20 + i * 13}" cy="${y + 13}" r="3.6" fill="${corps}"/>`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${corps}"/><rect x="${x + 7}" y="${y + 6}" width="${w - 14}" height="14" rx="3" fill="${panneau}"/>${p}<circle cx="${x + w - 16}" cy="${y + 13}" r="2.8" fill="#d9662a"/>`
        + `<rect x="${x + 7}" y="${y + 23}" width="${w - 14}" height="${h - 29}" rx="2" fill="${grille}"/>`; };
    return `<rect width="360" height="240" fill="#1c1a21"/>`
      + tete(138, 112, 84, 40) + baffle(128, 150, 104, 52)
      + baffle(12, 122, 108, 80) + tete(20, 82, 92, 40)
      + baffle(240, 138, 108, 64) + baffle(240, 76, 108, 62) + tete(250, 38, 88, 38)
      + `<rect y="200" width="360" height="40" fill="#2a262e"/><rect y="200" width="360" height="3" fill="#39343e"/>`
      + trait('M92 206Q104 230 150 224Q214 214 258 226Q296 236 322 222', '#0c0b0f', 4)
      + `<rect x="320" y="216" width="16" height="7" rx="2" fill="#a19ca8" transform="rotate(-22 322 222)"/>`;
  };
})();


/* ═══════ 12 · PIÈCES DU CORPS : tenues et objets (dessins seulement, aucun écran, aucun CSS) ═══════
   Branche dans le kit, sans rien modifier :
     MP_PLUS.out  plaid · bucheron · vestecamp · gilet · perfecto
     MP_PLUS.acc  diapason · capo · goulot · brin · pendentif · guimauve · ambre · jack
   Style des pièces : celui de mpSVG (aplats, formes rondes, UN reflet clair en trait arrondi, une ombre de la même teinte, aucun dégradé).
   Repère : Médi droit, corps de x 15 à 185 et de y 8 à 214 (pointe en bas), yeux de y 62 à 106, œil droit jusqu'à x 140.
   Bord droit du corps : x 180 à y 100 · 172 à y 120 · 161 à y 140 · 148 à y 160 · 134 à y 180 · 117 à y 200 (le gauche est son miroir).
   TOUR 2 (finition) : un objet se tient DANS la silhouette (diapason, goulot, guimauve, fiche jack) ; seuls dépassent, et de peu, ce qui a
   une raison : le plaid (une couverture enroulée, 8 de chaque côté), le capo (il pince Médi comme un manche), l'épi du brin de paille,
   les deux ondes du diapason. Une pièce sombre porte un liseré clair (elle se lit sur un Médi charbon et sur la nuit).
   Aucune marque, aucun logo, aucun artiste. Les couleurs en dur sont celles des dessins. */
(function () {
  let N = 0;
  const reflet = (d, op, w) => `<path d="${d}" stroke="#fff" stroke-opacity="${op || '.28'}" stroke-width="${w || 7}" fill="none" stroke-linecap="round"/>`;
  const trait = (d, c, w, plus) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${plus || ''}/>`;
  // un dessin découpé dans une forme (les carreaux dans la chemise, la veste dans le corps)
  const dans = (d, contenu) => { const id = 'pc' + (N++); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`; };
  const corps = contenu => dans(MP_BODY, contenu);
  // du métal : un trait foncé, le même en clair par-dessus
  const metal = (d, w) => trait(d, '#6f6a76', w + 5) + trait(d, '#cfd3da', w);
  // le liseré clair d'une pièce sombre, le long du bord du corps (comme le contour d'un Médi charbon)
  const lisere = (forme, op) => dans(forme, `<path d="${MP_BODY}" fill="none" stroke="#f6f1ea" stroke-opacity="${op || '.3'}" stroke-width="5"/>`);

  /* ── TENUES ── */

  // Plaid à carreaux : une couverture enroulée sur les épaules (elle dépasse de 8 de chaque côté), deux pans croisés, carreaux brique et crème,
  // franges ; elle s'arrête au-dessus de la pointe, qui reste nette
  const PLAID = 'M18 117Q16 106 28 106Q56 110 84 113L100 134L116 113Q144 110 172 106Q184 106 182 117Q166 146 146 174Q100 198 54 174Q34 146 18 117Z';
  const carreaux = () => [26, 70, 114, 158, 202].map(x => `<rect x="${x - 5}" y="60" width="10" height="190" fill="#f3e6cc" fill-opacity=".9"/>`).join('')
    + [136, 180, 224].map(y => `<rect x="-30" y="${y - 5}" width="260" height="10" fill="#f3e6cc" fill-opacity=".9"/>`).join('')
    + [48, 92, 136, 180].map(x => `<rect x="${x - 1.5}" y="60" width="3" height="190" fill="#7d2616"/>`).join('')
    + [158, 202].map(y => `<rect x="-30" y="${y - 1.5}" width="260" height="3" fill="#7d2616"/>`).join('');
  MP_PLUS.libre.plaid = 1;
  MP_PLUS.out.plaid = () => {
    let fr = '';
    for (let i = 0; i < 8; i++) { const t = .09 + i * .117, u = 1 - t, x = u * u * 54 + 2 * u * t * 100 + t * t * 146, y = u * u * 174 + 2 * u * t * 198 + t * t * 174, dx = (x - 100) * .05;
      fr += `M${x.toFixed(1)} ${(y - 1).toFixed(1)}l${dx.toFixed(1)} 9`; }
    return trait(fr, '#f3e6cc', 3.5)
      + `<path d="${PLAID}" fill="#b8452f"/>`
      + dans(PLAID, dans('M-30 60H100V134L92 230H-30Z', `<g transform="rotate(-7 60 150)">${carreaux()}</g>`)
        + dans('M100 60H230V230H92L100 134Z', `<g transform="rotate(7 140 150)">${carreaux()}</g>`)
        + trait('M103 137L96 190', '#7d2616', 6, ' stroke-opacity=".6"'))
      + reflet('M29 121Q37 137 48 151');
  };

  // Chemise de bûcheron : gros carreaux rouges et noirs, un vrai col (deux pointes vers le bas), deux boutons
  const CHEM = 'M10 108L56 117L100 145L144 117L190 108V230H10Z';
  MP_PLUS.out.bucheron = () =>
    `<path d="${CHEM}" fill="#cf3a2e"/>`
    + dans(CHEM, [30, 70, 110, 150].map(x => `<rect x="${x}" y="100" width="20" height="130" fill="#1c1a20" opacity=".55"/>`).join('')
      + [128, 168, 208].map(y => `<rect x="0" y="${y}" width="200" height="20" fill="#1c1a20" opacity=".55"/>`).join(''))
    + trait('M100 146V214', '#8f1f17', 3)
    + [160, 198].map(y => `<circle cx="100" cy="${y + 1.5}" r="5.5" fill="#8f1f17"/><circle cx="100" cy="${y}" r="5.5" fill="#f6f1ea"/>`).join('')
    + `<path d="M56 117L100 145L85 166Q66 147 54 118Z" fill="#e4574a" stroke="#8f1f17" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M144 117L100 145L115 166Q134 147 146 118Z" fill="#e4574a" stroke="#8f1f17" stroke-width="3" stroke-linejoin="round"/>`
    + reflet('M67 131Q71 141 79 150', '.35', 4);

  // Veste de camp : matelassée vert sapin, deux revers en mouton couleur sable (dans le corps : plus de boudin blanc qui dépasse), une poche
  const VESTE = 'M10 100L100 142L190 100V230H10Z';
  const REVERS = 'M6 96L100 141L91 161Q48 146 6 121Z';
  MP_PLUS.out.vestecamp = () => {
    let q = '';
    for (let x = -134; x <= 200; x += 34) q += `M${x} 100l130 130`;
    for (let x = 0; x <= 340; x += 34) q += `M${x} 100l-130 130`;
    // le bord du revers : des petites bosses de laine, puis deux ou trois boucles dessinées dedans
    let bosses = '';
    for (let i = 0; i <= 6; i++) { const t = i / 6; bosses += `<circle cx="${(12 + t * 76).toFixed(1)}" cy="${(124 + t * 34).toFixed(1)}" r="6"/>`; }
    const revers = `<g fill="#c9b083" transform="translate(0 4)"><path d="${REVERS}"/>${bosses}</g><g fill="#ecdcb9"><path d="${REVERS}"/>${bosses}</g>`
      + trait('M26 117q5 -5 10 0M50 130q5 -5 10 0M74 143q5 -5 10 0', '#c9b083', 3)
      + trait('M8 96L100 141', '#fff', 3, ' stroke-opacity=".55"');
    return corps(`<path d="${VESTE}" fill="#3a7d5d"/>` + dans(VESTE, trait(q, '#2a5e45', 3))
      + trait('M100 150V214', '#245640', 4.5)
      + `<rect x="106" y="178" width="20" height="15" rx="4" fill="#4a9471" stroke="#2a5e45" stroke-width="2.5"/><path d="M104 175h24v6q-12 5-24 0z" fill="#2a5e45"/><circle cx="116" cy="180" r="2.2" fill="#ffd84a"/>`
      + reflet('M60 176Q66 188 76 198', '.22', 5)
      + revers + `<g transform="translate(200 0) scale(-1 1)">${revers}</g>`);
  };

  // Gilet de velours : bordeaux, deux revers, trois boutons dorés, une chaîne de montre
  const GILET = 'M10 106L60 114L100 148L140 114L190 106V230H10Z';
  MP_PLUS.out.gilet = () =>
    `<path d="${GILET}" fill="#8a2238"/>`
    + `<path d="M60 114L100 148L90 160Q58 142 40 111Z" fill="#ab3552"/><path d="M140 114L100 148L110 160Q142 142 160 111Z" fill="#ab3552"/>`
    + trait('M40 112Q58 142 90 160M160 112Q142 142 110 160', '#5c1526', 2.5)
    + trait('M100 150V214', '#5c1526', 3)
    + trait('M121 171l16 -4', '#5c1526', 4.5)
    + trait('M103 183Q117 200 129 171', '#e5b93a', 3)
    + [164, 180, 196].map(y => `<circle cx="100" cy="${y}" r="5" fill="#ffd84a" stroke="#c49a12" stroke-width="2"/>`).join('')
    + reflet('M52 142Q56 158 68 174', '.2', 6);

  // Blouson clouté : cuir noir, larges revers, fermeture en biais, quelques clous argentés ; un liseré clair le long du bord (il se lit sur la nuit)
  const BLOUSON = 'M10 104L58 112L104 146L146 112L190 104V230H10Z';
  const clou = (x, y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="#d9d4dc"/><circle cx="${x - 1}" cy="${y - 1}" r="1.3" fill="#fff"/>`;
  MP_PLUS.out.perfecto = () =>
    `<path d="${BLOUSON}" fill="#24212a"/>`
    + `<path d="M58 112L104 146L80 174Q50 154 32 108Z" fill="#3f3a48"/><path d="M146 112L104 146L126 172Q152 154 170 108Z" fill="#3f3a48"/>`
    + trait('M58 112L104 146L80 174Q50 154 32 108M146 112L104 146L126 172Q152 154 170 108', '#7d7785', 2.5)
    + trait('M36 131L60 136M166 131L144 136', '#121014', 3)
    + trait('M104 148L94 212', '#6f6a76', 6) + trait('M104 148L94 212', '#e4e0e8', 3, ' stroke-dasharray="2.5 3.5"')
    + clou(50, 123) + clou(60, 145) + clou(77, 160) + clou(153, 123) + clou(144, 145) + clou(128, 159)
    + reflet('M138 168Q136 182 124 196', '.2', 6)
    + lisere(BLOUSON, '.32');

  /* ── OBJETS ── */

  // Diapason : tenu dans la silhouette, penché comme le bord du corps ; deux branches en métal, un reflet, deux petites ondes qui s'en vont
  const FOURCHE = 'M-14 -58V-10Q-14 8 0 8Q14 8 14 -10V-58M0 8V32';
  MP_PLUS.acc.diapason = () =>
    `<g transform="translate(131 157) rotate(30) scale(.86)">${metal(FOURCHE, 8)}<circle cx="0" cy="37" r="7.5" fill="#cfd3da" stroke="#6f6a76" stroke-width="2.5"/>`
    + trait('M-15.5 -52V-18', '#fff', 2.5, ' stroke-opacity=".85"') + '</g>'
    + trait('M187 113q7 -8 4 -19', '#f6f1ea', 3.5, ' stroke-opacity=".6"') + trait('M197 118q10 -12 6 -28', '#f6f1ea', 3.5, ' stroke-opacity=".32"');

  // Capo : il pince Médi comme un manche. Une barre en métal en travers, sa gaine de caoutchouc, le bras qui passe derrière,
  // la molette de serrage d'un côté, le crochet de l'autre
  const CAPO = 'rotate(-5 100 152)';
  MP_PLUS.dos['acc:capo'] = () => `<g transform="${CAPO}">${metal('M36 150Q26 152 28 162Q32 170 60 168H150Q174 168 170 152', 9)}</g>`;
  MP_PLUS.acc.capo = () =>
    `<g transform="${CAPO}">` + metal('M36 150H166', 10)
    + trait('M52 150H150', '#6f6a76', 19) + trait('M52 150H150', '#2a2730', 15) + trait('M58 146H112', '#fff', 3, ' stroke-opacity=".28"')
    + `<rect x="158" y="139" width="19" height="25" rx="5" fill="#cfd3da" stroke="#6f6a76" stroke-width="2.5"/>`
    + `<circle cx="168" cy="170" r="9.5" fill="#2a2730" stroke="#6f6a76" stroke-width="2.5"/><circle cx="168" cy="170" r="3.2" fill="#cfd3da"/>`
    + trait('M162 145v12', '#fff', 2.5, ' stroke-opacity=".7"') + '</g>';

  // Goulot de slide : le haut d'une bouteille en verre vert (double bague, col droit, un début d'épaule coupé net), creux, tenu dans la silhouette
  const GOULOT = 'M-8 -34V10Q-8 20 -15 29A15 5 0 0 0 15 29Q8 20 8 10V-34Z';
  MP_PLUS.acc.goulot = () =>
    `<g transform="translate(133 152) rotate(28) scale(.9)"><path d="${GOULOT}" fill="#6fd6a0" fill-opacity=".82" stroke="#1f6b45" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<path d="M-15 29A15 5 0 0 1 15 29" fill="none" stroke="#1f6b45" stroke-width="2.5"/><ellipse cx="0" cy="29" rx="9.5" ry="2.8" fill="#1f6b45" fill-opacity=".6"/>`
    + `<rect x="-11.5" y="-47" width="23" height="11" rx="5" fill="#8fe3b4" stroke="#1f6b45" stroke-width="3.5"/><path d="M-9.5 -31h19" stroke="#1f6b45" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M-3.5 -24V8Q-4 15 -8 21" stroke="#fff" stroke-opacity=".85" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;

  // Brin de paille : il sort sous les yeux, comme mâchouillé ; seul le petit épi passe le bord
  MP_PLUS.acc.brin = () =>
    trait('M106 128Q146 127 172 102', '#b8892a', 8) + trait('M106 128Q146 127 172 102', '#ecc65a', 5)
    + `<g transform="translate(172 102) rotate(-44)" fill="#ecc65a" stroke="#b8892a" stroke-width="1.8">`
    + [[5, -1], [5, 1], [14, -1], [14, 1]].map(([x, s]) => `<ellipse cx="${x}" cy="${s * 5}" rx="7.5" ry="4" transform="rotate(${s * 28} ${x} ${s * 5})"/>`).join('')
    + `<ellipse cx="23" cy="0" rx="7" ry="3.8"/></g>`;

  // Médiator en pendentif : un cordon fin autour du cou, un tout petit médiator orange qui pend
  MP_PLUS.acc.pendentif = (st, encre) =>
    trait('M27 114Q66 138 100 157Q134 138 173 114', encre === MP_INK && st.col !== 'none' ? '#3a2a1e' : '#d9d4dc', 3.5)
    + `<g transform="translate(100 154) rotate(7) scale(.2) translate(-100 -8)"><path d="${MP_BODY}" fill="#ff8a2a" stroke="#b9560a" stroke-width="15" stroke-linejoin="round"/>`
    + `<path d="M52 62Q56 36 84 30" stroke="#fff" stroke-opacity=".6" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="100" cy="34" r="11" fill="#b9560a"/></g>`;

  // Guimauve sur bâton : tenue dans la silhouette, un bâton, une guimauve un peu dorée au bout
  MP_PLUS.acc.guimauve = () =>
    trait('M121 187L150 131', '#7a5230', 7) + trait('M134 163l9 -1', '#7a5230', 5)
    + `<g transform="translate(155 121) rotate(27)"><rect x="-16" y="-19" width="32" height="38" rx="10" fill="#fbf4e6" stroke="#cdb48a" stroke-width="2.8"/>`
    + `<path d="M-16 -5V-9Q-16 -19 -6 -19H6Q16 -19 16 -9V-5Q0 1 -16 -5Z" fill="#e3a95e"/>`
    + `<path d="M-8 2V11" stroke="#fff" stroke-opacity=".9" stroke-width="4" stroke-linecap="round"/></g>`;

  // Lunettes ambre : des lunettes de bluesman, une grosse barre brune au-dessus de chaque verre, verres ambre translucides (les yeux se voient),
  // un fin cercle doré dessous. Rien à voir avec les lunettes rondes dorées de l'appli.
  MP_PLUS.acc.ambre = () =>
    trait('M54 71L30 66M152 71l22 -5', '#3a2416', 5.5)
    + [54, 108].map(x => `<rect x="${x}" y="65" width="44" height="37" rx="15" fill="#e07f12" fill-opacity=".6" stroke="#d9a520" stroke-width="3.2"/>`).join('')
    + trait('M98 76q5 -4 10 0', '#d9a520', 4)
    + trait('M55 75Q56 65 68 65H84Q96 65 97 75M109 75Q110 65 122 65H138Q150 65 151 75', '#3a2416', 8.5)
    + trait('M62 80q2 9 8 13M116 80q2 9 8 13', '#fff', 3.5, ' stroke-opacity=".6"');

  // Câble jack : une fiche jack tenue dans la silhouette (manchon noir, pointe en métal), son câble orange ondule jusqu'à la pointe
  // (orange cerné de noir : il se lit sur le blouson noir comme sur un Médi clair)
  const CABLE = 'M131 165Q134 181 120 184Q103 186 106 198Q107 206 100 210';
  MP_PLUS.acc.jack = () =>
    trait(CABLE, '#2a2730', 9.5) + trait(CABLE, '#ff8a2a', 5.5)
    + `<g transform="translate(141 141) rotate(22) scale(1.12)">`
    + `<rect x="-5.5" y="12" width="11" height="13" rx="3" fill="#2a2730" stroke="#6f6a76" stroke-width="1.6"/><rect x="-10" y="-21" width="20" height="36" rx="6" fill="#2a2730" stroke="#6f6a76" stroke-width="1.6"/>`
    + `<path d="M-4.5 -14V6" stroke="#fff" stroke-opacity=".3" stroke-width="3.5" stroke-linecap="round"/>`
    + `<path d="M-4.5 -27V-52L-3 -60Q0 -64 3 -60L4.5 -52V-27Z" fill="#cfd3da" stroke="#6f6a76" stroke-width="2" stroke-linejoin="round"/><rect x="-5.5" y="-46" width="11" height="3.2" fill="#2a2730"/>`
    + `<rect x="-8" y="-29" width="16" height="9" rx="2" fill="#cfd3da" stroke="#6f6a76" stroke-width="2"/></g>`;
})();


/* ═══════ 13 · RETOUCHES DES CHAPEAUX D'ORIGINE (dessins seulement, aucun écran, aucun CSS) ═══════
   Une clé de MP_PLUS.hat qui porte le nom d'un chapeau d'origine le remplace (voir kit/10-medi.js).
   Retouchés : bonnet · casq · beret · hdf · bob · band · audio.   Laissés tels quels : cowboy · cour · flamme.
   Ce qui n'allait pas (planche out/tete/t0-*.png) :
     - le béret, le haut-de-forme et l'arceau du casque étaient presque noirs : invisibles sur le fond nuit et sur un Médi sombre ;
     - les bords droits (revers du bonnet, bandana, casquette) ne suivaient pas le crâne : un coin dépassait, l'autre laissait voir la tête ;
     - la visière de la casquette partait toute droite dans le vide, l'arceau du casque flottait loin au-dessus du crâne ;
     - le bob avait la couleur du Médi de départ (menthe sur menthe) ;
     - le haut-de-forme sortait du cadre du dessin (rogné dans les petits cadres).
   Règles communes (celles de mpSVG et de 11-pieces-tete.js) : aplats, UN reflet clair en trait arrondi, une ombre de la même teinte, aucun contour, aucun dégradé.
   Repère : Médi droit, sommet du crâne à y = 8. Bord du crâne, de gauche à droite : (16,57) (21,43) (28,33) (36,26) (46,19) (58,14) (71,11) (85,9) (100,8) puis le miroir.
   Un chapeau « enfilé » (bonnet, bob, bandana, casquette, béret) suit cette courbe et la dépasse de 3 à 6 de chaque côté ; rien ne descend sous y 58 (les yeux sont à 62) ;
   rien ne monte au-dessus de y −62 (le cadre du dessin s'arrête à −80 une fois Médi penché). */
(function () {
  const reflet = (d, op) => `<path d="${d}" stroke="#fff" stroke-opacity="${op || '.28'}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const trait = (d, c, w, plus) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${plus || ''}/>`;
  const SOMBRE = '#575166', SOMBRE2 = '#3e3948';        // le « noir » des chapeaux : assez clair pour se lire sur la nuit, et sur un Médi charbon
  // une courbe en arc (x0,y) → (x1,y), creusée de « f » au milieu : la hauteur à l'abscisse x
  const arc = (x0, x1, y, f) => x => { const t = (x - x0) / (x1 - x0); return y - 2 * t * (1 - t) * f; };

  // Bonnet : la calotte rouge, le pompon, un revers en côtes qui suit le front
  MP_PLUS.hat.bonnet = () => {
    const haut = arc(22, 178, 31, 26), bas = arc(14, 186, 56, 26);
    return `<path d="M24 40Q28 -30 100 -32Q172 -30 176 40Z" fill="#e24a3b"/>`
      + reflet('M54 16Q60 -12 94 -20')
      + `<path d="M22 31Q100 5 178 31Q186 33 187 42L186 56Q100 30 14 56L13 42Q14 33 22 31Z" fill="#f6f1ea"/>`
      + [34, 56, 78, 100, 122, 144, 166].map(x => trait(`M${x} ${(haut(x) + 6).toFixed(1)}V${(bas(x) - 5).toFixed(1)}`, '#d6cdc0', 4)).join('')
      + `<circle cx="100" cy="-40" r="16" fill="#f6f1ea"/><circle cx="94" cy="-45" r="5" fill="#fff"/>`;
  };

  // Casquette : six pans, un bouton ; la visière sort de sous la calotte, tournée un peu de côté
  MP_PLUS.hat.casq = () =>
    `<path d="M70 26Q124 14 178 27Q208 37 204 51Q200 62 182 58Q126 46 76 55Q60 50 70 26Z" fill="#1f4fae"/>`
    + trait('M84 49Q128 41 182 52', '#4a82ea', 3)
    + `<path d="M20 43Q16 -24 100 -26Q184 -24 180 43Q100 21 20 43Z" fill="#2c6be0"/>`
    + trait('M100 -24V28M100 -24Q60 -14 52 33M100 -24Q140 -14 148 33', '#1f4fae', 3)
    + reflet('M40 18Q42 -6 70 -16')
    + `<circle cx="100" cy="-25" r="6.5" fill="#1f4fae"/>`;

  // Béret : un disque mou qui retombe d'un côté, serré sur le front, la petite queue au sommet
  MP_PLUS.hat.beret = () =>
    `<path d="M15 41Q4 12 48 -3Q104 -21 164 -10Q208 0 202 26Q198 47 170 44Q100 22 27 47Q17 49 15 41Z" fill="${SOMBRE}"/>`
    + trait('M27 42Q100 18 172 39', SOMBRE2, 6)
    + reflet('M36 16Q58 0 104 -5', '.2')
    + trait('M108 -13q2-10 10-12', SOMBRE, 7);

  // Haut-de-forme : un peu évasé, bord relevé, ruban orange ; moins haut qu'avant pour tenir dans tous les cadres
  MP_PLUS.hat.hdf = () =>
    `<path d="M22 20Q100 38 178 20Q187 29 178 37Q100 55 22 37Q13 29 22 20Z" fill="${SOMBRE2}"/>`
    + trait('M26 24Q100 42 174 24', '#6f6880', 3.5)
    + `<path d="M60 27L54 -52Q54 -61 63 -61H137Q146 -61 146 -52L140 27Q100 37 60 27Z" fill="${SOMBRE}"/>`
    + `<path d="M58.5 5Q100 15 141.5 5L140 27Q100 37 60 27Z" fill="#ff8a2a"/>`
    + reflet('M70 -47V-8', '.2');

  // Bob : en toile écrue, ruban menthe, bord piqué qui suit le front
  MP_PLUS.hat.bob = () =>
    `<path d="M42 40Q42 -14 58 -26Q76 -34 100 -34Q124 -34 142 -26Q158 -14 158 40Z" fill="#f3ead6"/>`
    + reflet('M56 2Q58 -16 76 -24', '.5')
    + `<path d="M42 23Q100 8 158 23V40H42Z" fill="#5cc9a6"/>`
    + `<path d="M8 43Q100 9 192 43Q200 50 192 56Q100 30 8 56Q0 50 8 43Z" fill="#e0d3b6"/>`
    + trait('M21 48Q100 20 179 48', '#c4b592', 2.5, ' stroke-dasharray="5 6"');

  // Bandana : noué derrière, il fait le tour du front ; les pois suivent le tissu
  MP_PLUS.hat.band = () => {
    const mi = arc(18, 182, 45, 28);
    return `<path d="M181 41l28-11-6 24zM183 51l25 13-26 4z" fill="#b93030"/>`
      + `<path d="M24 32Q100 4 176 32L188 58Q100 30 12 58Z" fill="#d43b3b"/>`
      + trait('M17 54Q100 26 183 54', '#b93030', 3)
      + [36, 68, 100, 132, 164].map(x => `<circle cx="${x}" cy="${(mi(x) - 2).toFixed(1)}" r="3.2" fill="#f6f1ea"/>`).join('');
  };

  // Casque audio : l'arceau épouse le crâne, deux oreillettes à coussinet orange
  MP_PLUS.hat.audio = () =>
    trait('M12 86C4 30 45 2 100 2C155 2 196 30 188 86', SOMBRE, 12)
    + trait('M36 26Q62 6 98 3', '#fff', 4, ' stroke-opacity=".2"')
    + `<rect x="-3" y="66" width="31" height="54" rx="13" fill="${SOMBRE2}"/><rect x="172" y="66" width="31" height="54" rx="13" fill="${SOMBRE2}"/>`
    + `<rect x="2" y="78" width="13" height="30" rx="6.5" fill="#ff8a2a"/><rect x="185" y="78" width="13" height="30" rx="6.5" fill="#ff8a2a"/>`;
})();


/* ═══════ 14 · RETOUCHES DU CORPS : tenues et objets D'ORIGINE redessinés (dessins seulement, aucun écran, aucun CSS) ═══════
   Une clé de MP_PLUS qui porte le nom d'une pièce d'origine la remplace (voir kit/10-medi.js). Chaque dessin part de celui de l'appli.
     MP_PLUS.out  noeud (liseré : il se lit sur un Médi rouge) · sangle (découpée dans le corps, boucle) · col (côtes, liseré clair)
     MP_PLUS.acc  sol (monture grise : elles se lisent sur le charbon et sur la nuit) · moust (brun plus clair, reflet) ·
                  fleur (glissée sous le chapeau quand il y en a un) · micro (tenu dans la silhouette) · guit (manche raccourci)
   Même style que mpSVG : aplats, UN reflet clair, une ombre de la même teinte, aucun dégradé.
   Repère : Médi droit, corps de x 15 à 185 et de y 8 à 214, yeux de y 62 à 106 (x 66 à 140).
   Bord droit du corps : x 180 à y 100 · 172 à y 120 · 161 à y 140 · 148 à y 160 · 134 à y 180 · 117 à y 200 (le gauche est son miroir).
   CONTOURNEMENT (à reprendre dans le kit) : mpSVG dessine la guitare dans le dos « en dur » (st.acc === 'guit'), MP_PLUS ne peut pas
   la remplacer. Ce fichier enveloppe donc mpSVG : la valeur 'guit' est dessinée sous la clé interne 'guit_' (l'état, lui, garde 'guit'). */
(function () {
  let N = 0;
  const reflet = (d, op, w) => `<path d="${d}" stroke="#fff" stroke-opacity="${op || '.28'}" stroke-width="${w || 7}" fill="none" stroke-linecap="round"/>`;
  const trait = (d, c, w, plus) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${plus || ''}/>`;
  const dans = (d, contenu) => { const id = 'rc' + (N++); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${contenu}</g>`; };
  // le liseré clair d'une pièce sombre, le long du bord du corps (comme le contour d'un Médi charbon) : la silhouette reste lisible sur la nuit
  const lisere = (forme, op) => dans(forme, `<path d="${MP_BODY}" fill="none" stroke="#f6f1ea" stroke-opacity="${op || '.3'}" stroke-width="5"/>`);

  /* ── TENUES ── */

  // Nœud pap : le même, avec un liseré bordeaux (rouge sur un Médi rouge, il disparaissait) et un reflet
  MP_PLUS.out.noeud = () =>
    `<path d="M100 138L66 118Q60 138 66 158ZM100 138L134 118Q140 138 134 158Z" fill="#e24a3b" stroke="#a8261c" stroke-width="3.5" stroke-linejoin="round"/>`
    + trait('M76 129l14 7M124 129l-14 7', '#a8261c', 3)
    + `<rect x="91" y="129" width="18" height="18" rx="6" fill="#a8261c"/>`
    + reflet('M70 127q-2 7 -1 14', '.4', 3.5);

  // Sangle de guitare : elle ne dépasse plus (découpée dans le corps, comme si elle passait derrière), une boucle en métal, la couture
  const SANGLE = 'M-10 65L152 235';
  MP_PLUS.out.sangle = () =>
    dans(MP_BODY, trait(SANGLE, '#4a2f17', 23) + trait(SANGLE, '#6b4726', 17)
      + trait(SANGLE, '#ffb877', 3, ' stroke-dasharray="7 7" stroke-opacity=".7"')
      + `<g transform="translate(70 149) rotate(46.4)"><rect x="-8" y="-14.5" width="16" height="29" rx="4.5" fill="#6b4726" stroke="#6f6a76" stroke-width="6.5"/>`
      + `<rect x="-8" y="-14.5" width="16" height="29" rx="4.5" fill="none" stroke="#d9d4dc" stroke-width="3.5"/><path d="M0 -14V14" stroke="#d9d4dc" stroke-width="3"/></g>`
      + reflet('M28 96L50 119', '.25', 4));

  // Col roulé : la même bande, avec ses côtes et un liseré clair en haut (sombre sur un Médi charbon ou sur la nuit, il disparaissait)
  const COL = 'M36 119Q100 145 164 119L156 154Q100 177 44 154Z';
  MP_PLUS.out.col = () =>
    `<path d="${COL}" fill="#2a2730"/>`
    + dans(COL, [52, 68, 84, 100, 116, 132, 148].map(x => `<path d="M${x} 110V180" stroke="#f6f1ea" stroke-opacity=".13" stroke-width="3"/>`).join('')
      + trait('M44 154Q100 177 156 154', '#121014', 7, ' stroke-opacity=".55"'))
    + trait('M38 121Q100 147 162 121', '#f6f1ea', 3, ' stroke-opacity=".38"')
    + lisere(COL, '.3');

  /* ── OBJETS ── */

  // Lunettes noires : les mêmes, avec une fine monture grise et un reflet par verre
  MP_PLUS.acc.sol = () =>
    trait('M52 75L30 67M152 75l22 -8M96 77h12', '#6f6a76', 8.5) + trait('M52 75L30 67M152 75l22 -8M96 77h12', '#121014', 5.5)
    + [52, 108].map(x => `<rect x="${x}" y="64" width="44" height="34" rx="12" fill="#121014" stroke="#6f6a76" stroke-width="3"/>`).join('')
    + reflet('M61 72h11M117 72h11', '.5', 4);

  // Moustache : la même forme, un brun plus clair (elle se lit sur un Médi sombre), une ombre dessous, un reflet
  const MOUST = 'M103 116Q86 108 72 116Q60 124 50 116Q58 134 78 130Q94 128 103 120Q112 128 128 130Q148 134 156 116Q146 124 134 116Q120 108 103 116Z';
  MP_PLUS.acc.moust = () =>
    `<path d="${MOUST}" fill="#7a4a26" stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round"/>`
    + dans(MOUST, trait('M52 130Q78 136 103 126Q128 136 154 130', '#3a2418', 9, ' stroke-opacity=".5"'))
    + reflet('M74 118Q84 113 94 117M112 117Q122 113 132 118', '.3', 3);

  // Fleur : sans chapeau, presque là où elle était (sa feuille ne touche plus l'œil) ; avec un chapeau, plus petite et glissée sous son bord (elle ne se cache plus dessous)
  MP_PLUS.acc.fleur = st => {
    const sous = st.hat && st.hat !== 'audio' && st.hat !== 'band';
    return `<g transform="${sous ? 'translate(33 73) scale(.8)' : 'translate(39 33)'}"><path d="M4 14q18 5 21 20q-18 -1 -21 -20z" fill="#3fa36b"/>`
      + [0, 72, 144, 216, 288].map(a => `<circle cx="${(16 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(16 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="13" fill="#ff8fc4"/>`).join('')
      + `<circle r="10" fill="#ffd84a"/><circle cx="-3" cy="-3" r="3" fill="#fff3c2"/></g>`;
  };

  // Micro : tenu DANS la silhouette (il dépassait sur le côté et sous la pointe), une bague entre la boule et le manche
  MP_PLUS.acc.micro = () =>
    `<g transform="translate(137 137) rotate(24)">` + trait('M0 14V58', '#6f6a76', 15) + trait('M0 14V58', '#2a2730', 12)
    + trait('M-1 30v16', '#ff8a2a', 3.5)
    + `<rect x="-9" y="13" width="18" height="9" rx="3" fill="#d9d4dc" stroke="#6f6a76" stroke-width="2"/>`
    + `<circle r="19" fill="#a19ca8" stroke="#5d5863" stroke-width="2.5"/>`
    + dans('M-19 0A19 19 0 1 0 19 0A19 19 0 1 0 -19 0Z', trait('M-20 -7h40M-20 2h40M-20 11h40', '#5d5863', 3))
    + `<circle cx="-6" cy="-9" r="4.5" fill="#fff" opacity=".5"/></g>`;

  // Guitare dans le dos : la même guitare (caisse, rosace, chevalet, cordes), plus petite, le manche court : la tête dépasse juste de l'épaule
  MP_PLUS.acc.guit_ = () => '';
  MP_PLUS.dos['acc:guit_'] = () =>
    `<g transform="rotate(32 100 110) translate(100 176) scale(.76) translate(-100 -176)"><rect x="92" y="-86" width="16" height="176" rx="4" fill="#5a3a1e"/>`
    + [-60, -36, -12, 12, 36].map(y => `<path d="M92 ${y}h16" stroke="#d9d4dc" stroke-width="2"/>`).join('')
    + `<path d="M86 -82L90 -110H110L114 -82Z" fill="#2a1a0e" stroke="#6b4422" stroke-width="2.5" stroke-linejoin="round"/>`
    + [0, 1, 2].map(i => `<circle cx="84" cy="${-104 + i * 9}" r="3.5" fill="#d9d4dc"/><circle cx="116" cy="${-104 + i * 9}" r="3.5" fill="#d9d4dc"/>`).join('')
    + `<path d="M100 66C64 66 50 92 56 118C60 134 44 144 42 170C40 214 70 238 100 238C130 238 160 214 158 170C156 144 140 134 144 118C150 92 136 66 100 66Z" fill="#d1782f" stroke="#8a4a1a" stroke-width="6"/>`
    + `<circle cx="100" cy="150" r="18" fill="#2a1a0e"/><rect x="80" y="196" width="40" height="9" rx="3" fill="#2a1a0e"/>`
    + [94, 98, 102, 106].map(x => `<path d="M${x} -82V200" stroke="#f6f1ea" stroke-opacity=".6" stroke-width="1.6"/>`).join('')
    + reflet('M58 176Q58 204 78 220', '.3', 6) + `</g>`;
  const mp0 = mpSVG;
  mpSVG = function (st, size, o) { return mp0(st && st.acc === 'guit' ? Object.assign({}, st, {acc: 'guit_'}) : st, size, o); };
})();


/* ═══════ 15 · LES ONZE AURAS (dessins seulement, aucun écran) ═══════
   MP_PLUS.aura.cle = (st, anim, id) => ({derriere, devant, defs}), voir kit/10-medi.js. Classes et @keyframes : préfixe « ar » (15-auras.css).
   Règles : aplats, aucun dégradé, aucun flou. Tout reste dans x −36 → 236, y −40 → 234 (viewBox −40 −80 290 330 ; corps centré en 100,112 ; pointe de Médi vers 125,211).
   Rien ne passe sur les yeux ni sur le chapeau : tout est « derriere » (le corps et le chapeau le recouvrent), sauf de petits éléments posés hors du corps.
   Une idée par aura, reconnaissable à 60 px (traits ≥ 6, points ≥ 7) :
     etincelles   étincelles à quatre branches, deux tailles, ambre
     anneau       un anneau de feu : cercle plein + 22 flammes, orange vif (la plus grosse)
     notes        croches, doubles croches et pastilles d'accords (Em, G, D, Am) qui montent sur les côtés
     ondes        trois arcs d'onde sonore de chaque côté, bleu ciel (le micro qui capte)
     juste        une corde fine sous Médi qui vibre puis se pose droite, repère losange + graduations, vert accordeur
     harmoniques  un arc de corde en bol sous Médi, des losanges d'harmonique à 1/2, 1/3, 2/3, 1/4, 3/4, violet
     lucioles     points vert-jaune à halo plat, qui clignotent
     poussiere    le cône d'un projecteur de scène, des grains d'or, une flaque de lumière au sol
     braises      losanges rouges, orange et jaunes qui montent des deux côtés
     lune         un disque de halo bleu en aplat derrière Médi, un croissant de lune bleue, trois étoiles
     larsen       éclairs anguleux rose vif, à deux tons, qui crépitent (l'ampli qui siffle) */
(function () {
  const C = [100, 112], r1 = n => Math.round(n * 10) / 10;
  const pol = (R, deg) => [C[0] + R * Math.cos(deg * Math.PI / 180), C[1] + R * Math.sin(deg * Math.PI / 180)];
  const A = (anim, cls, d) => anim ? ` class="ar-a ${cls}" style="animation-delay:${d || 0}s"` : '';
  // étoile à quatre branches, creuse
  const star4 = (x, y, r) => { const k = r * .2; return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`; };
  const losange = (x, y, r) => `M${x} ${y - r}L${x + r * .8} ${y}L${x} ${y + r}L${x - r * .8} ${y}Z`;

  /* ── étincelles ── */
  MP_PLUS.aura.etincelles = (st, anim) => {
    const L = [[-14, 24, 24, 0], [-26, 120, 13, 1], [6, 196, 18, 0], [214, 8, 15, 1], [222, 92, 25, 0], [198, 172, 13, 1], [178, 230, 11, 0], [-6, 70, 9, 1]];
    return {derriere: L.map(([x, y, r, p], i) => `<g><path${A(anim, 'ar-tw', i * .22)} d="${star4(x, y, r)}" fill="${p ? '#ff9d2e' : '#ffc233'}"/></g>`).join('')};
  };

  /* ── anneau de feu ── */
  MP_PLUS.aura.anneau = (st, anim) => {
    const N = 22; let t = '';
    for (let i = 0; i < N; i++) {
      const long = i % 2 === 0, h = long ? 19 : 11, col = long ? '#ff8a2a' : '#ffb020';
      t += `<g transform="translate(100 112) rotate(${r1(i * 360 / N)})"><path${A(anim, 'ar-fl', (i % 5) * .09)} d="M-9 -117C-9 ${-117 - h * .45} -3 ${-117 - h * .5} 0 ${-117 - h}C3 ${-117 - h * .5} 9 ${-117 - h * .45} 9 -117Z" fill="${col}"/></g>`;
    }
    return {derriere: `<g${anim ? ' class="ar-a ar-tourne"' : ''}><circle cx="100" cy="112" r="117" fill="none" stroke="#ff5a1f" stroke-width="10"/>${t}</g>`};
  };

  /* ── notes et accords qui montent ── */
  const croche = (x, y, s, i, anim) => `<g transform="translate(${x} ${y}) scale(${s})"><g${A(anim, 'ar-monte', i * .3)}><ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-22)" fill="#ff8a2a"/><path d="M9 -3V-36" stroke="#ff8a2a" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M9 -36C10 -26 24 -26 24 -12C19 -20 13 -20 9 -20Z" fill="#ff8a2a"/></g></g>`;
  const doubles = (x, y, s, i, anim) => `<g transform="translate(${x} ${y}) scale(${s})"><g${A(anim, 'ar-monte', i * .3)}><ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-22)" fill="#ff8a2a"/><ellipse cx="26" cy="-6" rx="10" ry="7.5" transform="rotate(-22 26 -6)" fill="#ff8a2a"/><path d="M9 -3V-34M35 -9V-37" stroke="#ff8a2a" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M9 -34L35 -39V-30L9 -25Z" fill="#ff8a2a"/></g></g>`;
  const pastille = (x, y, t, i, anim) => `<g transform="translate(${x} ${y})"><g${A(anim, 'ar-monte', i * .3)}><rect x="-23" y="-14" width="46" height="28" rx="9" fill="#ff8a2a"/><text x="0" y="7" text-anchor="middle" font-family="Bricolage Grotesque, Inter, sans-serif" font-weight="800" font-size="19" fill="#121014">${t}</text></g></g>`;
  MP_PLUS.aura.notes = (st, anim) => ({derriere:
    croche(-14, 44, 1.25, 0, anim) + pastille(-12, 100, 'Em', 1, anim) + doubles(-26, 178, 1.05, 2, anim)
    + pastille(214, 44, 'G', 3, anim) + croche(212, 120, 1.15, 4, anim) + pastille(212, 170, 'D', 5, anim) + croche(196, 232, 1, 6, anim)});

  /* ── ondes ── */
  MP_PLUS.aura.ondes = (st, anim) => {
    let s = '';
    [[104, 1], [119, .8], [134, .6]].forEach(([R, op], i) => {
      const a = 34, [x0, y0] = pol(R, -a), [x1, y1] = pol(R, a), [x2, y2] = pol(R, 180 - a), [x3, y3] = pol(R, 180 + a);
      s += `<g${A(anim, 'ar-onde', i * .16)}><path d="M${r1(x0)} ${r1(y0)}A${R} ${R} 0 0 1 ${r1(x1)} ${r1(y1)}M${r1(x2)} ${r1(y2)}A${R} ${R} 0 0 1 ${r1(x3)} ${r1(y3)}" fill="none" stroke="#38bdf8" stroke-opacity="${op}" stroke-width="9" stroke-linecap="round"/></g>`;
    });
    return {derriere: s};
  };

  /* ── la note juste ── */
  MP_PLUS.aura.juste = (st, anim) => {
    const y = 226, G = '#2fd16a';
    let onde = ''; if (anim) { let d = 'M-26 ' + y; for (let x = -26; x <= 226; x += 4) d += `L${x} ${r1(y + 15 * Math.sin((x + 26) / 252 * Math.PI * 7))}`; onde = `<path class="ar-a ar-vib" d="${d}" fill="none" stroke="${G}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`; }
    const tic = [[-30, 24], [-60, 17], [-90, 11], [30, 24], [60, 17], [90, 11]].map(([dx, h]) => `<path d="M${125 + dx} ${y - 8}V${y - 8 - h}" stroke="${G}" stroke-width="7" stroke-linecap="round"/>`).join('');
    return {derriere: `<path d="M-26 ${y}H226" stroke="${G}" stroke-width="9" stroke-linecap="round"/>${onde}<circle cx="-24" cy="${y}" r="11" fill="${G}"/><circle cx="224" cy="${y}" r="11" fill="${G}"/>${tic}<path${A(anim, 'ar-pop', .5)} d="${losange(125, y, 22)}" fill="${G}"/>`};
  };

  /* ── harmoniques ── */
  MP_PLUS.aura.harmoniques = (st, anim) => {
    const R = 116, a0 = -12, a1 = 192, [x0, y0] = pol(R, a0), [x1, y1] = pol(R, a1), V = '#a78bfa';
    const N = [[.5, 22], [1 / 3, 17], [2 / 3, 17], [.25, 13], [.75, 13]].map(([t, r], i) => { const [x, y] = pol(R, a0 + t * (a1 - a0)); return `<g><path${A(anim, 'ar-pop', i * .25)} d="${losange(r1(x), r1(y), r)}" fill="${V}"/></g>`; }).join('');
    return {derriere: `<path d="M${r1(x0)} ${r1(y0)}A${R} ${R} 0 1 1 ${r1(x1)} ${r1(y1)}" fill="none" stroke="${V}" stroke-width="9" stroke-linecap="round"/>${N}<circle cx="${r1(x0)}" cy="${r1(y0)}" r="11" fill="${V}"/><circle cx="${r1(x1)}" cy="${r1(y1)}" r="11" fill="${V}"/>`};
  };

  /* ── lucioles ── */
  MP_PLUS.aura.lucioles = (st, anim) => {
    const L = [[-12, 38, 8], [18, 104, 6], [-24, 168, 9], [44, 226, 7], [208, 18, 7], [226, 98, 9], [194, 150, 6], [214, 208, 8], [-2, 218, 5], [180, 232, 5]];
    return {derriere: L.map(([x, y, r], i) => `<g><g${A(anim, 'ar-lu', i * .28)}><circle cx="${x}" cy="${y}" r="${r + 10}" fill="#b4e61d" fill-opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#b4e61d"/></g></g>`).join('')};
  };

  /* ── poussière de scène ── */
  MP_PLUS.aura.poussiere = (st, anim) => {
    const G = '#f2b84b', P = [[-8, 56, 9], [24, 8, 6], [-22, 150, 8], [12, 196, 10], [56, -22, 7], [146, -26, 6], [208, 38, 9], [228, 120, 8], [198, 98, 6], [212, 192, 10], [168, 224, 6], [34, 122, 5]];
    return {derriere: `<path${anim ? ' class="ar-a ar-faisceau"' : ''} d="M62 -62H138L238 232H-38Z" fill="${G}" fill-opacity=".24"/><ellipse cx="100" cy="226" rx="106" ry="15" fill="${G}" fill-opacity=".5"/>`
      + P.map(([x, y, r], i) => `<g><circle${A(anim, 'ar-grain', i * .2)} cx="${x}" cy="${y}" r="${r}" fill="${G}"/></g>`).join('')};
  };

  /* ── braises ── */
  MP_PLUS.aura.braises = (st, anim) => {
    const L = [[10, 224, 16, 0], [-18, 186, 13, 1], [26, 158, 9, 2], [-24, 122, 12, 0], [4, 82, 9, 1], [-20, 38, 8, 2], [196, 226, 15, 1], [224, 188, 12, 2], [190, 148, 9, 0], [228, 110, 11, 1], [204, 68, 8, 2], [222, 22, 9, 0], [-4, 2, 6, 1], [166, 234, 9, 0]];
    const col = ['#ff4a1c', '#ff7a1f', '#ffb020'];
    return {derriere: L.map(([x, y, r, c], i) => `<g transform="translate(${x} ${y}) rotate(${(i * 37) % 90})"><path${A(anim, 'ar-braise', (i % 7) * .22)} d="${losange(0, 0, r)}" fill="${col[c]}"/></g>`).join('')};
  };

  /* ── lune bleue ── */
  MP_PLUS.aura.lune = (st, anim) => {
    const B = '#4f7bff', c1 = [186, 38], R = 38, c2 = [199, 28], r = 32;
    const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]), u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d], p = [-u[1], u[0]];
    const a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
    const P1 = [c1[0] + a * u[0] + h * p[0], c1[1] + a * u[1] + h * p[1]], P2 = [c1[0] + a * u[0] - h * p[0], c1[1] + a * u[1] - h * p[1]];
    const croissant = `M${r1(P1[0])} ${r1(P1[1])}A${R} ${R} 0 1 1 ${r1(P2[0])} ${r1(P2[1])}A${r} ${r} 0 ${a < d ? 0 : 1} 0 ${r1(P1[0])} ${r1(P1[1])}Z`;
    const pts = [[222, 92, 7], [178, -6, 5], [236, 150, 5]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${B}"/>`).join('');
    return {derriere: `<circle${A(anim, 'ar-halo', 0)} cx="100" cy="112" r="128" fill="${B}" fill-opacity=".22"/><circle cx="100" cy="112" r="104" fill="${B}" fill-opacity=".14"/><g><path${A(anim, 'ar-croissant', .3)} d="${croissant}" fill="${B}"/></g>${pts}`};
  };

  /* ── larsen ── */
  MP_PLUS.aura.larsen = (st, anim) => {
    const E = 'M7 -36L-9 4H3L-7 36L14 -8H2L11 -36Z';
    const L = [[-6, 42, -18, 1.25], [-24, 138, 12, 1.5], [10, 214, -10, 1.05], [214, 40, 18, 1.25], [226, 134, -10, 1.55], [196, 214, 14, 1.1]];
    return {derriere: L.map(([x, y, rot, s], i) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><g${A(anim, 'ar-eclair', i * .17)}><path d="${E}" fill="#c0155a" transform="translate(4 3)"/><path d="${E}" fill="#ff3d7f"/></g></g>`).join('')};
  };
})();


}
