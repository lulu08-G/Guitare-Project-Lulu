# « Jouer dessus » (28/12/2026) : code prêt, inactif

Remplace le studio du 23/12, refusé par Lucas : « on quitte la fiche carrément », « un truc un peu plus tranquille ».
Aperçu : https://claude.ai/artifact/LbSUSCNdqSEMYQeWfCn384

## Ce que ça fait
- Toucher une prise ouvre la bulle d'aujourd'hui (L1C) au-dessus de la fiche. Rien d'autre ne s'ouvre.
- En bas, deux mots : **Jouer dessus** (Ta voix / Une guitare / Une prise) et **Embellir** (Tel quel / Chambre / Studio / Scène).
- Le son ajouté est une ligne sous le lecteur, avec son petit Médi. On s'enregistre dans cette ligne, après 4 temps.
- Toucher le petit Médi : derrière, pareil, devant, coupé, retirer. Glisser la ligne : la caler sur les temps.
- « Garder » crée une nouvelle prise ; l'originale ne bouge pas. Fermer sans garder demande d'abord.
- Le rythme d'une partie ne change pas : il se joue sur place dans la fiche.
- Proposé : deux sons gratuits ; trois ou quatre sons, et garder un son embelli, avec Médi+.

## Fichiers
- `39-99999999-zzzzzzzzzzduo.js` (`tqr`, `TQR`) → `src/js/`
- `99-zzzzzzzzzzduo.css` → `src/css/`
- `apercu.js` : l'aperçu seulement (faux micro, fiche, vidéo et sons d'exemple). **Ne pas mettre dans l'appli.**

## Reste à faire si Lucas dit oui
- Le vrai micro (`tqrMic`) et le retard des écouteurs (`gms_lat`).
- Partager / exporter une prise à plusieurs sons (`m.snd`), prises partagées entre amis.
- Sauvegarde et restauration des nouveaux sons, suppression des sons retirés.
- Mesures `mes()`, puis essais sur un vrai téléphone (écouteurs filaires et sans fil).
