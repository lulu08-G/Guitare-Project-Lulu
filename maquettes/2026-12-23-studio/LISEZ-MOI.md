# Le studio de Médi (maquette réelle, 23/12, rien dans l'appli)

Jouable : https://claude.ai/artifact/LbSUSCNdqSEMYQeWfCn384 (« Plan » = tous les moments).

- `39-99999999-zzzzzzzzzzstudio.js` + `99-zzzzzzzzzzstudio.css` : le vrai code (`mx`, `MX`), à copier dans `src/js` et `src/css` après le oui de Lucas.
- `…apercu.js` / `…apercu.css` : la maquette seulement (carnet en mémoire, sons fabriqués, « Plan », partage simulé). Ne pas intégrer. La vidéo d'exemple (442 Ko) n'est pas dans le dépôt.
- Une ligne à ajouter dans `39-99999998-tmm-20-branchements.js`, avant `window.tmTest` :
  `window.tmDecor = k => MONDES[k] && Object.assign({sol: MONDES[k].sol, bord: MONDES[k].bord, ombre: MONDES[k].ombre}, plansDe(k));`

## Ce que ça fait
- Une seule porte : la prise ouverte (`mxOpen` remplace `fpMediaPop`). Une prise = Chanter ou jouer dessus / Embellir / Partager, et Rogner dans ⋯.
- Mix : 4 musiciens au plus. A « la scène » (avancer = plus fort, à gauche / à droite) ou B « les bandes » (`MX.view`). Recette gardée dans `m.mix`, son dans `m.snd`, vidéo `m.vid` ; l'original n'est jamais touché.
- Embellir : Tel quel / Chambre (`leger`) / Studio (`reseaux`) / Grande scène (`salle`), les sons du Labo. Écouter est gratuit, garder = Médi+ (`mxPlus`).
- Partager : une page, onglets Image / Accords / Son / Vitesse / Format.

## Reste à faire si oui
- Micro réel (`mxMic`), retard des écouteurs (`gms_lat`) appliqué à la piste enregistrée, fabrication de la vidéo (`mxSend`), mesures `mes()`.
- Synchro, sauvegarde et prises partagées : `m.snd` et les pistes de `m.mix` sont de nouveaux sons à ne pas perdre ni effacer trop tôt.
- Essais sur un vrai téléphone (micro pendant la lecture, mémoire, prises longues).
