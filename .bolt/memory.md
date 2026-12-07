# Project memory

## Product intent & audience

- PWA d'accordage de piano pilotant un Raspberry Pi (moteur pas-à-pas) : l'app est pure UI/contrôle ; capture audio, FFT, détection de hauteur, DB, tables d'accordage et serveur WS sont hors périmètre (développés côté Pi).
- Parcours cible : sélectionner un piano → Standard → Appliquer → configurer → Lancer → cadran/harmoniques/progression/historique → Pause/Reprendre/Suivant/Arrêter. Cible visiblement iPhone (frame 393px, safe-area iOS, PWA standalone).

## Brand personality & voice

- Interface iOS-like sombre, précise et instrumentée ; ton technique et rassurant (contexte : on tourne de vraies chevilles d'accord — sécurité mise en avant).

## Visual design & UX direction

- Dark glassmorphism : `globals.css` (≈385 lignes) implémente déjà le look cible (app-frame 393px, rayons ~28px, cartes/boutons/switches/range/tabs en verre dépoli) — à conserver ; concevoir un thème clair cohérent (Système/Clair/Sombre via `prefers-color-scheme`).
- Barre de nav flottante en pilule sombre translucide en bas, 4 onglets (Accordage, Piano, Commandes, Réglages) ; actif = icône blanche dans cercle à anneau lumineux + libellé gras ; contenu défile derrière (padding-bottom) ; pastilles d'état (Accordage actif, Réglages rouge si déconnecté).
- Statut connexion : pastille + libellé colorés (vert connecté, orange + spinner connexion, gris déconnecté, rouge erreur), bouton contour ↻.
- Formats : dates JJ/MM/AAAA hh:mm:ss heure locale ; symbole « ct » (pas « ¢ ») ; cadran en cents ±25 avec valeur centrale en Hz.
- Langue FR/EN commutable immédiatement ; notifications locales (toasts + système si permission/PWA installée) avec aide expliquant la limite sans push.

## Decisions, constraints & rationale

- Stack : Vite 8 + React 19 + TS + Tailwind + shadcn/ui + react-router (4 tabs, layout `Index.tsx`, BottomNav). Migration prévue vers Zustand (un store par domaine) ; TanStack Query actuellement utilisé.
- Protocole WS cible : enveloppe `{v,type,id,ts,payload}` + `ack`, validé par Zod ; l'ancien client (`raspberryPiService.ts`, `{command,payload,timestamp}`) est non conforme → réécriture. L'app n'envoie que des intentions (`cw/ccw/stop/start`), jamais de pas/vitesse ; limites et sécurité appliquées côté Pi.
- Aucun calcul de fréquence/cents/harmoniques dans l'app : tout vient des `tuning.frame` du Pi ; le lissage 0–100 % est appliqué par le Pi.
- Mode simulation obligatoire : faux serveur dans `src/sim/` (isolé, supprimable), même interface que le client réel, activable en Réglages > Connexion, actif par défaut en preview ; simule frames, sessions, `system.status`, `motor.state`, 2–3 pianos + catalogue.
- Sécurité : arrêt d'urgence toujours visible pendant session/jog ; jog en appui maintenu ; arrêt auto à la perte de connexion (envoi `stop` à fermeture/background + watchdog Pi) ; confirmations avant Arrêter et changement de piano en session.
- Build : `base: './'` requis (service depuis le Pi) ; corriger chemins absolus du manifest ; livrable `PROTOCOL.md` documentant tous les messages avec exemples JSON.
- Widgets existants à reprendre : NeedleIndicator, HarmonicWidget, QuickCommands calculent côté client (interdit) et utilisent d'anciennes commandes ; `lib/types.ts` à réécrire (modèle ancien, sans harmonics/session/catalog). Pages Piano/Commandes/Réglages ont des shells conformes → travail surtout dans les composants enfants.
- Réglages moteur : pas/rév (200/400), micropas (1–16), inversion sens, pas par cent, limite de correction/corde, vitesse max (100–2000 pas/s), accélération (50–1000 pas/s²). Connexion : IP (IPv4 ou hôte, validation à la saisie), port 1–65535, reconnexion auto — réglages locaux, jamais envoyés au Pi ; état identique à W04. Fréquence de référence La4 415–466 (pas 0,1) = défaut surchargé par le choix de session W10 ; tempéraments fournis par le Pi ; étalement −10 à +50 ct.

## Open questions & assumptions

- Plan proposé (réécriture types/protocole/Zustand/sim/widgets/`base: './'`/PROTOCOL.md) soumis — attente de validation avant exécution.
- Exactitude des widgets W01–W19 à vérifier contre les captures (non fournies dans ce tour) ; écrans complémentaires (feuilles piano, sélecteur de notes, historique, dialogues, toasts, bannière déconnexion, vides, première connexion) même langage visuel.