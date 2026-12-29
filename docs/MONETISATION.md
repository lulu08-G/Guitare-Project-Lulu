# Monétisation, boutique, idées payantes (15/12/2026)

Rien n'est codé. Liste de Lucas du 15/12 + mes recos. **À trancher par Lucas** (les choix marqués « ? »).
Règle du projet : jamais de faux chiffres ; la monétisation vient à la fin, mais on la prépare avant la sortie.

## 0. Tes idées (15/12), passées au crible du marché
Recherche web du 15/12 (prix publics, rapports RevenueCat / Adapty / AppsFlyer ; prix qui varient selon le pays).
Repères : Ultimate Guitar ≈ 9,99 $/mois ou 59,99 $/an, Yousician ≈ 14,99 $/mois et plus, Fender Play ≈ 149,99 $/an, 7 jours d'essai chez Yousician.
Les abonnements passés par les stores ont doublé sur un an (+105 %) ; les revenus de pub ont pris 14 %.

| Ton idée | Verdict | Pourquoi |
|---|---|---|
| Abonnement 3,99 €/mois | **Garder** + ajouter l'année (29,99 €) et 7 jours d'essai | Bien moins cher que les autres : normal pour un carnet sans cours. L'argent vient surtout de l'année. |
| Option à vie | **Garder**, prix haut (≈ 59,99 €) | Les « à vie » existent dans les modèles mixtes, mais un prix trop bas mange l'abonnement. |
| Pub regardée pour ajouter une fiche | **Garder** (V1 possible : AdMob + son plugin Capacitor, 1 à 2 jours de code ; Lucas crée le compte AdMob) | Une pub qu'on choisit ne fait pas fuir (Adapty). Elle rapporte peu et demande AdMob + le consentement RGPD. |
| Pub pour « Mes prises » | **Garder à 5 prises par fiche** (choix de Lucas, 15/12) | Une limite haute ne gêne que ceux qui utilisent beaucoup l'appli, donc les plus prêts à payer. Jamais pendant une prise : Médi le dit avant la 6e ; rien n'est jamais supprimé ni bloqué en lecture. |
| Personnalisation de Médi | **Garder** (packs + inclus dans Médi+) | Achats qui ne bloquent rien : bien acceptés. |
| Cours de Médi | **Plus tard** | Il faut du contenu ; tu penchais pour retirer les mini-cours pour l'instant. |
| Son des prises + export | **Garder** : export sans signature Médi, son amélioré, vidéo longue | Payer pour un plus, pas pour retrouver l'essentiel. |
| IA qui remplit une fiche | **Garder (V2)** | Chordify vend justement la reconnaissance d'accords : la demande existe. |
| IA des flèches du rythme | **Garder (V2)** | Rien de pareil sur le marché : à prototyper d'abord dans le Labo. |
| Merch (carnets, médiators Médi) | **Garder, quand il y aura des utilisateurs** | Impression à la demande : peu de marge sur les carnets ; les médiators rapportent mieux. |

**Ajouts** :
- **Liens affiliés** (cordes, capodastre, accordeur, guitare) : un lien vers un vrai magasin, une commission, rien de payé par la personne. Seulement des produits utiles, et le dire (« lien partenaire »).
- **Offre de lancement** : prix réduit la 1re année pour les premiers inscrits.
- **Plus tard, les profs de guitare** : un prof partage ses fiches à ses élèves (offre à part).

