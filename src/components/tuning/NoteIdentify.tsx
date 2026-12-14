import * as React from 'react';
import { useTuningStore } from '@/stores/tuningStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatMono } from '@/lib/format';

export function NoteIdentify({ className }: { className?: string }) {
  const frame = useTuningStore((s) => s.frame);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const minConf = useSettingsStore((s) => s.pi?.detection.min_confidence ?? 85);
  const below = !!frame && frame.confidence * 100 < minConf;
  const noSignal = !connected || !frame || below || frame.status === 'no_signal';
  const mode = frame?.mode === 'session' ? 'Note ciblée' : 'Note détectée';

  return (
    <div className={'glass-card p-6 ' + (className ?? '')} style={{ opacity: connected ? 1 : 0.4 }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold tracking-tight">Identification de la note</h3>
        <span className="text-[11px] text-gray-400">{mode}</span>
      </div>
      <div className="text-center">
        <span className="text-5xl font-bold tracking-tight">{noSignal ? '—' : frame?.note}</span>
      </div>
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 border border-white/10">
          <span className="text-sm text-gray-400">Fréquence théorique</span>
          <span className="font-mono text-sm">{connected && frame ? formatMono(frame.f_target_hz, 2) + ' Hz' : '—'}</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 border border-white/10">
          <span className="text-sm text-gray-400">Fréquence mesurée</span>
          <span className="font-mono text-sm">{noSignal ? '—' : formatMono(frame!.f_measured_hz, 2) + ' Hz'}</span>
        </div>
      </div>
    </div>
  );
}
