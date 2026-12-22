// assemble la maquette : dessins de l'appli (src/) + nouveaux dessins + écrans → un seul fichier
import fs from 'fs';
const R=new URL('../../',import.meta.url).pathname, H=new URL('.',import.meta.url).pathname, rd=f=>fs.readFileSync(f,'utf8');
const L=rd(R+'src/js/39-9972-medi-perso.js').split('\n');
let kit=L.slice(5,89).join('\n');
const f0=kit.indexOf('function mpSVG'), a=kit.indexOf('  let fill = c, defs', f0);
const end=kit.indexOf('\n}\n', a);
kit=kit.slice(0,a)+'  return {back, O, A, H, mot, ink, libre: st.out === "sangle" ? !MP_PLUS.out.sangle : !!MP_PLUS.libre[st.out]};'+kit.slice(end);
kit=kit.replace('function mpSVG','var mpSVG = function').replace(/\n\}\n\/\/ O est/,'\n};\n// O est');
const des=rd(R+'src/js/39-99999997-tm-dessins.js');
const b64=f=>fs.readFileSync(R+'fonts/'+f).toString('base64');
const fonts=`@font-face{font-family:'Bricolage Grotesque';font-weight:600 800;src:url(data:font/woff2;base64,${b64('bricolage-latin.woff2')}) format('woff2')}@font-face{font-family:'Inter';font-weight:400 800;src:url(data:font/woff2;base64,${b64('inter-latin.woff2')}) format('woff2')}`;
const cap=fs.existsSync(H+'captures.json')?rd(H+'captures.json'):'{}';
const js=['art.js','pieces.js','humeurs.js','lunettes.js','mondes.js','mondes2.js','cadeaux-art.js','legendes.js','catalogue.js','scene.js','debuts.js','choix.js','persos.js','packs.js','defis.js','tournee.js','vitrine.js','salle.js','dans-app.js','bienvenue.js','profil.js','app.js'].filter(f=>fs.existsSync(H+f)).map(f=>`<script>\n${rd(H+f)}\n</script>`).join('\n');
const html=`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Médi, ses mondes</title>
<meta name="claude:search" content="Maquette jouable pour téléphone : choisir et habiller son Médi, un petit médiator de guitare à deux yeux. Un livre coupé en trois pour composer son premier Médi, trois coffres de bienvenue, un profil dont toute la page prend les couleurs du décor choisi, avec les fiches épinglées en premier, un flight-case pour l'habiller, six défis à neuf paliers qui débloquent décors, auras et légendes. Style dessin animé sombre, un accent orange ; éditeur d'avatar, garde-robe, boutique de cosmétiques.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="dark"><meta name="theme-color" content="#121014">
<style>${fonts}\n${rd(H+'style.css')}</style></head><body>
<div id="tel"><div id="app"></div></div>
<script>const IS_TEST = true;\n${kit}\n${des}\nconst CAPT = ${cap};</script>
${js}
</body></html>`;
fs.writeFileSync(R+'maquettes/2026-12-22-medi-mondes.html',html); console.log((html.length/1024|0)+' Ko');