Sources : [Ultimate Guitar (App Store)](https://apps.apple.com/app/apple-store/id357828853), [Ultimate Guitar, aide](https://help.ultimate-guitar.com/en/articles/6741293-subscriptions), [Yousician, prix](https://www.guitarchalk.com/yousician-cost/), [Fender Play](https://fender.com/products/ft-1-pro-clip-on-tuner), [RevenueCat, modèles mixtes](https://www.revenuecat.com/blog/growth/measure-hybrid-monetization), [Adapty](https://adapty.io/blog/hybrid-monetization-for-subscription-apps/), [AppsFlyer](https://appsflyer.com/resources/reports/app-marketing-monetization-report).

## 1. Le modèle (proposé)
| | Gratuit | Médi+ (abonnement) |
|---|---|---|
| Fiches | 10 (choix de Lucas, 15/12) puis **une pub regardée de soi-même = une fiche de plus** | illimitées |
| Mes prises | 5 par fiche, puis pub = une de plus | illimitées + vidéo longue |
| Studio (29/12) | 2 pistes, son ou vidéo | autant de sons qu’on veut, 4 vidéos, garder une ambiance |
| Personnalisation de Médi | les pièces libres + défis + cadeau du jour | toute la loge |
| Mini-cours de Médi | le 1er de chaque mur ? | tous |
| Son des prises (amélioré) + export vidéo sans signature ? | — | oui |
| IA (fiche remplie toute seule, flèches du rythme) | — | oui (plus tard, voir §3) |

- **Prix** : 3,99 €/mois (Lucas). Ajouter **l'année** (ex. 24,99 €, « 2 mois offerts » se calcule, pas de faux rabais) et **à vie** (achat unique, ex. 59,99 € ?). Essai gratuit 7 jours (Google le gère).
- **Seuils (V1, Lucas 15/12)** : 10 fiches, 5 prises par fiche. Le cœur de l'appli = « mes fiches avec MA prise » : bloquer à 3 fiches empêche de s'attacher. On bloque quand la personne tient à son carnet.
- **Pubs** : seulement « récompensées » (on choisit de la regarder, bouton à côté de « Médi+ »), jamais de pub qui s'impose, jamais pendant qu'on joue. Elles rapportent peu (quelques centimes par vue) : leur vrai rôle est de laisser passer sans payer.
- **Packs de Médi** (22/12 : la vitrine, 5 mondes à 1,99 € et 3 costumes à 0,99 €, prix d'exemple, achats d'essai en mode test) : inclus dans Médi+ ; restent achetables seuls.

## 2. Règles des stores (ce qui oblige)
- Tout ce qui est numérique (abonnement, fiches en plus, packs) = **facturation Google Play** obligatoire (15 % pour les abonnements). Pas de lien vers un paiement extérieur pour ça.
- Le **merch** (carnets, médiators) = objets physiques : paiement extérieur autorisé (lien vers une boutique).
- Pubs (AdMob) : bannière de consentement RGPD (formulaire de Google), fiche « Sécurité des données » à mettre à jour, page Confidentialité aussi.
- Abonnement : « Restaurer mes achats », gérer / annuler depuis l'appli (lien vers le Play Store), prix affiché clairement.

## 3. Les gros chantiers payants (après la V1)
- **IA qui remplit une fiche** (accords d'un tuto ou d'une prise) : reconnaissance d'accords sur le téléphone (modèle local, gratuit à l'usage, plus lent à faire) ou par un service payant au jeton (rapide à faire, coûte à chaque fiche → réservé à Médi+). Reco : essai local d'abord (Labo), chiffrer avant de choisir.
- **IA des flèches du rythme** depuis une prise audio : détecter les coups (facile), leur sens bas / haut (difficile). Prototype dans le Labo, jugé par Lucas sur ses prises.
- **Modifier le son des prises + export** : la chaîne « Réseaux » du Labo existe déjà, à finir.

## 4. Le merch (Lucas)
- Vrais carnets de guitare personnalisés (ses fiches imprimées, couverture avec son Médi), médiators Médi, beau packaging.
- Reco : impression à la demande (Gelato, Printful… : rien en stock, ils expédient), une boutique simple (Shopify ou équivalent) ouverte depuis l'appli. Le PDF du carnet (A4 / livret) est déjà la base du carnet imprimé.
- Avant : statut d'entreprise (micro-entreprise), CGV, **marque INPI** à étendre aux classes 16 (papeterie) et 15 (accessoires d'instruments : médiators), en plus de 9 et 41.

## 5. Ce qui manquait à la liste
1. Statut + compte marchand Google Play (profil de paiement, banque, TVA) : à faire par Lucas, plusieurs jours de vérification.
2. CGU / CGV + page Confidentialité finale (pubs, achats).
3. L'abonnement suit le compte (Supabase) : un achat vérifié côté serveur, retrouvé sur un autre téléphone.
4. Outil d'achats : **RevenueCat** (gratuit jusqu'à un certain chiffre, gère reçus, essai, à vie ; nouveau compte à créer par Lucas) ou notre propre code (plus long, rien à payer). Reco : RevenueCat.
5. Mesurer sans espionner : combien gardent l'appli après 7 jours (compté chez nous, anonyme) pour régler les seuils sur du vrai.
6. iPhone plus tard : mêmes règles chez Apple (achats intégrés obligatoires).

