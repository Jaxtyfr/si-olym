// Détection du Raspberry Pi sur le réseau local, par IP (le navigateur ne
// permet pas le Bluetooth depuis une page web — le Pi reste joignable en
// WebSocket). Stratégies :
//  1. mDNS : piano-tuner.local / raspberrypi.local (le Pi 3B+ expose avahi)
//  2. dernière IP connue
//  3. balayage des adresses du sous-réseau déduit de l'IP courante (192.168.x.2 → 254)
// Une candidate "répond" si le WebSocket ws://hôte:port/ws s'ouvre avant le timeout.

export interface DiscoveryCandidate { host: string; port: number; }

export interface DiscoveryResult { host: string; port: number; latency_ms: number; }

function probe(host: string, port: number, timeoutMs: number): Promise<DiscoveryResult | null> {
  return new Promise((resolve) => {
    let settled = false;
    const done = (r: DiscoveryResult | null) => {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch { /* ignore */ }
      resolve(r);
    };
    const t0 = Date.now();
    let ws: WebSocket;
    try {
      ws = new WebSocket('ws://' + host + ':' + port + '/ws');
    } catch {
      resolve(null);
      return;
    }
    const timer = setTimeout(() => done(null), timeoutMs);
    ws.onopen = () => {
      clearTimeout(timer);
      done({ host, port, latency_ms: Date.now() - t0 });
    };
    ws.onerror = () => { clearTimeout(timer); done(null); };
    ws.onclose = () => { clearTimeout(timer); done(null); };
  });
}

export async function discoverPi(port: number, lastIp?: string, onProgress?: (tried: number, total: number) => void): Promise<DiscoveryResult | null> {
  const quick: DiscoveryCandidate[] = [
    { host: 'piano-tuner.local', port },
    { host: 'raspberrypi.local', port },
  ];
  if (lastIp) quick.unshift({ host: lastIp, port });

  for (const c of quick) {
    const r = await probe(c.host, c.port, 1500);
    if (r) return r;
  }

  // Balayage du sous-réseau : à partir de la dernière IP connue si dispo,
  // sinon des plages domestiques courantes.
  const bases = new Set<string>();
  const m = lastIp?.match(/^(\d{1,3}\.\d{1,3})\.\d{1,3}$/);
  if (m) bases.add(m[1]);
  bases.add('192.168.1');
  bases.add('192.168.0');

  const totalPerBase = 253;
  const basesArr = [...bases];
  const total = basesArr.length * totalPerBase;
  let tried = 0;

  for (const base of basesArr) {
    // Par lots de 20 sondes parallèles pour couvrir /24 en ~13 vagues
    const hosts: string[] = [];
    for (let i = 2; i <= 254; i++) hosts.push(base + '.' + i);
    for (let i = 0; i < hosts.length; i += 20) {
      const batch = hosts.slice(i, i + 20).map((h) => probe(h, port, 800));
      const results = await Promise.all(batch);
      tried += batch.length;
      onProgress?.(tried, total);
      for (const r of results) if (r) return r;
    }
  }
  return null;
}
