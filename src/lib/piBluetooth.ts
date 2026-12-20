// ============================================================================
// piBluetooth.ts — Liaison Bluetooth avec le Raspberry Pi 3B+
// ----------------------------------------------------------------------------
// FICHIER RÉSERVÉ AU TRAVAIL MANUEL : rien n'importe ce module pour l'instant.
// L'application se connecte au Pi par Wi-Fi/IP (voir piDiscovery.ts et
// ConnectionSettings). Ce fichier isole l'expérimentation Bluetooth.
//
// ⚠️ LIMITATION IMPORTANTE (iOS / Safari) :
//   Une page web (PWA incluse) ne peut PAS ouvrir de socket Bluetooth
//   classique (RFCOMM/SPP). L'API Web Bluetooth existe dans Chrome/Edge
//   (desktop et Android) mais pas dans Safari iOS. Pour un iPhone, deux
//   vraies voies possibles :
//     1. Passer par le Wi-Fi/IP (implémenté) — recommandé.
//     2. Faire porter le lien Bluetooth par le Pi lui-même : le Pi reçoit
//        les données d'un capteur en Bluetooth et les re-expose au réseau
//        via son serveur WebSocket — l'app n'a alors jamais de code BT.
//
// Ce squelette implémente la voie Web Bluetooth (GATT, BLE) pour un usage
// futur sur navigateur compatible. À déclencher uniquement depuis un bouton
// dédié (nécessite un geste utilisateur).
// ============================================================================

/**
 * UUID du service que le Pi devra exposer en GATT (BLE).
 * À remplacer par l'UUID réel de votre service côté Python (bluezero/dbus).
 */
export const PI_SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';

/** Caractéristique d'écriture (app → Pi), propriétés : write, writeWithoutResponse. */
export const PI_CHAR_WRITE_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

/** Caractéristique de notification (Pi → app), propriétés : notify. */
export const PI_CHAR_NOTIFY_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

export interface PiBluetoothHandlers {
  onMessage: (json: string) => void;
  onDisconnect: () => void;
}

/** Résultat de tentative : ok, indisponible (navigateur sans Web Bluetooth), ou erreur. */
export type BtResult =
  | { ok: true }
  | { ok: false; reason: 'unsupported' | 'no_device' | 'gatt_error' | 'user_cancel'; message: string };

export class PiBluetoothLink {
  private device: BluetoothDevice | null = null;
  private charWrite: BluetoothRemoteGATTCharacteristic | null = null;
  private handlers: PiBluetoothHandlers | null = null;

  static isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  /**
   * Demande l'appairage (doit être appelé depuis un clic utilisateur).
   * namePrefix filtre sur le nom diffusé par le Pi (à adapter côté Python).
   */
  async connect(handlers: PiBluetoothHandlers, namePrefix = 'piano-tuner'): Promise<BtResult> {
    if (!PiBluetoothLink.isSupported()) {
      return {
        ok: false, reason: 'unsupported',
        message: "Ce navigateur n'expose pas Web Bluetooth (Safari iOS : non supporté — passez par le Wi-Fi).",
      };
    }
    try {
      const bt = (navigator as Navigator & { bluetooth: Bluetooth }).bluetooth;
      const device = await bt.requestDevice({
        filters: [{ namePrefix }],
        optionalServices: [PI_SERVICE_UUID],
      });
      this.device = device;
      const gatt = await device.gatt!.connect();
      const service = await gatt.getPrimaryService(PI_SERVICE_UUID);
      this.charWrite = await service.getCharacteristic(PI_CHAR_WRITE_UUID);
      const charNotify = await service.getCharacteristic(PI_CHAR_NOTIFY_UUID);
      await charNotify.startNotifications();
      charNotify.addEventListener('characteristicvaluechanged', (ev: Event) => {
        const target = ev.target as BluetoothRemoteGATTCharacteristic;
        const dec = new TextDecoder();
        this.handlers?.onMessage(dec.decode(target.value!));
      });
      device.addEventListener('gattserverdisconnected', () => {
        this.handlers?.onDisconnect();
      });
      this.handlers = handlers;
      return { ok: true };
    } catch (e) {
      const err = e as DOMException;
      if (err.name === 'NotFoundError') return { ok: false, reason: 'no_device', message: 'Aucun Pi trouvé à proximité.' };
      if (err.name === 'NotFoundError' || err.name === 'AbortError') return { ok: false, reason: 'user_cancel', message: 'Sélection annulée.' };
      return { ok: false, reason: 'gatt_error', message: err.message ?? 'Erreur GATT.' };
    }
  }

  /** Envoie une trame JSON (l'enveloppe du protocole reste identique au Wi-Fi). */
  async sendJson(json: string): Promise<boolean> {
    if (!this.charWrite) return false;
    const enc = new TextEncoder();
    try {
      await this.charWrite.writeValueWithResponse(enc.encode(json));
      return true;
    } catch {
      return false;
    }
  }

  disconnect() {
    this.device?.gatt?.disconnect();
    this.device = null;
    this.charWrite = null;
    this.handlers = null;
  }
}

/*
// --- Côté Python (Pi 3B+), point de départ suggéré (bluezero ou bleak) ---
//
// import asyncio
// from bleak import BleakServer  # ou bluezero pour BLE GATT
//
// SERVICE = "0000ffe0-0000-1000-8000-00805f9b34fb"
// CHAR    = "0000ffe1-0000-1000-8000-00805f9b34fb"
//
// async def main():
//     server = BleakServer()
//     ...
//     # Exposer un service GATT avec une caractéristique write+notify,
//     # router chaque trame JSON reçue vers le même dispatch que le serveur WS
//     # (même enveloppe {v,type,id,ts,payload} — voir PROTOCOL.md).
//
// asyncio.run(main())
*/
