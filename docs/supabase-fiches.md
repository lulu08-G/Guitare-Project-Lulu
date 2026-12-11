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

## Côté appli (à faire par l'agent GitHub)
- Lire : `GET /rest/v1/fiches_medi?select=fiche,statut,a_verifier,tuto_url&order=titre` avec la clé publique.
- Afficher `fiche` comme une fiche du carnet ; « Ajouter à mon carnet » = copier `fiche` (nouvel `id` local, nouveaux `createdAt/updatedAt`).
- À décider par Lucas : montrer seulement les `verte`, ou aussi les `a_verifier` avec un badge.
