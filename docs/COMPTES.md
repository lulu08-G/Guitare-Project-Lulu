# Les comptes (Supabase) : à faire par Lucas

Le code est prêt (`src/js/39-999998-compte.js`). Tant que l'adresse et la clé publique du projet sont vides, l'appli ne montre aucun bouton de connexion.

## 1. Créer le projet
1. Sur supabase.com : créer un compte, puis « New project ».
2. Nom : `guitar-memory`. Région : **Europe (Frankfurt ou Paris)**. Garder le mot de passe de la base pour toi (il ne va jamais dans l'appli).

## 2. Le code par e-mail
1. Authentication › Providers › Email : activé. « Confirm email » activé.
2. Authentication › Email Templates › « Magic Link » : remplacer le texte par un message qui contient `{{ .Token }}` (le code à 6 chiffres), par exemple :
   « Ton code Guitar Memory : {{ .Token }} (il marche 1 heure). »
3. Plus tard (avant les stores) : brancher un vrai service d'envoi d'e-mails (Authentication › SMTP), l'envoi gratuit de Supabase est limité à quelques e-mails par heure.

## 3. Google
1. Sur console.cloud.google.com : un projet, puis « Identifiants » › « ID client OAuth » › type « Application Web ».
2. « URI de redirection autorisés » : l'adresse que Supabase montre dans Authentication › Providers › Google (elle finit par `/auth/v1/callback`).
3. Recopier l'ID client et le secret client dans Supabase (Providers › Google), activer.

## 4. Les adresses de retour
Authentication › URL Configuration : dans « Redirect URLs », ajouter l'adresse exacte où l'appli est en ligne (celle de GitHub Pages, avec et sans `index.html`), pour que Google renvoie bien dans l'appli. La connexion Google passe par un code à usage unique (PKCE) : rien d'autre à régler.

## 5. Me donner deux choses
Dans Project Settings › API : la **Project URL** et la clé **anon public**. Ce sont les seules à mettre dans l'appli : la clé `service_role` ne doit **jamais** être donnée ni mise dans le code.

## Ensuite (côté code)
- Les tables (fiches, prises) avec les règles RLS : chacun ne lit et n'écrit que les siennes.
- La synchro du carnet, puis la page Confidentialité à réécrire (elle dit aujourd'hui « pas de compte »).
- L'APK : le retour de Google dans l'appli passera par un lien profond (Capacitor), à régler à ce moment-là.
