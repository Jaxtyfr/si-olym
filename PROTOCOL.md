# PROTOCOL.md — Contrat de communication App ↔ Raspberry Pi

Version de protocole : **1**. Toute propagation de message respecte l'enveloppe :

```json
{ "v": 1, "type": "…", "id": "uuid (requêtes uniquement)", "ts": 1733500000000, "payload": { … } }
```

Chaque requête de l'app reçoit un ack avec le même `id` :

```json
{ "v": 1, "type": "ack", "id": "<id requête>", "ts": 1733500000001, "payload": { "ok": true } }
```

Échec :

```json
{ "v": 1, "type": "ack", "id": "<id requête>", "ts": 1733500000001, "payload": { "ok": false, "error": "not_found", "message": "…"} }
```

Transport : WebSocket `ws://<ip>:<port>/ws` (JSON UTF-8, une trame = un message). Timeout d'ack côté app : 2 s.

---

## Messages Pi → App

### state.snapshot
Poussé à la connexion et sur demande.
```json
{ "v":1, "type":"state.snapshot", "ts":0, "payload":{
  "session": { "state":"idle","piano_id":null,"current_note":null,"current_string":null,"tuned_count":0,"remaining_count":0,"total":0,"percent":0,"history":[] },
  "selected_piano": null,
  "system": { "microphone":"Microphone intégré","signal_quality":"good","rpi_link":"ok","motor":"idle","frequency_engine":"active","latency_ms":12 },
  "motor": { "manual_enabled":false,"direction":"stopped","position_steps":0,"simulated":false },
  "settings": { "audio":{"input_device":"Microphone intégré","input_devices":["Microphone intégré"],"sample_rate":44100,"buffer_size":256},"detection":{"min_confidence":85,"fft_size":16384,"smoothing":50,"fs":44100,"fmin":20,"fmax":5000,"YIN_FMIN":20,"YIN_FMAX":5000,"f_c":8000,"U":1,"f0":440.0,"f1":880.0,"ecart":0.0,"B_db":0.0004,"B":0.0004,"B_est":0.00042},"tuning":{"a4_hz":440,"temperament":"Tempérament égal","temperaments":["Tempérament égal"],"stretch_cents":0},"motor":{"steps_per_revolution":200,"microsteps":16,"invert_direction":false,"steps_per_cent":3.2,"max_correction_cents":40,"max_speed":1000,"acceleration":500},"limits":{} },
  "pianos": [],
  "software_version": "1.0.0"
}}
```

### tuning.frame (10–20 Hz)
```json
{ "v":1, "type":"tuning.frame", "ts":0, "payload":{
  "note":"LA4","string_index":1,"strings_in_note":3,
  "f_target_hz":440.00,"f_measured_hz":438.18,"delta_hz":-1.82,"delta_cents":-7.2,
  "confidence":0.94,"status":"flat","mode":"session",
  "harmonics":[
    {"n":1,"freq_hz":438.2,"amp":1.00,"share_pct":40},
    {"n":2,"freq_hz":877.1,"amp":0.60,"share_pct":25},
    {"n":3,"freq_hz":null,"amp":0.00}
  ],
  "input_level":0.42,
  "F0_yin":438.15,"F_fit":438.17,"B_est":0.00042,"B_fft":0.00040,"tau_f":100.35,
  "f_fft":[438.2,877.1,1316.0],"f_yin":[438.1,876.9,1315.4]
}}
```
- `status` ∈ in_tune | flat | sharp | no_signal. `mode` ∈ listen | session.
- `freq_hz` = null si le partiel n'est pas détecté.
- Notes en solfège français (LA4, DO♯4, SI♭3).
- Champs Python optionnels (si absents, l'app n'affiche pas la ligne) :
  `F0_yin` (fondamentale YIN), `F_fit` (ajustement des partiels), `B_est`/`B_fft` (inharmonicité),
  `tau_f` (retard YIN interpolé, échantillons), `f_fft[]`/`f_yin[]` (fréquences des partiels).

### system.status (1 Hz + changements)
```json
{ "v":1, "type":"system.status", "ts":0, "payload":{
  "microphone":"Microphone intégré","signal_quality":"good","rpi_link":"ok","motor":"active","frequency_engine":"active","latency_ms":11 }}
```

