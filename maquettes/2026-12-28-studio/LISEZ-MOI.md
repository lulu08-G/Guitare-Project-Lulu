# Le studio, version finale (28/12)

**Codé dans l'appli le 29/12** (`src/js/39-99999999-zzzzzzzzzzstudio.js`) : la suite de cette page est l'état de la maquette, les fichiers de ce dossier ne servent plus qu'à l'aperçu.

Aperçu : https://claude.ai/artifact/LbSUSCNdqSEMYQeWfCn384 . Remplace la première version du même jour (Lucas : « c'est bien », puis « la version finale et aboutie » : tout pour faire ses montages sans changer de logiciel, mais très sobre et très visible).

**Règle de l'écran** : cinq outils quand rien n'est choisi, six quand un morceau est choisi, l'outil ouvert prend leur place ; rien au-dessus ne bouge.

- **Portes** : « Studio » dans la ligne « Mes prises » ; un logo dans les outils d'une prise ouverte. Jamais pour le rythme des parties.
- **Pistes** (4 au plus), plusieurs morceaux par piste : glisser = placer ou changer de piste (collé aux temps), un bout = rogner ou répéter, toucher le petit Médi = couper / remettre, la flèche entre deux morceaux = refermer le trou, loupe ou deux doigts = zoom (zoomé, glisser fait défiler, seul le morceau choisi se déplace).
- **Rien de choisi** : M'enregistrer (son, ou « Me filmer », à partir de la barre orange, en entendant le reste), Texte, Cadre (Debout / Carré / Couché, partage de l'écran, recadrer, cacher une image), Son (Tel quel / Chambre / Net / Scène, enlever le souffle), Tempo (clic, coller aux temps).
- **Un morceau** : Couper, Volume (début doux, fin douce, gauche / droite), Vitesse (la note ne change pas), Caler (« Médi, cale-la », un poil plus tôt / plus tard), Copier, Retirer. Annuler / rétablir partout.
- **Médi cale seul** : même morceau dans une vidéo et dans un son → il propose de mettre ce son sur l'image (son de la vidéo coupé, dépassement rogné).
- **L'écran se partage seulement quand deux images jouent en même temps.**
- **Garder** : nouvelle prise audio (WAV calculé d'un coup) ou vidéo (canevas + MediaRecorder, en temps réel). `m.mix` (v2) garde la recette : un montage se rouvre, puis « La remplacer / En faire une autre ». Fermer garde le montage en cours dans la fiche (`s.stu`, « Reprendre »).
- **Laissé dehors exprès** : autocollants, filtres, transitions, sous-titres automatiques. Accords sur l'image et envoi vers les réseaux restent dans « Partager ».

## Pour le coder (après le oui de Lucas)
1. Copier `39-99999999-zzzzzzzzzzstudio.js` et `99-zzzzzzzzzzstudio.css` dans `src/` (`apercu.js` = fiche, sons, micro et caméra d'essai, jamais dans l'appli). Préfixe `tqs`.
2. `tqsMic` / `tqsCam` : vrai micro et vraie caméra (enregistreur de l'appli, retard des écouteurs `gms_lat`, `micRefus`, `wakeSync`) ; dans l'aperçu ce sont des sons et une image préparés.
3. Son gardé en WAV : le compresser (AAC / Opus), sinon environ 10 Mo par minute.
4. Supprimer une prise utilisée dans un montage (ou dans `s.stu`) : garder son fichier, ou prévenir. Écarter `s.stu` et `m.mix` de ce qui part vers les amis (`koStrip`).
5. Prises longues : vitesse, souffle et calage se calculent dans le téléphone ; à mesurer sur une prise de 3 minutes.
6. Limites Médi+ posées par défaut, **à confirmer par Lucas** : deux pistes gratuites, 3 ou 4 pistes et garder un son embelli (ambiance, souffle) = Médi+ ; une prise de plus compte dans les 5.
7. À essayer sur un vrai téléphone : fabrication de la vidéo, deux vidéos en même temps, zoom à deux doigts, écouteurs sans fil.
