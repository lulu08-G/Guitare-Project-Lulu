# Supabase : table `fiches_medi`

Source de vérité : `supabase/migrations/20261210120000_fiches_medi.sql`. Ce document l'explique.

## Principe : un seul format de fiche
La colonne **`fiche` (jsonb) contient l'objet fiche de l'appli, exactement comme dans le carnet** (`localStorage`), sans conversion. L'appli lit `fiche` et l'affiche avec le code existant (`27-sheet-view.js`, `04-rhythm-model.js`…). Les colonnes `titre`, `artiste`, `capo`, `bpm`, `difficulte` sont **générées** depuis `fiche` (on ne peut pas les écrire), donc elles ne peuvent jamais diverger.

Si le format de la fiche change dans l'appli, c'est **l'appli qui fait référence** : les fiches de Médi suivent (nouvelle migration).

## Colonnes
| Colonne | Type | Rôle |
|---|---|---|
| `id` | text, clé | `medi-<id de la vidéo YouTube>` ; égal à `fiche.id` (contrainte) |
| `fiche` | jsonb | l'objet fiche de l'appli (voir plus bas) |
| `video_id` | text, unique | la vidéo du tuto : **1 tuto = 1 fiche** |
| `tuto_url` | text | lien du tuto (aussi dans `fiche.links[0]`) |
| `statut` | `verte` \| `a_verifier` | `verte` : tout est vu à l'écran ou entendu sans doute ; `a_verifier` : au moins un point deviné |
| `a_verifier` | jsonb (liste de textes) | les points douteux, à afficher ou à relire |
| `limites_appli` | jsonb (liste de textes) | ce que le tuto montre et que l'appli ne sait pas noter |
| `confiance` | jsonb | `{"accords", "rythme", "structure", "tempo"}` entre 0 et 1 |
| `verifiee_le` | timestamptz | rempli quand Lucas a validé la fiche à la main |
| `cree_le`, `maj_le` | timestamptz | dates |
| `titre`, `artiste`, `capo`, `bpm`, `difficulte` | générées | tirées de `fiche`, pour chercher et trier |

Sécurité : lecture publique (clé `sb_publishable_…`), **aucune écriture depuis l'appli**. Les fiches n'entrent que par migration.

