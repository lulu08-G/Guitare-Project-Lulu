/* ═══════ La barre du bas, jeu 1 (Lucas, 30/11 : DC la planète, EB le métronome), « Moi » devient « Profil » : seulement avec ?beta ═══════
   Maquette : https://claude.ai/artifact/BvMXJ6BfUkCyQanXDDouA9 (section 1). Fiches garde F4. */
// la planète : l'anneau penché passe derrière (arc du haut) puis devant (arc du bas), avec une petite marge couleur du fond
const TBX_RING_B = '<g transform="rotate(-20 12 12)"><path d="M1.6 12A10.4 3.3 0 0 1 22.4 12"/></g>';
const TBX_RING_F = '<g transform="rotate(-20 12 12)"><path d="M1.6 12A10.4 3.3 0 0 0 22.4 12"/></g>';
const TBX_PK = 'M12 19.2c-.7 0-5.6-5.1-5.9-8.2C5.8 7.9 8.5 5.4 12 5.4s6.2 2.5 5.9 5.6c-.3 3.1-5.2 8.2-5.9 8.2z';
const TBX_ST = 'M19.6 3.4v2.2M18.5 4.5h2.2M3.6 17.4v1.8M2.7 18.3h1.8';
const TBX = {
  disc: {   // 02/12 nuit (choix de Lucas, logo 5) : la planète a la forme de Médi, deux petites étoiles ; elle tourne en s'allumant
    o: `<g class="tbx-orb">${TBX_RING_B}</g><g transform="rotate(-14 12 12)"><path class="bgf" d="${TBX_PK}"/></g><g class="tbx-orb"><g class="bgs">${TBX_RING_F}</g>${TBX_RING_F}</g><path d="M10.3 9.4v2.2M13.7 9.4v2.2" stroke-width="2.2"/><path d="${TBX_ST}" style="stroke-width:1.3"/>`,
    f: `<g class="tbx-orb"><g class="flo">${TBX_RING_B}</g></g><g transform="rotate(-14 12 12)"><path class="fl" d="${TBX_PK}"/></g><g class="tbx-orb"><g class="bgs">${TBX_RING_F}</g><g class="flo">${TBX_RING_F}</g></g><path class="inks" d="M10.3 9.4v2.2M13.7 9.4v2.2" stroke-width="2.2"/><g class="flo"><path d="${TBX_ST}" style="stroke-width:1.3"/></g>`},
  train: {
    o: '<path d="M9 3.5h6l4 17H5z"/><path d="M6.5 15h11"/><g class="tbx-tick"><path d="M12 15l3.6-10"/><circle cx="14.5" cy="8" r="1.1"/></g><path d="M10.4 16.7v2M13.6 16.7v2" stroke-width="2"/>',
    f: '<path class="fl" d="M9 3.5h6l4 17H5z"/><path class="inks" d="M6.5 15h11"/><g class="tbx-tick"><path class="inks" d="M12 15l3.6-10"/><circle class="ink" cx="14.5" cy="8" r="1.2"/></g><path class="inks" d="M10.4 16.7v2M13.6 16.7v2" stroke-width="2"/>'},
  plus: {
    o: '<g transform="rotate(-14 12 12)"><path d="M12 20.5c-.9 0-6.5-6.4-6.9-10.1C4.7 6.7 7.9 4 12 4s7.3 2.7 6.9 6.4c-.4 3.7-6 10.1-6.9 10.1z"/><path d="M10.2 9v2.6M14.2 9v2.6" stroke-width="2.4"/></g>',
    f: '<g class="tb-head"><g transform="rotate(-14 12 12)"><path class="fl" d="M12 20.5c-.9 0-6.5-6.4-6.9-10.1C4.7 6.7 7.9 4 12 4s7.3 2.7 6.9 6.4c-.4 3.7-6 10.1-6.9 10.1z"/><path class="inks" d="M10.2 9v2.6M14.2 9v2.6" stroke-width="2.4"/></g></g>'}
};
(function tbxInit() {
  if (!(typeof fsBeta === 'function' && fsBeta())) return;
  const set = (btn, nl, k, lab) => {
    const b = $(btn); if (b) { const s = b.querySelectorAll('svg'); if (s[0]) s[0].innerHTML = TBX[k].o; if (s[1]) s[1].innerHTML = TBX[k].f; if (lab) { const sp = b.querySelector('span'); if (sp) sp.textContent = lab; } }
    const n = $(nl); if (n) { const sv = n.querySelector('svg'); if (sv) { sv.innerHTML = TBX[k].o; sv.classList.add('tbx'); } if (lab) n.lastChild.textContent = lab; }
  };
  set('tb-trouver', 'nl-trouver', 'disc'); set('tb-train', 'nl-train', 'train'); set('tb-plus', 'nl-plus', 'plus', 'Profil');
  const h = document.querySelector('#v-plus .hm-top h1'); if (h) h.textContent = 'Profil';
})();
