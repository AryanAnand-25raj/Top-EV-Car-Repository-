import { coachwork } from '../experience/models/coachwork.js';
import type { DetailChapterDTO, GearSlot } from '@top-ev/shared';

export type FlagshipBankId = 0 | 1 | 2 | 3;

export interface BrandFlagshipConfig {
  /** 1-based flagship rank across the 21-brand roster */
  rank: number;
  bank: FlagshipBankId;
  gearSlot: GearSlot;
  brandSlug: string;
  vehicleSlug: string;
  /** Flagship body clearcoat paint hex tuned for dark-tunnel PBR drama */
  bodyPaint: string;
  /** Vibrant signature color used for the 3 braking speed streaks & LED accents */
  transitionColor: string;
  /** Sculpted 3D silhouette archetype */
  archetype: 'coupe' | 'sedan' | 'roadster' | 'suv' | 'coupe-suv' | 'hatch' | 'micro';
  /** Short exclusivity / rarity headline shown FIRST (before mileage and price) */
  rarityLabel: string;
  /** Illustrative example odometer reading */
  mileageExample: string;
  /** Concise EV-accurate Chapter 2 powertrain caption (never ICE claims) */
  powertrainCaption: string;
  /** Optional custom headlight/taillight captions while preserving the iconic reel cadence */
  headlightCaption?: string;
  taillightCaption?: string;
}

export const FLAGSHIP_BANKS: ReadonlyArray<{
  id: FlagshipBankId;
  shortLabel: string;
  title: string;
}> = [
  { id: 0, shortLabel: 'Bank I', title: 'Ultra-Luxury & Hyper-GT (Brands 1–6)' },
  { id: 1, shortLabel: 'Bank II', title: 'Performance & Global Icons (Brands 7–12)' },
  { id: 2, shortLabel: 'Bank III', title: 'India Flagship EVs (Brands 13–18)' },
  { id: 3, shortLabel: 'Bank IV', title: 'Urban Flagships & Co-Icons (Brands 19–21+)' },
];

/**
 * Curated top flagship EV for EVERY SINGLE ONE of the 21 verified brands in the catalog,
 * arranged cleanly across 4 banks of 6 H-pattern gears (24 total slots; all 21 brands guaranteed).
 */
