import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { GearSlot, VehicleDTO } from '@top-ev/shared';
import type { FeaturedExperienceEntry } from '../../lib/api.js';
import { FLAGSHIP_BANKS, type FlagshipBankId } from '../../data/brand-flagships.js';

export interface GearNodeCoord {
  slot: GearSlot;
  x: number;
  y: number;
  column: 0 | 1 | 2;
  row: 0 | 1;
}

export const NEUTRAL_Y = 54;

export const H_PATTERN_NODES: readonly GearNodeCoord[] = [
  { slot: 1, x: 24, y: 20, column: 0, row: 0 },
  { slot: 2, x: 24, y: 88, column: 0, row: 1 },
  { slot: 3, x: 68, y: 20, column: 1, row: 0 },
  { slot: 4, x: 68, y: 88, column: 1, row: 1 },
  { slot: 5, x: 112, y: 20, column: 2, row: 0 },
  { slot: 6, x: 112, y: 88, column: 2, row: 1 },
] as const;

export function getGearNodeCoord(slot: GearSlot): GearNodeCoord {
  return H_PATTERN_NODES.find((n) => n.slot === slot) ?? H_PATTERN_NODES[0];
}

/**
 * Computes the mechanical H-gate path waypoints from one gear to another
 * through the central neutral horizontal gate (`y = NEUTRAL_Y`).
 */
export function computeHGateWaypoints(
  fromSlot: GearSlot,
  toSlot: GearSlot
): Array<{ x: number; y: number }> {
  const from = getGearNodeCoord(fromSlot);
  const to = getGearNodeCoord(toSlot);
  if (from.slot === to.slot) {
    return [{ x: to.x, y: to.y }];
  }
  if (from.column === to.column) {
    return [
      { x: from.x, y: NEUTRAL_Y },
      { x: to.x, y: to.y },
    ];
  }
  return [
    { x: from.x, y: NEUTRAL_Y },
    { x: to.x, y: NEUTRAL_Y },
    { x: to.x, y: to.y },
  ];
}

export interface GearSelectorProps {
  featured: FeaturedExperienceEntry[];
  allVehicles: VehicleDTO[];
  activeSlot: GearSlot;
  onSelectSlot: (slot: GearSlot) => void;
  activeBank?: FlagshipBankId;
  onSelectBank?: (bank: FlagshipBankId) => void;
  onAssignVehicle?: (slot: GearSlot, vehicleSlug: string) => void;
  accentColor: string;
  reducedMotion?: boolean;
  enableGlobalDigitShortcuts?: boolean;
}

