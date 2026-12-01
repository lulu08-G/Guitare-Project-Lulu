# Guitar Memory Sheets — règles du projet (version réduite, 30/11/2026)

Lucas (français, peu de quota) : **réponses courtes en français**, pas de maquette ni d'agent sans nécessité. Le détail de toutes les décisions passées (avec dates, liens des maquettes, noms de fonctions) est dans **`docs/HISTORIQUE.md`** : y chercher avec `grep` au besoin, ne pas tout lire. Vision produit : `docs/VISION.md` ; direction (25/11) : https://claude.ai/artifact/JeK2zfTbavRxqmwMu4iM78 (outil Claude Docs).

## Le produit
- « L'app pour kiffer son apprentissage de la guitare en autodidacte : retenir facilement les morceaux appris sur le tas, et passer les murs qui séparent le débutant de celui qui sait jouer. » Cible : le guitariste **« au mur »** (connaît G C D Em et le feu de camp, ne progresse plus), pas le débutant total.
- Le cœur : **le carnet** (mes fiches, avec MA prise audio / vidéo) ; puis les tutos, l'accordeur, les murs (S'entraîner). La prise audio fait foi pour le rythme ; les flèches sont un bonus.
- Pas de paroles automatiques ni de base de morceaux hébergée (droits d'auteur). **Jamais de faux utilisateurs ni de faux chiffres.** Communauté, versions des autres, compteurs = comptes + serveur, en fin de projet. Monétisation : à la toute fin.

## Comment on travaille avec Lucas
- **Lucas valide le visuel (maquette) avant tout code visible.** Maquettes = Artifacts HTML, téléphone 390 px, plusieurs variantes quand le choix n'est pas évident.
- **Bêta** : tout le travail récent est caché derrière `?beta` (`fsBeta()`, classe `beta` sur `<body>`). Ce qui est derrière `?beta` part sur `main` dès que c'est vérifié, **sans redemander** (pour qu'il teste sur son téléphone, Android + Chrome). **Ce qui se voit sans `?beta` demande son oui.**
- Une demande de nouveauté hors sujet : la noter (dans `docs/HISTORIQUE.md`, section du jour) et laisser Lucas trancher.
- Après chaque livraison qui change une décision ou un fonctionnement durable : **une ligne datée** ici (section « État actuel ») ou dans `docs/HISTORIQUE.md`. Garder ce fichier court.
- **Retours vocaux** : Lucas envoie ses remarques par le micro de débug de l'appli (issues GitHub `retour`) ; un agent passe quand il touche « Faire passer » (étiquette `maintenant` → `.github/workflows/retours.yml`, Opus effort élevé). Brief de cet agent : **`docs/AGENT-RETOURS.md`**.

## Direction artistique (Médi)
- Médi = la mascotte, un médiator penché de 14° avec deux yeux (`mediSVG(humeur, {size, anim})`, `mediBulle`, `src/js/01-medi.js`). Une fois par écran, bulle de deux phrases max, tutoiement, **jamais d'emoji**. Les notifications de l'appli = la bulle de Médi (`toast(msg, err, undo)`). La bande : Boum (batterie, lavande), Basile (basse, menthe).
- Couleurs : nuit `#121014`, surfaces `#1d1b21` / `#28252c`, craie `#f6f1ea`, brume `#a19ca8`, **un seul accent orange `#ff8a2a`**, bulle de Médi `#2e1f12` / `#ffe2c6`. Titres, accords, chiffres en Bricolage Grotesque (`--display`), texte en Inter. Utiliser les jetons CSS, pas de couleur en dur. Pas de dégradés décoratifs ni de textures.
- Boutons : la famille « Médi + une seule chose » (Garder, Enregistrer, Chercher…), petits gestes de temps en temps, jamais en boucle au repos. Zones de toucher ≥ 44 px. Interface en français avec accents.

