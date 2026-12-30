import { clampProgress } from '../../experience/animation/scroll-coordinator.js';

export interface SpeedometerReading {
  progress: number;
  needleDeg: number;
  speed: number;
}

/**
 * Exact scroll-driven speedometer mapping:
 * - needleDeg = -120 + p * 240  (p=0 => -120deg, p=0.5 => 0deg, p=1 => 120deg)
 * - speed     = Math.round(p * 420)  (p=0 => 0, p=0.5 => 210, p=1 => 420)
 */
export function computeSpeedometer(rawProgress: number): SpeedometerReading {
  const p = clampProgress(rawProgress);
  return {
    progress: p,
    needleDeg: -120 + p * 240,
    speed: Math.round(p * 420),
  };
}

export interface SpeedometerHudProps {
  progress: number;
  accentColor: string;
}

const TICK_ANGLES = [-120, -90, -60, -30, 0, 30, 60, 90, 120] as const;

/**
 * Scroll-linked decorative speedometer HUD. Communicates journey pacing only
 * and explicitly labels itself as decorative rather than an actual EV top-speed claim.
 */
export function SpeedometerHud({ progress, accentColor }: SpeedometerHudProps) {
  const { needleDeg, speed } = computeSpeedometer(progress);

  return (
    <aside
      className="speedometer-panel"
      role="img"
      aria-label={`Decorative scroll-pace gauge showing ${speed} km/h. Illustrative scroll progress indicator, not actual vehicle top speed.`}
      data-testid="speedometer-hud"
    >
      <svg
        className="speedometer-svg"
        viewBox="0 0 180 124"
        width="180"
        height="124"
        aria-hidden="true"
      >
        {/* Outer dial arc (-120deg to +120deg around center 90, 88) */}
        <path
          d="M 27.6 124 A 72 72 0 1 1 152.4 124"
          fill="none"
          stroke="rgba(148, 163, 184, 0.2)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Tick marks */}
        {TICK_ANGLES.map((deg) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const x1 = 90 + Math.cos(rad) * 58;
          const y1 = 88 + Math.sin(rad) * 58;
          const x2 = 90 + Math.cos(rad) * 68;
          const y2 = 88 + Math.sin(rad) * 68;
          return (
            <line
              key={deg}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={deg <= needleDeg ? accentColor : 'rgba(148, 163, 184, 0.4)'}
              strokeWidth={deg % 60 === 0 ? 2.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Rotating needle */}
        <g
          data-testid="speedometer-needle"
          data-needle-deg={needleDeg}
          style={{
            transform: `rotate(${needleDeg}deg)`,
            transformOrigin: '90px 88px',
          }}
        >
          <line
            x1="90"
            y1="88"
            x2="90"
            y2="30"
            stroke={accentColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="90" cy="88" r="6" fill="#f8fafc" stroke={accentColor} strokeWidth="2.5" />
        </g>
      </svg>

      <div className="speedometer-readout">
        <span className="speedometer-value" data-testid="speedometer-value">
          {speed}
        </span>
        <span className="speedometer-unit" data-testid="speedometer-unit">
          km/h
        </span>
      </div>
      <span className="speedometer-caption">Scroll pace · decorative</span>
    </aside>
  );
}
