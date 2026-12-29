# Médi+ dans l'appli (maquette réelle du 22/12, rien dans l'appli)

**23/12 : Médi+ est dans `src/` (la version de ce dossier est l'ancienne maquette). Reste ici : le message « Tu prends aussi son rythme ? » (`…zzzzzzcopie`), en attente du oui de Lucas.**

**29/12 : le message « Tu prends aussi son rythme ? » est abandonné par Lucas** (toute la fiche vient, sans question ; `koAdd` dans `src/`). Ne pas intégrer `…zzzzzzcopie`.

Aperçu : https://claude.ai/artifact/KDegeHKq5vW2HhWnTG32JN. Endroits et moments validés par Lucas le 22/12 . Règle « à toi » choisie le 22/12. Modèle et prix : `docs/MONETISATION.md`.

- `39-99999999-zzzzzzplus.js` + `99-zzzzzzplus.css` : le module Médi+ (préfixe `pls`, état `PLS`), à copier dans `src/js` et `src/css`.
- `fichiers-existants.patch` : vitrine (« Compris »), catalogue, Profil, phrase de l'export (`git apply` depuis la racine).
- `39-99999999-zzzzzzzapercu.js` + son CSS : la page « Plan » de l'aperçu seulement (fiches, prises et micro d'exemple). Ne jamais mettre dans l'appli.

Où : pastille du Profil, carte en haut des Réglages, bandeau de la vitrine. Quand : 8, 9 et 10 fiches, 11e fiche, 3e à 5e prise, 6e prise, option réservée de la vidéo, montrer une vidéo à ses amis (`kzSet`), 7 et 30 jours joués, 2 jours avant la fin de l'essai, fin de Médi+.

Avant de l'ouvrir : garder l'état sur le compte et le vérifier côté serveur, brancher les achats et la pub (tout est simulé ici), au plus une proposition tous les 7 jours et aucune les 3 premiers, « Restaurer mes achats », page Conditions.

Les packs suivent `plsVie()` (à vie seulement), le reste `plsOn()`. La courte vidéo d'exemple (`AP_VID`, webm en base64) n'est pas gardée ici.

**Règle « à toi »** : `plsMien`, `plsA`, `plsNote` (compare la fiche ajoutée à son empreinte `s.sg` à chaque `DB.put`, pose `s.mien`), `plsAMoi` / `plsOffre` (la 11e offerte), `plsPorteM` (avant de modifier ou d'enregistrer, à partir de la 12e). À coder en vrai : `mien` et la part gagnée gardés et synchronisés, seuils lus dans `reglages_publics`, le partage reçu (`prcNew`) et l'import passent aussi par la porte.

**À part, `39-99999999-zzzzzzcopie.js` + `99-zzzzzzcopie.css`** : prendre la fiche de quelqu'un (rythme ou non, photo de pochette). Indépendant de Médi+ : ces deux fichiers se copient tels quels dans `src/`.
