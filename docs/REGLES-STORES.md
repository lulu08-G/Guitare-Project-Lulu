# REGLES.md : stores et limites techniques (pages officielles, 10/12/2026)

**Lu** = page ouverte et lue. **Extrait** = page bloquée par le réseau de la session, seul un extrait du moteur de recherche a été vu : c'est **non vérifié**, à relire avant de coder. Aucune règle « lue » ne vient de mémoire.

## Sources
- **A1** Apple, App Review Guidelines (3 intro, 3.2.2(x), 4.5.3, 4.5.4, 5.1.2(i), 5.6.1, 5.6.3) : https://developer.apple.com/app-store/review/guidelines/ · lu
- **A2** https://developer.apple.com/app-store/ratings-and-reviews/ · **A3** https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews · **A4** https://developer.apple.com/documentation/storekit/requesting-app-store-reviews · lus
- **A5** https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications · **A6** https://developer.apple.com/design/human-interface-guidelines/managing-notifications · **A7** https://developer.apple.com/documentation/usernotifications/scheduling-a-notification-locally-from-your-app · **A8** https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers · lus
- **A9** https://developer.apple.com/design/human-interface-guidelines/playing-audio · **A10** https://developer.apple.com/documentation/avfaudio/avaudiosession/category-swift.struct/playback · **A11** https://developer.apple.com/documentation/avfaudio/handling-audio-interruptions · **A12** …/avfaudio/avaudiosession/categoryoptions-swift.struct/allowbluetoothhfp et …/avaudiosession/outputlatency · **A13** https://developer.apple.com/design/human-interface-guidelines/playing-haptics · lus
- **G1** https://developer.android.com/guide/playcore/in-app-review (+ `/kotlin-java`) · lu
- **G2** https://developer.android.com/develop/ui/views/notifications/notification-permission · **G3** https://developer.android.com/training/permissions/requesting · **G4** https://developer.android.com/about/versions/14/changes/schedule-exact-alarms · **G5** https://developer.android.com/develop/background-work/services/alarms/schedule · **G6** https://developer.android.com/design/ui/mobile/guides/home-screen/notifications · lus
- **G7** https://developer.android.com/training/data-storage/app-specific · **G8** https://developer.android.com/media/optimize/audio-focus · **G9** https://developer.android.com/ndk/guides/audio/audio-latency · **G10** https://developer.android.com/develop/connectivity/bluetooth/ble-audio/audio-recording · **G11** https://developer.android.com/reference/android/media/AudioManager · **G12** https://developer.android.com/develop/ui/views/haptics/haptics-principles · **G13** https://developer.android.com/develop/ui/views/haptics/haptic-feedback · lus
- **X1** Règle Google Play « Ratings, Reviews, and Installs » : https://support.google.com/googleplay/android-developer/answer/9898684 · **pas pu lire** (extrait)
- **X2** Capacitor : https://capacitorjs.com/docs/apis/local-notifications et `/haptics` · **pas pu lire** (extrait)
- **X3** MDN : `Storage_API/Storage_quotas_and_eviction_criteria`, `Navigator/vibrate`, `AudioContext/outputLatency`, `BaseAudioContext/state`, `AudioSession` (https://developer.mozilla.org/en-US/docs/Web/API/…) · **pas pu lire** (extrait)
- **X4** https://webkit.org/blog/14403/updates-to-storage-policy/ · https://web.dev/articles/storage-for-the-web · **X5** https://developer.chrome.com/docs/web-platform/notification-triggers · **pas pu lire** (extrait)

## 1. Demande de note
- Apple : on demande la note avec la fenêtre du système ; les fenêtres « maison » seront refusées. **Interdit** (fenêtre maison) · A1 5.6.1 · lu
- Apple : la fenêtre s'affiche 3 fois au plus par 365 jours ; le système décide, et la personne peut couper ces demandes pour toutes ses applis. **Permis, limité** · A2, A3, A4 · lu
- Apple, le moment : après un vrai usage, à la fin d'une action réussie ; jamais au 1er lancement, à l'ouverture, ni au milieu d'une tâche ; une à deux semaines entre deux demandes. **Permis** · A3, A4 · lu
- Apple : ne pas déclencher la fenêtre par un geste de la personne ; un bouton « Noter » ouvre le store (lien `?action=write-review`). **Bouton + fenêtre : déconseillé ; bouton + lien : permis** · A4 · lu
- Apple : avis payés, récompensés, **filtrés** ou faux = exclusion du programme ; on ne peut pas non plus exiger une note pour débloquer quoi que ce soit. **Interdit** · A1 (3 intro, 3.2.2(x), 5.6.3) · lu
- Google : aucune question avant ni pendant la fenêtre, y compris « Tu aimes l'appli ? » ou « Tu mettrais 5 étoiles ? ». **Interdit** · G1 · lu
- Google : la fenêtre s'affiche telle quelle, rien dessus ni autour, on ne la ferme pas nous-mêmes. **Interdit d'y toucher** · G1 · lu
- Google : quota caché (appeler deux fois en moins d'un mois peut ne rien montrer) ; donc **pas de bouton qui lance la fenêtre** ; un bouton renvoie vers la page Play Store. · G1 · lu
- Google : on ne sait ni si la fenêtre s'est affichée, ni si la personne a noté ; on continue comme si de rien n'était, sans message. · G1 `/kotlin-java` · lu
- Google : après assez d'usage, sans insister. Jamais par notification (« For requests to rate your app » est dans la liste des usages interdits des notifications). · G1, G6 · lu
- Google : récompenser une note (réduction, cadeau) est une infraction. **Non vérifié** · X1 · pas pu lire (extrait concordant avec Apple)
- **N1** (fenêtre du téléphone seule, au bon moment) : **permis** sur les deux stores. C'est la variante à recommander.
- **N2** (Médi dit une phrase, « Noter » / « Plus tard », puis la fenêtre) : **à écarter**. Google : question avant la fenêtre + bouton qui lance l'API (G1). Apple : fenêtre maison (A1 5.6.1) et demande suite à un geste (A4). Seule forme défendable : « Noter » ouvre la page du store, sans fenêtre ; **flou** chez Apple.
- **N3** (jamais demandé, ligne « Noter l'appli » dans les réglages) : **permis**, si la ligne ouvre la page du store (pas la fenêtre). Se combine avec N1.
- Envoyer les mécontents vers un message pour nous au lieu du store : **interdit** dès qu'on trie (question d'humeur, puis deux chemins). **Permis** : une ligne « Écrire à l'équipe » visible par tous, tout le temps, sans lien avec la demande de note (Apple la recommande, A2).

## 2. Rappels (notifications locales)
- Android 13+ : notifications coupées par défaut à l'installation ; l'appli choisit quand montrer la demande. **Permis** · G2 · lu
- Android : demander en contexte, après un geste (toucher « cloche »), ou après 3 à 4 ouvertures ; jamais d'entrée. · G2, G3 · lu
- Android : fermer la demande sans répondre ne change rien ; **deux refus = définitif**, la fenêtre ne revient plus. · G2, G3 · lu
- Android : après un refus, dire à l'endroit du réglage ce qui ne marche pas, sans bloquer l'appli, sans insister, sans pousser vers les réglages du téléphone pour faire changer d'avis. · G3 · lu
- Android : si la personne ferme notre écran d'explication, ne pas montrer la fenêtre du système. · G6 · lu
- Android : alarmes exactes refusées par défaut (Android 14) et réservées aux réveils / agendas ; un rappel passe en alarme inexacte, livrée **dans l'heure** qui suit (plus tard en économie d'énergie). Donc « vers 19 h », jamais « à 19 h 00 ». · G4, G5 · lu
- iOS : la demande ne s'affiche **qu'une fois** ; la faire en contexte (après le 1er rappel réglé), pas au lancement. · A5 · lu
- iOS, mode provisoire : pas de fenêtre, les notifications arrivent en silence dans le centre de notifications avec « Garder / Désactiver ». **Permis** · A5 · lu
- Contenu, Apple : jamais obligatoires ; pas de promo sans accord explicite + réglage pour arrêter dans l'appli. · A1 4.5.3, 4.5.4, A6 · lu
- Contenu, Google : pas de pub d'un autre produit (interdit par le Play Store), pas de « reviens » sans valeur directe (« Haven't seen you in a while »), pas de vœux, pas de demande de note, rien si l'appli n'a jamais été ouverte. · G6 · lu (le texte de la règle Play lui-même : non lu)
- PWA sans serveur : pas de notification programmée à une heure. L'API « Notification Triggers » est abandonnée par Chrome (**non vérifié**, X5) ; sur iOS, une web app de l'écran d'accueil ne reçoit que du push envoyé par un serveur (A8, lu).
- Appli des stores : iOS programme une notification locale à date fixe et répétée (A7, lu) ; Capacitor Local Notifications l'expose (`at`, `on`, `every`) et gère l'autorisation Android 13 (**non vérifié**, X2).

