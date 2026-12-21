# Nouvel accueil « Ta première fiche » (maquette réelle du 19/12/2026)

**En attente du oui de Lucas.** Aperçu à essayer au doigt (l'appli entière, taille téléphone) : https://claude.ai/artifact/GCnAVv9rtA6ZogTpoex5e7

Les deux fichiers de ce dossier sont le code de l'aperçu. Ils ne sont **pas** assemblés dans l'appli (`build.mjs` ne lit que `src/`) : rien ne change chez personne tant que Lucas n'a pas dit oui.

## Le parcours (8 écrans, `BV_ORD`)

1. **salut** : « Salut, moi c'est Médi. » + ce qu'est l'appli en une phrase, « Deux minutes, sans guitare. », « J'ai déjà un compte ».
2. **question** : « Un morceau appris il y a trois mois. Tu le joues encore ? » (3 réponses, Médi répond).
3. **fiche** : « Une fiche par morceau. » en trois temps (tes accords, ta prise, ton tuto), avec les vrais schémas et le vrai lecteur.
4. **morceau** : « Tu joues quoi en ce moment ? » La fiche naît **vide** (titre + pochette) : on n'a sûrement pas la fiche de son morceau (Lucas, 19/12). Si l'équipe a la fiche, ses accords sont déjà posés (bonus, sans promesse).
5. **accords** : « Et ses accords ? » Douze touches, on les pose dans l'ordre, de tête (8 au plus) ; « Je ne les connais pas encore » → fiche « À finir ».
6. **tuto** : l'essai du partage dans un petit téléphone (Partager › Médi › il le range dans la fiche).
7. **compte** : « Ta première fiche est dans ton carnet. » Google / e-mail / plus tard, avec la raison (mettre la fiche à l'abri).
8. **guitare** : « Ta guitare est à côté ? » Oui → la vraie fiche + l'enregistreur ; pas maintenant → rappel proposé (appli Android).

« Passer » est toujours là ; le retour du téléphone recule d'un écran.

## Pour l'intégrer (après le oui de Lucas)

1. Copier `39-99999999-zzzzaccueil.js` dans `src/js/` et `99-zzzzaccueil.css` dans `src/css/`, sans les renommer (ils doivent passer après tous les autres ; le préfixe `bv` est libre).
2. `src/js/40-boot.js`, l'appel de l'accueil devient :
   `if ((!hadSheets && !LS.get('gms_onboarded', false)) || LS.get('gms_bv', null)) onbShow();`
   (`gms_bv` = reprise à l'écran « guitare » après la connexion Google du web, qui recharge la page).
3. **Carnet à 0 fiche au premier lancement** (décision de Lucas du 19/12) : dans `40-boot.js`, une nouvelle installation ne reçoit plus la fiche de démonstration ni les morceaux à essayer, mais leurs marqueurs (`seed_fr_v1`, `seed_fr_v2`, `seed_add_v3`…) sont posés quand même, pour qu'ils n'arrivent pas au 2e lancement. `tests/smoke.cjs` s'appuie peut-être sur ces fiches : à adapter. L'état vide de Mes fiches dit encore « cahier ».
4. L'ancien accueil (`onbShow` de `src/js/39-5-premier-lancement.js`) est remplacé par réassignation : le retirer une fois le nouveau en place. « Choisis ton Médi » n'est plus ouvert à la fin ; en mode test, le choix « Ton Médi » de la 1re ouverture non plus.
5. Vérifier : `node build.mjs`, `tests/smoke.cjs`, captures à 390 × 844 et 360 × 640, puis sur un vrai téléphone : le micro est demandé à l'ouverture de l'enregistreur, la connexion Google du web recharge la page puis reprend à « guitare », le rappel n'est proposé que dans l'appli Android.

## Dans l'aperçu seulement (pas dans ces fichiers)

Carnet en mémoire, vide à chaque ouverture ; connexion et rappel simulés ; micro bloqué (Médi le dit) ; pas d'internet dans le cadre, donc pochettes de Médi et recherche « Hors ligne » dans les morceaux de l'appli ; aucune mesure envoyée.

## Mesures ajoutées (`mes`, anonymes, jamais un titre)

`accueil_etape` (nom de l'écran), `accueil_q` (réponse), `accueil_fiche` (`vide`, `equipe`, `deja`, `aucune`), `accueil_accords` (type de fiche, nombre d'accords), `accueil_partage` (`essaye`, `vu`), `accueil_compte` (`google`, `mail`, `plus_tard`, `deja_…`), `accueil_guitare` (`oui`, `non`), `accueil_rappel` (`oui`, `non`), `accueil_passe` (écran quitté), `accueil_fin` (façon de finir).

## À trancher avec Lucas

- Le compte à la fin (avec « J'ai déjà un compte » dès le début), ou plus tôt.
- Le rappel proposé dès l'accueil.
- « Choisis ton Médi » retiré de la première ouverture.
- Huit écrans annoncés « deux minutes ».

## 21/12 : quatre variantes du début

Le fichier contient maintenant quatre ordres d'écrans (`BV_VAR`), choisis par `bvVar('a'|'b'|'c'|'d')` avant `onbShow()` :

- **a** « En trois gestes » : salut, visite (un écran, trois cartes), morceau, accords, tuto, compte, guitare ;
- **b** « Le partage d'abord » : salut, tuto, rythme, biblio, morceau, accords, compte, guitare ;
- **c** « Ta bibliothèque de sons » : salut, biblio, rythme, tuto, morceau, accords, compte, guitare ;
- **d** celle du 19/12 (par défaut).

À l'intégration : garder une seule variante (fixer `BV.v` et l'ordre), retirer les écrans des autres. L'écran du choix de variante et « Voir une autre variante » n'existent que dans l'aperçu.

## 21/12 soir : la variante choisie (e, « B2 ») et le guide

- `bvVar('e')` : salut, tuto, rythme, biblio, compte ; aucune fiche créée, fin sur Mes fiches vide.
- `39-99999999-zzzzguide.js` + `99-zzzzguide.css` : le guide de la première fiche (enveloppe `newSheet`, vu une fois : `gms_guide_creer`) et l'état vide de Mes fiches (enveloppe `renderHome`). À copier dans `src/js` / `src/css` avec l'accueil.
