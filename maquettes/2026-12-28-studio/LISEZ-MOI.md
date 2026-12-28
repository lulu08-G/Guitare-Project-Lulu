# Le petit studio (28/12) : maquette réelle, rien dans l'appli

Aperçu : https://claude.ai/artifact/LbSUSCNdqSEMYQeWfCn384 . Remplace « Jouer dessus » (`maquettes/2026-12-28-jouer-dessus/`).

Demande de Lucas : un bouton à la même hauteur que ce qui existe déjà, pas pour le rythme des parties ; un studio à plusieurs pistes (prises de la fiche, le reste derrière « Hors de cette fiche ») ; couper une piste ; « un petit CapCut, en plus mignon et en plus léger » ; le résultat = une nouvelle prise, audio ou vidéo selon le montage.

- **Portes** : « Studio » dans la ligne « Mes prises » (fiche en lecture) ; un logo de plus dans les outils d'une prise ouverte (elle arrive déjà posée).
- **Pistes** (4 au plus) : toucher le petit Médi = couper / remettre ; glisser le milieu = placer (collé aux temps) ; glisser un bout = couper, ou répéter un audio en tirant plus loin ; toucher la piste = Derrière / Pareil / Devant, corbeille ; rien de choisi = le son de l'ensemble (Tel quel, Chambre, Net, Scène).
- **Garder** : audio = WAV calculé d'un coup ; vidéo = canevas + MediaRecorder, en temps réel. `m.mix` garde la recette : un montage se rouvre dans le studio avec ses pistes.

## Pour le coder (après le oui de Lucas)
1. Copier `39-99999999-zzzzzzzzzzstudio.js` et `99-zzzzzzzzzzstudio.css` dans `src/` (`apercu.js` = fiche, sons et micro d'essai, jamais dans l'appli). Préfixe `tqs`.
2. `tqsMic` : le vrai micro (enregistreur de l'appli, retard des écouteurs `gms_lat`, `micRefus`, `wakeSync`).
3. Prises longues : zoomer / faire défiler les pistes (aujourd'hui tout tient sur la largeur, imprécis au-delà d'une minute environ).
4. Son gardé en WAV : le compresser (AAC / Opus), sinon il pèse environ 10 Mo par minute.
5. Supprimer une prise utilisée dans un montage : garder le son, ou prévenir que ses pistes ne se rouvrent plus.
6. Limites Médi+ posées par défaut, **à confirmer par Lucas** : deux pistes gratuites, 3 ou 4 pistes et garder un son embelli = Médi+ ; une prise de plus compte dans les 5.
7. À essayer sur un vrai téléphone : la fabrication de la vidéo, deux vidéos en même temps, les écouteurs sans fil.
