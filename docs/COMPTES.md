# Les comptes (Supabase) : où on en est, ce que tu fais, ce que je peux faire

Mis à jour le 10/12/2026. Ton projet Supabase s'appelle `vbdubsywwosarrudbsgp` (son adresse et sa clé **publique** sont déjà dans l'appli). Le mot de passe de la base et la clé secrète (`service_role` / `sb_secret_…`) ne vont **jamais** dans l'appli ni dans un message.

## 1. Où on en est

| | État |
|---|---|
| Connexion Google + e-mail avec un code à 6 chiffres, « Mon compte » dans les réglages | **Codé**, visible seulement en mode test (`?beta`) |
| Réglages du projet côté Supabase (e-mail, adresses de retour, Google) | **À faire par toi** (partie 2, environ 20 min) |
| Tables du carnet + règles de sécurité | **À faire** : je peux l'écrire (partie 3) |
| Synchro du carnet entre téléphone et serveur | À coder après les tables |
| Page Confidentialité (elle dit encore « pas de compte ») | À réécrire avant les stores |
| Retour de Google dans l'appli Android (lien profond Capacitor) | Avec l'appli des stores |

## 2. Ce que toi seul peux faire

Les noms des menus de Supabase et de Google changent parfois un peu : cherche le plus proche.