## Le code
- **Source de vérité : `src/`** (`src/html/`, `src/css/`, `src/js/`, un fichier par thème, numérotés dans l'ordre d'assemblage). `node build.mjs` assemble `index.html` (un seul fichier, hors ligne) ; **ne jamais modifier `index.html` à la main** ; `node build.mjs --check` vérifie qu'il est à jour (en cas de conflit de fusion sur `index.html` : relancer `node build.mjs`).
- Les fichiers récents (`39-9…`) **enveloppent** des fonctions plus anciennes en les réassignant (`go`, `renderPlus`, `renderDisc`, `viewSheet`, `fpPerso`…) : chercher toutes les définitions avant de modifier.
- Carte de l'appli (où est quoi) : section « La carte de l'appli » de `docs/AGENT-RETOURS.md`.
- `src/js/99-samples-guitare.js` : ~570 Ko de base64 : ne jamais l'afficher (`grep -n … | cut -c1-200`).
- Données : IndexedDB `gms_v2` (`sheets`, `media`, `meta`, via `DB`) + préférences localStorage (`LS`, clés `gms_…`). Attention aux noms de classes globaux (ex. `pf-…` = PDF ; le Profil utilise `prf-…`).
- `?admin` : Admin et « En rodage » ; `a supprimer/` : fichiers obsolètes, ne pas toucher.
- App installable : `manifest.webmanifest`, `sw.js`, `icons/`.

## Vérifier avant de livrer
- `node build.mjs`, puis `NODE_PATH=$(npm root -g) node tests/smoke.cjs` (doit afficher « OK »). Si le son ou un lecteur change : `node tests/audio.cjs` (« OK » ; `--maj` après un changement de son voulu).
- Changement visuel : captures téléphone 390 px (+ PC 1200 px si utile) avec des scripts dans le scratchpad, pas de défilement horizontal. **Jamais de captures ni de scripts de test committés** (seuls `build.mjs` et `tests/`).
- Ne jamais mettre de clé, mot de passe ou adresse e-mail dans un fichier, un commit ou un message.

## Git
- Commits en anglais. Livrer : commit, `git fetch origin main && git merge --no-edit origin/main`, `node build.mjs --check`, puis pousser sur **`main`** et **`claude/relaxed-hawking-5olqsb`** (+ la branche de la session). Jamais de force-push ni de réécriture d'historique sur `main` (revenir en arrière = `git revert`). Sauvegarde d'avant la refonte : branche `sauvegarde/avant-refonte-2026-11-18`.

## L'équipe (sous-agents `.claude/agents/`)
`dev`, `design-ergo`, `musicien` actifs ; `testeur`, `marketing`, `motion` en réserve (sur demande de Lucas). Briefs courts, rapports courts. Skill `refonte-page` : méthode pour refaire un écran complet (brouillon).

