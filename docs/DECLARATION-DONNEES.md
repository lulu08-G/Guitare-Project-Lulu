# La déclaration « Sécurité des données » du Play Store (préparée le 21/12/2026)

À recopier dans la Play Console : **Règles et programmes › Contenu de l'appli › Sécurité des données**.
Les réponses suivent l'ordre des écrans. Vérifié dans le code le 21/12 (ce qui part du téléphone, vers où).

> Si l'appli change (Médi+, pubs, partage entre amis…), **la déclaration doit être mise à jour avant la mise à jour de l'appli.**

## Avant de commencer : deux adresses à donner

| Où dans la Play Console | Adresse |
|---|---|
| Contenu de l'appli › Règles de confidentialité | `https://lulu08-g.github.io/Guitare-Project-Lulu/confidentialite.html` |
| Sécurité des données › lien de suppression du compte | `https://lulu08-g.github.io/Guitare-Project-Lulu/supprimer-compte.html` |

Ouvre les deux sur ton téléphone avant : elles doivent s'afficher (GitHub Pages).

## Écran 1 · Collecte et sécurité des données

| Question | Réponse |
|---|---|
| Votre application collecte-t-elle ou partage-t-elle certains des types de données utilisateur requis ? | **Oui** |
| Toutes les données utilisateur collectées par votre application sont-elles chiffrées en transit ? | **Oui** (tout passe en HTTPS) |
| Quelles méthodes de création de compte votre application prend-elle en charge ? | **OAuth** (Google) **et** « Nom d'utilisateur et autre méthode d'authentification » (e-mail + code à 6 chiffres, sans mot de passe) |
| Lien pour supprimer le compte | l'adresse `supprimer-compte.html` ci-dessus |
| Proposez-vous aux utilisateurs un moyen de demander la suppression de certaines de leurs données sans supprimer leur compte ? | **Oui** (supprimer une fiche l'efface aussi du serveur) — question facultative, « Non » est accepté aussi |

## Écran 2 · Types de données (cocher seulement ceux-ci)

| Catégorie › type | Pourquoi on l'a |
|---|---|
| Infos personnelles › **Adresse e-mail** | connexion (compte facultatif) |
| Infos personnelles › **Nom** | donné par Google à la connexion (gardé par Supabase, jamais affiché) |
| Infos personnelles › **ID utilisateur** | l'identifiant du compte, pour ranger tes fiches sur le serveur |
| Photos et vidéos › **Photos** | la photo de pochette d'une fiche, copiée avec la fiche si on a un compte |
| Photos et vidéos › **Vidéos** | une vidéo que tu passes en « Amis » (22/12) |
| Fichiers audio › **Enregistrements vocaux ou sonores** | une prise que tu passes en « Amis », et le rythme enregistré des parties d'une fiche partagée (22/12) |
| Activité dans l'appli › **Interactions avec l'appli** | les mesures anonymes (écrans ouverts, fiche gardée…) |
| Activité dans l'appli › **Historique des recherches dans l'appli** | le titre tapé part chez Apple Music pour trouver le morceau |
| Activité dans l'appli › **Autres contenus générés par l'utilisateur** | les fiches (titres, accords, notes, liens de tutos), copiées sur le compte |
| Infos et performances de l'appli › **Journaux de plantage** | la remontée des bugs |
| Infos et performances de l'appli › **Diagnostics** | avec un bug : la version, l'écran, « android » |

**Ne pas cocher** : position, contacts, finances, santé, messages, fichiers, agenda, identifiants de l'appareil (aucun), navigation web.

## Écran 3 · Pour chaque type coché

Pour **tous** : « Collectées » oui, « **Partagées** » **non** (personne d'autre ne les reçoit : Supabase est notre prestataire, ça ne compte pas comme un partage ; la recherche chez Apple est faite à ta demande, exemption « action de l'utilisateur »), « Traitées de manière éphémère » **non**.

| Type | Obligatoire ou facultative ? | Pourquoi (cases) |
|---|---|---|
| Adresse e-mail | Facultative | Gestion du compte |
| Nom | Facultative | Gestion du compte |
| ID utilisateur | Facultative | Fonctionnement de l'appli, Gestion du compte |
| Photos | Facultative | Fonctionnement de l'appli |
| Interactions avec l'appli | Facultative (on les coupe dans Confidentialité) | Analyses |
| Historique des recherches dans l'appli | Facultative | Fonctionnement de l'appli |
| Autres contenus générés par l'utilisateur | Facultative | Fonctionnement de l'appli |
| Journaux de plantage | **Obligatoire** | Analyses |
| Diagnostics | **Obligatoire** | Analyses |

## Amis et profils publics (22/12, ouverts à tous)

À ajouter à la déclaration : **pseudo** (identifiant choisi), **contenu créé par l'utilisateur** visible des autres (phrase du profil, fiches passées en « Amis » ou « Publique », prises passées en « Amis »), **liste d’amis**, J’aime sur les fiches des autres (28/12 : « Interactions avec l’appli », lié au compte), blocages et signalements. Collectés, pas partagés avec des tiers, supprimés avec le compte. Les stores exigent pour ce contenu : Signaler, Bloquer (faits), une modération qui répond, des conditions d'utilisation.

## Ce qui n'est pas à déclarer, et pourquoi

- **Le micro de l'accordeur, les prises privées** : tout reste sur le téléphone. Seules les prises passées en « Amis » partent (à déclarer, **facultatif**, « Fonctionnement de l'appli »). Si `OUVERT.prises` est à `false` dans la version envoyée au Play Store : retirer audio et vidéos de la déclaration et des deux pages de confidentialité.
- **Les vidéos YouTube, TikTok, Instagram** : ce sont les lecteurs de ces sites, avec leurs règles (dit dans la page Confidentialité).
- **Médi+ (23/12)** : la formule et sa date de fin sont gardées avec le compte. À la vraie vente, déclarer « Informations financières › **Historique des achats** » (collecté, lié au compte, pour le fonctionnement de l'appli). Avec AdMob : identifiant publicitaire, interactions et données de diagnostic, « Partagées » oui, plus le consentement.
- **Partager une vidéo, une image ou un PDF** : c'est toi qui l'envoies, par le menu Partager du téléphone.
- **Les rappels, la vibration, l'impression** : sur le téléphone.

## Avant d'envoyer l'AAB (rappel, déjà dans `docs/AVANT-SORTIE.md`)

- Le **mode test** doit être éteint dans l'AAB : le micro de débug (`?beta`) envoie des sons vers GitHub ; il n'est pas déclaré ici.
- Coordonnées du développeur dans la Play Console : l'adresse e-mail de contact se met **dans la Play Console**, jamais dans le dépôt.
