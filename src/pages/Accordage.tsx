import * as React from 'react';
import { TuningIndicator } from '@/components/tuning/TuningIndicator';
import { NoteIdentify } from '@/components/tuning/NoteIdentify';
import { HarmonicAnalysis } from '@/components/tuning/HarmonicAnalysis';
import { SystemStatusCard } from '@/components/tuning/SystemStatusCard';
import { ProgressCard } from '@/components/tuning/ProgressCard';
import { QuickCommands } from '@/components/tuning/QuickCommands';
import { ConnectionDot } from '@/components/ConnectionDot';
import { useConnectionStore } from '@/stores/connectionStore';

export default function Accordage() {
  const connected = useConnectionStore((s) => s.status === 'connected');

  return (
    <div className="min-h-dvh bg-background pb-[140px]">
      <div className="w-full px-5 pt-0 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Accordage</h1>
            <p className="text-sm text-gray-400">Suivi en temps réel de l'accordage de piano</p>
          </div>
          <ConnectionDot />
        </div>

        <div className="space-y-4">
          <TuningIndicator className="stagger-1 fade-in-up" />
          <NoteIdentify className="stagger-2 fade-in-up" />
          <HarmonicAnalysis className="stagger-3 fade-in-up" />
          <SystemStatusCard className="stagger-4 fade-in-up" />
          <ProgressCard className="stagger-5 fade-in-up" />
          <QuickCommands className="stagger-6 fade-in-up" />
        </div>
      </div>
    </div>
  );
}
