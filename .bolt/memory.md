# Project memory

## Product intent & audience

- PWA d'accordage de piano pilotant un Raspberry Pi 3B+ (moteur pas-à-pas) : l'app est pure UI/contrôle ; capture audio, FFT/YIN, détection de hauteur, DB, tables d'accordage et serveur WS sont côté Pi.
- Parcours : sélectionner un piano → Standard → Appliquer → configurer → Lancer → cadran/harmoniques/progression/historique → Pause/Reprendre/Suivant/Arrêter. Cible iPhone (frame 393px, safe-area iOS, PWA standalone).

## Brand personality & voice

- Interface iOS-like sombre, précise et instrumentée ; ton technique et rassurant (sécurité mise en avant : vraies chevilles d'accord).

## Visual design & UX direction

- Dark glassmorphism : `globals.css` implémente le look cible (app-frame 393px, rayons ~28px, cartes/boutons/switches/range/tabs en verre dépoli) ; thème clair cohérent à concevoir (Système/Clair/Sombre).
- Barre de nav flottante en pilule sombre translucide, 4 onglets (Accordage, Piano, Commandes, Réglages) ; actif = icône blanche dans cercle à anneau lumineux ; pastilles d'état (Accordage actif, Réglages rouge si déconnecté).
- Statut connexion : pastille + libellé colorés (vert/orange+spinner/gris/rouge), bouton contour ↻.
- Formats : dates JJ/MM/AAAA hh:mm:ss heure locale ; symbole « ct » ; cadran en cents ±25 avec valeur centrale en Hz.
- État non connecté : placeholders « — » partout, curseurs et réglages vides/désactivés tant que le Pi n'a pas envoyé son état. Langue FR/EN commutable immédiatement ; notifications locales (toasts + système si permission/PWA installée).

## Decisions, constraints & rationale

- Stack : Vite 8 + React 19 + TS + Tailwind + shadcn/ui + react-router (4 tabs, layout `Index.tsx`, BottomNav) ; Zustand (un store par domaine).
- Protocole WS : enveloppe `{v,type,id,ts,payload}` + `ack`, validé par Zod (`PROTOCOL.md` avec exemples JSON) ; l'app n'envoie que des intentions (`cw/ccw/stop/start`), jamais de pas/vitesse ; sécurité côté Pi.
- Aucun calcul de fréquence/cents/harmoniques côté client : tout vient des `tuning.frame` du Pi ; lissage 0–100 % par le Pi.
- Démarrage déconnecté sans valeurs simulées : placeholders « — » tant que non connecté ; simulation uniquement via Réglages > Connexion (interrupteur dédié).
- **Connexion au Pi** : deux voies dans Réglages > Connexion — (1) automatique via « Rechercher le Pi » (essaie `piano-tuner.local`/`raspberrypi.local`, puis scan du sous-réseau local, connexion au premier WS répondant sur `ws://IP:8080/ws`) ; (2) manuelle par IP + port avec validation. Le Pi doit servir le build statique et exposer le WS.
- **Bluetooth relégué dans un fichier séparé** : `src/lib/piBluetooth.ts`, volontairement non importé par l'app (modifiable/supprimable sans impact). Squelette BLE complet (appairage, écriture, réception) avec points à adapter côté Python et doc des alternatives (Pi reçoit en BT, ré-expose en réseau). Rappel : un navigateur iOS ne peut pas ouvrir de connexion Bluetooth directe — restriction système ; la voie fiable sur iPhone reste Wi-Fi/IP.
- **Curseurs mappés aux variables Python du Pi** : Réglages > Détection « Paramètres avancés (code Python) » — `fs`, `fmin`/`fmax` (→ `YIN_FMIN`/`YIN_FMAX`), `f_c` (passe-bas), `U` (suréchantillonnage) ; les autres curseurs (confiance, lissage, taille FFT, tampon) suivent le même modèle. Application au relâchement, avec ack du Pi ; refus ⇒ retour à l'ancienne valeur.
- Trames du Pi enrichies des grandeurs brutes du code Python (`F0_yin`, `F_fit`, `B_est`, `B_fft`, `tau_f`, `f_fft[]`, `f_yin[]`) — affichées si fournies, jamais recalculées ; documentées dans `PROTOCOL.md`.
- Nettoyage effectué : anciens widgets/services calculant côté client supprimés (NeedleIndicator, HarmonicWidget, ancien `raspberryPiService.ts`, ancien `lib/types.ts`) ; un QuickCommands supprimé par erreur a été réécrit.
- Sécurité : arrêt d'urgence toujours visible pendant session/jog ; jog en appui maintenu ; arrêt auto à la perte de connexion (`stop` à fermeture/background + watchdog Pi) ; confirmations avant Arrêter et changement de piano en session.
- Build : `base: './'` et chemins manifest relatifs (service depuis le Pi) ; build statique validé.
- Réglages moteur : pas/rév (200/400), micropas (1–16), inversion sens, pas par cent, limite de correction/corde, vitesse max (100–2000 pas/s), accélération (50–1000 pas/s²). Connexion : IP, port 1–65535, reconnexion auto — réglages locaux jamais envoyés au Pi. La4 415–466 (pas 0,1) surchargée par le choix de session ; tempéraments fournis par le Pi ; étalement −10 à +50 ct.

## Open questions & assumptions

- Exactitude des widgets W01–W19 à vérifier contre les captures (non fournies) ; écrans complémentaires (feuilles piano, sélecteur de notes, historique, dialogues, toasts, bannière déconnexion, vides, première connexion) même langage visuel.
- Simulateur dans `src/sim/` : vérifier qu'il reste isolé, supprimable, et activable uniquement depuis Réglages.
- Vérifier côté Pi que le serveur WS implémente les nouveaux champs/variables (`fs`, `fmin/fmax`, `f_c`, `U`, `F0_yin`, `B_est`, etc.) documentés dans `PROTOCOL.md`.
- `src/lib/piBluetooth.ts` : destiné à un travail manuel par l'utilisateur — ne pas l'importer dans l'app ni le supprimer sans demande explicite.