## 3. Place
- Web : `navigator.storage.estimate()` donne un usage et un quota approximatifs ; le quota est calculé sur la taille totale du disque (Chrome : jusqu'à ~60 %), pas sur la place libre. Ne jamais afficher « il te reste X Go » depuis le web. **Non vérifié** · X3 · extrait
- Web : sans `persist()`, les données sont « au mieux » et peuvent être effacées quand le téléphone manque de place ; Chrome et Safari accordent `persist()` sans fenêtre, selon l'usage du site. **Non vérifié** · X3 · extrait
- Safari : stockage effacé après 7 jours sans visite, sauf pour une web app posée sur l'écran d'accueil. **Non vérifié** (article ancien) · X4 · extrait
- Android natif : `getAllocatableBytes()` dit la place que le téléphone peut donner à l'appli ; un écran système (`ACTION_MANAGE_STORAGE`) aide à libérer de la place. **Permis** · G7 · lu
- Android natif : les fichiers de cache peuvent être supprimés par le système ; les fichiers de l'appli partent à la désinstallation. Les prises ne vont donc jamais dans le cache. · G7 · lu
- Capacitor (ce que voit la vue web à l'intérieur de l'appli) : **non vérifié**, aucune page lue.

## 4. Son
- iOS : en silencieux, on coupe les sons non essentiels (effets, retours sonores) ; seul joue ce que la personne lance elle-même (lecture d'un média). **Règle de conception** · A9 · lu
- iOS natif : catégorie « playback » = le son continue en silencieux ; « ambient » / « solo ambient » = coupé par le bouton. · A9, A10 · lu
- iOS web : Web Audio serait traité en « ambient » (coupé par le bouton), une balise audio en « playback » (non coupée) ; `navigator.audioSession.type` (iOS 17) le réglerait. **Non vérifié** · X3 + fiches de bugs WebKit · extrait
- Android : le mode silencieux est un mode de **sonnerie** ; la musique a son propre volume (`STREAM_MUSIC`). Que le silencieux laisse passer le média n'est écrit nulle part dans la page lue : **flou** · G11 · lu (définitions)
- Appel, Android 12+ : le système coupe le son de l'appli jusqu'à la fin de l'appel ; perte passagère = pause puis reprise ; perte définitive = la personne relance elle-même. · G8 · lu
- Appel, iOS natif : la session audio est interrompue, la lecture se met en pause ; à la fin, le système dit s'il faut reprendre. · A11, A9 · lu
- Appel, web : `AudioContext.state` passe à « interrupted », le navigateur décide de la reprise, le comportement varie. **Non vérifié** · X3 · extrait. MediaRecorder pendant un appel : **non vérifié**, rien lu.
- Bluetooth, retard : aucun chiffre officiel lu pour les écouteurs. Repères lus : filaire « pro » ≤ 20 ms aller-retour, « faible latence » ≤ 45 ms en sortie (G9) ; AirPlay jusqu'à 2 s (A12). Ne pas écrire de millisecondes pour le Bluetooth : **non vérifié**.
- Mesurer : iOS natif a `outputLatency` (A12, lu) ; web `AudioContext.outputLatency`, valeur estimée et instable (**non vérifié**, X3). Savoir que la sortie est en Bluetooth : natif oui (liste et type des appareils audio, G10, lu) ; web **non vérifié**.
- Micro du casque Bluetooth : il passe par le profil « mains libres » (iOS : option HFP réservée à l'enregistrement, A12, lu) ; lien classique plafonné à 64 kbit/s, qualité d'appel (G10, lu). Conseiller le micro du téléphone.

## 5. Vibrations
- Web : `navigator.vibrate` demande un premier geste sur la page et n'existe pas partout ; le silencieux peut la couper. Absence sur Safari iOS : **non vérifié** · X3 · extrait
- Capacitor Haptics : `impact`, `notification`, `selection…`, `vibrate`. **Non vérifié** · X2 · extrait
- Android : « moins, c'est mieux » ; entre une vibration qui bourdonne et rien, choisir **rien** ; discret pour le fréquent, plus net pour l'important ; même effet pour le même geste ; pensé avec le son et l'image. · G12 · lu
- Android : éviter les vibrations « durée brute » (un clic = 10 à 20 ms) ; préférer les effets prédéfinis. Tous les retours haptiques suivent le réglage système du toucher. · G12, G13 · lu
- Apple : motifs du système selon leur sens (réussite / alerte / erreur, impact, sélection) ; courts, rares, cohérents ; **toujours un réglage pour les couper** ; l'appli doit rester complète sans. · A13 · lu
- Apple : une vibration peut gêner le **micro** et la caméra. Donc jamais pendant une prise ni quand l'accordeur écoute. · A13 · lu

## Ce que ça change pour la maquette
1. Note : N1 recommandée, N3 en complément ; N2 montrée seulement barrée ou « refusée par les stores ». Jamais de question d'humeur, jamais de récompense, jamais par notification.
2. Note : on ne sait pas si la personne a noté. Aucun « Merci pour ta note », aucun compteur ; la fenêtre peut ne pas venir, l'appli continue sans rien dire.
3. Note : moment = après une réussite (fiche gardée, prise réussie), pas à l'ouverture, pas pendant un jeu ou une prise ; une à deux semaines d'écart au moins ; trois fois par an au plus.
4. Rappels : c'est la personne qui les allume et choisit l'heure ; la fenêtre du téléphone vient juste après ce geste. Après un refus : une ligne calme à l'endroit du réglage, sans relance. Écrire « vers 19 h ». Ligne `regle()` : « Dans l'appli des stores seulement ».
5. Rappels : le texte donne une chose à faire (« Ta fiche du jour t'attend »), jamais « reviens », ni pub, ni vœux ; un réglage pour tout couper dans l'appli.
6. Place : chiffres exacts seulement dans l'appli des stores ; dans le navigateur, parler en « presque plein », sans Go. Alerter avant une vidéo, jamais pendant.
7. Son : en silencieux, les sons d'interface se taisent ; métronome et prises jouent parce qu'on les lance (sur iPhone : sûr seulement dans l'appli des stores). Un appel met en pause, garde la prise, et la personne relance. Bluetooth : pas de millisecondes affichées ; proposer un calage à l'oreille et le micro du téléphone.
8. Vibrations : courtes, rares, une par sens ; un interrupteur pour les couper ; aucune pendant une prise ni pendant l'écoute de l'accordeur.