## 6. Le plan concret pour la sortie
1. **Maintenant** : maquettes du mur « Médi+ » (quand on atteint la limite, Médi le dit gentiment, 3 choix : regarder une pub / Médi+ / plus tard) + page Médi+. Lucas tranche les « ? ».
2. **Lucas** : statut, compte marchand Play, produits créés dans la Play Console (abonnement mois / année, à vie), compte RevenueCat.
3. **Code** : achats (RevenueCat), limites, « Restaurer », abonnement lié au compte ; puis pubs récompensées + consentement.
4. **Test fermé** du Play Store (obligatoire : 12 testeurs pendant 14 jours pour un nouveau compte développeur personnel) avec les achats en mode test.
5. **Sortie**. Merch et IA ensuite.

## Maquette (15/12)
Toutes les maquettes de Médi+ : https://claude.ai/artifact/KDegeHKq5vW2HhWnTG32JN (copie `maquettes/2026-12-15-medi-plus.html`).

## Choix de Lucas (17/12), maquette du 2e tour validée
Même lien ; copie `maquettes/2026-12-17-medi-plus-tour2.html`. Validé : L1, A1, A2, P2 (« 7 jours offerts » sur la ligne du nom), B2, R1 à R5, G1 à G3, F1, F2.
- **A3 = A3-1, la bulle de Médi** (pas la ligne fine) : dans Mes fiches quand il reste 2 places (8 sur 10), dans les prises d'une fiche dès la 3e (5 gratuites) ; elle dit qu'on pourra continuer gratuitement avec une petite pub.
- **L3 (11e fiche) et Q2 (6e prise)** : « Essayer 7 jours » reste le bouton orange ; « Regarder une courte vidéo » lance la pub dans le même cadre ; Q2 a en plus « Remplacer une ancienne prise » (gratuit, « Annuler »).
- **La pub se ferme quand on veut** : « Fermer » dès le début, et une pub fermée avant la fin donne quand même la place (fiche ou prise). À vérifier avec AdMob : une pub « récompensée » ne paie la récompense qu'à la fin ; on donne la place de notre côté quoi qu'il arrive.

