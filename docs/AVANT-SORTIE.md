# Avant la sortie : la liste (04/12/2026)

Tableau vert / jaune / rouge avec l'étape de chaque point : https://claude.ai/artifact/Wvzk84U9snvmuSjaV6GDGb. Étapes : 1 fait le 04/12 · 2 maquettes puis code · 3 plus rien de « maquette » · 4 comptes · 5 APK et tests sur téléphones · 6 dossier des stores.
Maquettes 14, 17, 18, 19 et export vidéo : https://claude.ai/artifact/A1LLFdhGF6ypWpzCscJhZ7.

Chaque point dit **ce qu'on fait**. « Lucas » = une décision à prendre par lui. Le contenu (tutos préparés par nous pour chaque morceau, badge « vérifié par l'équipe ») est **mis de côté** : on le règle après avoir fini l'appli.

## A. Notes vocales pas encore traitées
| N° | Ce qu'on fait | Comment |
|---|---|---|
| 20 (**fait**) | Le retour du téléphone ne quitte plus jamais l'appli : au pire, il ramène à l'accueil (Mes fiches) | bug, code direct |
| 15-16 (**fait**) | Page d'une version (D3) : toucher le cœur Médi le fait devenir **rose**, comme un vrai cœur | seule exception à l'accent orange ; code direct |
| 14 | Page d'un morceau : le bandeau du bas « Créer ma version » reprend le bandeau cœur + carnet de D3 | maquette 14A-14C |
| 17 | Créer : l'interrupteur Accords / Arpège, plus petit, sur la même ligne que le nom de la partie | maquette |
| 18 | Embellissements : un geste se fait sur **une seule corde** (corde, case de départ, case d'arrivée) ; plus deux cordes à choisir | maquette |
| 19 | Partie Arpège : une « loupe tablature » qui défile dans la taille d'une carte, puis Médi découpe en accords (doigts à corriger ensuite) | maquette |
| 11, 12, 13 | Déjà faits : à fermer sur GitHub | — |

## B. Export vidéo vers les réseaux (6B, à refaire)
- **Par défaut : la vidéo brute**, rognée, sans rien dessus. Aucune signature, aucune pub.
- **En option, un encadré** que l'on place où on veut sur l'image (coins ou glisser) : les **accords en doigtés** de la fiche, un **petit Médi discret** en haut à gauche de l'encadré, le **rythme** en bas de l'encadré (au choix). Plusieurs parties : elles restent toutes dans l'encadré.
- **En option, le traitement du son** : celui du Labo (« Le son de tes prises »), tel quel pour l'instant (à améliorer plus tard).
- Maquette d'abord.

## C. Ce qui fait encore maquette (bloquant)
1. **Clé YouTube demandée à l'utilisateur** : on la retire. Pas de recherche YouTube dans l'appli pour l'instant (décision du 04/12 : le quota ne tiendra pas) : les tutos = le **lien collé** (YouTube, TikTok, Instagram, lus avec le lecteur officiel dans la fiche) + « Chercher sur YouTube / TikTok » qui ouvre une fenêtre par-dessus l'appli, le lien copié est repris au retour. Plus tard : nos listes de tutos par morceau (contenu).
2. **Faux résultats TikTok / Instagram (« Simulé »)** : retirés. Un lien TikTok ou Instagram collé se lit dans l'appli (lecteurs officiels ; ajouter ces deux sites à la CSP).
3. **Les « bientôt »** : « Le lien de la fiche » (Partager) caché jusqu'aux comptes ; les murs sans déclic cachés ; « D'autres façons de remplir les Médias arrivent bientôt » retiré.
4. **Pochettes Apple** : lire les conditions d'Apple (et de Deezer) avant la sortie. Pistes : garder le lien « Écouter sur Apple Music » sur chaque pochette, ou ne garder que la pochette Médi et ta photo. **Lucas** décide après lecture ; ce n'est pas un avis juridique.

## D. Ce que les stores exigent avec les comptes
1. **Politique de confidentialité à une adresse publique** : une page sur GitHub Pages (`confidentialite.html`), la même que dans l'appli, réécrite pour les comptes.
2. **Supprimer son compte** depuis l'appli (Réglages › Mon compte) **et** depuis une page web (se connecter avec le code par e-mail, puis supprimer). Côté Supabase : une fonction serveur qui efface le compte et ses données.
3. **Déclaration des données** (Google Play « Sécurité des données », Apple « Confidentialité ») : brouillon des réponses préparé dans `docs/` (e-mail = compte ; micro et caméra = sur le téléphone seulement ; fiches et prises = envoyées seulement si synchronisées).

4. **Amis et profils publics (22/12)** : ouverts à tous le 22/12 soir à la demande de Lucas ; reste à faire : (migration `supabase/migrations/20261222120000_amis.sql` appliquée le 22/12 soir) essayer à deux comptes sur de vrais téléphones, nommer Lucas admin pour lire `signalements_liste()` (écran de modération à faire), ~~écrire les conditions d'utilisation~~ (fait le 22/12 : `conditions.html` et Réglages › L'appli ; **Lucas** : mettre l'adresse de contact dans la fiche du Play Store, et y ajouter le nom de l'éditeur une fois son statut choisi ; relecture par un professionnel conseillée avant de vendre), compléter la déclaration des données.

