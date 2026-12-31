// Test de fumée de l'app : à lancer avant chaque livraison.
//   NODE_PATH=$(npm root -g) node tests/smoke.cjs
// Vérifie, en téléphone (390 px) et sur PC (1200 px) : aucune erreur, pas de défilement horizontal,
// les écrans principaux, une fiche, l'éditeur, les blocs, une vidéo, l'impression, et la sauvegarde
// (export complet puis restauration). Sort en erreur au moindre problème.
const {chromium} = require('playwright'), path = require('path'), fs = require('fs'), os = require('os');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch(), errs = [], fail = m => errs.push(m);
  for (const [w, h, n] of [[390, 844, 'téléphone'], [1200, 800, 'PC']]) {
    const ctx = await b.newContext({viewport: {width: w, height: h}, acceptDownloads: true}), p = await ctx.newPage();
    p.on('pageerror', e => fail(`${n} : ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load resource|Access to font at 'file:/.test(m.text())) fail(`${n} console : ${m.text()}`); });
    await p.goto(URL); await p.waitForTimeout(1500);
    const scrollX = async lieu => { if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(`${n} : défilement horizontal (${lieu})`); };
    for (const v of ['disc', 'home', 'cof', 'plus', 'tuner', 'metro', 'lib', 'ent', 'labo', 'blocs', 'exo', 'cours', 'atelier', 'privacy', 'admin']) {
      await p.evaluate(v => go(v), v); await p.waitForTimeout(250); await scrollX(v);
    }
    // nouvelle installation : l'accueil, 0 fiche, puis le guide de la première fiche (une seule fois)
    if (!await p.evaluate(() => !!document.getElementById('bv'))) fail(`${n} : l'accueil ne s'ouvre pas`);
    if (await p.evaluate(() => sheets.length)) fail(`${n} : le carnet devrait être vide au départ`);
    await p.evaluate(() => bvSkip()); await p.waitForTimeout(600);
    if (await p.evaluate(() => !!document.getElementById('bv'))) fail(`${n} : l'accueil ne se ferme pas`);
    await p.evaluate(() => newSheet()); await p.waitForTimeout(900); await scrollX('guide');
    if (!await p.evaluate(() => !!document.getElementById('gd'))) fail(`${n} : le guide de la première fiche ne s'ouvre pas`);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) gdNext(); }); await p.waitForTimeout(400);
    if (await p.evaluate(() => !!document.getElementById('gd') || !LS.get('gms_guide_creer', false))) fail(`${n} : le guide ne se ferme pas`);
    await p.evaluate(async () => { draft = null; go('home'); for (const x of CATALOG.slice(0, 4)) await catAdd(x); renderHome(); }); await p.waitForTimeout(300);
    const n0 = await p.evaluate(() => sheets.length);
    if (n0 < 3) fail(`${n} : fiches de test manquantes (${n0})`);
    await p.evaluate(() => viewSheet(sheets[0].id)); await p.waitForTimeout(400); await scrollX('fiche');
    await p.evaluate(() => editSheet(sheets[0].id)); await p.waitForTimeout(400); await scrollX('éditeur');
    // « Modifier l'accord » : un vrai toucher au milieu d'un rond le retire, et la croix ferme (31/12)
    const pi = await p.evaluate(() => { const i = draft.parts.findIndex(x => x.chords.length); cmaOpen(i, 0); CMA.ch.base = 1; CMA.ch.frets = [3, 3, 3, 3, 3, 3]; cmaRender(); return i; }); await p.waitForTimeout(400);
    if (pi < 0) fail(`${n} : pas d'accord à modifier dans la fiche de test`);
    for (let c = 0; c < 6; c++) {
      const r = await p.evaluate(c => { const b = document.querySelector(`#cma .hit[data-s="${c}"][data-f="3"]`).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, c);
      await p.mouse.click(...r);
    }
    if (await p.evaluate(() => CMA.ch.frets.join()) !== '0,0,0,0,0,0') fail(`${n} : un rond de l'accord ne se retire pas au toucher`);
    await p.click('#cma .fp-px'); await p.waitForTimeout(450);
    if (await p.evaluate(() => !!document.getElementById('cma'))) fail(`${n} : la croix de « Modifier l'accord » ne ferme pas`);
    await p.evaluate(() => { go('blocs'); blocOpen('b1'); lvPlay('lv-b-b1-1'); }); await p.waitForTimeout(1200);
    if (!await p.evaluate(() => !!(lv && lv.k === 'b1-1'))) fail(`${n} : la vidéo ne démarre pas`);
    await p.evaluate(() => { lvStop(); printSheet(sheets[0].id); }); await p.waitForTimeout(300);
    if (!await p.evaluate(() => document.querySelectorAll('#ck1-pv .pg').length)) fail(`${n} : aperçu d'impression vide`);
    if (!await p.evaluate(() => { selIds = new Set([sheets[0].id]); const ok = buildPrintPages().includes('class="pg '); selIds.clear(); return ok; })) fail(`${n} : PDF vide`);
    await p.evaluate(() => fhClose());
    // sauvegarde complète puis restauration dans une app vierge
    const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => backupAll())]);
    const file = path.join(os.tmpdir(), 'gms-test-sauvegarde.medi'); await dl.saveAs(file);
    const raw = fs.readFileSync(file), t = raw.subarray(0, 40).toString('latin1').match(/^MEDI4 (\d+)\n/);
    const data = t ? JSON.parse(raw.subarray(t[0].length, t[0].length + +t[1]).toString('utf8')) : {sheets: []};
    if (data.kind !== 'backup' || data.sheets.length !== n0) fail(`${n} : sauvegarde incomplète`);
    const p2 = await (await b.newContext({viewport: {width: w, height: h}})).newPage();
    p2.on('pageerror', e => fail(`${n} (restauration) : ${e.message}`));
    await p2.goto(URL); await p2.waitForTimeout(1500);
    await p2.evaluate(async () => { for (const s of sheets.slice()) await DB.del('sheets', s.id); sheets.length = 0; });
    await p2.setInputFiles('#json-in', file); await p2.waitForTimeout(800);
    const n2 = await p2.evaluate(() => sheets.length);
    if (n2 !== n0) fail(`${n} : restauration ${n2} fiches au lieu de ${n0}`);
    await ctx.close();
  }
  await b.close();
  if (errs.length) { console.error('ÉCHEC\n- ' + errs.join('\n- ')); process.exit(1); }
  console.log('OK : téléphone et PC, aucune erreur, sauvegarde et restauration vérifiées');
})();
