# Project memory

## Product intent & audience

- PWA d'accordage de piano pilotant un Raspberry Pi (moteur pas-à-pas) : l'app est pure UI/contrôle ; capture audio, FFT, détection de hauteur, DB, tables d'accordage et serveur WS sont hors périmètre (côté Pi).
- Parcours : sélectionner un piano → Standard → Appliquer → configurer → Lancer → cadran/harmoniques/progression/historique → Pause/Reprendre/Suivant/Arrêter. Cible iPhone (frame 393px, safe-area iOS, PWA standalone).

## Brand personality & voice

- Interface iOS-like sombre, précise et instrumentée ; ton technique et rassurant (on tourne de vraies chevilles d'accord — sécurité mise en avant).

## Visual design & UX direction

- Dark glassmorphism : `globals.css` implémente le look cible (app-frame 393px, rayons ~28px, cartes/boutons/switches/range/tabs en verre dépoli) ; thème clair cohérent à concevoir (Système/Clair/Sombre via `prefers-color-scheme`).
- Barre de nav flottante en pilule sombre translucide en bas, 4 onglets (Accordage, Piano, Commandes, Réglages) ; actif = icône blanche dans cercle à anneau lumineux + libellé gras ; contenu défile derrière ; pastilles d'état (Accordage actif, Réglages rouge si déconnecté).
- Statut connexion : pastille + libellé colorés (vert connecté, orange + spinner connexion, gris déconnecté, rouge erreur), bouton contour ↻.
- Formats : dates JJ/MM/AAAA hh:mm:ss heure locale ; symbole « ct » ; cadran en cents ±25 avec valeur centrale en Hz.
- État « non connecté » : placeholders « — » partout (cadran, note, fréquences, harmoniques, état système, progression), commandes désactivées. Langue FR/EN commutable immédiatement ; notifications locales (toasts + système si permission/PWA installée).

## Decisions, constraints & rationale

- Stack : Vite 8 + React 19 + TS + Tailwind + shadcn/ui + react-router (4 tabs, layout `Index.tsx`, BottomNav) ; Zustand (un store par domaine).
- Protocole WS : enveloppe `{v,type,id,ts,payload}` + `ack`, validé par Zod (`PROTOCOL.md` livré avec exemples JSON) ; l'app n'envoie que des intentions (`cw/ccw/stop/start`), jamais de pas/vitesse ; limites et sécurité côté Pi.
- Aucun calcul de fréquence/cents/harmoniques côté client : tout vient des `tuning.frame` du Pi ; lissage 0–100 % par le Pi.
- **Démarrage déconnecté, sans valeurs simulées** (décision utilisateur) : aucune donnée au lancement, placeholders « — » tant que non connecté. Le mode simulation n'existe plus au démarrage — uniquement via Réglages > Connexion (interrupteur dédié), pour test sans matériel.
- Nettoyage effectué : anciens widgets/services calculant côté client supprimés ( NeedleIndicator, HarmonicWidget, QuickCommands, ancien `raspberryPiService.ts`, ancien `lib/types.ts`) ; arborescence ne contient que le nouveau code (protocole, stores, widgets W01–W14, réglages). Un QuickCommands supprimé par erreur a été réécrit.
- Sécurité : arrêt d'urgence toujours visible pendant session/jog ; jog en appui maintenu ; arrêt auto à la perte de connexion (`stop` à fermeture/background + watchdog Pi) ; confirmations avant Arrêter et changement de piano en session.
- Build : `base: './'` et chemins manifest relatifs (service depuis le Pi) ; build statique validé.
- Pages Piano/Commandes/Réglages : shells conformes, travail dans les composants enfants.
- Réglages moteur : pas/rév (200/400), micropas (1–16), inversion sens, pas par cent, limite de correction/corde, vitesse max (100–2000 pas/s), accélération (50–1000 pas/s²). Connexion : IP (validation à la saisie), port 1–65535, reconnexion auto — réglages locaux jamais envoyés au Pi. Fréquence de référence La4 415–466 (pas 0,1) surchargée par le choix de session ; tempéraments fournis par le Pi ; étalement −10 à +50 ct.

## Open questions & assumptions

- Exactitude des widgets W01–W19 à vérifier contre les captures (non fournies) ; écrans complémentaires (feuilles piano, sélecteur de notes, historique, dialogues, toasts, bannière déconnexion, vides, première connexion) même langage visuel.
- Simulateur dans `src/sim/` : vérifier qu'il reste isolé, supprimable, et activable uniquement depuis Réglages.