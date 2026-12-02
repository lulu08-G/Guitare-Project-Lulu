---
name: element-medi
description: Concevoir un élément d'interface (bouton, lecteur, interrupteur, icône, petit composant) qui colle vraiment à la DA de Médi, sans rendu générique, en peu d'allers-retours. Méthode tirée du lecteur 3B (02/12/2026). À utiliser quand Lucas demande un élément « dans la DA », « avec Médi », « mignon », « stylé façon appli », ou des variantes d'un composant.
---

# Un élément à la Médi, du premier coup

Le lecteur 3B a demandé une quinzaine de versions, parce que les premières étaient génériques (tête de lecture blanche, anneau de progression, bulle de temps, interrupteur d'iPhone). Ce qui a plu à Lucas suit toujours les mêmes règles : les voici, à appliquer **dès la première maquette**. Exemple validé, à ouvrir et à copier : `exemple-lecteur-3b.html` (dans ce dossier).

## 1. La règle d'or : Médi fait le travail
Avant de dessiner, répondre par écrit à ces trois questions :
1. **Médi est-il le bouton ?** (le ▶ du lecteur = Médi avec une petite pastille ▶/⏸ ; il est couché ou attend au repos, il se lève et danse en lecture).
2. **Médi réagit-il au geste de l'utilisateur ?** (on glisse en avant : il danse vers l'avant ; en arrière : il recule).
3. **Médi porte-t-il l'état ?** (l'icône choisie est son chapeau ; on touche : il tourne sur lui-même et les icônes changent de place comme sur un manège, l'autre reste visible derrière, petite et pâle, pour qu'on comprenne qu'on peut tourner).

S'il n'y a de réponse à aucune des trois, l'élément sera générique : chercher encore. Le reste de l'interface reste sobre ; une seule chose vivante par élément, et c'est Médi.

## 2. Ce que Lucas refuse (ne pas proposer)
- Têtes de lecture blanches, anneaux de progression, bulles de temps, poignées, interrupteurs d'iPhone ou de Material, icônes de bibliothèque (Material, Feather…).
- Ce qui s'anime pour rien (les flèches de rythme restent **fixes** ; seul Médi bouge).
- Médi couché ou endormi au milieu du contenu (il attend sur le côté, à droite).
- Changer une interaction qui marchait quand il demandait seulement du visuel : **« remettre exactement comme avant »**. Toucher seulement ce qu'il a nommé.
- Dégradés, textures, plusieurs couleurs vives, emoji.

## 3. Le vocabulaire visuel qui marche
- **Fond** : surfaces `#1d1b21` / `#28252c`, formes très arrondies, rien qui déborde ; un seul accent orange `#ff8a2a` (ce qui joue, ce qui est actif) ; craie `#f6f1ea` pour les icônes ; brume `#a19ca8` pour le secondaire.
- **Le médiator comme élément de jeu** : une petite bille-médiator qui saute de colonne en colonne (arc, écrasement à l'atterrissage, petite poussière), les colonnes s'allument en orange derrière elle.
- **Icônes maison** : SVG 20×20, trait `currentColor` 1,8, bouts et coins arrondis, souvent dans un cadre arrondi (`rect x=1.5 y=3.5 w=17 h=13 rx=3.5`). Les deux icônes d'une paire ont la même construction (même cadre, même épaisseur) : par exemple le son = petites ondes, les flèches = ↓↑ dans le même cadre.
- **Mouvements** : rebond court (`cubic-bezier(.3,1.3,.5,1)`, 0,4 à 0,6 s), écrasement / étirement, décalage en cascade (`--i`) quand plusieurs éléments apparaissent ou tombent. Au repos, Médi cligne des yeux ou regarde de temps en temps, il ne tourne pas en boucle.
- **Toucher** : toute la zone se glisse au doigt et à la souris (`pointerdown` + `setPointerCapture`), ce qu'on touche suit le doigt **directement** (pas de poursuite amortie : Lucas a senti la différence) ; zones ≥ 44 px ; flèches du clavier en plus.

## 4. La façon de faire (rapide)
1. **Partir de l'exemple** : copier `exemple-lecteur-3b.html` dans le scratchpad (dessin de Médi, jetons, polices, moteur de glisser déjà prêts) plutôt que repartir de zéro. Le dessin officiel de Médi est `mediSVG` dans `src/js/01-medi.js`.
2. **Une page autonome, vraiment jouable**, publiée en artifact HTML (pas un canevas : il ne s'affiche pas sur le téléphone de Lucas). Téléphone 390 px, l'élément à sa vraie taille dans sa vraie place (ex. sous les accords d'une partie), et on peut le toucher, le glisser, le lancer.
3. **Variantes** : numérotées, chacune avec une phrase « ce que ça fait » ; 2 à 5 selon la question ; garder la version validée en tête pour comparer quand on teste des icônes.
4. **Vérifier soi-même** avant d'envoyer : Playwright à `deviceScaleFactor: 3`, captures de l'élément seul dans chaque état (repos, en cours, milieu d'une transition ~180 ms, fin), assemblées côte à côte ; rien qui se chevauche, pas de défilement horizontal, aucune erreur JS.
5. **Republier sur le même lien** (même artifact, `base_version` = dernière version) pour que Lucas garde un seul lien ; titre qui dit ce qui a changé.
6. **Réponse courte** : le lien, ce qui a changé en 2-3 phrases, la question suivante.
7. Une fois validé : coder en bêta (`fsBeta()`) dans un nouveau fichier numéroté de `src/`, avec les mêmes valeurs que la maquette, et noter le choix daté dans `CLAUDE.md` ou `docs/HISTORIQUE.md`.

## 5. Recettes (dans l'exemple)
- Glisser dans le son + Médi qui danse dans le sens du geste : `seekX` (classes `ffw` / `rew` retirées après 220 ms) et les animations `ffw` / `rew`.
- Bille-médiator qui saute : `draw` (arc `14*4*u*(1-u)`, écrasement, `land` + poussière).
- Médi qui tourne avec son chapeau : classes `.tR`, `.hc.c1/.c2`, animations `turn`, `tofront`, `toback`, `hat` ; la classe `ready` n'est posée qu'au premier toucher (pas d'animation au chargement).
- Passage son → flèches : les colonnes tombent en cascade, la boîte s'ouvre (`clip-path`), les flèches apparaissent une à une puis ne bougent plus.
