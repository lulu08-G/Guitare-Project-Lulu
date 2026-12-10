# Carte du code actuel : personnalisation de Médi (état du dépôt au 10/12/2026)

Tout est dans `src/` (JS `src/js/`, CSS `src/css/`). Lignes = fichier source, pas `index.html`.
Chargement : tout est en script global unique (pas de modules). Les fichiers plus récents réassignent des fonctions (`mpEdOpen = function…`) : l'ordre numérique fait foi.

## 1. Fichiers concernés
| Fichier | Rôle |
|---|---|
| `js/01-medi.js` (38 l.) | Médi standard `mediSVG(expr,{size,anim,label})`, `mediBulle`, `MEDI_BODY`. **Pas** le Médi perso. Animation « poke » au toucher (`svg.medi`). |
| `js/39-9972-medi-perso.js` (212 l.) | Le Médi perso : `mpSVG`, catalogues de pièces, 16 Médis de départ, choix (carrousel C2), éditeur, `dpOpen/dpClose`. |
| `js/39-9973-defis.js` (90 l.) | Défis `DF`, compteurs, jours d'affilée, aura, `dfBadge`, `dfOpen` (Mes défis), `dfWear`, `dfInit`. |
| `js/39-9986-defi-fete.js` (40 l.) | `dfCheck` : fête d'un défi réussi (B1b). Seule définition de `dfCheck`. |
| `js/39-9974-decouvrir-profil.js` (154 l.) | Profil `pfRender`, réglages `pfSettings`, `mpAvatar` appelé ici, pochettes `dsPoch`, accueil Découvrir, enveloppes `renderPlus` / `renderDisc` / `onbEnd`. |
| `js/39-9999993-coffre-c1.js` | Cadeau du jour (`cc1Gift*`, lignes 66-111) dans l'éditeur ; le reste du fichier = Mon coffre. |
| `js/39-9999994-choix-0812.js` (l.58-88) | S1 : essai d'une couleur spéciale (réassigne `mpLock`, `mpEdRender`, `mpEdOpen`, `mpEdSave`). |
| `js/39-999998-compte.js` | Comptes Supabase ; après connexion depuis l'accueil (`from==='onb'`) ouvre `mpPickOpen()` (l.56) ; `mpAvatar(mpMe(),32)` dans les réglages (l.137). |
| `js/39-5-premier-lancement.js` | `onbShow/onbRender/onbEnd` : écran d'accueil (Médi standard `mediSVG('clin',150)`, pas le perso). |
| `js/39-99999993-par-envie.js` (l.55-70) | `gpPoch` : pochettes des thèmes = `mpSVG` d'un Médi habillé fixe (`GP_MED`). |
| `js/39-9985-decouvrir-versions.js` (l.17, 48-49) | Versions des guitaristes : `DVV_MEDI` / `MP_PRE[...]` + `mpAvatar`. |
| `js/39-999997-avant-sortie.js` (l.5) | Enveloppe `dpOpen` (efface la bulle de Médi). |
| `js/23-6-retour-actualiser.js` (l.29), `39-999996-retour.js` (l.38) | Retour téléphone ferme `.dp-ov:not(.off)` / `.dp-ov .dp-in` via `dpClose`. |
| `js/39-9999994-choix-0812.js` l.105 | `NAVX.unshift(['#df-win', …])` : retour ferme la fête. |
| CSS : `css/39-medi-defis.css` (198 l.), `51-defi-fete.css`, `79-premiere-ouverture.css` (carrousel), `82-coffre-c1.css` (cadeau), `83-choix-0812.css` (essai S1), `31-perso-beta.css` (263 l., Profil/Découvrir `pf-`, `ds-`), `34-labo-medi.css`, `40-morceaux.css`, `50-decouvrir-versions.css`, `53-bandeau-profil.css`, `56-epinglees.css` (Épinglées du profil), `69-fiches-haut.css`. |