export const BRAND_FLAGSHIP_ROSTER: readonly BrandFlagshipConfig[] = [
  // BANK I — Ultra-Luxury & Hyper-GT (6 brands)
  {
    rank: 1,
    bank: 0,
    gearSlot: 1,
    brandSlug: 'rolls-royce',
    vehicleSlug: 'rolls-royce-spectre',
    bodyPaint: '#4b453c',
    transitionColor: '#D9BA88',
    archetype: 'coupe',
    rarityLabel: '1 of 21 · Rolls-Royce Flagship',
    mileageExample: '420 km',
    powertrainCaption: 'Whisper-silent dual motors. 102 kWh electric.',
  },
  {
    rank: 2,
    bank: 0,
    gearSlot: 2,
    brandSlug: 'porsche-india',
    vehicleSlug: 'porsche-taycan',
    bodyPaint: '#43536d',
    transitionColor: '#E11D48',
    archetype: 'sedan',
    rarityLabel: '2 of 21 · Porsche Flagship',
    mileageExample: '890 km',
    powertrainCaption: '800V pack. Instant electric torque.',
  },
  {
    rank: 3,
    bank: 0,
    gearSlot: 3,
    brandSlug: 'lotus-cars',
    vehicleSlug: 'lotus-emeya',
    bodyPaint: '#575029',
    transitionColor: '#FACC15',
    archetype: 'sedan',
    rarityLabel: '3 of 21 · Lotus Hyper-GT',
    mileageExample: '610 km',
    powertrainCaption: 'Active aero. Dual-motor hyper-GT.',
  },
  {
    rank: 4,
    bank: 0,
    gearSlot: 4,
    brandSlug: 'audi-india',
    vehicleSlug: 'audi-e-tron-gt',
    bodyPaint: '#4a5263',
    transitionColor: '#EF4444',
    archetype: 'sedan',
    rarityLabel: '4 of 21 · Audi Flagship',
    mileageExample: '1,120 km',
    powertrainCaption: 'Electric quattro. Low-slung 800V drive.',
  },
  {
    rank: 5,
    bank: 0,
    gearSlot: 5,
    brandSlug: 'bmw-india',
    vehicleSlug: 'bmw-i7',
    bodyPaint: '#354969',
    transitionColor: '#3B82F6',
    archetype: 'sedan',
    rarityLabel: '5 of 21 · BMW Flagship',
    mileageExample: '980 km',
    powertrainCaption: 'Dual-motor flagship limousine. 101.7 kWh.',
  },
  {
    rank: 6,
    bank: 0,
    gearSlot: 6,
    brandSlug: 'mercedes-benz',
    vehicleSlug: 'mercedes-benz-eqs',
    bodyPaint: '#3c5368',
    transitionColor: '#38BDF8',
    archetype: 'sedan',
    rarityLabel: '6 of 21 · Mercedes-EQ Flagship',
    mileageExample: '1,050 km',
    powertrainCaption: 'One-bow aero. Up to 857 km ARAI.',
  },

  // BANK II — Performance & Global Icons (6 brands)
  {
    rank: 7,
    bank: 1,
    gearSlot: 1,
    brandSlug: 'mg-motor',
    vehicleSlug: 'mg-cyberster',
    bodyPaint: '#6e2335',
    transitionColor: '#F43F5E',
    archetype: 'roadster',
    rarityLabel: '7 of 21 · MG Electric Roadster',
    mileageExample: '740 km',
    powertrainCaption: 'Scissor-door roadster. Pure electric launch.',
  },
  {
    rank: 8,
    bank: 1,
    gearSlot: 2,
    brandSlug: 'kia-india',
    vehicleSlug: 'kia-ev9',
    bodyPaint: '#2f5761',
    transitionColor: '#2DD4BF',
    archetype: 'suv',
    rarityLabel: '8 of 21 · Kia Flagship',
    mileageExample: '1,340 km',
    powertrainCaption: '99.8 kWh 800V skateboard. Three-row electric.',
  },
  {
    rank: 9,
    bank: 1,
    gearSlot: 3,
    brandSlug: 'jaguar-india',
    vehicleSlug: 'jaguar-i-pace',
    bodyPaint: '#594e38',
    transitionColor: '#D4B06A',
    archetype: 'coupe-suv',
    rarityLabel: '9 of 21 · Jaguar Flagship',
    mileageExample: '1,620 km',
    powertrainCaption: '90 kWh twin-motor AWD. Zero tailpipes.',
  },
  {
    rank: 10,
    bank: 1,
    gearSlot: 4,
    brandSlug: 'tesla-india',
    vehicleSlug: 'tesla-model-y',
    bodyPaint: '#525b6e',
    transitionColor: '#FB7185',
    archetype: 'coupe-suv',
    rarityLabel: '10 of 21 · Tesla India Lineup',
    mileageExample: '2,150 km',
    powertrainCaption: 'Minimalist aero nose. Long-range efficiency.',
  },
  {
    rank: 11,
    bank: 1,
    gearSlot: 5,
    brandSlug: 'volvo-india',
    vehicleSlug: 'volvo-ec40',
    bodyPaint: '#3d5673',
    transitionColor: '#60A5FA',
    archetype: 'coupe-suv',
    rarityLabel: '11 of 21 · Volvo Flagship',
    mileageExample: '1,480 km',
    powertrainCaption: 'Scandinavian fastback. Twin-motor electric.',
  },
  {
    rank: 12,
    bank: 1,
    gearSlot: 6,
    brandSlug: 'mini-india',
    vehicleSlug: 'mini-countryman-electric',
    bodyPaint: '#2b5e4c',
    transitionColor: '#10B981',
    archetype: 'suv',
    rarityLabel: '12 of 21 · MINI Flagship',
    mileageExample: '1,290 km',
    powertrainCaption: 'Go-kart electric response. 462 km WLTP.',
  },

  // BANK III — India & Asia Flagships (6 brands)
  {
    rank: 13,
    bank: 2,
    gearSlot: 1,
    brandSlug: 'tata-motors',
    vehicleSlug: 'tata-harrier-ev',
    bodyPaint: '#225d63',
    transitionColor: '#00D2C1',
    archetype: 'suv',
    rarityLabel: '13 of 21 · Tata.ev Flagship',
    mileageExample: '1,180 km',
    powertrainCaption: '75 kWh QWD electric. 627 km claimed.',
  },
  {
    rank: 14,
    bank: 2,
    gearSlot: 2,
    brandSlug: 'mahindra',
    vehicleSlug: 'mahindra-xev-9e',
    bodyPaint: '#66283e',
    transitionColor: '#E11D48',
    archetype: 'coupe-suv',
    rarityLabel: '14 of 21 · Mahindra Flagship',
    mileageExample: '1,410 km',
    powertrainCaption: 'INGLO flat-floor skateboard. Born electric.',
  },
  {
    rank: 15,
    bank: 2,
    gearSlot: 3,
    brandSlug: 'hyundai-india',
    vehicleSlug: 'hyundai-ioniq-5',
    bodyPaint: '#475c78',
    transitionColor: '#38BDF8',
    archetype: 'suv',
    rarityLabel: '15 of 21 · Hyundai Flagship',
    mileageExample: '1,240 km',
    powertrainCaption: 'E-GMP 800V architecture. Up to 690 km ARAI.',
  },
  {
    rank: 16,
    bank: 2,
    gearSlot: 4,
    brandSlug: 'byd-india',
    vehicleSlug: 'byd-sealion-7',
    bodyPaint: '#2f5878',
    transitionColor: '#0EA5E9',
    archetype: 'coupe-suv',
    rarityLabel: '16 of 21 · BYD Performance SUV',
    mileageExample: '1,390 km',
    powertrainCaption: 'Blade LFP battery. Cell-to-body rigidity.',
  },
  {
    rank: 17,
    bank: 2,
    gearSlot: 5,
    brandSlug: 'vinfast-india',
    vehicleSlug: 'vinfast-vf-7',
    bodyPaint: '#35547a',
    transitionColor: '#4DA1FF',
    archetype: 'suv',
    rarityLabel: '17 of 21 · VinFast Flagship',
    mileageExample: '1,520 km',
    powertrainCaption: 'Sculpted eSUV stance. Up to 532 km range.',
  },
  {
    rank: 18,
    bank: 2,
    gearSlot: 6,
    brandSlug: 'toyota-india',
    vehicleSlug: 'toyota-urban-cruiser-ev',
    bodyPaint: '#325a69',
    transitionColor: '#06B6D4',
    archetype: 'suv',
    rarityLabel: '18 of 21 · Toyota India EV',
    mileageExample: '1,650 km',
    powertrainCaption: 'Dedicated EV platform. Up to 543 km ARAI.',
  },

  // BANK IV — Urban Flagships (remaining 3 brands) + 3 Co-Flagship Icons
  {
    rank: 19,
    bank: 3,
    gearSlot: 1,
    brandSlug: 'maruti-suzuki',
    vehicleSlug: 'maruti-suzuki-e-vitara',
    bodyPaint: '#3c4878',
    transitionColor: '#6366F1',
    archetype: 'suv',
    rarityLabel: '19 of 21 · Maruti Suzuki EV',
    mileageExample: '1,780 km',
    powertrainCaption: 'HEARTECT-e battery floor. Up to 543 km.',
  },
  {
    rank: 20,
    bank: 3,
    gearSlot: 2,
    brandSlug: 'citroen-india',
    vehicleSlug: 'citroen-ec3',
    bodyPaint: '#69442b',
    transitionColor: '#F97316',
    archetype: 'hatch',
    rarityLabel: '20 of 21 · Citroën India EV',
    mileageExample: '2,310 km',
    powertrainCaption: '29.2 kWh urban pack. 320 km ARAI.',
  },
  {
    rank: 21,
    bank: 3,
    gearSlot: 3,
    brandSlug: 'vayve-mobility',
    vehicleSlug: 'vayve-eva',
    bodyPaint: '#2c5c40',
    transitionColor: '#22C55E',
    archetype: 'micro',
    rarityLabel: '21 of 21 · Vayve Solar EV',
    mileageExample: '860 km',
    powertrainCaption: 'Solar roof panel. Ultra-light city EV.',
  },
  {
    rank: 22,
    bank: 3,
    gearSlot: 4,
    brandSlug: 'byd-india',
    vehicleSlug: 'byd-seal',
    bodyPaint: '#2b5575',
    transitionColor: '#0284C7',
    archetype: 'sedan',
    rarityLabel: 'Co-Flagship · BYD Ocean Sedan',
    mileageExample: '1,820 km',
    powertrainCaption: '82.56 kWh Blade pack. Up to 650 km.',
  },
  {
    rank: 23,
    bank: 3,
    gearSlot: 5,
    brandSlug: 'kia-india',
    vehicleSlug: 'kia-ev6',
    bodyPaint: '#634130',
    transitionColor: '#F97316',
    archetype: 'coupe-suv',
    rarityLabel: 'Co-Flagship · Kia 800V GT-Line',
    mileageExample: '1,540 km',
    powertrainCaption: '800V ultra-fast charging. Up to 708 km.',
  },
  {
    rank: 24,
    bank: 3,
    gearSlot: 6,
    brandSlug: 'lotus-cars',
    vehicleSlug: 'lotus-eletre',
    bodyPaint: '#5c5328',
    transitionColor: '#EAB308',
    archetype: 'suv',
    rarityLabel: 'Co-Flagship · Lotus Hyper-SUV',
    mileageExample: '910 km',
    powertrainCaption: 'Porosity aero tunnels. Dual-motor hyper-SUV.',
  },
];

