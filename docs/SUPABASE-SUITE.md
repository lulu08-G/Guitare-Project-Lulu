# Supabase : la suite (note de passage, 11/12/2026)

## Fait le 11/12 (session suivante)
- Jeton d'accès : dans les secrets réseau de l'environnement (`api.supabase.com`), donné par Lucas avec le formulaire.
- La table `fiches_medi` n'avait jamais été posée : faite, avec les deux nouvelles migrations (suivi dans `supabase_migrations.schema_migrations`).
- **Point 1** : fonction `lien` publiée (sans vérification JWT). Mais sur le lien de test elle rend `introuvable` : Instagram ne redirige
  pas les serveurs de Supabase. Creusé le 11/12 : Instagram leur sert sa page d'erreur (`pageID: httpErrorPage`, 200, sans
  redirection ni lien de la vidéo dans la page) : il bloque les requêtes de serveurs non connectés. On ne contourne pas sa protection
  (règles d'Instagram). Piste retenue : dans l'appli des stores (Capacitor), le téléphone suit lui-même le lien (requête native, pas de
  CORS). D'ici là : « Ouvrir dans Instagram ». La fonction reste en ligne (inoffensive).
- **Point 2** : table `carnet` + `carnet_envoyer` + `supprimer_mon_compte` (`20261211120000_carnet.sql`) ; appli `src/js/39-99999999-zsynchro.js`.
  Testé de bout en bout avec un compte d'essai (supprimé) : 3 téléphones, même carnet sans doublons, modif / suppression / groupes en ~3 s,
  hors ligne rattrapé. Mode test seulement (`sbOn`).
- **Point 3** : `20261211120100_fiches_a_juger.sql` ; Labo › « Fiches de Médi » : onglet « Dépôts de l'agent » en direct, jugements sur le serveur.
  **Reste** : faire de Lucas un admin. Quand il s'est connecté une fois (mode test), une session fait
  `insert into private.admins select id from auth.users` en vérifiant d'abord qu'il est le seul compte (jamais d'e-mail dans le dépôt).


Pour la session qui reprend. Lucas dira : « lis `docs/SUPABASE-SUITE.md` et fais-le ».
Réponses courtes, en français, sans jargon.

## Avant tout
- Le jeton d'accès Supabase est censé être dans les secrets réseau de l'environnement (hôte `api.supabase.com`, Bearer). Le vérifier par un appel en lecture à l'API de gestion. S'il manque : le demander avec le formulaire sécurisé (`request_credential`), **jamais dans le chat ni en photo**.
- Un ancien jeton a été montré en photo : il doit être révoqué. Ne jamais réutiliser un jeton vu dans une image.
- Règles de Lucas : jamais de clé, jeton, e-mail ou identifiant dans le dépôt ; jamais la clé `service_role` dans l'appli ; la clé publique (« publishable ») peut y être. Le Gmail de l'appli, le secret Google : Lucas les saisit lui-même dans Supabase.
- Projet : `SB_URL` / `SB_KEY` dans `src/js/39-999998-compte.js`. `sbOn()` exige le mode test (`IS_TEST`) tant que Lucas n'a pas essayé.

## 11/12 après-midi : réglages Supabase
- Faits par Claude (API) : Site URL + Redirect URLs `https://lulu08-g.github.io/Guitare-Project-Lulu/**`, code e-mail à 6 chiffres (1 h).
- Bloqués : les modèles d'e-mail (`{{ .Token }}`) exigent un SMTP perso sur le plan gratuit → Lucas fait l'étape 1.4 de `docs/COMPTES.md`
  (Gmail de l'appli), puis Claude pose les modèles. Google : étape 3 de `docs/COMPTES.md`, par Lucas (ID + secret client).
- Appli : sans Google activé, « Continuer avec Google » le dit au lieu d'ouvrir la page d'erreur de Supabase.

## Point 1 : publier la fonction `lien`
- Code : `supabase/functions/lien/index.ts` (lien court Instagram `instagram.com/share/…` → vraie adresse `/reel/<code>/`).
- Publier **sans vérification JWT** (l'appli envoie seulement l'en-tête `apikey`). Équivalent de `supabase functions deploy lien --no-verify-jwt`.
- Vérifier avec le lien donné par Lucas : `https://www.instagram.com/share/_qSyb0JPe` → doit rendre `{url}`.
- Côté appli, déjà prêt : `src/js/39-99999999-zliens.js` (`vIgFind`).

## Point 2 : les comptes, « comme les autres applis »
Choix de Lucas : on se connecte, **tout le carnet est affiché et sauvegardé en temps réel**, transparence totale. Hors ligne, ça marche et ça rattrape au retour. Le fichier de sauvegarde devient secondaire (hors ligne, s'échanger des fiches).
- Sur le serveur : les données légères seulement : fiches (`sheets`), groupes, épinglées, préférences utiles (`gms_prof`…).
- **Les prises audio / vidéo restent sur le téléphone pour l'instant** (Lucas : « tout en local »). Une fiche synchronisée garde la référence de ses prises, sans le fichier.
- Tables avec RLS par utilisateur (`auth.uid()`), une ligne par fiche (id de la fiche, contenu jsonb, date de modification, supprimée oui / non). Le plus récent gagne.
- Appli : file d'attente hors ligne, envoi à chaque `DB.put`, réception en temps réel (Realtime) ; à la 1re connexion, fusion du carnet du téléphone avec celui du compte (rien n'est perdu).
- Connexion Google + e-mail avec code à 6 chiffres, déjà codées (`39-999998-compte.js`) ; « Supprimer mon compte » (obligatoire pour les stores).
- Visible chez tout le monde = maquette validée par Lucas avant. Rester en mode test tant qu'il n'a pas essayé.

## Point 3 : l'agent du ZBook dépose des fiches à noter
- Son agent (sur son PC) appelle **`deposer_fiche_medi(p_jeton text, p_lot text, p_resultat jsonb)`** : garder **exactement** ce nom et ces paramètres.
- Le jeton de dépôt reste chez Lucas. Dans la base, seulement son empreinte SHA-256 :
  `7802c6de4c8f1b428b8da764a18735cdc92ef51f4f2fdaefa9f5c8159dc04755`. Ne créer aucune autre clé.
- À créer : table `fiches_medi_a_juger` (lot, résultat jsonb, verdict, note, date) ; `private.admins` + `est_admin()` ; table des empreintes de jetons ; `deposer_fiche_medi` (security definer, compare `sha256(p_jeton)` à l'empreinte) ; `juger_fiche_medi(...)` réservée aux admins.
- Labo (mode test) › « Fiches de Médi » (`src/js/39-99999999-pilote.js`) : les dépôts apparaissent **en temps réel**, les jugements (Bonne / À corriger / À jeter + note) sont enregistrés sur le serveur (aujourd'hui : `gms_pilote_juge` sur le téléphone).
- Déjà en place : table `fiches_medi` (`supabase/migrations/20261210120000_fiches_medi.sql`, `docs/supabase-fiches.md`).

## Livrer
Comme d'habitude (`CLAUDE.md`) : migrations dans `supabase/migrations/`, build, smoke « OK », une ligne datée dans « État actuel ».