export function GearSelector({
  featured,
  allVehicles,
  activeSlot,
  onSelectSlot,
  activeBank = 0,
  onSelectBank,
  onAssignVehicle,
  accentColor,
  reducedMotion = false,
  enableGlobalDigitShortcuts = true,
}: GearSelectorProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const previousSlotRef = useRef<GearSlot>(activeSlot);
  const activeDotRef = useRef<SVGCircleElement | null>(null);
  const initialCoord = useMemo(() => getGearNodeCoord(activeSlot), [activeSlot]);

  const entryBySlot = useMemo(() => {
    const map = new Map<GearSlot, FeaturedExperienceEntry>();
    for (const item of featured) {
      map.set(item.gearSlot, item);
    }
    return map;
  }, [featured]);

  // Animate the active SVG selector dot along the mechanical H-gate channels
  useEffect(() => {
    const dot = activeDotRef.current;
    const fromSlot = previousSlotRef.current;
    previousSlotRef.current = activeSlot;
    if (!dot) return;

    const target = getGearNodeCoord(activeSlot);
    if (reducedMotion || fromSlot === activeSlot) {
      gsap.set(dot, { attr: { cx: target.x, cy: target.y } });
      return;
    }

    const waypoints = computeHGateWaypoints(fromSlot, activeSlot);
    const tl = gsap.timeline();
    const segmentDuration = 0.13;
    for (const pt of waypoints) {
      tl.to(dot, {
        attr: { cx: pt.x, cy: pt.y },
        duration: segmentDuration,
        ease: 'power2.inOut',
      });
    }

    return () => {
      tl.kill();
    };
  }, [activeSlot, reducedMotion]);

  // Keyboard digit shortcuts 1-6 when user is not typing inside form inputs
  useEffect(() => {
    if (!enableGlobalDigitShortcuts) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const num = Number(event.key);
      if (num >= 1 && num <= 6) {
        onSelectSlot(num as GearSlot);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableGlobalDigitShortcuts, onSelectSlot]);

  const handleGateKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const current = getGearNodeCoord(activeSlot);
    let nextCol = current.column;
    let nextRow = current.row;

    if (event.key === 'ArrowRight') nextCol = Math.min(2, current.column + 1) as 0 | 1 | 2;
    else if (event.key === 'ArrowLeft') nextCol = Math.max(0, current.column - 1) as 0 | 1 | 2;
    else if (event.key === 'ArrowDown') nextRow = 1;
    else if (event.key === 'ArrowUp') nextRow = 0;
    else return;

    event.preventDefault();
    const nextNode = H_PATTERN_NODES.find((n) => n.column === nextCol && n.row === nextRow);
    if (nextNode) {
      onSelectSlot(nextNode.slot);
    }
  };

  const activeEntry = entryBySlot.get(activeSlot);

  return (
    <aside className="gear-selector-panel" aria-label="6-speed H-pattern EV gear selector">
      <div className="gear-selector-header">
        <span className="gear-selector-title">H-Gate · 1–6</span>
        {onAssignVehicle && (
          <button
            type="button"
            className="gear-swap-toggle"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            {drawerOpen ? 'Close' : `Swap Slot ${activeSlot}`}
          </button>
        )}
      </div>

      {/* 4-Bank Flagship Roster Switcher covering ALL 21 Brands */}
      {onSelectBank && (
        <div className="gear-bank-tabs" role="group" aria-label="Switch 21-brand flagship bank">
          {FLAGSHIP_BANKS.map((bank) => (
            <button
              key={bank.id}
              type="button"
              className={`gear-bank-tab${activeBank === bank.id ? ' active' : ''}`}
              aria-pressed={activeBank === bank.id}
              title={bank.title}
              onClick={() => onSelectBank(bank.id)}
            >
              {bank.shortLabel.replace('Bank ', '')}
            </button>
          ))}
        </div>
      )}

      <div
        className="gear-gate-stage"
        role="radiogroup"
        aria-label="Select featured electric vehicle slot"
        onKeyDown={handleGateKeyDown}
      >
        <svg
          className="gear-gate-svg"
          viewBox="0 0 136 108"
          width="136"
          height="108"
          aria-hidden="true"
          data-testid="h-pattern-svg"
        >
          {/* H-pattern channels: 3 vertical columns + 1 neutral horizontal bridge */}
          <path
            d="M 24 20 L 24 88 M 68 20 L 68 88 M 112 20 L 112 88 M 24 54 L 112 54"
            fill="none"
            stroke="rgba(148, 163, 184, 0.36)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Gate endpoint markers */}
          {H_PATTERN_NODES.map((node) => (
            <circle
              key={`gate-dot-${node.slot}`}
              cx={node.x}
              cy={node.y}
              r={5.5}
              fill="#0b1019"
              stroke={
                node.slot === activeSlot ? accentColor : 'rgba(148, 163, 184, 0.5)'
              }
              strokeWidth="2"
            />
          ))}

          {/* Animated active shifter dot sliding along H-gate channels */}
          <circle
            ref={activeDotRef}
            data-testid="gear-active-dot"
            cx={initialCoord.x}
            cy={initialCoord.y}
            r={8.5}
            fill={accentColor}
            stroke="#ffffff"
            strokeWidth="2"
          />
        </svg>

        <div className="gear-nodes-grid">
          {H_PATTERN_NODES.map((node) => {
            const entry = entryBySlot.get(node.slot);
            const selected = node.slot === activeSlot;
            return (
              <button
                key={node.slot}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`Gear ${node.slot}: ${entry ? `${entry.brand.name} ${entry.vehicle.name}` : `Slot ${node.slot}`}`}
                className={`gear-node-btn${selected ? ' active' : ''}`}
                data-gear-slot={node.slot}
                style={{
                  left: `${(node.x / 136) * 100}%`,
                  top: `${(node.y / 108) * 100}%`,
                }}
                onClick={() => onSelectSlot(node.slot)}
              >
                <span>{node.slot}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeEntry && (
        <p className="gear-active-caption" aria-live="polite">
          <strong>{activeEntry.gearSlot}</strong> · {activeEntry.brand.name}{' '}
          {activeEntry.vehicle.name}
        </p>
      )}

      {drawerOpen && onAssignVehicle && (
        <div className="gear-swap-drawer">
          <label htmlFor="gear-slot-assign-select" className="gear-swap-label">
            Assign any of {allVehicles.length} EVs to Gear {activeSlot}
          </label>
          <select
            id="gear-slot-assign-select"
            className="gear-swap-select"
            value={activeEntry?.vehicle.slug ?? ''}
            onChange={(e) => {
              onAssignVehicle(activeSlot, e.target.value);
              setDrawerOpen(false);
            }}
          >
            {allVehicles.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.brandName} — {v.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </aside>
  );
}