export const FLAGSHIP_BY_VEHICLE_SLUG = new Map<string, BrandFlagshipConfig>(
  BRAND_FLAGSHIP_ROSTER.map((item) => [item.vehicleSlug, item])
);

export const PRIMARY_21_BRAND_FLAGSHIPS = BRAND_FLAGSHIP_ROSTER.slice(0, 21);

/**
 * Generates reel-calibrated 3-chapter close-ups for any EV (headlights -> electric
 * powertrain -> full-width taillight), matching world coordinates when the car faces `-Z`.
 */
export function buildFlagshipChapters(
  vehicleSlug: string,
  fallbackPowertrain: string
): DetailChapterDTO[] {
  const cfg = FLAGSHIP_BY_VEHICLE_SLUG.get(vehicleSlug);
  const shape = coachwork[vehicleSlug];
  const lightCaptions:Record<string,string> = {
    pantheon:'A sliver of light above the grille.', kidney:'Two tiers of crystal light.',
    pixel:'Light, pixel by pixel.', star:'A constellation at each corner.',
    hammer:'A hammer drawn in white.', halo:'A luminous outline.',
    fang:'Light falls down each flank.', vee:'A V across the nose.',
    matrix:'Four squares of light.', twin:'Two blades in parallel.'
  };
  return [
    {
      id: `${vehicleSlug}-headlights`,
      part: 'Headlights',
      caption: cfg?.headlightCaption ?? lightCaptions[shape?.face] ?? 'A precise cut of light.',
      cameraPosition: [1.95, 0.92, -4.05],
      cameraTarget: [0.18, 0.64, -2.05],
      provenance: 'illustrative',
    },
    {
      id: `${vehicleSlug}-powertrain`,
      part: 'Electric Drive',
      caption: cfg?.powertrainCaption ?? fallbackPowertrain,
      cameraPosition: [3.75, 1.16, -0.35],
      cameraTarget: [0.0, 0.58, 0.0],
      provenance: 'legacy-verified',
    },
    {
      id: `${vehicleSlug}-taillight`,
      part: 'Taillight',
      caption: cfg?.taillightCaption ?? (shape?.tail==='lantern'?'Two upright lanterns.':shape?.tail==='pixel'?'A grid of red pixels.':shape?.tail==='split'?'Twin red signatures.':'One line, end to end.'),
      cameraPosition: [0.35, 1.04, 4.2],
      cameraTarget: [0.0, 0.72, 2.05],
      provenance: 'illustrative',
    },
  ];
}
