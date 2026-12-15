# Les comptes (Supabase) : ce qui reste à faire

Mis à jour le 14/12/2026. Projet Supabase : `vbdubsywwosarrudbsgp`.
Le mot de passe de la base, la clé secrète (`service_role` / `sb_secret_…`), le mot de passe du Gmail et le secret Google ne vont **jamais** dans l'appli, dans le dépôt ni dans un message.

## 1. Où on en est (vérifié le 14/12 sur ton projet)

| | État |
|---|---|
| Code de connexion (Google, e-mail + code à 6 chiffres, Mon compte) | Fait, en mode test (`?beta`) |
| Tables du carnet + synchro + « Supprimer mon compte » | Fait (11/12), en mode test |
| Code à 6 chiffres, durée 1 h | Fait |
| Adresses de retour (Site URL, Redirect URLs) | Fait |
| Envoi des e-mails par le Gmail de l'appli (SMTP) | Fait (14/12) |
| Modèles d'e-mail « Ton code Médi » | Fait (14/12) |
| Connexion Google (site) | Fait (14/12), à essayer |
| Connexion Google dans l'appli Android (fenêtre du téléphone) | Codée (15/12), client Android créé par toi (15/12) ; à essayer sur le téléphone (APK de test) |
| Page Confidentialité, retour de Google dans l'appli Android | Plus tard, avant les stores |

**Ce que je peux faire seul** : un jeton d'accès Supabase est rangé dans les secrets de cet environnement, je peux donc changer les réglages du projet moi-même (modèles d'e-mail, adresses, durées, tables). Tu n'as plus d'allers-retours à faire pour ça. Je ne fais à ta place que ce qui ne demande **aucun mot de passe** : le mot de passe du Gmail et le secret Google, c'est toi qui les tapes dans Supabase.

## 2. Étape A : les e-mails partent du Gmail de l'appli (10 min)

Pourquoi : l'envoi gratuit de Supabase n'écrit qu'à toi, quelques fois par heure, en anglais, et sans modèle modifiable. Avec le Gmail de l'appli, les testeurs reçoivent leur code, en français.

**Pourquoi la validation en deux étapes ?** Gmail ne laisse aucune appli envoyer des e-mails avec le vrai mot de passe du compte. Il faut un « mot de passe d'application » (16 lettres, rien que pour Supabase), et Google ne propose ces mots de passe **que** si la validation en deux étapes est active. Cela concerne **le Gmail de l'appli** (celui qui envoie), pas ton compte perso.

### A1. Sur le Gmail de l'appli
1. Connecte-toi au Gmail de l'appli, puis ouvre myaccount.google.com.
2. **Sécurité** › « Validation en deux étapes » › Activer (Google te demande un numéro de téléphone : le tien convient).
3. Ouvre myaccount.google.com/apppasswords (ou cherche « Mots de passe des applications » dans la barre de recherche du compte).
4. Nom : « Supabase » › Créer. Google affiche 16 lettres. Garde la fenêtre ouverte, elles ne s'affichent qu'une fois. Ne les envoie à personne, même pas à moi.

### A2. Dans Supabase
1. supabase.com › ton projet › **Authentication** › **Emails** › onglet **SMTP Settings** › « Enable custom SMTP » : activé.
2. Remplis :
   - Sender email : le Gmail de l'appli
   - Sender name : `Médi`
   - Host : `smtp.gmail.com`
   - Port : `465`
   - Minimum interval : laisse la valeur proposée
   - Username : le Gmail de l'appli (en entier, avec `@gmail.com`)
   - Password : les 16 lettres, **sans les espaces**
3. Save.
4. Écris-moi « SMTP fait » : je pose les deux modèles d'e-mail (« Ton code Médi ») et je vérifie le tout.

## 3. Étape B : la connexion Google (15 min)

### B1. Chez Google (connecté avec le Gmail de l'appli)
1. console.cloud.google.com › en haut, le sélecteur de projet › « Nouveau projet » › nom `Médi` › Créer, puis choisis-le.
2. Menu ☰ › **API et services** › **Écran de consentement OAuth** (parfois « Google Auth Platform » › Commencer) :
   - nom de l'appli : `Médi` ;
   - e-mail d'assistance : le Gmail de l'appli ;
   - type d'utilisateurs : **Externe** ;
   - coordonnées du développeur : le Gmail de l'appli ;
   - pas de logo pour l'instant (un logo oblige Google à vérifier l'appli, plusieurs jours).
3. **Audience** › « Utilisateurs test » › ajoute ton Gmail perso et celui de chaque testeur (100 au plus). Tant que l'appli est « En test », eux seuls peuvent se connecter.
4. **Clients** › « Créer un client » (ou « Identifiants » › « Créer des identifiants » › « ID client OAuth ») :
   - type : **Application Web** ;
   - nom : `Médi web` ;
   - « URI de redirection autorisés » › Ajouter : `https://vbdubsywwosarrudbsgp.supabase.co/auth/v1/callback`
   - Créer. Google affiche un **ID client** et un **Code secret du client**.

### B2. Dans Supabase
1. **Authentication** › **Sign In / Providers** › **Google** › activé.
2. Colle l'ID client et le Code secret du client › Save.
3. Écris-moi « Google fait » : je vérifie que c'est bien branché (sans voir le secret).

## 3 bis. Étape C : Google dans l'appli Android (3 min)

Dans l'appli Android, la connexion passe par la fenêtre de Google du téléphone : un toucher, « Médi » à l'écran, pas de page web. Google doit seulement savoir que l'APK vient de nous.

1. console.cloud.google.com (Gmail de l'appli), projet `Médi` › **Clients** › « Créer un client ».
2. Type : **Android**. Nom : `Médi Android (test)`.
3. Nom du package : `com.mediguitare.app`
4. Empreinte du certificat SHA-1 : `6C:EF:A0:78:21:AA:37:3C:E8:1C:96:E0:7C:2C:A7:B1:00:25:AB:7B`
   (la clé de **test** des APK fabriqués par GitHub ; rien de secret).
5. Créer. Rien à copier ni à coller dans Supabase.

Avant le Play Store, on refera la même chose avec l'empreinte de la Play Console (Intégrité de l'appli › Signature d'application).

## 4. Essayer (2 min)
1. Ouvre l'appli avec `?beta` › Profil › roue des réglages › **Mon compte**.
2. Essaie « Continuer avec Google », puis l'e-mail (tu reçois un code, tu le tapes).
3. Dis-moi ce qui marche. Ensuite : je te passe administrateur (Labo › Fiches de Médi), et la connexion sort du mode test quand tu le décides.

## 5. Le jeton d'accès
Il ouvre **tous** tes projets Supabase. Quand les comptes seront finis, supprime-le (supabase.com › ton compte › Access Tokens) ; si on en a encore besoin, tu en recrées un et tu le donnes par le formulaire sécurisé, jamais dans le chat ni en photo. L'ancien jeton montré en photo (« Claudego ») doit être révoqué.

## 6. Pour mémoire
- Gmail envoie quelques centaines d'e-mails par jour : assez pour les tests. Avant les stores, un service d'envoi avec un nom de domaine (meilleure arrivée, pas dans les spams).
- Les prises (audio, vidéo) restent dans le téléphone : l'offre gratuite n'a que 1 Go de fichiers pour tout le monde.
- Base de fiches de l'équipe : table `fiches_medi`, voir `docs/supabase-fiches.md`.