## Si l'appli s'arrête un jour (question de Lucas, 22/12)
Extraits de moteur de recherche seulement (Légifrance, INC et Google n'ont pas pu être ouverts) : **à faire relire par un professionnel avant de vendre**.
- Garantie légale de conformité : deux ans pour un achat en une fois ; mises à jour pendant la durée à laquelle l'acheteur peut « légitimement s'attendre » (art. L224-25-12 à L224-25-26 du Code de la consommation). Aucune décision trouvée sur les achats « à vie ».
- Conseil : pas d'offre à vie à la sortie. Plus tard, si oui : écrire avant l'achat « tant que l'appli existe », et n'y mettre que ce qui vit sur le téléphone (jamais l'hébergement des prises).
- Fin propre : arrêter les ventes, prévenir, laisser finir ou rembourser les abonnements, rembourser les achats à vie récents, dernière version où tout est débloqué sans serveur, sauvegarde et PDF.
- Revente : Google transfère l'appli, ses utilisateurs et ses abonnements vers un autre compte ; les anciennes commandes restent sur l'ancien compte.

## Risque au Play Store (22/12)
- **Pochettes** : la règle de Google cite les pochettes d'album parmi les contenus qui demandent une autorisation ; Apple ne les permet que pour promouvoir le morceau, à côté de son badge. C'est le point le plus risqué. Aucune vraie pochette dans les captures de la fiche du store.
- **Prises des amis** (hébergées chez nous) : rester en mode test tant que la SACEM n'a pas répondu.

## Suite (Lucas, 22/12, idées pas encore tranchées)
- **À vie** : Lucas penche pour le garder avec une condition écrite. Proposition : « tant que l'appli existe », six mois de préavis, puis remboursement au prorata du temps (prix étalé sur trois ans : acheté depuis un an = deux tiers rendus, depuis trois ans = rien). Pas au prorata des bénéfices. Repères : le préavis sans durée raisonnable est présumé abusif (R. 212-2), garder l'argent de ce qu'on n'a pas fourni est interdit (R. 212-1). À faire relire.
- **À vie, idée de Lucas (22/12 nuit), à garder : l'appli reste entière sur le téléphone, seul le service en ligne peut s'arrêter.** « À vie » = tout ce qui vit sur le téléphone (fiches et prises sans limite, son amélioré, vidéo sans signature, 8 packs), pour toujours ; le partage entre amis, la synchro et les nouvelles fiches de Médi = « tant que le service existe ». Conditions pour que ce soit vrai : l'achat est gardé sur le téléphone et jamais redemandé au serveur pour marcher ; une dernière version sort avant la fermeture (Médi+ débloqué sans vérification, sauvegarde et fichier de l'appli à garder, car une appli abandonnée peut finir par quitter le Play Store ou ne plus marcher sur un Android futur) ; c'est écrit avant l'achat, pas seulement dans les conditions. La garantie légale de deux ans reste. Remplace le remboursement sur trois ans comme première piste ; la phrase exacte est à faire relire.
- **SACEM** : Lucas veut leur montrer la version complète, avec les prises entre amis **et** les prises dans les fiches publiques (ce second cas n'est pas codé). Fermé à tout le monde jusqu'à leur réponse.
- **Jamais cacher une fonction pendant l'examen de Google pour la rallumer ensuite** (règle « Deceptive Behavior » : pas de fonction cachée, pas de contournement de l'examen). Une fonction autorisée plus tard arrive par une mise à jour normale. Un réglage à distance ne sert qu'à couper.
- **Ordre des demandes (idée de Lucas, 22/12 : tout envoyer d'un coup)** : oui pour SACEM (version complète) et Google (test fermé, partage des prises coupé) en même temps ; Apple peut partir avec. Ne pas attendre la SACEM pour envoyer à Google, mais ne pas ouvrir le partage des prises avant sa réponse. Demander aussi à la SACEM si les accords des fiches partagées les concernent (sinon, à qui s'adresser).

## Choix de Lucas (22/12 soir), maquette réelle « Où et quand »
Même lien https://claude.ai/artifact/KDegeHKq5vW2HhWnTG32JN ; sources inactives `maquettes/2026-12-22-medi-plus/`. **Remplace les prix et le tableau du §1.**
- Endroits et moments validés (points 1 à 8 et ce qui l'était déjà).
- **Prix : 2,99 €/mois, 24,99 €/an** (30 % de moins que douze mois), à vie 59,99 €, 1re année à 19,99 € proposée à 30 jours joués (pas forcément de suite : l'appli ne punit jamais un jour manqué).
- **Les 8 packs de la vitrine : compris avec « À vie » seulement** ; à l'unité pour tous les autres.
- **Partage entre amis** : gratuit 30 min de son ; Médi+ 3 h de son et 30 min de vidéo, 2 min par vidéo (limites déjà écrites sur le serveur). C'est ce « 2 » que Lucas avait en tête (« 2 heures de vidéo »).
- À la fin de Médi+ : les vidéos en ligne repassent en privé (proposition, à coder).
- « À vie » + hébergement : un paiement unique pour un coût qui dure. Écrire « tant que l'appli existe » avant l'achat (voir « Si l'appli s'arrête un jour »).

Ce qui arrive vraiment (calcul : prix affiché, moins 20 % de TVA incluse, moins 15 % du store ; à vérifier avec le statut de Lucas) : mois 2,12 €, année 17,70 € (1re année à 19,99 € : 14,16 €), à vie 42,49 €, pack monde 1,41 €, pack costume 0,70 €.

## Qui va payer, et que compter dans les 10 fiches (réflexion et choix du 22/12)
**Aucun chiffre à nous : pas encore d'utilisateurs.** Repères du marché (RevenueCat, lus dans des résultats de recherche) : 82 % des essais gratuits commencent le jour de l'installation (rapport 2025) ; une appli gratuite avec option payante convertit environ 2 % des gens en 35 jours, une appli fermée environ 10 %. Ce sont des moyennes de toutes sortes d'applis, pas des carnets de guitare.

| Qui | Ce qu'il fait | Le risque |
|---|---|---|
| Le collectionneur | Ajoute 10 fiches toutes faites le premier soir | Un mur ce soir-là : il n'a rien à lui, il part. Mais c'est aussi le jour où l'envie est la plus forte. |
| Le créateur | Écrit ses fiches, environ une par semaine | S'il est le seul à compter, il lui faut plus de deux mois pour voir Médi+. |
| Celui qui s'enregistre | Refait ses prises | C'est la 6e prise qui lui parle, pas la 11e fiche. |

- **Ne compter que les fiches créées** : presque personne n'arriverait à 10, et la bibliothèque serait gratuite sans fin. Écarté.
- **Deux compteurs** (10 créées + 10 ajoutées) : trop compliqué à expliquer. Écarté.
- **Choix de Lucas (22/12) : seules les fiches « à toi » comptent dans les 10**, celles qu'on crée, qu'on modifie (accords, rythme, note) ou où on s'enregistre. Ajouter une fiche (Médi, ami, publique) sans y toucher est gratuit et sans fin. Ouvrir, jouer, ranger, épingler, changer la pochette, le capo ou le tempo ne compte pas. Une fiche ne compte qu'une fois. Cela remplace le cadeau des 3 premiers jours (retiré).
- La prise ou le changement qui fait la 11e est **toujours gardé et offert** : Médi en parle après. À partir de la 12e, il demande avant de commencer, pour ne jamais perdre une prise.
- **On ne bloque jamais** (question de Lucas, 22/12 ; déjà choisi le 15/12) : après 10, une petite pub choisie = une fiche à toi de plus, sans limite, ou Médi+ sans pub. Écrit partout dans la maquette (« Continuer gratuitement »). Le blocage total convertit mieux en moyenne (10,7 % contre 2,1 %, RevenueCat 2026), mais pour des applis où l'on paie dès le départ ; ici il couperait le carnet, le bouche-à-oreille et les versions partagées. À revoir seulement sur nos vrais chiffres (seuils réglables à distance).
- Revers accepté : celui qui ajoute sans jamais toucher ne voit pas ce moment-là. Danger à surveiller : ne pas décourager de personnaliser (d'où le compteur clair et la fiche offerte).
- **À coder avec** : les seuils (10 fiches à toi, 5 prises) lus dans `reglages_publics`, pour les changer sans mise à jour de l'appli.
- **Pour trancher sur du vrai** : `fiche_gardee` (créée) et `fiche_ajoutee` (équipe ou ami, ajoutée le 22/12) sont comptées avec la taille du carnet et le nombre de jours depuis l'installation. À relire après les 12 testeurs : combien arrivent à 10 fiches à eux, quand, et combien ajoutent sans toucher.

Sources : [RevenueCat 2025](https://revenuecat.com/state-of-subscription-apps-2025), [RevenueCat, repères 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026), [RevenueCat, construire l'offre gratuite](https://www.revenuecat.com/blog/growth/freemium-tier-design).

## Enregistrer le son d'un tuto avec le micro (question de Lucas, 22/12 ; pas un avis juridique)
Rien ne l'empêche : le micro prend ce qu'il entend. Résultats de recherche, textes officiels pas relus en entier.
- **Pour soi, dans son téléphone** : en France, la copie privée le couvre en principe (source licite, usage privé seulement ; le Conseil d'État y a rattaché l'extraction du son de YouTube, d'après Next). YouTube, lui, l'interdit dans ses conditions.
- **Partagé à des amis** : ce n'est plus sûr d'être de la copie privée, et ça devient notre affaire dès que le fichier est chez nous. Un hébergeur n'est pas responsable d'office, mais doit retirer vite ce qu'on lui signale. **Attention : le rythme enregistré d'une partie part tout seul avec une fiche partagée** (amis, mode test).
- **Pour nous** : ne jamais le proposer (pas de bouton, de conseil ni de vidéo de démo « enregistre le tuto ») ; YouTube interdit aux applis qui utilisent son lecteur d'offrir un moyen de séparer ou de télécharger le son. Ne rien promettre non plus sur ce détournement dans la fiche du store.
- Fait : « le son d'un tuto » ajouté à ce qu'on ne partage pas dans les conditions. À faire avant d'ouvrir le partage des prises : l'écran pour lire les signalements ; question à poser au juriste avec la SACEM.

Sources : [Next, Conseil d'État et stream ripping](https://next.ink/news/108456-pour-conseil-detat-stream-ripping-sur-youtube-est-copie-privee.htm), [YouTube, règles des développeurs](https://developers.google.com/youtube/terms/developer-policies-guide), [CCI Paris, responsabilité des hébergeurs](https://www.entreprises.cci-paris-idf.fr/fiches-pratiques/la-responsabilite-des-hebergeurs).

## Codé (23/12)
Médi+ est dans l'appli de tout le monde, en achats d'essai (rien n'est payé, pas de vraie pub). « À vie » : l'idée de Lucas (l'appli reste entière sur le téléphone, seul l'en ligne peut s'arrêter) est écrite sur l'écran d'achat et dans les conditions. Engagements des conditions, confirmés par Lucas le 28/12, à faire relire : préavis de 3 mois, remboursement de la partie d'abonnement pas encore utilisée, 14 jours pour changer d'avis. Pas écrit : rembourser les achats à vie faits juste avant un arrêt.