## État actuel (30/11/2026) — détails dans `docs/HISTORIQUE.md`
- **Navigation (bêta)** : Découvrir (planète) · Fiches (F4) · pilule Créer · S'entraîner (métronome) · **Profil** (remplace Moi ; réglages derrière la roue).
- **Fiche (bêta)** : statique comme le PDF (accords en doigtés, rythme en blocs à barres neutres, arpège en six lignes), ▶ = Médi couché qui se relève et danse ; « En rythme » = Médi qui saute sur les cordes (`saute`) / arpège « sur l'accord » (cordes 6 à 1) ; « Simplifier » ; groupes ; prises du rythme + Mes prises + enregistreur (Médi compte) + Rogner + tutos (YouTube réel, TikTok / Instagram simulés). Fichiers `39-96`, `39-99`, `39-995x`.
- **Créer (bêta)** : `39-9958`, `39-9959` (Créer mon accord, arpège note par note). Reste : version PC ; « rythme pas centré » à préciser avec Lucas.
- **Découvrir / Profil / Médi perso / défis (bêta)** : `39-9971` à `39-9974` ; morceaux, liste déroulante des titres, 200 morceaux, 44 fiches de l'équipe, pochettes Apple : `39-9975`, `25-5`, `25-6`. Profil : un toucher sur une prise la lit sur place.
- **PDF** (pour tout le monde) : `36-print.js`, fenêtre menée par Médi, un seul format, couleurs app / noir et blanc, taille compacte / grande.
- **Labo** (S'entraîner, bêta) : tests en cours (le son de tes prises, Médi chante…).
- **S'entraîner, refonte (bêta, 30/11)** : `39-9977-entrainer-beta.js` + `42-entrainer.css`, vue `ent` (l'onglet S'entraîner y mène en bêta). Accueil B (Médi + 3 cartes vivantes) https://claude.ai/artifact/YbXYjkdhM92WiKYsyjkS8c, pièces https://claude.ai/artifact/EwD1pyZjrvkxxkkFqq2t93 : métronome (cadran, « Mes rythmes / Tous », « Mes suites / Toutes », anneau + Médi qui saute en jeu), mini-jeux (défi du jour + 3 jeux, niveaux), Les déclics (chemin des murs, Reprendre). Son, jeux et déclics = ceux de Répét' (`rpRender` dévié sur `ent`), Médi seul : bande et tournée mises de côté. Choix pris par défaut (Lucas a dit « envoie ») : cadran, anneau, 3 jeux, chemin, nom « Les déclics ».
- **01/12, maquettes en attente des choix de Lucas** (rien de codé sauf « sans capo » partout, pour tout le monde, et la pochette sérieuse de Cabrel) : direction « carnet d'abord + partager vers les réseaux », ~~Scroll de covers YouTube~~ (**abandonné par Lucas le 01/12 : « trop bizarre dans une app comme ça »** ; les tutos restent dans les fiches), accordeur + métronome en outils en haut, murs dans le Profil, **Médi dans chaque fiche** ouvre un mini-cours (doigts qui restent, barré…), mini-jeux dans les défis du jour. Maquettes : fiche en lecture / Modifier, Mes fiches à pochettes, Médi mini-cours, 6 lecteurs, Scroll, Partager https://claude.ai/artifact/28ja71dhNDa4dCWJng3CWq ; Découvrir avec versions (Médi « Officiel » au même niveau, mode `?test` d'utilisateurs fictifs jamais visibles hors test) https://claude.ai/artifact/MNvuyWZrje5GHJjRxqisVQ ; P3 en 6 variantes + métronome platine M1-M3 https://claude.ai/artifact/76TBY4i4DNjHayUMXrQpxv ; étiquettes fiche/partie + capo visible C1-C3 https://claude.ai/artifact/DvFqqQHkUhVbEdmCrX8gYc. Pochettes : ne jamais flouter ni écrire dessus (règles des plateformes). Agent des retours : bloqué tant que le secret `CLAUDE_CODE_OAUTH_TOKEN` n'est pas ajouté (Lucas sans PC) ; note n°2 (pochettes dans Mes fiches) en attente.
- **Labo · Créer une fiche (bêta, 01/12)** : `39-9978-labo-creer.js` + `43-labo-creer.css`. Copie de test du vrai Créer (même éditeur, `draft._lab`), gardée à part (`gms_labfiche`, jamais dans les fiches). 02/12 (après test de Lucas) : plus de zones en bas des parties ; dans la copie SEULEMENT (`39-9979-creer-gestes.js`, `44-creer-gestes.css`, garde `draft._lab`) : toucher un accord → rangée de gestes (hammer, pull, glissé, tiré, vibrato), un geste agrandit l'infobulle avec le manche de l'accord (départ puis arrivée, quand) → `ch.emb` ; « Saisir à la main » = bouton à droite de « Enregistre ton rythme » ; son éditeur sans onglet Arpège ni rythmes tout faits, en 3 étapes visuelles. **Le vrai Créer n'est jamais touché (règle de Lucas).** Accès : S'entraîner (bêta) → « Le labo de tests ».
- **Micro de débug (bêta)** : `39-9976-debug-micro.js` (voir « Retours vocaux » plus haut).
- **À faire / ouvert** : les embellissements (effets, glissés) ; relier la fiche aux murs ; accords simplifiés ; Tennessee Whiskey en fiche test ; la vraie appli Android (Capacitor) ; relais YouTube sans clé ; repasser l'ergonome, le testeur et le motion designer sur toute l'appli quand le gros sera fait ; vérification avant les stores (marque, licences des sons).
