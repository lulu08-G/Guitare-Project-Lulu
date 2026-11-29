---
name: refonte-page
description: Refaire une page complète de Guitar Memory dans la direction artistique de Médi (comme la fiche, novembre 2026) - état des lieux, maquette complète, code en bêta, aperçu HTML, revue d'experts, bilan, envoi. À utiliser quand Lucas demande de refondre, revoir ou « faire au complet » un écran ou un parcours de l'app.
---

# Refondre une page de Guitar Memory

Méthode tirée de la refonte de la fiche (26 au 29/11/2026). Lucas valide le visuel avant tout code visible ; il a peu de quota : réponses courtes, en français, sans jargon.

## 0. Avant de commencer
- Relire `CLAUDE.md` (décisions de Lucas : elles priment) et `docs/VISION.md` si la page touche au produit.
- Repérer les fichiers de la page dans `src/` (un fichier par thème ; jamais `index.html` à la main).

## 1. État des lieux (sans rien modifier)
- Captures de l'existant avec Playwright, scripts et images dans le scratchpad uniquement : téléphone 390×844, PC 1200×900, avec `?beta` (`localStorage.gms_onboarded = '1'`, recharger, attendre ~1,6 s).
- Lister ce qui ne colle pas à la DA (voir §6) : textes, logos, espacements, ce qui se répète, ce qui manque.

## 2. Maquette complète (une seule proposition cohérente)
- Une page HTML publiée en artifact : des téléphones 390 px, chaque écran du parcours, **avant / après** sur le premier écran.
- Variantes (lettres A, B, C…) seulement sur les vraies questions ouvertes ; sinon une proposition et « ma reco ».
- Médi fait le lien : le texte de sa bulle est écrit pour de vrai (2 phrases max, tutoiement, jamais d'emoji).
- Finir par « ce que je te propose de garder / de retirer » et les questions à trancher.
- **Attendre le choix de Lucas.** Retours → nouvelle version au même lien (même fichier publié).

## 3. Code en bêta, sur la branche
- Tout ce qui se voit est caché derrière `?beta` (`fbOn()` / `body.beta`) tant que Lucas n'a pas dit oui pour tout le monde.
- Travail sur `claude/gallant-faraday-bmjwl3` ; pas de `main` avant le oui de Lucas sur l'aperçu.
- Nouveaux fichiers numérotés (`src/js/39-…`, `src/css/3x-…`) ; attention à l'ordre d'assemblage : une constante utilisée au démarrage doit être définie dans un fichier qui passe avant (le test sans `?beta` ne le voit pas : vérifier aussi avec `?beta`).
- Vérifier : `node build.mjs`, `NODE_PATH=$(npm root -g) node tests/smoke.cjs` (OK), `tests/audio.cjs` si le son ou un lecteur bouge, et un parcours Playwright avec `?beta` (erreurs de page = 0, captures relues).

## 4. Aperçu HTML « tiré de l'existant »
- Copie de `index.html` dans le scratchpad avec, au début du `<head>`, `localStorage gms_beta = true` et `gms_onboarded = true`, un `<title>` parlant, et un petit script au `load` qui ouvre directement la page refaite.
- Publier en artifact, donner le lien ; les retours se font dessus, on republie au même lien.

## 5. Revue d'experts, puis bilan
- Lancer en parallèle (en arrière-plan, LECTURE SEULE) l'agent `design-ergo` (cohérence, espacements, lisibilité, ergonomie, PC) et l'agent `motion` (animations, fluidité, place de Médi). Brief : où voir la page (commandes Playwright ci-dessus), ce que Lucas a déjà validé (ne pas le remettre en cause), rapport court en points « [priorité] constat → correction », 3 corrections les plus rentables.
- Fusionner en **un bilan numéroté** (artifact) par thèmes, avec « ma reco : l'ordre de travail ». Lucas choisit les numéros (ou « tout »).
- Appliquer sur la branche, aperçu, retours, puis **envoi en bêta** sur `main` + `claude/relaxed-hawking-5olqsb` (`git merge-base --is-ancestor origin/main HEAD` avant de pousser).

## 6. La DA à respecter (acquis de la fiche)
- **Couleurs** : nuit `#121014`, surfaces `#1d1b21` / `#28252c` / `#36323b`, craie `#f6f1ea`, brume `#a19ca8`, orange `#ff8a2a`, bulle de Médi `#2e1f12` / `#ffe2c6`. Jetons CSS, pas de couleur en dur hors dessins de Médi.
- **Typo** : titres, accords, chiffres en Bricolage Grotesque (`--display`) ; texte en Inter. Pas de texte sous 12 px ; sous-titres 13 px `#b8b3bf`.
- **Espacements** : 24 px entre blocs, 12 px entre un titre et son contenu.
- **Boutons d'action** : pilules craie de 44 px, **icône = Médi + une seule chose** (Garder = Médi et son carnet `FT_KEEP`, Enregistrer = Médi qui filme `FT_REC`, Chercher = un œil-loupe `FT_LOUPE`, rythme = médiator couché `FP_RECM`, jouer = Médi couché ▶ `FB_PLAYO`). Un nouveau bouton entre dans cette famille.
- **Médi** : une fois par écran (pas de 2e Médi vivant si une bulle ou une notif en montre déjà un).
- **Notifs** : `toast(msg, err, undo)` = la bulle de Médi, tout en bas ; « Annuler » plutôt qu'une confirmation.
- **Infobulles** : `fpPopOpen` (sortent du bouton, croix en haut à droite, l'écran ne défile pas dessous) ; grandes bulles plein écran comme celle des tutos (`#ft`).
- **Animations** : rien ne tourne en boucle au repos ; un seul geste d'appel à la fois (`39-9957-gestes.js`, classe `.gw`) ; deux courbes (sortie douce `.2,.9,.3,1`, rebond `.3,1.3,.5,1`), durées 150 / 250 / 400 ms ; ce qui suit la musique est calé sur l'horloge du son ; `prefers-reduced-motion` respecté.
- **Statique d'abord** : une page se lit comme le PDF ; ce qui s'allume en jouant n'apparaît qu'en mode « En rythme ».
- Interface en français avec accents ; jamais de capture ni de script de test committés.

## 7. Après validation
- Noter dans `CLAUDE.md` ce qui a été tranché (court, avec les liens des maquettes) ; commits en anglais terminés par les lignes d'attribution de la session.