## L'objet `fiche` (= une fiche du carnet, format du 10/12)
C'est l'objet que produit Créer, sans aucune transformation. Résumé (la référence reste le code de l'appli) :
```
{ id, title, artist, vname ("Tuto <chaîne>"), color, favorite:false, capo, tuning:"Standard", bpm,
  difficulty ("Débutant"|"Intermédiaire"|"Avancé"|""), memo, links:[{id, url, title, kind:"tuto", src:"yt", by}],
  media:[], tabImage:null, blocks:{}, createdAt, updatedAt,
  parts:[{ id, name, collapsed:false, tabText, note,
           chords:[{id, name, frets[6], fingers[6], base,
                    ea?  (arpège sur l'accord : {mes, st:[[cordes]]}),
                    emb? (effets : [{t:"h"|"p"|"s"|"b"|"v", s, a, b}])}],
           rhythm:{v:2, mes, res, bars, swing, cells[]} | null,
           rhs?  (plusieurs rythmes : [{ids}, {r, ids}, …]),
           arpm? (1 = partie en arpège : un accord {rf:1, mes, arpN:[[{s,f}]]} dans chords) }] }
```
Pas de `media` ni de `rec` (prises audio) : ce sont des données locales de l'utilisateur.

## Ajouts du 14/12 (à utiliser par l'agent du ZBook)
- **Arpège (`arpN`)**, chaque note `{s, f}` peut avoir :
  - `f:"x"` : note étouffée ;
  - `t:1` : note tenue (dessinée en zigzag) ;
  - `l:"h"|"p"|"g"` : liée à la note suivante sur la même corde (hammer, pull, glissé) ;
  - `h:1` : note dans la 2e moitié d'une case serrée (doubles croches).
- Sur l'accord `rf` : `sp:[indices]` = cases serrées (deux notes dans une case : la 1re sans `h`, la 2e avec `h:1`).
- **Basse seule dans un rythme** : pas d'outil « Basse » (refusé par Lucas). Écrire un coup **Fort** (`{d:"D", a:2}`) sur le temps de la basse, des coups légers (`a:1` ou `0`) ensuite. Une vraie basse séparée (basse puis accord) = partie en arpège, ou `ea` sur l'accord (motif « Basse et accord » / « Basse alternée »).
- **Deux accords dans une mesure** : les accords à la suite dans `chords`, puis `cal:{k:"arw", pts:[{c: index de l'accord, a: index de la case, x: (a + 0,5) / nombre de cases}]}` sur la partie (l'accord commence à cette case).
- **Coller une tab** existe dans l'écran des notes, mais pour les dépôts écrire directement `arpN`.

## Côté appli (à faire par l'agent GitHub)
- Lire : `GET /rest/v1/fiches_medi?select=fiche,statut,a_verifier,tuto_url&order=titre` avec la clé publique.
- Afficher `fiche` comme une fiche du carnet ; « Ajouter à mon carnet » = copier `fiche` (nouvel `id` local, nouveaux `createdAt/updatedAt`).
- À décider par Lucas : montrer seulement les `verte`, ou aussi les `a_verifier` avec un badge.

## Règles du 15/12 (Lucas : « je n'arriverai pas à tout regarder, surtout avec les pubs YouTube »)
Pour l'agent du ZBook, à chaque nouveau dépôt :
- **Sans rythme plutôt que faux.** Un rythme seulement s'il est vu à l'écran ou entendu sans doute (`confiance.rythme >= 0.8`, cases remplies). Sinon `rhythm: null` partout : une fiche « accords seulement » est très bien.
- **Privilégier les tutos qui montrent le rythme** (cases, flèches, gros plan sur la main) quand on choisit les vidéos.
- **Des motifs, pas une longue suite d'accords** : une partie par section (Intro, Couplet, Refrain, Pont…), la boucle écrite une fois avec « 4 fois » dans la note de la partie ; deux sections identiques = une seule partie, l'ordre dans `memo`.
- Utiliser ce que l'appli sait noter (plusieurs rythmes `rhs`, deux accords dans une mesure `cal`, marques de l'arpège, `ea`, `emb`) au lieu de le laisser dans `limites_appli`.
- Dans le résultat déposé : `"rythme": "garde" | "retire"` et `"maj"` (ce qui a été fait, en phrases courtes) si la fiche est une reprise.
- Lucas juge dans le Labo › Fiches de Médi : les fiches avec rythme d'abord (« Bonne », « Bonne sans le rythme », « À corriger », « À jeter »), les autres se lisent sans la vidéo (elle ne se charge qu'à la demande). Jugement `sans_rythme` = publier la fiche sans son rythme.

## Les leçons de Lucas
Avant chaque vague, lire et tenir à jour **`docs/LECONS-TUTOS.md`** : comprendre, à partir des jugements de Lucas, pourquoi certains types de tutos ne donnent pas de bonnes fiches.

## Trier les tutos avant de faire les fiches (Lucas, 15/12 : « mieux trier les tutos plutôt que de les noter »)
Une bonne fiche vient d'un bon tuto. Avant d'en tirer une fiche, l'agent garde un tuto seulement s'il coche **au moins 3 points sur 5** :
1. **Les accords sont écrits à l'écran** (diagrammes ou grille qui défile), pas seulement dits ou joués.
2. **Le rythme est montré** (flèches, cases, « D D U U D U » écrit, ou gros plan sur la main droite au ralenti).
3. **Un seul morceau, joué en entier ou par sections nommées** (intro, couplet, refrain).
4. **Accordage standard**, capo dit ou visible.
5. **Image nette et caméra fixe** sur le manche (720p ou mieux).
À écarter : les tutos « 5 morceaux en 1 », les covers sans explication, les versions simplifiées sans le dire, les tutos où le prof joue d'abord 3 minutes sans rien montrer.
Préférer les chaînes qui affichent accords + rythme de façon régulière (ex. grilles qui défilent) : une chaîne fiable donne des fiches fiables.
Noter dans le résultat déposé `"tri": [1,2,3,…]` = les points cochés.
- Jugement `tuto_nul` de Lucas = ce tuto (et souvent sa chaîne) ne vaut pas une fiche : ne plus en prendre de cette chaîne sans 4 points sur 5.