4 bis. **Contre les trolls : fait le 28/12 (`20261228120000_aimes_masquage.sql`, posée)** ; ce qui était demandé le 23/12 : (1) compter pour de vrai les J'aime des versions des autres et trier dessus (aujourd'hui 0 partout, la plus récemment modifiée passe devant) ; (2) une version signalée disparaît tout de suite pour celui qui la signale, et pour tout le monde après 3 signalements de comptes différents, le temps que Lucas regarde ; (3) l'écran des signalements (Retirer / Laisser ; Lucas à nommer admin), **dans un tableau de bord à part** (idée de Lucas, 23/12 : **fait le 23/12, `tableau.html`** ; une page web pour lui seul, avec à traiter, bugs, usage, puis abonnés quand Médi+ existe ; données déjà récoltées : `signalements`, `erreurs`, `mesures`, comptes ; il manque les fonctions de lecture réservées à l'admin ; maquette d'abord). Le son des inconnus reste fermé.

## E. Fragile, pas bloquant
1. **APK** : retester sur de vrais téléphones micro, caméra, fabrication de la vidéo, bouton retour, écran allumé (liste de tests à faire par Lucas + testeurs).
2. **Remontée d'erreurs** : une table Supabase « erreurs », anonyme, sans service tiers (dit dans la politique de confidentialité).
3. **Code en couches (106 fichiers)** : la synchro se branchera sur l'enregistrement des données (`DB` / `LS`), pas sur les écrans ; on remet en ordre seulement ce chemin-là avant la synchro.
4. **Français uniquement** : la V1 sort en français (France, Belgique, Suisse, Québec) ; les autres langues après. **Lucas** confirme.

## F. Dépend de Lucas
- Supabase : la Project URL et la clé anon (`docs/COMPTES.md`).

## G. Tour de l'appli de Lucas (07/12/2026)

