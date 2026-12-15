# Monétisation, boutique, idées payantes (15/12/2026)

Rien n'est codé. Liste de Lucas du 15/12 + mes recos. **À trancher par Lucas** (les choix marqués « ? »).
Règle du projet : jamais de faux chiffres ; la monétisation vient à la fin, mais on la prépare avant la sortie.

## 1. Le modèle (proposé)
| | Gratuit | Médi+ (abonnement) |
|---|---|---|
| Fiches | 10 ? (Lucas : 3, 5, 8 ou 10) puis **une pub regardée de soi-même = une fiche de plus** | illimitées |
| Mes prises par fiche | 2 ? (Lucas : 1, 2 ou 3) puis pub = une prise de plus | illimitées |
| Personnalisation de Médi | les pièces libres + défis + cadeau du jour | toute la loge |
| Mini-cours de Médi | le 1er de chaque mur ? | tous |
| Son des prises (amélioré) + export vidéo sans signature ? | — | oui |
| IA (fiche remplie toute seule, flèches du rythme) | — | oui (plus tard, voir §3) |

- **Prix** : 3,99 €/mois (Lucas). Ajouter **l'année** (ex. 24,99 €, « 2 mois offerts » se calcule, pas de faux rabais) et **à vie** (achat unique, ex. 59,99 € ?). Essai gratuit 7 jours (Google le gère).
- **Ma reco sur les seuils** : 10 fiches et 2 prises par fiche. Le cœur de l'appli = « mes fiches avec MA prise » : bloquer à 3 fiches empêche de s'attacher. On bloque quand la personne tient à son carnet.
- **Pubs** : seulement « récompensées » (on choisit de la regarder, bouton à côté de « Médi+ »), jamais de pub qui s'impose, jamais pendant qu'on joue. Elles rapportent peu (quelques centimes par vue) : leur vrai rôle est de laisser passer sans payer.
- **Packs de Médi** (déjà dans « Ton Médi », 1,99 € / 4,99 €) : inclus dans Médi+ ; restent achetables seuls.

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