## 2. Fonctions (nom, fichier:ligne, rôle, enveloppes)
**Dessin / données** (`39-9972`)
- `mpSVG(st, size, o={style, anim})` :18-83. Rend le SVG (viewBox -40 -80 290 330, hauteur = size*1.12). Lit `st.{col,col2,mot,eye,hat,out,acc,mat,aura}`. Ordre d'empilement : aura → `<g rotate(-14)>` { dos (cape, guitare `guit`) → extra néon → corps → clip{ motif ou étoiles de nuit, tenue (sauf sangle) } → sangle → yeux (cachés si `acc==='sol'`) → accessoire → chapeau }. `o.anim` n'anime que l'aura (`au-pulse`, `au-spin`, `au-tw`). Chaque appel incrémente `MP_UID` (ids `mp0…`, `g/f/a` + id pour dégradés/filtres) : OK pour plusieurs SVG dans la page.
- Constantes : `MP_COLS` :6, `MP_INK`, `mpDark` :8 (3 couleurs sombres : `#3a3640 #8a4fd6 #3fa36b` → contour clair), `MP_MOT` :9, `MP_EYES` :10, `MP_HATS` :11, `MP_OUTS` :12, `MP_ACCS` :13, `MP_CATS` :14 (ordre des onglets), `MP_BODY` :15, `mpStar` :16, `MP_PRE` :87-104 (16 Médis de départ), `MP_MATS` :106, `MP_LOOK` / `MP_LOOK2` :155-156 (surnoms), `MP_SAY` :185 (bulles de l'éditeur).
- `mpGet()` :107 = `LS.get('gms_medi', null)`. `mpMe(o)` :108 = Médi enregistré (ou `MP_PRE[3]` par défaut) + `aura: dfAura()` + surcharge `o`. `mpAvatar(st, s)` :110 = rond `.mp-av` (jamais animé, `translateY(-4%)`). `mpName(s)` :157.
- Une pièce = `[nom, valeur, verrou?]`. Le 3e élément (texte) rend la pièce « à gagner » ; le texte est décoratif, la vraie règle est dans `DF[].rw`.

**Choix du Médi (C2)** : `mpPickOpen(then)` :129 (3 Médis `MP_PRE[0,3,7]`, bulle « Choisis ton Médi », `_onClose` enregistre le Médi sélectionné si aucun), `mpTurn` :158, `mpHop` :159, `mpPkRender` :160, `mpRoll` :171 (« D'autres »), `mpTake(dress)` :177. Appelants : `pfRender` (74 :66, si pas de Médi), `onbEnd` enveloppé (74 :149, 400 ms après), `compte.js:56`.
**Éditeur** : `mpEdOpen` :186 (`MP.st = {mat:'', …mpGet()}`), `mpEdRender` :195 (onglets, grilles, couleurs, cadenas `.mp-lk`), `mpOwns` :194 (= `dfOwns`), `mpLock(v)` :210, `mpDice` :211, `mpEdSave` :212 (enregistre `MP.st` sans `aura`, ferme, toast, `renderPlus()` si vue plus). État d'édition global : `MP = {picks, sel, st, tab}` :128.
**Enveloppes de l'éditeur** (ordre) : `mpEdOpen` ← `cc1Init` (`39-9999993`:102, ajoute le cadeau sous `.mp-say`) ← `39-9999994`:84 (`S1.try=null`). `mpEdRender` ← `39-9999994`:69 (étiquette « Essai », barre Enlever / Voir le défi). `mpEdSave` ← `39-9999994`:85. `mpLock` est **remplacée** (affectation directe, :63) : l'original :210 n'est plus appelé sauf par le repli `!mat`.
**dpOpen(id, html, cls)** :113 / **dpClose(o)** :121 : feuille plein écran `.dp-ov > .dp-in > .dp-b` (+ croix `.dp-x`) ; classe `dp-lock` sur body ; `o._onClose`. `dpOpen` enveloppée par `39-999997`:5. Utilisée aussi par Découvrir, fiches, morceaux, shorts.
**Défis** (`39-9973`) : `dfToday` :34, `dfSt/dfSave` :17-18, `dfStreak` (jours d'affilée jusqu'à aujourd'hui, tolère hier), `dfAura` (≥3 j → 1, ≥7 → 2, ≥30 → 3), `dfFromCat`, `dfVal(k)`, `dfTier(d)` (0-3, `wait` → 0), `dfRewardOf(v)`, `dfOwns(v)` (vrai pour toute valeur sans défi), `dfInc(k)`, `dfDay()`, `dfBadge(d,s,tier)`, `dfTop(n)`, `dfOpen()` (Mes défis), `dfWear(piece)`, IIFE `dfInit` (:83-90).
**Fête** : `dfCheck()` (`39-9986`:7-40).
**Profil** (`39-9974`) : `pfGet` :64, `pfRender` :65, `pfStats` :88, `pfSettings` :136, `pfEdit`, `pfPin`, `pfBind`. `renderPlus` enveloppée :145 (`PF.raw` laisse passer l'ancien rendu des réglages). `fpPerso` et `fpTrimSave` enveloppées (prises).
**Cadeau du jour** (`39-9999993`:66-111) : `cc1Today`, `cc1GiftPool(st, given)`, `cc1GiftToday`, `cc1GiftHTML(G, open)`, `cc1GiftOpen`.

## 3. Modèle de données actuel (localStorage via `LS`, rien dans IndexedDB)
- **`gms_medi`** : `{col:'#hex', col2:'#hex', mot:''|ray|pois|demi|ecl|chev, eye:cl|ri|clin|ro|pl|et, hat:'', out:'', acc:'', mat:''|or|holo|neon|nuit}`. `aura` jamais stocké (retiré avant save, recalculé par `mpMe`). `mat` est ajouté à l'édition (`mpEdOpen`) ; les Médis de départ n'ont pas `mat`. Absent = pas encore choisi (`mpGet()` null) : déclenche `mpPickOpen`.
- **`gms_df`** : `{days:[“YYYY-MM-DD”…max 120], best:int, aime:int(inutilisé), acc:int, seen:{<k>:tier}|null}`. `seen.jours` initialisé à la 1re ouverture ; `seen[k]` = dernier niveau fêté. Hors-modèle : `DF._sync` (mémoire seulement).
- **`gms_gift`** : `{day:'YYYY-M-D' (sans zéro), id:'cat:valeur', taken:bool, given:['cat:valeur'…]}`. Catégories tirées : `hat`, `out`, `acc` seulement, pièces sans verrou et ni portées ni déjà données ; vide quand tout est donné.
- **`gms_prof`** : `{n:'', bio:'', pins:[id | 'm:<fiche>:<prise>' ≤4]}` (nom non modifiable en UI, viendra du compte).
- **`gms_likes`** : `['cat:<titre>'…]` (J'aime de Découvrir), alimente le défi `aime`. `gms_last`, `gms_onboarded`, `gms_session`, `gms_sb_*` : voisins.
- **Pas sauvegardé** : `backupAll()` (`37-json-export-import.js:52`) n'exporte que fiches + média ; `gms_medi`, `gms_df`, `gms_gift`, `gms_prof` ne sont ni sauvegardés ni synchronisés (comptes : pas encore de synchro).

## 4. Pièces et couleurs existantes (identifiants)
- **Couleurs (12)** : Orange `#ff8a2a`, Lavande `#b9a7ff`, Menthe `#7fe0c0`, Ciel `#8fc8ff`, Pêche `#ffb877`, Craie `#f6f1ea`, Tomate `#ff5a4e`, Citron `#ffd84a`, Rose `#ff8fc4`, Sapin `#3fa36b`, Prune `#8a4fd6`, Charbon `#3a3640`. Les valeurs hex sont l'identifiant (pas de clé courte).
- **Couleurs spéciales `mat`** : `or` Doré, `holo` Holographique, `neon` Néon, `nuit` Nuit étoilée. Gagnées : `or` = Fiches créées niv.3 (50), `neon` = Prises niv.3 (50), `holo` = « Tes fiches dans des carnets » niv.3 (`wait`, comptes), `nuit` = Amis niv.3 (`wait`). Essayables (S1) sans les posséder.
- **Motifs `mot`** : `''` Uni, `ray` Rayures, `pois`, `demi` Moitié, `ecl` Éclair, `chev` Chevrons (+ `col2` une des 12 couleurs, défaut `#121014`).
- **Yeux `eye`** : `cl` Classiques, `ri` Rieurs, `clin` Clin d'œil, `ro` Ronds, `pl` Plissés, `et` Étoiles (gagné : Amis ? non, « Fiches ajoutées » niv.3 = 25, clé `et`).
- **Chapeaux `hat`** : bonnet, casq, cowboy, beret, hdf, bob, band, audio, **cour** (Couronne : « gard » niv.2 = 100, `wait`), **flamme** (Couronne de flammes : jours niv.2 = 7).
- **Tenues `out`** : ech, noeud, crav, sangle, haw, col, **cape** (fiches niv.2 = 10).
- **Accessoires `acc`** : pipe, sol, ronde, moust, fleur, badge, micro, harmo, **guit** (prises niv.2 = 10).
- **Aura 0-3** : calculée sur les jours d'affilée (étincelles / halo / anneau), pas une pièce.
- Le texte de 3e position dans `MP_HATS`/`MP_OUTS`/`MP_ACCS` (« 7 jours d'affilée »…) est informatif ; `dfOwns(v)` lit `DF[].rw`. `cour`/`holo`/`nuit` restent donc verrouillées tant que les comptes n'existent pas.

## 5. Défis : détection et fête
- `DF` (8 défis × 3 niveaux, `t:[a,b,c]`, `rw:[niv1,niv2,niv3]` = `[nom, valeur]|null`) : `jours` [3,7,30], `fiches` [1,10,50], `prises` [1,10,50], `ajout` [1,5,25], `aime` [1,10,50], `acc` [1,10,50], `gard` (wait) [10,100,1000], `amis` (wait) [1,5,20].
- Valeurs **recalculées à chaque fois** depuis l'état (pas d'événement) : fiches non issues du catalogue (`dfFromCat`), prises = `s.media` + `p.rec` + `p.recAlt`, ajouts = fiches du catalogue, aime = `gms_likes`, jours = max(série, `best`). Seul vrai compteur d'événement : `acc` via `tnDing(fin)` enveloppée (`dfInc('acc')` quand l'accordage final est fêté). `aime` de `gms_df` est mort.
- Détection : IIFE `dfInit` enveloppe `go` → 700 ms après chaque navigation `dfCheck()`. `dfCheck` : sort si `!mpGet()` ou si un `.dp-ov` est ouvert ; à la 1re passe (`DF._sync`) aligne `seen` sur l'état courant sauf `jours` ; prend le premier défi dont le niveau > `seen` ; marque vu ; ouvre `#df-win` (`dp-ov mp-full dff-ov`) : badge qui tombe, rayons, étoiles, compteur, Médi `mpSVG(mpMe(piece),70)` avec la pièce gagnée, bulle, boutons « Le mettre » (`dfWear(piece)`) + « Plus tard » si pièce, sinon « Super ! » + « Voir tous mes défis ». La pièce est déduite de la valeur : `or|neon|holo|nuit` → `mat`, `et` → `eye`, sinon chapeau / tenue / accessoire par recherche dans les listes (**même logique dupliquée 3 fois** : `dfOpen`:71, `dfCheck`:23 ; ajouter une catégorie, ex. « décor », oblige à toucher les deux).
- `dfDay()` marque le jour à chaque chargement (ouvrir l'appli suffit).
- Mes défis : `dfOpen` (`#df-ov`) : série, semaine LMMJVSD, 8 lignes avec badge + barre + aperçu `mpAvatar` de la pièce suivante.

## 6. Où Médi perso s'affiche aujourd'hui (chaque appel)
1. Profil, grande tête animée (aura) `pfRender` → `mpSVG(me,104,{anim:1})` dans `.pf-medi` (clic = `mpEdOpen`) ; teinte `--tint` = `me.col` (or si `mat`). 74 :73.
2. Réglages du profil : ligne « Mon Médi / L'habiller » `mpAvatar(mpMe(),44)` (74 :138).
3. Réglages, bloc compte : `mpAvatar(mpMe(),32)` (compte.js:137).
4. Éditeur `mpEdRender` : scène 150 px animée + grille 52 px par pièce (`mpSVG(s,52)`) (72 :197, :205) ; `mpDice`.
5. Choix : carrousel `mpPkRender` `mpSVG(p,150)` (72 :162).
6. Mes défis `dfOpen` : `mpAvatar(prev,40)`. Fête `dfCheck` : `mpSVG(...,70)`.
7. Découvrir versions : `dvvAv` → `mpAvatar(DVV_MEDI | mpMe() | who.st, s)` ; guitaristes d'exemple = `MP_PRE[p % 16]` (mode `?beta&test`).
8. Pochettes des thèmes « Par envie » : `gpPoch` → `mpSVG(st,54)` incrusté en `x=22 y=32` (Médis fixes `GP_MED`, pas ton Médi).
9. Cadeau du jour : dans l'éditeur seulement (sous la bulle).
10. **N'utilisent PAS le Médi perso** (ils utilisent `mediSVG`, Médi standard) : accueil / bulles / barre / Coffre / métronome / mini-cours / Partager. Avatars du carnet : `dsPoch` dessine un Médi simplifié (pochette sans tête perso).
Donc aujourd'hui « ton Médi » n'est nulle part dans les bulles ni le lecteur : seulement Profil, éditeur, défis, avatars de versions.

## 7. Classes CSS (préfixes) et fichiers
- `dp-` (feuille plein écran, `dp-lock` sur body) : `39-medi-defis.css` :18-29 ; `.mp-full .dp-b` :57. Retour système gère `.dp-ov` (`23-6`, `39-999996`).
- `mp-` : `mp-av` (rond), `mp-stage`, `mp-tabs`, `mp-opts`, `mp-grid`, `mp-o` (+ `.lk` verrou `mp-lk`), `mp-cols`, `mp-sw` (+ `.sm`), `mp-sub`, `mp-say`, `mp-row`, `mp-foot`, `mp-btn` (`dk` / `or`), `mp-link`, `mp-pk` : `39-medi-defis.css` ; carrousel `mp-car`, `mp-it`, `mp-name`, `mp-cdots` : `79-premiere-ouverture.css`. **`mp-btn` est aussi redéfini par `40-morceaux.css`, `69-fiches-haut.css`, `83-choix-0812.css`** (ajouts / surcharges, vérifier la cascade).
- `df-` (Mes défis : `df-p`, `df-strk`, `df-wk`, `df-list`, `df-r`, `df-bar`, `df-b` badge) : `39-medi-defis.css`. `dff-` (fête : stage, rayons, anneaux, pips, odomètre, boutons) : `51-defi-fete.css`. `au-pulse/au-spin/au-tw` (aura) : `39-medi-defis.css`.
- `cc1-gift` (cadeau, `.open`, `.box .bx .rib .lid .tx`) : `82-coffre-c1.css`, mélangé à `cc1-` du coffre (`cc1-day/flt/row...`). `s1-tag`, `s1-bar` (essai couleur) : `83-choix-0812.css`.
- `pf-` (Profil : cover, ch, medi, id, nm, bio, st, bdg, chips, chip, tabs, grid, pin4, gear, setb, in, empty) et `ds-` (Découvrir) : surtout `31-perso-beta.css` + `53-bandeau-profil.css` + `56-epinglees.css`. `prf-song`.
- Variables : `--tint` (profil), `--rose` (cœur seulement). Animations `hop` (classe ajoutée à `.mp-stage` / `.mp-it.c`).

## 8. Tests
`tests/smoke.cjs` (seul test touchant ces écrans) : charge `index.html` neuf (téléphone 390 + PC 1200), `go()` sur 15 vues dont `plus` (→ `renderPlus` → `pfRender` → pas de `gms_medi` → **ouvre `mpPickOpen`**, donc le carrousel est monté sans erreur) et `disc` ; vérifie 0 erreur console / pageerror et pas de défilement horizontal ; sauvegarde / restauration (fiches + média seulement, aucun test sur `gms_medi`). Rien ne teste : l'éditeur, `dfCheck`, le cadeau, `mpSVG` par pièce. `tests/audio.cjs` : sons, hors sujet. À ajouter : un test qui parcourt toutes les pièces `mpSVG` sans erreur, un test `gms_medi` + `dfCheck`, vue `plus` avec Médi déjà choisi.

## 9. Pièges
1. **Réassignations** : `mpEdOpen` (3 couches), `mpEdRender` (2), `mpEdSave` (2), `mpLock` (remplacée), `renderPlus` (+ `PF.raw`), `go` (≥ 10 enveloppes dont `dfInit`), `dpOpen`, `onbEnd`, `tnDing`, `fpPerso`. Chercher toutes les définitions avant de modifier : `grep -n "mpEdOpen *=\|mpEdRender *=\|mpEdSave *=\|mpLock *="`. Remplacer l'éditeur impose de reprendre les 3 enveloppes (cadeau du jour, essai S1, barre d'essai) ou de les supprimer.
2. **Noms globaux** : `S1` (const objet dans `39-9999994`) vs préfixe `s1-` / `S1_BODY` du menu Créer (`39-99996`, classes `s1-ey s1-ic…`) : seul `s1-tag` / `s1-bar` sont à l'essai de couleur ; ne pas réutiliser `S1`. `pf-` est aussi le préfixe du PDF d'après `CLAUDE.md` (`.pf-chip` du Profil a déjà écrasé le PDF le 08/12) : le Profil perso doit rester en `prf-` / `pf-` déjà occupés : préférer un préfixe neuf (ex. `tm-`) pour ton Médi. `mp-` = Médi perso, `ds-` = Découvrir, `dp-` = feuilles, `df-`/`dff-` défis, `cc1-` coffre, `gp-`/`ga-` par-envie.
3. **IDs de pièce dupliqués** : mêmes clés `col`, `hat`… ; la clé `et` (yeux) est gagnée par défi mais vit dans `MP_EYES` sans 3e élément verrou : seul `dfOwns` la bloque (la grille des yeux n'affiche donc pas de cadenas, `own = !lock || …` → vrai) : bug latent : les Étoiles sont libres dans l'éditeur.
4. **Cadeau** : id sans zéro (`cc1Today`) ≠ `dfToday` (avec zéros) ; `cc1GiftOpen` écrit `gms_medi` directement ; il n'offre que hat/out/acc non verrouillés (vérifie `lock` du 3e élément, pas `dfOwns`). Aucune animation d'ouverture (G1-G3 de la maquette à faire).
5. **`mpMe` retombe sur `MP_PRE[3]`** quand rien n'est choisi ; les écrans qui testent `mpGet()` (`dfCheck`, `pfRender`) se comportent donc différemment.
6. **`dfCheck` ne se lance pas** si une feuille `.dp-ov` est ouverte, ni sans Médi ; la 1re passe aligne tout sauf `jours` (une migration qui ajoute des défis ne fêtera pas les anciens niveaux).
7. **Prefs hors sauvegarde / synchro** (voir 3) ; changer le format de `gms_medi` demande une migration douce (valeurs inconnues → `''`) car `mpSVG` ignore silencieusement une clé inconnue.
8. `mpSVG` coûte cher en liste (cadeaux, boutique, loge) : chaque appel crée un SVG complet avec `clipPath` ; l'éditeur en fait ~12 par onglet. Prévoir de limiter ou de mettre en cache pour 76 pièces.
9. CSP / hors-ligne : tout est dessiné en SVG inline, aucune image ; les sons de la maquette (`kit/20-sons.js`) n'existent pas dans l'appli (seul `click` / `tnDing` en bips ; un autre agent code les sons en ce moment).
10. Règles projet : `node build.mjs` après chaque changement (ne jamais éditer `index.html`) ; jamais d'emoji ; zones ≥ 44 px ; tutoiement ; `esc()` pour tout texte injecté.