Maquettes du 08/12 : https://claude.ai/artifact/S84Ji14oBfdfHUfSPZ42S8 (fiches) et https://claude.ai/artifact/4WQ98JKAmYPvwJW9vpNRN5 (Profil, coffre, carnet, Médi) et https://claude.ai/artifact/WZbmJB1fxEvCoKG72ub17g (métronome, bulles de Créer, vidéo, couleurs spéciales, langues, plusieurs vidéos).
Tableau mis à jour (mêmes feux, 9 étapes) : https://claude.ai/artifact/Wvzk84U9snvmuSjaV6GDGb.
### Choix de Lucas (08/12, liste n° 1-20)
- **Validés, à coder** : O1 (« Ouvrir / Retirer » ; la bulle de Médi ne doit pas cacher le texte qui vient d'apparaître) ; « c1 » sur la bulle « Créer ma version » (lu comme B1) ; coffre C1 + SW2 ; carnet K1 (avec un vrai aperçu de fiche : accords, etc.) ; Médi à habiller : pas d'essai des styles, on garde le cadeau du jour ; 17A ; 18A redessiné dans la DA de l'arpège actuel ; 19A ; T1 ; VC1 ; S1.
- **Gardés tels quels** : bulles de Médi dans Créer (« on est déjà bien ») ; langues : rien à toucher dans l'appli, le contenu s'adapte au pays ; plusieurs vidéos par fiche : pas pour le moment.
- **À refaire (maquettes du 2e tour https://claude.ai/artifact/Vkp1f3V6ksnwPL3i3qxcfq)** : Ranger (garder les groupes, améliorer l'existant) FR1-FR3 ; V1 + nommer les versions partout NV1-NV2 ; les accords qui défilent = une option de l'export vidéo, et l'export refait « comme Instagram » EX1-EX2 ; rythme associé à des accords au calage / en écrivant un rythme RA1-RA2 ; Profil : on ne trouve pas son compte PC1-PC3 ; bas d'un morceau avec ta version (14C refait) BD1-BD3.
- **Écrans à revoir (maquettes)** : « Dans ton carnet · Ouvrir » en bouton séparé Ouvrir / Retirer (avec 14C) ; Ranger = seulement Favoris avec un vrai cœur ou une étoile ; Profil plus compact (Mes prises fait doublon avec le coffre), coffre plus riche, animation Audio / Vidéo ; nom des fiches (deux versions d'un même morceau) ; lecteur qui fait défiler les accords quand ils sont calés (sinon pas de détection automatique proposée) ; un rythme en flèches par accord ; carnet PDF (sommaire + noir et blanc par défaut, restes des bâtons à vérifier, format livret à plier, carnet en images remplacé ou retiré, options) ; bulle « Créer ma version » depuis Découvrir trop grosse.
- **Petites corrections** : les deux petites flèches de Médi sans rien à changer (fiches du moment), vidéo pas centrée, bulles de Médi mal espacées dans Créer, logos du haut (métronome), couleurs spéciales de Médi impossibles à obtenir, labo du coffre (seulement en mode test).
- **Langues** : la V1 en français, anglais, espagnol au moins (remplace « français uniquement », E4). Tutos par morceau = une liste par langue ; morceaux avec tutos et bannière vidéo / morceaux rares avec seulement les versions (contenu, mis de côté).
- **Ce qui se paie** : personnalisation de Médi comme levier de revenu (déblocages, aperçu, petit prix qui débloque beaucoup) ; peut-être la détection automatique des accords, plus de vidéos par fiche (plusieurs prises déjà possibles).
- **Plus tard** : stratégie marketing ; V2 : rythme choisi par la communauté, prises des autres (accord SACEM).

## H. Points à voir avec Lucas (08/12, après la vérification du testeur)
- **J'aime et Favoris dans Mes fiches** (demande de Lucas) : aujourd'hui le cœur de Découvrir = « J'aime » (`gms_likes`, par morceau) et le cœur d'une fiche = « Ranger » (Favoris + groupes, `s.favorite` / `s.groups`). Une fiche ajoutée depuis Découvrir n'affiche pas qu'on a aimé le morceau. À décider : montrer le J'aime dans Mes fiches (et comment), le garder séparé de Favoris (Favoris = simple groupe de rangement perso), ou les fusionner. Maquettes à faire.
- **Refaire les maquettes de toute la phase « créer et imprimer mon carnet »** (demande de Lucas, 08/12, après le carnet en deux temps) : du bandeau « Ton carnet » de Mes fiches au PDF imprimé (choix des fiches, options, aperçu, ce qui sort de l'imprimante : A4 et livret). Plusieurs variantes, puis coder le choix.
- Cartes de Découvrir : le cœur n'apparaît qu'après un J'aime ; un cœur vide toujours visible ?
- Coffre : l'icône caméra du mode Vidéo dépasse du bord de la carte « M'enregistrer » (voulu ou non ?).
- Page d'un morceau : la barre « Créer ma version » cache la dernière ligne tant qu'on n'a pas défilé jusqu'en bas.
- Mots peu clairs pour un débutant : « case », « Les accords que j'entends », « ? », Boum et Basile sans explication hors de la bulle.
- Pas testables dans le bac à sable (à vérifier sur le téléphone) : cadre des vidéos (VC1), export vidéo 6B, lecteurs 3B / L1C avec une vraie prise, geste sur une corde (18A).

### Choix de Lucas sur le 2e tour (08/12, https://claude.ai/artifact/Vkp1f3V6ksnwPL3i3qxcfq)
1. FR3, en beaucoup plus compact : on peut écrire un nouveau groupe tout de suite (si on ne veut pas Favoris), Favoris = une étoile, Médi présenté comme les autres groupes.
2. V1 compact : pas de proposition de nom ; sous le titre du morceau, une sorte de menu déroulant qui ne prend aucune place (on peut ne pas le voir) ; fiches nommées automatiquement « 1re fiche », « 2e fiche »…, modifiables.
3. EX2.
4. RA (rythme pour certains accords) : plus tard.
5. PC (profil + compte) : laissé tel quel (ce sont des options des réglages).
6. BD1, mais le « + » sur la même ligne et beaucoup moins important, voire supprimé : une nouvelle version se fait seulement depuis Mes fiches (ou directement dans Créer, sans ce bandeau).

## I. L'arpège, à refaire (Lucas, fil PC, 09/12)
- Ça ne va toujours pas. L'affichage doit être **celui de la maquette validée** : maquette 3 « Les vraies cordes qui vibrent » de https://claude.ai/artifact/RVwpKCz7etfVtqmeEX4juP (copie : `maquettes/8-arpege-a-la-medi-02-12.html`), à faire confirmer par Lucas.
- Fiche en lecture : pas de loupe ; dans Modifier on l'a alors qu'elle y sert peu.
- Une partie en arpège = **un seul grand arpège** qu'on modifie (aujourd'hui on peut encore en ajouter plusieurs).
- Accords **ou** arpège : on ne change que si la partie est vide (aujourd'hui on peut encore repasser aux accords).

## J. Tous les choix en une page (09/12)
https://claude.ai/artifact/Bu4buVWn9QSmjSSfQnfvsn (copie `maquettes/9-tous-tes-choix-09-12.html`) : arpège A1-A2, loupe L1-L2, Ranger RC1-RC3, plusieurs fiches VA-VB, J'aime / Favoris J1-J3, carnet KA-KB (+ morceau trop long, « Ta fiche en PDF »), cœur Découvrir H1-H2, mots, pochettes, langues, ordre de la suite. Lucas répond dans le fil PC.

## K. Tes réponses du 09/12, en synthèse (rien n'est codé tant que tu n'as pas validé chaque partie)

### Partie 1 · Maquettes à faire (réelles, interactives, dans de vraies fiches)
- **Loupe L1** : dans une vraie fiche en lecture (on touche, on regarde la loupe), + **Modifier** : comment on modifie l'arpège.
- **Plusieurs fiches d'un morceau, façon VB** : écrans réels touchés (fiche, Mes fiches…), avec les vrais accords de l'appli (pas « Em7 G Dsus4 »). Le nom d'une fiche se change **seulement dans Modifier**, pas à la volée.
- **Ranger RC2** : l'étoile de Favoris **dans un Médi**, comme les autres groupes.
- **Mes fiches (façon J1)** : plus de cœur ; à l'endroit du cœur, le **logo du groupe** de la fiche (Médi étoile pour Favoris, Feu de camp…), rien si aucun groupe. On ne « like » pas ses propres fiches.
- **Carnet (façon KA)** : écran 1 = la liste des fiches **beaucoup plus grande** (on en voit et choisit beaucoup) ; écran 2 = l'aperçu de la fiche avec les **options mieux intégrées** (plus de grosses lignes à coche) : **plusieurs variantes**.
- **Bandeau « Créer ma version »** (page d'un morceau) : à refaire comme le bandeau « Garder dans mon carnet » de la page d'une version (même famille visuelle). Pas de petite correction en attendant.
- **Te montrer** ce que veulent dire « case + petit manche dessiné » et « Boum · batterie / Basile · basse hors de la bulle ».
- **Cartes de Découvrir** : on garde H2, + un **compteur de J'aime** sur la carte (Médi + « 0 » quand personne).

### Partie 2 · Décidé, à coder (après ton oui sur la partie 1)
- Arpège **A2** (maquette 3 + la case dans chaque médiator) ; un seul grand arpège par partie ; Accords ou Arpège seulement si la partie est vide.
- Carnet : un morceau trop long passe à la page suivante ; **dans le livret, un morceau sur 2 pages reste sur 2 pages face à face** (page blanche si besoin) ; « Ta fiche en PDF » = même fenêtre que le carnet.
- Mots : « Découper » partout, « Médi reconnaît : ».
- Coffre : la caméra rentre dans la bascule.
- Langue : **français seulement** pour la V1 ; traduire l'appli = la toute dernière étape de la V1.

### Partie 3 · Recherche
- Pochettes : sommes-nous dans les règles d'Apple / Deezer, surtout quand une pochette s'affiche **hors d'une fiche** (sans « Écouter sur Apple Music ») ? Recherche en cours.

### À confirmer
- Compteur de J'aime : sans les comptes, le seul J'aime connu est **le tien** (0 ou 1) ; les vrais chiffres viendront avec les comptes (jamais de faux chiffres). D'accord pour afficher ça en attendant ?
- « Quand on ouvre sa fiche dans Mes fiches, on a son nombre de likes » : ce sera le nombre de J'aime **des autres** sur ta version publiée, donc avec les comptes.

## L. À faire après « Ton Médi » (demande de Lucas, 10/12)
- **Recevoir une vidéo partagée** (menu Partager de TikTok, Instagram, YouTube ou de la galerie → Guitar Memory) : l'appli s'ouvre et propose 1. la mettre dans une de mes fiches, 2. créer une nouvelle fiche avec, 3. créer une fiche vide avec (à remplir plus tard : « si flemme de faire tout de suite, ça arrive souvent »). Aujourd'hui le manifeste ne reçoit que des liens (`share_target` en GET, 19/11) : il faudra un `share_target` en POST avec fichiers + le service worker qui les garde, puis l'équivalent Android (Capacitor) pour l'appli des stores. TikTok / Instagram partagent souvent un lien plutôt que le fichier : à vérifier sur le téléphone de Lucas. Maquette d'abord.

## Supabase (11/12)
- Refermer fiches_medi_a_juger (lecture et juger_fiche_medi réservés aux admins) avant les stores. Ouvert à tous pendant la période de test (migration `20261211140000_a_juger_ouvert.sql`) : retirer la règle `a_juger_lecture_test` et remettre le test `est_admin()` dans `juger_fiche_medi` (révoquer anon).

## M. 15/12 : fait et à faire
- Fait : remontée des bugs (table `erreurs`, `src/js/01-erreurs.js`), page web `supprimer-compte.html` (à donner au Play Store : « URL de suppression du compte »), rappels dans l'appli Android (`39-99999999-zzrappels.js`, `Rappels.java`), page Confidentialité mise à jour.
- Monétisation, merch, IA : `docs/MONETISATION.md` (rien de codé, « ? » à trancher par Lucas).

## N. À faire par Lucas pendant l'essai de l'APK (noté le 19/12)
- **Filmer un vrai exemple de « Partage-la à Médi »** (en même temps que l'essai de l'APK et des comptes Google) : enregistrer son écran en partageant une vraie vidéo vers Médi. Ensuite, refaire la page « Tu as trouvé ta vidéo ? Partage-la à Médi » de « Créer une fiche avec un tuto » (`crPreRender`, `39-9958`, `99-zzztuto-partage.css`) avec cet exemple réel à la place de l'animation dessinée. Aussi dans le tableau à feux https://claude.ai/artifact/Wvzk84U9snvmuSjaV6GDGb (étape 5).


## D5. Ouvert à tous le 22/12 au soir (Lucas), à revoir avant l'envoi au Play Store

Trois interrupteurs, `OUVERT` dans `src/js/39-8-labo.js` (web et APK) :
- `vitrine` : **false** tant que la vraie facturation n'existe pas (aujourd'hui « Faire comme si » donne le pack sans payer) ;
- `prises` : **false** tant que la SACEM n'a pas répondu (et remettre alors les textes de confidentialité et la déclaration) ;
- `plus` (Médi+) : **false** tant qu'on ne peut pas payer pour de vrai ; pour l'ouvrir : produits dans la Play Console, RevenueCat (`plsAchat`, `plsRest`), AdMob + consentement (`plsAd`), le serveur qui écrit `private.medi_plus` avec `source = 'play'` ;
- avant la vente, effacer les essais : `delete from public.reglages_publics where cle = 'achats_test'; delete from private.medi_plus where source = 'test';` et ne plus accepter `source: 'test'` sur le téléphone ;
- faire relire les conditions d'achat (préavis de 3 mois, remboursement de l'abonnement entamé, 14 jours pour changer d'avis : confirmés par Lucas le 28/12) ;
- `medi` : reste à true.

## D5 bis. Prises partagées avec ses amis

Reste à faire :
- essayer avec deux vrais comptes sur l'APK (envoi, écoute, vidéo, retour en privé, suppression du compte) ;
- brancher `private.medi_plus` sur la facturation (`video_test` retiré le 23/12 : la vidéo demande Médi+, même d'essai) ;
- relire le forfait et les prix de Supabase (`docs/HEBERGEMENT.md`), et compresser la vidéo avant l'envoi (480p) : aujourd'hui le fichier part tel quel ;
- avis juridique avant tout partage « public ».
