/* ═══ 17/12 : les mesures d'usage (demande de Lucas : savoir ce qui sert, sans rien changer pour la personne).
   Anonyme : pas d'identifiant de personne ni d'appareil, jamais un titre ni un texte tapé. Chaque événement = un nom de
   la liste ci-dessous + l'écran, la version, le type d'appareil, la semaine d'installation et le nombre de jours depuis
   (pour voir si les gens reviennent sans les suivre un par un). Envoi par lots, en arrière-plan, vers la table Supabase
   « mesures » (mesure_envoyer). Se coupe dans Confidentialité (gms_nomes). Ajouter une mesure : mes('nom', 'détail', nombre).
   Noms : tuto_cherche (yt | tt | ig), tuto_lien, tuto_sans (Créer avec un tuto, 39-9958), ouverture, vue, accueil_fin, fiche_ouverte, fiche_gardee (neuve | modif), fiche_supprimee, fiche_ajoutee (equipe | ami, nombre = taille du carnet ; 22/12, pour régler la part gratuite), prise (audio | video),
   partage_recu (youtube | tiktok | instagram | fichier | lien), partage_choix (dans | nouvelle | vide), envoi (png | mp4…),
   pdf, sauvegarde. ═══ */
const MES = {q: [], t: 0, vue: ''};
const mesOff = () => { try { return !!LS.get('gms_nomes', false); } catch (e) { return false; } };
function mesInst() {
  let d = LS.get('gms_inst', null);
  if (!d) { d = new Date().toISOString().slice(0, 10); LS.set('gms_inst', d); }
  const t = new Date(d + 'T00:00:00Z'), j = Math.max(0, Math.floor((Date.now() - t.getTime()) / 864e5));
  t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));   // le lundi de la semaine d'installation
  return {s: t.toISOString().slice(0, 10), j};
}
function mes(nom, detail, n) {
  try {
    if (mesOff() || MES.q.length > 200) return;
    const i = mesInst();
    MES.q.push({e: nom, d: detail ? String(detail).slice(0, 40) : undefined, n: typeof n === 'number' ? n : undefined,
      o: typeof curView === 'string' ? curView : '', v: GM_VER, a: erApp() + (IS_TEST ? ' test' : ''), s: i.s, j: i.j});
    if (!MES.t) MES.t = setTimeout(mesEnvoi, 20000);
  } catch (e) {}
}
function mesEnvoi() {
  clearTimeout(MES.t); MES.t = 0;
  if (!MES.q.length || mesOff()) { MES.q = []; return; }
  if (!SB_URL || !navigator.onLine || location.protocol === 'file:' || erEssai()) { MES.q = []; return; }
  const lot = MES.q.splice(0, 60);
  try { fetch(SB_URL + '/rest/v1/rpc/mesure_envoyer', {method: 'POST', headers: {apikey: SB_KEY, 'Content-Type': 'application/json'}, body: JSON.stringify({lot}), keepalive: true}).catch(() => {}); } catch (e) {}
  if (MES.q.length) MES.t = setTimeout(mesEnvoi, 2000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) mesEnvoi(); });
window.addEventListener('pagehide', mesEnvoi);
function mesTog(b) { const off = !mesOff(); LS.set('gms_nomes', off); if (off) MES.q = []; if (b) { b.setAttribute('aria-pressed', off ? 'false' : 'true'); b.textContent = off ? 'Les mesures sont coupées. Les remettre' : 'Couper les mesures'; } }

/* les points de mesure : on enveloppe ce qui existe, rien ne change pour la personne */
{ const _g = go; go = function (v) { const r = _g.apply(this, arguments); try { if (typeof v === 'string' && v !== MES.vue) { MES.vue = v; mes('vue', v); } } catch (e) {} return r; }; }
{ const _s = saveSheet; saveSheet = async function () { let neuve = false; try { neuve = !!draft && !sheets.some(s => s.id === draft.id); } catch (e) {} const n0 = sheets.length, r = await _s.apply(this, arguments); try { if (neuve ? sheets.length > n0 : true) mes('fiche_gardee', neuve ? 'neuve' : 'modif', sheets.length); } catch (e) {} return r; }; }
[['dsAdd', 'equipe']].forEach(([f, d]) => { const _a = window[f]; if (typeof _a === 'function') window[f] = async function () { const n0 = sheets.length, r = await _a.apply(this, arguments); if (sheets.length > n0) mes('fiche_ajoutee', d, sheets.length); return r; }; });
{ const _d = delSheet; delSheet = async function () { const n0 = sheets.length, r = await _d.apply(this, arguments); if (sheets.length < n0) mes('fiche_supprimee', '', sheets.length); return r; }; }
{ const _v = viewSheet; viewSheet = async function () { mes('fiche_ouverte'); return _v.apply(this, arguments); }; }
{ const _p = DB.put; DB.put = function (st, o) { try { if (st === 'media' && o && !MES.rest) mes('prise', /^video/.test(o.type || '') ? 'video' : 'audio'); } catch (e) {} return _p.apply(this, arguments); }; }
{ const _r = restoreBackup; restoreBackup = async function () { MES.rest = 1; try { return await _r.apply(this, arguments); } finally { MES.rest = 0; } }; }
{ const _b = backupAll; backupAll = async function () { mes('sauvegarde', '', sheets.length); return _b.apply(this, arguments); }; }
{ const _o = prcOpen; prcOpen = async function (sh) { try { mes('partage_recu', sh && sh.file ? 'fichier' : (prcSrc([sh.url, sh.text, sh.title].join(' ')) || 'lien').toLowerCase()); } catch (e) {} return _o.apply(this, arguments); }; }
{ const _i = prcInto; prcInto = async function () { mes('partage_choix', 'dans'); return _i.apply(this, arguments); }; }
{ const _n = prcNew; prcNew = async function (vide) { mes('partage_choix', vide ? 'vide' : 'nouvelle'); return _n.apply(this, arguments); }; }
{ const _s = shSend; shSend = async function (blob, name) { mes('envoi', String(name || '').split('.').pop()); return _s.apply(this, arguments); }; }
{ const _p = gmPrint; gmPrint = function () { mes('pdf'); return _p.apply(this, arguments); }; }
setTimeout(() => { try { mes('ouverture', '', sheets.length); } catch (e) {} }, 4000);
setTimeout(() => { const b = $('mes-tog'); if (b && mesOff()) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Les mesures sont coupées. Les remettre'; } }, 0);
