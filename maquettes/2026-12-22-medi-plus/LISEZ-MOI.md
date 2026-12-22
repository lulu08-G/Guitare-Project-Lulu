# Médi+ dans l'appli (maquette réelle du 22/12, rien dans l'appli)

Aperçu : https://claude.ai/artifact/KDegeHKq5vW2HhWnTG32JN. Endroits et moments validés par Lucas le 22/12 ; reste le cadeau de bienvenue. Modèle et prix : `docs/MONETISATION.md`.

- `39-99999999-zzzzzzplus.js` + `99-zzzzzzplus.css` : le module Médi+ (préfixe `pls`, état `PLS`), à copier dans `src/js` et `src/css`.
- `fichiers-existants.patch` : vitrine (« Compris »), catalogue, Profil, phrase de l'export (`git apply` depuis la racine).
- `39-99999999-zzzzzzzapercu.js` + son CSS : la page « Plan » de l'aperçu seulement (fiches, prises et micro d'exemple). Ne jamais mettre dans l'appli.

Où : pastille du Profil, carte en haut des Réglages, bandeau de la vitrine. Quand : 8, 9 et 10 fiches, 11e fiche (cadeau de bienvenue si c'est dans les 3 premiers jours, `PLS.neuf`, à valider), 3e à 5e prise, 6e prise, option réservée de la vidéo, montrer une vidéo à ses amis (`kzSet`), 7 et 30 jours joués, 2 jours avant la fin de l'essai, fin de Médi+.

Avant de l'ouvrir : garder l'état sur le compte et le vérifier côté serveur, brancher les achats et la pub (tout est simulé ici), au plus une proposition tous les 7 jours et aucune les 3 premiers, « Restaurer mes achats », page Conditions.

Les packs suivent `plsVie()` (à vie seulement), le reste `plsOn()`. La courte vidéo d'exemple (`AP_VID`, webm en base64) n'est pas gardée ici.
