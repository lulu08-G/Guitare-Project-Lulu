# Avant l'AAB : note pour l'agent qui prend la suite (10/12/2026)

**Demande de Lucas (10/12)** : « on fait tous les points avant l'AAB ». Faire tout ce qui suit **avant** de fabriquer l'AAB du test sur les stores. Lucas : peu de quota, réponses courtes en français, pas d'agent ni de maquette sans nécessité (voir `CLAUDE.md`).

## D'où on part
- Le dépôt n'a **ni `package.json`, ni projet Capacitor, ni dossier `android/`** : il n'y a encore rien d'où sortir un AAB. L'appli = `index.html` assemblé par `node build.mjs` depuis `src/` (+ `sw.js`, `manifest.webmanifest`, `icons/`, `fonts/`).
- Maquette **validée** (« code la maquette ce qui manquait ») : https://claude.ai/artifact/89eAtxwjVidPnxn7PtEkVU, copie `maquettes/12-ce-qui-manquait-10-12.html` (scènes note N1-N3, rappels RP1-RP7, place PL1-PL6, son SV1-SV7, vibrations, « À trancher » : 31 questions, **le conseil de chacune est pris par défaut**).
- Règles des stores relevées : `docs/REGLES-STORES.md` (« lu » / « pas pu lire » : relire les pages non lues avant de coder, surtout Capacitor).
- Déjà codé pour le web (`src/js/39-99999996-vraie-vie.js`) : décompte dans la main, « Sentir le temps », prise gardée quand on quitte l'appli. Sons et vibrations : `39-99999995-sons-appli.js` (`son`, `vibre`, `sonMuet`).

**14/12 : faits** : 1 (enveloppe), 2 (note), 4 (place), 5 (silencieux), 6 (écouteurs), 7 (« Tape avec moi » + « Calibrer les écouteurs » dans Réglages › L'appli), 8 (vibrations natives). **15/12 : 3 (rappels) fait** (`39-99999999-zzrappels.js`, `Rappels.java`, `RappelsDemarrage.java` ; pas de défi ni de cadeau dans le texte, seulement « Deux minutes sur <ta dernière fiche> ? » ; Réglages › L’appli › Rappels). Reste : 9 (avec Google), 10 (AAB).

## Les points, dans l'ordre
1. **Enveloppe Android (Capacitor)** autour de l'appli, sans changer `src/` : `webDir` = un dossier fabriqué par le build (index.html, sw.js, manifest, icons, fonts). Garder `node build.mjs` et la version web intactes. Permissions : micro, caméra, notifications, vibration. Vérifier dans la vue web : micro / caméra, MediaRecorder, IndexedDB, bouton retour (`23-6`, `39-999996-retour.js`), écran allumé (`wakeOn`), menu Partager (`shSend`), CSP (`00-head.html`), service worker.
2. **Demande de note** : N1 (fenêtre du téléphone seule, après une réussite : fiche gardée, prise gardée ; jamais à l'ouverture ni pendant une prise ; 2 semaines d'écart au moins ; aucun message avant ni après) + N3 (ligne « Noter l'appli » dans Réglages › L'appli, qui ouvre la page du store, pas la fenêtre). **N2 interdit** (question de Médi avant la fenêtre).
3. **Rappels** (RP1-RP7) : c'est la personne qui les allume et choisit l'heure ; la fenêtre du téléphone vient juste après ce geste ; « vers 19 h » (alarme inexacte) ; un par jour ; texte = une chose à faire, jamais de reproche ; Médi se tait après 3 rappels sans suite ; après un refus, une ligne calme dans le réglage, sans relance.
4. **Place sur le téléphone** (PL1-PL6) : **Lucas (10/12) : n'afficher la place restante que s'il reste 5 minutes ou moins** (au-dessus, rien) ; « il te reste environ N minutes de vidéo », alerte avant une vidéo (jamais pendant), ne jamais perdre une prise, qualité Légère / Belle. Les prises jamais dans le cache.
5. **Silencieux** (SV) : volume du média à zéro → Médi le dit (métronome, lecture d'une prise) ; les sons d'interface se taisent.
6. **Écouteurs débranchés** : pause au lieu de partir dans le haut-parleur.
7. **« Tape avec moi »** : écouteurs sans fil détectés → proposer de taper 8 fois sur le clic, Médi recale le métronome ; ne jamais afficher de millisecondes ; conseiller le micro du téléphone.
8. **Vibrations** : passer `vibre()` par l'haptique native dans l'appli (les motifs de `SN_REC` restent la référence), aucune pendant une prise ni quand l'accordeur écoute.
9. **Comptes** (projet Supabase branché le 10/12, connexion en mode test seulement) : le retour de Google dans l'appli par lien profond (`docs/COMPTES.md`). **14/12, Lucas : à faire plus tard, en même temps que la connexion Google** (lien `com.mediguitare.app://…` déclaré dans `AndroidManifest.xml`, ajouté aux adresses de retour de Supabase, écouté par le pont `natif()`).
10. **Fabriquer l'AAB** : Lucas n'a pas de PC (navigateur + GitHub seulement) → build par GitHub Actions. **La clé de signature et les mots de passe : jamais dans le dépôt ni dans un message**, seulement en secrets GitHub posés par Lucas. Lui seul a le compte Google Play.

## Comment faire
- Tout ce qui dépend du natif passe par **un seul petit fichier pont** (`natif()` : vrai si `window.Capacitor` ; sinon l'appli web ne montre pas la fonction ou garde le comportement d'aujourd'hui). Les écrans se codent et se testent dans le web avec un faux pont ; le natif ne se teste **pas** depuis la session (ni notification, ni fenêtre de note, qui ne s'affiche que pour une appli venue du Play Store, test interne compris) : donner à Lucas une liste courte de choses à vérifier sur son téléphone.
- Visuel : suivre la maquette validée ; tout écran qui n'y est pas → demander à Lucas.
- Vérifier : `node build.mjs`, `NODE_PATH=$(npm root -g) node tests/smoke.cjs`, `node tests/audio.cjs` si le son change (**instable** : un scénario échoue parfois, relancer ; à stabiliser un jour).
- Livrer comme d'habitude (section Git de `CLAUDE.md`) + une ligne datée dans `CLAUDE.md`.

## Hors de cette note
- « Ton Médi » (validé, plan `docs/ton-medi/PLAN-CODE.md`, attend le « go » de Lucas ; ses numéros de fichiers sont à décaler, `39-99999996` est pris). À demander à Lucas : avant ou après l'AAB.
- Le reste de la liste : `docs/AVANT-SORTIE.md` (badge officiel Apple Music, page Confidentialité, tests sur vrais téléphones…).

## À retirer avant l'AAB (15/12)
- `IS_TEST` (`src/js/39-8-labo.js`) vaut vrai d'entrée dans l'appli Android (`natif()`) pour l'APK de test : le remettre à faux, et ouvrir la connexion à tous (`sbOn` sans `IS_TEST`, `src/js/39-999998-compte.js`).
- Ajouter chez Google un client Android avec l'empreinte SHA-1 de la clé du Play Store (Play Console › Intégrité de l'appli).
- Écran de consentement Google : passer « En production ».
- **À tester par Lucas (noté le 15/12)** : dans l'APK de test, Profil › réglages › Mon compte : « Continuer avec Google » (fenêtre du téléphone) et l'e-mail (code à 6 chiffres reçu). On part du principe que ça marche.
