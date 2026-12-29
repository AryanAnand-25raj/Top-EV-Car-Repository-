export const MANDATORY_DISCLAIMERS = {
  header: 'Fan project, not linked to the brands.',
  specifications: 'Price, year and mileage are examples.',
} as const;

export const PROVENANCE_LEVELS = [
  'legacy-verified',
  'externally-verified',
  'illustrative',
] as const;

export type ProvenanceLevel = (typeof PROVENANCE_LEVELS)[number];
