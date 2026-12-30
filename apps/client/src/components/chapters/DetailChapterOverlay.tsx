import { MANDATORY_DISCLAIMERS, type VehicleDTO } from '@top-ev/shared';
import {
  getActiveDetailChapter,
  getChapterProgressCenter,
  resolveVehicleChapters,
} from '../../experience/chapters/detail-chapters.js';

export interface DetailChapterOverlayProps {
  vehicle: VehicleDTO;
  progress: number;
  onJumpToProgress: (p: number) => void;
}

/**
 * Editorial detail-chapter overlay displaying ONE zoomed-in component and
 * punchy EV-accurate quote per chapter, paired with strict Rare-First ->
 * Mileage -> Price hierarchy and the mandatory verbatim specs disclaimer.
 */
export function DetailChapterOverlay({
  vehicle,
  progress,
  onJumpToProgress,
}: DetailChapterOverlayProps) {
  const chapters = resolveVehicleChapters(vehicle);
  const state = getActiveDetailChapter(vehicle, progress);

  const rarityValue =
    vehicle.display.rarity || `${vehicle.brandName} Flagship`;
  const mileageValue = vehicle.display.mileageExample || '1,240 km';
  const priceValue =
    vehicle.display.priceExample ||
    vehicle.legacyDetails.startingPrice ||
    'Example showroom figure';

  return (
    <aside
      className="detail-chapter-dock"
      aria-label={`${vehicle.name} detail chapters and rarity-first highlights`}
      data-testid="detail-chapter-overlay"
    >
      {/* Chapter jump pills (Headlights / Electric Drive / Taillight) */}
      <div className="chapter-stepper" role="group" aria-label="Vehicle detail chapters">
        {chapters.map((ch, idx) => {
          const active = state.inDetailPhase && state.chapterIndex === idx;
          return (
            <button
              key={ch.id}
              type="button"
              className={`chapter-step-pill${active ? ' active' : ''}`}
              aria-pressed={active}
              onClick={() => onJumpToProgress(getChapterProgressCenter(idx, chapters.length))}
            >
              <span>0{idx + 1}</span>
              <span>{ch.part}</span>
            </button>
          );
        })}
      </div>

      {/* One detail per chapter: zoomed part name + punchy editorial statement */}
      {state.chapter && (
        <div className="chapter-caption-card" data-testid="active-chapter-card" aria-live="polite">
          <div className="badge-row" style={{ marginBottom: 8 }}>
            <span className="badge badge-verified">
              0{state.chapterIndex + 1} / 0{state.chapterCount}
            </span>
            <span className="badge">{state.chapter.part}</span>
          </div>
          <p className="chapter-caption-text" data-testid="active-chapter-caption">
            &ldquo;{state.chapter.caption}&rdquo;
          </p>
        </div>
      )}

      {/* Rare first, mileage second, price last — frames big prices with flagship rarity */}
      <dl className="hierarchy-stats-strip" data-testid="rarity-mileage-price-list">
        <div
          className="hierarchy-stat-item hierarchy-stat-rare"
          data-stat-key="rarity"
          data-stat-order="1"
        >
          <dt>
            Rare <span className="illustrative-tag">Illustrative</span>
          </dt>
          <dd>{rarityValue}</dd>
        </div>
        <div className="hierarchy-stat-item" data-stat-key="mileage" data-stat-order="2">
          <dt>
            Mileage <span className="illustrative-tag">Illustrative</span>
          </dt>
          <dd>{mileageValue}</dd>
        </div>
        <div className="hierarchy-stat-item" data-stat-key="price" data-stat-order="3">
          <dt>
            Price <span className="illustrative-tag">Illustrative</span>
          </dt>
          <dd>{priceValue}</dd>
        </div>
      </dl>

      <p className="specs-disclaimer" data-testid="chapter-specs-disclaimer">
        {MANDATORY_DISCLAIMERS.specifications}
      </p>
    </aside>
  );
}