### Étape 1. Le code par e-mail (5 min)
1. supabase.com, ton projet, menu de gauche **Authentication**.
2. **Sign In / Providers** › **Email** : activé. Vérifie aussi :
   - « Confirm email » : activé ;
   - « Email OTP Length » : **6** (l'appli attend 6 chiffres) ;
   - « Email OTP Expiration » : 3600 (1 heure).
3. **Emails** › **Templates**. Il faut changer **deux** modèles, car un nouveau compte reçoit « Confirm signup » et un compte qui existe reçoit « Magic Link ».
   - **Confirm signup** : sujet « Ton code Guitar Memory », message :
     ```html
     <h2>Ton code Guitar Memory</h2>
     <p>Tape ce code dans l'appli : <strong>{{ .Token }}</strong></p>
     <p>Il marche 1 heure. Si tu n'as rien demandé, ignore cet e-mail.</p>
     ```
   - **Magic Link** : le même sujet et le même message.
4. Plus tard, avant les stores : un vrai service d'envoi d'e-mails (Emails › SMTP Settings). L'envoi gratuit de Supabase est limité à quelques e-mails par heure : assez pour tester, pas pour la sortie.

### Étape 2. Les adresses de retour (3 min)
1. Ouvre l'appli sur ton téléphone et recopie l'adresse de la barre du navigateur, sans le `?beta`. C'est sans doute `https://lulu08-g.github.io/Guitare-Project-Lulu/`.
2. **Authentication** › **URL Configuration** :
   - « Site URL » : cette adresse ;
   - « Redirect URLs » › « Add URL » : la même adresse suivie de `**`, par exemple `https://lulu08-g.github.io/Guitare-Project-Lulu/**`. Les deux étoiles couvrent aussi `index.html` et `?beta`.

### Étape 3. Google (10 à 15 min, le plus long)

**A. Chez Google** : console.cloud.google.com, avec ton compte Google.
1. En haut, choisis un projet, puis « Nouveau projet ». Nom : « Guitar Memory ». Créer.
2. Menu › **API et services** › **Écran de consentement OAuth** (ou « Google Auth Platform »). Remplis :
   - nom de l'appli : « Guitar Memory » ;
   - e-mail d'assistance : ton adresse ;
   - public : **Externe** ;
   - tes coordonnées.

   Ne mets **pas** de logo pour l'instant : un logo oblige Google à vérifier l'appli, ce qui prend des jours.
3. **Audience** (ou « Utilisateurs test ») : ajoute ton adresse Gmail. Tant que l'appli est « En test », seuls ces comptes peuvent se connecter. On la passera « En production » avant les stores.
4. **Clients** (ou « Identifiants » › « Créer des identifiants » › « ID client OAuth ») :
   - type : **Application Web** ;
   - nom : « Guitar Memory web » ;
   - « URI de redirection autorisés » › « Ajouter » : `https://vbdubsywwosarrudbsgp.supabase.co/auth/v1/callback`.
5. Créer. Google affiche un **ID client** et un **Secret client**. Garde le secret pour toi : ne l'envoie à personne, même pas à moi.

**B. Chez Supabase** : **Authentication** › **Sign In / Providers** › **Google**.
1. Active-le et colle l'ID client et le Secret client.
2. La « Callback URL » affichée doit être celle de l'étape A.4.
3. Save.

### Étape 4. Essayer (2 min)
1. Ouvre l'appli avec `?beta`, puis Profil › la roue des réglages › **Mon compte**.
2. Essaie « Continuer avec Google », puis l'e-mail (tu reçois un code, tu le tapes).
3. Dis-moi ce qui marche ou pas. Si ça marche, je retire le « mode test seulement » de la connexion quand tu le décides.

## 3. Ce que je peux faire moi-même

- **Déjà fait** : tout le code de connexion (Google sécurisé par code à usage unique, e-mail + code, session gardée, déconnexion).
- **Les tables et les règles de sécurité.** Deux façons de faire :
  1. **Sans rien me donner** : je t'écris le script, tu le colles dans Supabase › **SQL Editor** › « Run » (1 min). Le brouillon est plus bas.
  2. **Je le fais moi-même**, il me faut deux choses :
     - que tu autorises cette session à joindre ton projet Supabase (une fenêtre te le demandera, aujourd'hui elle est bloquée) ;
     - un **jeton d'accès** Supabase (supabase.com › ton compte › Access Tokens › « Generate new token »), donné seulement dans la fenêtre sécurisée que je t'ouvrirai, jamais dans le chat.

     Avec ça, je peux aussi faire les étapes 1 et 2 à ta place. Attention : ce jeton ouvre tous tes projets Supabase, supprime-le quand j'ai fini. Google (étape 3) reste à toi, il faut ton compte Google.
- **Ensuite** : la synchro du carnet, la page Confidentialité, la suppression du compte (obligatoire sur les stores).

## 4. Ton agent Supabase et la « base de fiches »

Il y a **deux choses différentes**, à ne pas mélanger dans la même table :

1. **Le carnet de chacun** : ses fiches, privées. Chacun ne lit et n'écrit que les siennes.
2. **La base de fiches de l'équipe** : les fiches Médi « Officiel » de Découvrir. Lisible par tous, écrite seulement par nous (tableau de bord ou clé secrète côté serveur, jamais depuis l'appli).

**Le format d'une fiche** = celui du fichier de sauvegarde de l'appli (Réglages › Mes fiches › Sauvegarder) : un objet `{app:'gms', v:3, kind:'backup', sheets:[…]}`. Chaque élément de `sheets` est une fiche complète : `title`, `artist`, `capo`, `tempo`, `parts` (accords, rythme, arpège…), `memo`, `links`, `song` (pochette)… Pour que l'appli lise les fiches de ton agent sans conversion, il faut qu'il range **une fiche de ce format** dans une colonne `data` (jsonb). Le plus simple : demande-lui d'écrire dans le dépôt (`docs/`) les tables qu'il a créées, et je branche l'appli dessus.

### Brouillon du script (ne pas lancer avant d'avoir vu ce que ton agent a créé)
```sql
-- 1. Le carnet de chacun (privé)
create table public.fiches (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  primary key (user_id, id)
);
alter table public.fiches enable row level security;
create policy "fiches : les miennes (lire)" on public.fiches for select using ((select auth.uid()) = user_id);
create policy "fiches : les miennes (ajouter)" on public.fiches for insert with check ((select auth.uid()) = user_id);
create policy "fiches : les miennes (changer)" on public.fiches for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "fiches : les miennes (supprimer)" on public.fiches for delete using ((select auth.uid()) = user_id);

-- 2. La base de l'équipe (lecture pour tous, écriture par le tableau de bord seulement)
create table public.fiches_equipe (
  id text primary key,
  titre text not null,
  artiste text,
  data jsonb not null,
  publiee boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.fiches_equipe enable row level security;
create policy "équipe : lecture des fiches publiées" on public.fiches_equipe for select using (publiee);
```

**Les prises (audio, vidéo)** iront plus tard dans un espace de fichiers privé (Storage, dossier `prises/<ton id>/…`). L'offre gratuite de Supabase ne donne que 1 Go de fichiers pour **tous** les utilisateurs : au début, on synchronise les fiches seulement, les prises restent dans le téléphone.
