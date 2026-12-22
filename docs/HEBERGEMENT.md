# Héberger les prises : quotas et tableau d'alerte (22/12/2026)

Décision de Lucas (22/12) : un serveur pour **l'audio**, au minimum, avec un quota ; la vidéo plus tard et très limitée. Droits (SACEM, Apple…) : on avance petit, on écrit aux ayants droit pendant les tests, on change si la réponse est non.

**Tous les chiffres ci-dessous sont des estimations.** Prix de Supabase cités de mémoire (offre Pro ≈ 25 $/mois avec 100 Go de stockage et 250 Go de trafic sortant, puis ≈ 0,02 $/Go stocké et ≈ 0,09 $/Go sorti) : **à relire sur leur page de prix avant de coder**. Rien n'est mesuré.

## Ce que pèse une prise

| | Réglage | Poids |
|---|---|---|
| Audio « qualité légère » | Opus mono 32 kb/s | ≈ 0,25 Mo par minute |
| Vidéo très limitée | 480p, ≈ 800 kb/s | ≈ 6 Mo par minute (25 fois l'audio) |

Une prise privée ne part jamais : seules les prises « Amis » ou « Publique » sont envoyées.

## Quotas proposés au départ

| | Gratuit | Médi+ |
|---|---|---|
| Audio en ligne | 30 min en tout, 5 min par prise | 3 h en tout, 10 min par prise |
| Vidéo en ligne | non | 30 min en tout, 2 min par vidéo (choix du 22/12, écrit sur le serveur) |

30 min d'audio = 7,5 Mo par personne au pire.

## Tableau d'alerte

Hypothèses : 1 inscrit sur 5 partage, 10 min en moyenne ; chacun écoute 20 min des autres par mois ; 2 % d'abonnés à Médi+ ; ≈ 3,40 € nets par abonné et par mois (3,99 € moins 15 % du store).

| Inscrits | Stockage audio probable (au pire) | Écoute par mois | Coût serveur par mois | Médi+ à 2 % | Feu | Quoi autoriser |
|---|---|---|---|---|---|---|
| 100 (tests) | 0,05 Go (0,75 Go) | 0,5 Go | 0 € (offre gratuite) | ≈ 7 € | vert | audio 30 min ; pas de vidéo |
| 1 000 | 0,5 Go (7,5 Go) | 5 Go | ≈ 25 € (Pro, de toute façon utile) | ≈ 70 € | vert | pareil ; vidéo en essai pour Médi+ |
| 10 000 | 5 Go (75 Go) | 50 Go | ≈ 25 € | ≈ 680 € | vert | vidéo Médi+ (3 × 60 s) |
| 100 000 | 50 Go (750 Go) | 500 Go | ≈ 50 à 70 € | ≈ 6 800 € | vert, à surveiller | 1 vidéo de 30 s en gratuit possible |

Lecture : **l'audio ne coûte presque rien**. Ce qui coûte, c'est la vidéo (100 000 inscrits avec une minute de vidéo chacun = 600 Go, et l'écoute pèse 25 fois plus) et surtout le temps passé à modérer.

## Les alertes (à regarder une fois par semaine)

| Signal | Orange | Rouge | Geste |
|---|---|---|---|
| Stockage | 70 % de ce qui est inclus | 90 % | baisser le quota des nouveaux inscrits (30 → 15 min), jamais celui des prises déjà en ligne |
| Trafic sortant | 70 % | 90 % | qualité plus légère à l'écoute, mise en cache |
| Coût serveur / revenus | plus de 20 % | plus de 50 % | vidéo réservée à Médi+, quota gratuit réduit |
| Signalements en attente | plus de 24 h | plus de 48 h | couper le partage public (Amis seulement) le temps de rattraper |
| Demande d'un ayant droit | une seule | | retirer tout de suite, répondre, noter |

Seuil de rentabilité du serveur (22/12, prix à 2,99 € et 24,99 €, TVA et part du store retirées : 2,12 € par mois au mois, 1,48 € à l'année) : environ **12 abonnés au mois, ou 17 à l'année**, paient l'offre Pro. Le tableau ci-dessus comptait 3,40 € : diviser sa colonne « Médi+ » par deux environ.

## Ce qu'il faut avoir avant d'ouvrir (minimum)

- Conditions d'utilisation (ce qu'on a le droit d'envoyer) et âge minimum.
- Signaler une prise, bloquer quelqu'un, retrait rapide, une adresse de contact pour les ayants droit.
- Supprimer mon compte = supprimer aussi ses prises en ligne.
- Mettre à jour `docs/DECLARATION-DONNEES.md`, `confidentialite.html` et la page Confidentialité de l'appli (l'audio sort du téléphone).
- Avis d'un juriste avant l'ouverture au public (hébergeur, article 17, SACEM) : ce document n'en est pas un.

Maquette du réglage Privée / Amis / Publique d'une prise : https://claude.ai/artifact/JpYYemQguL9LJtUtFkFaRN
