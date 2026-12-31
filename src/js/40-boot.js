/* ═══════ BOOT ═══════ */
(async function boot() {
  launchSplash();
  try { await DB.open(); } catch (e) { toast('Stockage indisponible', true); return; }
  sheets = await DB.all('sheets');
  try { sheets.forEach(prNoms); prNoms(COF_BOX); } catch (e) { console.error(e); }   // les prises sans titre à toi portent celui du morceau
  const hadSheets = sheets.length > 0;
  try { const ep = await DB.get('meta', 'exo'); if (ep && ep.v) exoProg = Object.assign(exoProg, ep.v); } catch (e) {}
  const flag = await DB.get('meta', 'migrated');
  if (!flag) {
    const old = migrateOld();
    if (old.length) {
      for (const s of old) { sheets.push(s); await DB.put('sheets', s); }
      toast(`${old.length} fiche(s) recuperee(s) de l ancienne version`);
    }
    await DB.put('meta', {k:'migrated', v:true});
  }
  // 21/12 (choix de Lucas) : une nouvelle installation démarre avec 0 fiche (plus de fiches d'exemple) ; les carnets d'avant ne changent pas
  const NOSEED = LS.get('gms_noseed', false) || (!hadSheets && !LS.get('gms_onboarded', false));
  if (NOSEED) { LS.set('gms_noseed', true); try { for (const k of ['seed_fr_v1', 'seed_add_v3', 'seed_fr_v2']) if (!(await DB.get('meta', k))) await DB.put('meta', {k, v: true}); } catch (e) {} }
  if (!sheets.length && !NOSEED) {
    const demo = newSheet_();
    demo.title = 'Wonderwall'; demo.artist = 'Oasis'; demo.capo = 2; demo.bpm = 87;
    demo.difficulty = 'Débutant'; demo.color = 'gold';
    demo.blocks = {capo:true, tempo:true, diff:true, coffre:true};
    demo.memo = 'Capo 2 obligatoire. Laisser sonner, ne pas étouffer les cordes.';
    demo.links = [{id:uid(), url:'https://www.youtube.com/watch?v=bx1Bh8ZvH84', title:'Video YouTube'}];
    const p1 = newPart('Couplet');
    p1.chords = [newChord('Em'), newChord('G'), newChord('D'), newChord('A7')];
    p1.rhythm = rhFromPat('DuDuDuDu');
    p1.note = 'x2 — léger';
    const p2 = newPart('Refrain');
    p2.chords = [newChord('C'), newChord('Em'), newChord('G'), newChord('Asus4')];
    p2.rhythm = rhFromPat('D-DU-UDU');
    p2.note = 'Plus fort, on ouvre';
    const p3 = newPart('Intro');
    const em7 = newChord('Em7'); em7.arp = [[0],[3],[2],[3],[1],[3],[2],[3]];
    const g = newChord('G');     g.arp   = [[0],[3],[2],[3],[1],[3],[2],[3]];
    p3.chords = [em7, g];
    p3.note = 'Fingerpicking — pouce sur la basse, doigts sur le reste';
    demo.parts = [p3, p1, p2];
    sheets.push(demo); await DB.put('sheets', demo);
  }
  // Morceaux à essayer (variété française + Renaud) : ajoutés une seule fois. Grilles simplifiées : seuls les accords vérifiés, à confirmer à l'oreille.
  try {
    const NOTE = CAT_NOTE, SEED_FR = CATALOG.filter(x => typeof CATALOG_V1 === 'undefined' || !CATALOG_V1.includes(x)), linksFor = catLinks;   // les fiches de l'équipe de la vague 1 restent dans Découvrir
    if (!(await DB.get('meta', 'seed_fr_v1'))) {
      for (const x of SEED_FR) {
        if (sheets.some(z => z.title.trim().toLowerCase() === x.t.toLowerCase())) continue;
        const sh = newSheet_();
        sh.title = x.t; sh.artist = x.a; sh.capo = x.capo; sh.bpm = x.bpm; sh.difficulty = x.d; sh.color = 'gold';
        sh.blocks = {capo: x.capo > 0, tempo:true, diff:true, coffre:true};
        sh.memo = x.m + NOTE; sh.links = linksFor(x);
        const pt = newPart('');
        pt.chords = x.ch.map(newChord); pt.rhythm = rhFromPat(x.pat);
        sh.parts = [pt];
        sheets.push(sh); await DB.put('sheets', sh);
      }
      await DB.put('meta', {k:'seed_fr_v1', v:true});
    }
    if (!(await DB.get('meta', 'seed_add_v3'))) {   // demandés par Lucas le 16/11 : ajoutés une fois à ses fiches
      for (const x of CATALOG.filter(z => ['Lady Melody', 'How to Save a Life'].includes(z.t))) if (!catFind(x)) await catAdd(x);
      await DB.put('meta', {k:'seed_add_v3', v:true});
    }
    if (!(await DB.get('meta', 'seed_fr_v2'))) {   // fiches déjà ajoutées sans lien : on leur donne leurs tutos
      for (const x of SEED_FR) { const sh = sheets.find(z => z.title.trim().toLowerCase() === x.t.toLowerCase()); if (sh && !(sh.links && sh.links.length)) { sh.links = linksFor(x); await DB.put('sheets', sh); } }
      await DB.put('meta', {k:'seed_fr_v2', v:true});
    }
    // Fiche « Coffee » créée vide : on la remplit une fois (beabadoobee, 4 accords). Une fiche qui a déjà des accords n'est jamais touchée.
    if (!(await DB.get('meta', 'fill_coffee_v1'))) {
      const cf = sheets.find(z => z.title.trim().toLowerCase() === 'coffee' && (z.parts || []).every(q => !(q.chords || []).length));
      if (cf) {
        const x = {t:'Coffee', a:'beabadoobee'};
        if (!cf.artist || cf.artist === '—') cf.artist = x.a;
        cf.capo = cf.capo || 0; cf.difficulty = cf.difficulty || 'Debutant'; cf.blocks = Object.assign({capo:false, tempo:true, diff:true, coffre:true}, cf.blocks || {});
        cf.memo = (cf.memo ? cf.memo + ' ' : '') + 'Quatre accords qui tournent, tempo tranquille. Grille simplifiée : à vérifier à l’oreille avec l’original.';
        if (!(cf.links && cf.links.length)) cf.links = linksFor(x);
        const pt = (cf.parts && cf.parts[0]) || newPart('');
        pt.chords = ['A','Amaj7','Dmaj7','D7'].map(newChord); if (!rhHas(pt.rhythm)) pt.rhythm = rhFromPat('D-DUD-DU');
        cf.parts = [pt, ...(cf.parts || []).slice(1)];
        await DB.put('sheets', cf);
        await DB.put('meta', {k:'fill_coffee_v1', v:true});
      }
    }
  } catch (e) { console.warn('seed', e); }
  try { if (typeof tmInit === 'function') tmInit(); } catch (e) {}   // « Ton Médi » (mode test) : la migration, après le chargement des fiches
  renderHome(); const navBack = navRestore();   // actualiser : on reste au même endroit (23-6) ; sinon l'app s'ouvre sur Découvrir
  if ((!hadSheets && !LS.get('gms_onboarded', false)) || LS.get('gms_bv', null)) onbShow();   // nouvelle installation : l'accueil (39-…-zzzzaccueil), une seule fois ; gms_bv = reprise après la connexion Google // l'app s'ouvre sur Découvrir ; ancien commentaire : Fiches (le cahier vide propose « + Créer »)
  try { syStart(); } catch (e) {}   // 11/12 : le carnet synchronisé avec le compte (mode test)
  gmsShareIn();   // vidéo partagée depuis YouTube (19/11)
  if (LAB_OPEN && !LAB_Q.has('url') && !navBack) go('home');   // 03/12 : avec ?beta, l'appli s'ouvre sur Mes fiches (le labo : Coffre › Le labo de tests)
})();

// App installable : le service de fonctionnement hors ligne ne s'active que sur un vrai site (pas en fichier local ni dans un aperçu)
try { if (!natif() && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window.self) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}

// 10/12 (Lucas) : les logos de l'accordeur et du métronome ne s'animent qu'une fois par ouverture de l'appli
setTimeout(() => document.body.classList.add('lg-done'), 5000);
