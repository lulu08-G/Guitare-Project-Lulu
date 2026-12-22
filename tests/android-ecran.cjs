// 14/12 (21/12 : accueil B2, carnet vide) : captures de l'appli Android dans l'émulateur de GitHub (workflow android.yml). Pas lancé en local.
// Installe l'APK, ouvre l'appli, puis pilote la page par le débogage de la WebView (APK de test seulement).
const {execSync} = require('child_process'), fs = require('fs'), http = require('http'), WebSocket = require('ws');
const APP = 'com.mediguitare.app', sh = c => execSync(c, {encoding: 'utf8'}).trim(), wait = ms => new Promise(r => setTimeout(r, ms));
const shot = n => { fs.writeFileSync(`ecran-${n}.png`, execSync('adb exec-out screencap -p', {maxBuffer: 64e6})); console.log('capture', n); };
(async () => {
  // un petit son à importer, pour que la fenêtre des fichiers ne soit pas vide
  const sr = 8000, n = sr * 2, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(8000 * Math.sin(2 * Math.PI * 196 * i / sr) * Math.exp(-i / sr)), 44 + i * 2);
  fs.writeFileSync('Mon-riff.wav', b);
  // le stockage de l'émulateur n'est pas prêt tout de suite après le démarrage : on réessaie, sans bloquer les captures
  for (let k = 0; k < 6; k++) { try { sh('adb push Mon-riff.wav /sdcard/Download/Mon-riff.wav'); sh('adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/Mon-riff.wav'); break; } catch (e) { await wait(10000); } }
  sh('adb install -r medi-test.apk');
  for (const p of ['RECORD_AUDIO', 'CAMERA']) try { sh(`adb shell pm grant ${APP} android.permission.${p}`); } catch (e) {}
  sh(`adb shell monkey -p ${APP} -c android.intent.category.LAUNCHER 1`);
  await wait(12000); shot('1-ouverture');
  const pid = sh(`adb shell pidof ${APP}`);
  sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
  const pages = await new Promise((ok, ko) => http.get('http://127.0.0.1:9222/json', r => { let d = ''; r.on('data', c => d += c); r.on('end', () => ok(JSON.parse(d))); }).on('error', ko));
  const ws = new WebSocket(pages.find(p => p.webSocketDebuggerUrl).webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const ev = expr => new Promise(r => { const i = ++id; ws.on('message', m => { const j = JSON.parse(m); if (j.id === i) r(j.result); }); ws.send(JSON.stringify({id: i, method: 'Runtime.evaluate', params: {expression: expr, userGesture: true, awaitPromise: true}})); });
  console.log('natif()', JSON.stringify(await ev('typeof natif === "function" && natif()')));
  // 21/12 : nouvelle installation = l'accueil B2 (1-ouverture), puis Mes fiches vide (0 fiche au premier lancement)
  await ev(`bvNext()`); await wait(1500); shot('1b-accueil-partage');
  await ev(`bvSkip()`); await wait(2000); shot('2-mes-fiches');
  await ev(`go('cof')`); await wait(2000);
  await ev(`cofPick(document.getElementById('cc1-sw'))`); await wait(2000); shot('3-choix');
  await ev(`document.querySelector('#fp-pop .imp-row').click()`); await wait(5000); shot('4-importer');
  // 22/12 : l'accordeur, téléphone couché (l'appli reste debout), texte agrandi, puis l'invitation d'un ami (medi://ami/…)
  try {
    sh('adb shell input keyevent 4'); await wait(1500);
    await ev(`fpPopClose();go('tuner')`);
    sh('adb shell settings put system accelerometer_rotation 0'); sh('adb shell settings put system user_rotation 1'); await wait(3000); shot('5-accordeur-couche');
    sh('adb shell settings put system user_rotation 0'); await ev(`go('disc')`);
    sh('adb shell settings put system font_scale 1.3'); await wait(5000); shot('6-texte-agrandi');
    sh('adb shell settings put system font_scale 1.0'); await wait(3000);
    sh(`adb shell am start -a android.intent.action.VIEW -d medi://ami/zoe ${APP}`); await wait(4000); shot('7-invitation');
  } catch (e) { console.error('captures 5 à 7 :', e.message); }
  ws.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