### session.state (changement + 1 Hz)
```json
{ "v":1, "type":"session.state", "ts":0, "payload":{
  "state":"running","piano_id":"p1","current_note":"LA4","current_string":2,
  "tuned_count":9,"remaining_count":11,"total":20,"percent":45,
  "history":[{"note":"DO4","freq_hz":261.63,"final_delta_cents":0.5,"result":"ok","ts":1733500000000}] }}
```
- state ∈ idle | ready | running | paused | stopped | done | error.

### motor.state (changement)
```json
{ "v":1, "type":"motor.state", "ts":0, "payload":{"manual_enabled":true,"direction":"cw","position_steps":128,"simulated":false} }
```

### pianos.list / piano.updated
```json
{ "v":1, "type":"pianos.list", "ts":0, "payload":[
  { "id":"p1","name":"Salon de concert","brand":"Steinway & Sons","model":"Model D","type":"queue",
    "catalog_id":"steinway-d","last_tuning_date":"2024-01-15","status":"ready",
    "total_strings":230,"tuned_strings":0,"notes_state":{} } ]}
```
- `piano.updated` porte un seul piano (ou null si désélection).

### catalog.results (réponse à catalog.search)
```json
{ "v":1, "type":"catalog.results", "ts":0, "payload":[{"brand":"Yamaha","model":"U3","type":"droit","catalog_id":"yamaha-u3"}] }
```

### tuning.history (réponse à tuning.history.get)
```json
{ "v":1, "type":"tuning.history", "ts":0, "payload":[
  {"id":"h1","date":"2024-01-15T10:30:00Z","a4_hz":440,"temperament":"Tempérament égal","stretch_cents":0,"piano_id":"p1"} ]}
```

### settings.state (changement, réponse à settings.get/update)
Même structure que `state.snapshot.settings`.

### pong (réponse à ping)
```json
{ "v":1, "type":"pong", "id":"<id ping>", "ts":0, "payload":{} }
```

### error
```json
{ "v":1, "type":"error", "ts":0, "payload":{"code":"motor_stalled","message":"…","severity":"error"} }
```

---

## Messages App → Pi (toujours avec id, toujours ackés)

| type | payload | notes |
|---|---|---|
| piano.list | {} | |
| piano.create | {"name","brand","model","type":"queue"\|"droit","catalog_id?","last_tuning_date?"} | |
| piano.update | {"id","changes":{…}} | |
| piano.delete | {"id"} | |
| piano.select | {"id": "p1" ou null} | null désélectionne |
| catalog.search | {"query":"yamaha"} | |
| tuning.history.get | {} | |
| tuning.apply | {"mode":"standard"} \| {"mode":"custom","a4_hz":442} \| {"mode":"history","history_id":"h1"} | n'exécute pas la session |
| session.configure | {"first_note":"A4","last_note":"C7","scope":"full"\|"partial","selected_notes?":["A4"],"direction":"low_to_high"\|"high_to_low","stretch_correction":true,"inharmonic_correction":false} | notes en notation scientifique (A4, C#4) |
| session.start | {} | refusé si pas de tuning.apply |
| session.pause / session.resume / session.stop / session.next | {} | |
| motor.manual | {"enabled":true} | refusé pendant running |
| motor.jog | {"direction":"cw"\|"ccw"\|"stop"} | app maintient puis stop au relâchement |
| settings.get | {} | |
| settings.update | {"audio"?…,"detection"?…,"tuning"?…,"motor"?…} | |
| ping | {} | l'app ping toutes les 2 s ; >150 ms ou pertes = liaison dégradée ; 3 pertes = déconnectée |

## Sécurité
- L'app n'envoie **jamais** de nombre de pas, de vitesse ni d'accélération dans les commandes moteur : uniquement des intentions (`cw`, `ccw`, `stop`, `start`…).
- Limites (pas, cents par correction, couple) appliquées **uniquement côté Pi**.
- À la fermeture/perte de connexion/passage en arrière-plan, l'app envoie `motor.jog {"direction":"stop"}`. Le Pi doit aussi avoir un watchdog indépendant.
