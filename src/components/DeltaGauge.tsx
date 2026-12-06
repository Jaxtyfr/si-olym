import * as React from "react";

interface DeltaGaugeProps {
  measured?: number;
  target: number;
  range?: number;
}

const CENTER = 110;
const RADIUS = 82;
const ARC_LENGTH = 100;

function pointAt(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER + Math.sin(radians) * radius,
    y: CENTER - Math.cos(radians) * radius,
  };
}

function formatDelta(value: number) {
  const sign = value < 0 ? "−" : "+";
  return `${sign}${Math.abs(value).toFixed(2).replace(".", ",")}`;
}

export function DeltaGauge({ measured, target, range = 5 }: DeltaGaugeProps) {
  const hasSignal = measured !== undefined && Number.isFinite(measured) && Number.isFinite(target);
  const delta = hasSignal ? measured - target : undefined;
  const [shownDelta, setShownDelta] = React.useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (delta === undefined) {
      setShownDelta(undefined);
      return;
    }
    setShownDelta((current) => current === undefined || Math.abs(delta - current) >= 0.02 ? delta : current);
  }, [delta]);

  const boundedRange = Number.isFinite(range) && range > 0 ? range : 5;
  const shown = shownDelta !== undefined;
  const shownAngle = shown ? Math.max(-135, Math.min(135, (shownDelta / boundedRange) * 135)) : 0;
  const progress = shown ? Math.min(1, Math.abs(shownDelta) / boundedRange) * ARC_LENGTH : 0;
  const inTune = shown && Math.abs(shownDelta) < 0.1;
  const color = inTune ? "#22c55e" : shown ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.24)";
  const glow = inTune ? "url(#delta-green-glow)" : shown ? "url(#delta-white-glow)" : undefined;

  const leftEnd = pointAt(-135, RADIUS);
  const rightEnd = pointAt(135, RADIUS);
  const needleRotation = `${shownAngle}deg`;
  const ariaLabel = shownDelta === undefined
    ? "Pas de signal de fréquence"
    : `Écart de ${formatDelta(shownDelta)} hertz par rapport à la cible`;

  return (
    <div className="delta-gauge-row">
      <span className="delta-gauge-side delta-gauge-left">Grave</span>
      <div className="delta-gauge" role="img" aria-label={ariaLabel}>
        <svg className="delta-gauge-svg" viewBox="0 0 220 220" aria-hidden="true">
          <defs>
            <filter id="delta-white-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="delta-green-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <path d={`M ${leftEnd.x} ${leftEnd.y} A ${RADIUS} ${RADIUS} 0 1 1 ${rightEnd.x} ${rightEnd.y}`} className="delta-gauge-track" />
          <path d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 0 ${leftEnd.x} ${leftEnd.y}`} className="delta-gauge-track" />
          <path d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${rightEnd.x} ${rightEnd.y}`} className="delta-gauge-track" />

          {Array.from({ length: 21 }, (_, index) => {
            const value = -boundedRange + (index * boundedRange) / 10;
            const angle = (value / boundedRange) * 135;
            const major = index % 2 === 0;
            const start = pointAt(angle, major ? 95 : 98);
            const end = pointAt(angle, major ? 104 : 102);
            return <line key={index} x1={start.x} y1={start.y} x2={end.x} y2={end.y} className={major ? "delta-gauge-tick-major" : "delta-gauge-tick"} />;
          })}

          <text x={pointAt(-135, 109).x} y={pointAt(-135, 109).y + 4} className="delta-gauge-mark" textAnchor="middle">−5</text>
          <text x={CENTER} y="14" className="delta-gauge-mark" textAnchor="middle">0</text>
          <text x={pointAt(135, 109).x} y={pointAt(135, 109).y + 4} className="delta-gauge-mark" textAnchor="middle">+5</text>

          <path
            d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 0 ${leftEnd.x} ${leftEnd.y}`}
            pathLength={ARC_LENGTH}
            className="delta-gauge-arc"
            style={{ stroke: color, filter: glow, strokeDasharray: `${shownDelta !== undefined && shownDelta < 0 ? progress : 0} ${ARC_LENGTH}` }}
          />
          <path
            d={`M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 0 1 ${rightEnd.x} ${rightEnd.y}`}
            pathLength={ARC_LENGTH}
            className="delta-gauge-arc"
            style={{ stroke: color, filter: glow, strokeDasharray: `${shownDelta !== undefined && shownDelta > 0 ? progress : 0} ${ARC_LENGTH}` }}
          />

          <g className="delta-gauge-needle" style={{ transform: `rotate(${needleRotation})` }}>
            <line x1={CENTER} y1={CENTER} x2={CENTER} y2="33" stroke={color} filter={glow} />
          </g>
          <circle cx={CENTER} cy={CENTER} r="10" className="delta-gauge-hub-ring" />
          <circle cx={CENTER} cy={CENTER} r="6" className="delta-gauge-hub" />
        </svg>
        <div className="delta-gauge-reading" aria-hidden="true">
          <span className="delta-gauge-value" style={{ color: inTune ? "#22c55e" : "var(--ink)" }}>{shownDelta === undefined ? "—" : formatDelta(shownDelta)}</span>
          <span className="delta-gauge-unit">Hz</span>
        </div>
      </div>
      <span className="delta-gauge-side delta-gauge-right">Aiguë</span>
    </div>
  );
}

export default DeltaGauge;
