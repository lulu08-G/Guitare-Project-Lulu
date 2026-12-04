# Audit performance et sécurité (04/12/2026)

## Sécurité : corrigé
- **Injection de code (XSS)** : chaque champ texte des fiches (titre, artiste, parties, accords, notes, liens, groupes, prises, morceaux) a été rempli d'une charge piégée, puis 18 écrans ont été parcourus : aucune exécution. Seul trou trouvé : les liens `javascript:` (un lien de tuto piégé s'exécutait au toucher). Maintenant `safeUrl` (`01-debut.js`) n'accepte que http(s), à l'affichage comme à l'ouverture.
- **Recherche de morceaux (Apple, Deezer)** : leur réponse est un script (JSONP) qui tournait avec tous les droits de l'appli (fiches, session du compte, clé GitHub du micro de débug). Il tourne maintenant dans un cadre isolé (`sandbox`, `MO_BOX` dans `39-9975`) qui ne renvoie que du texte JSON.
- **Connexion Google** : passée en PKCE. Avant, un lien piégé contenant la session de quelqu'un d'autre (`#access_token=…`) connectait l'appareil à ce compte (et le carnet aurait été envoyé chez lui). Maintenant seul un code demandé depuis cet appareil, avec son secret, ouvre une session.
- **Politique de contenu (CSP)** dans `00-head.html` : la page ne peut charger que l'appli et les services qu'elle utilise (Apple, Deezer, YouTube, Supabase, GitHub, AudD…). Un script injecté ne pourrait pas envoyer de données ailleurs. **Un nouveau service = l'ajouter dans cette ligne**, sinon il est bloqué.
- **Import / restauration** : un fichier est remis en forme (`sheetClean`) : textes en texte, listes en listes, liens http(s) seulement, médias seulement en `data:` (avant, un fichier pouvait faire appeler n'importe quelle adresse).
- Lecteur YouTube : l'origine des messages est vérifiée exactement (`youtube.com` ou `youtube-nocookie.com`).

## Sécurité : vérifié, rien à faire
- Aucune clé ni mot de passe dans le code. La clé « anon » de Supabase est publique par nature ; ce sont les règles RLS qui protègent (à écrire avec les tables).
- Les messages d'erreur et les notifications s'écrivent en texte (pas de HTML), les e-mails sont échappés.
- Liens externes en `noopener`.

## Sécurité : à garder en tête
- `'unsafe-inline'` reste dans la CSP (l'appli utilise des `onclick` dans le HTML) : la CSP limite les dégâts, elle n'empêche pas tout. À retirer un jour si on passe à des écouteurs.
- La clé GitHub du micro de débug et la clé YouTube restent dans le téléphone (localStorage), seulement en mode test.
- Avant les stores : un relais serveur pour Apple / Deezer / YouTube (plus de JSONP, plus de clé YouTube dans le téléphone), et les règles RLS relues.

## Performance (téléphone moyen simulé, processeur ÷ 4)
- Polices **dans l'appli** (`fonts/`, Inter + Bricolage Grotesque, licence OFL) au lieu de Google Fonts : plus d'attente d'un autre serveur, plus d'adresse IP envoyée à Google, polices disponibles hors ligne dès la 1re ouverture. Premier affichage 308 → 204 ms, chargement 686 → 471 ms.
- Hors ligne : si le réseau ne répond pas en 3 s (métro, réseau faible), l'appli s'ouvre depuis le cache (`sw.js`, cache `gm-v3`) au lieu d'attendre.
- Pochettes : l'analyse de l'image (cadre, image vide) n'est faite qu'une fois par pochette, plus à chaque affichage d'une liste.
- Barre du bas : la pastille se place à l'image suivante (avant, elle forçait un recalcul complet de la page à chaque changement d'onglet).
- Au repos : aucune boucle d'animation en JavaScript, deux minuteries légères (coupées quand l'appli est en arrière-plan).
