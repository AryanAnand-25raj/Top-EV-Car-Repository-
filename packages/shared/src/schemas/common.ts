import { z } from 'zod';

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

export const RECORD_STATUS_VALUES = [
  'verified',
  'illustrative',
  'needs-review',
] as const;

export type RecordStatus = (typeof RECORD_STATUS_VALUES)[number];

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case');

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Must be a valid hex color');

export const vec3TupleSchema = z.tuple([z.number(), z.number(), z.number()]);

export const provenanceSchema = z.enum(PROVENANCE_LEVELS);
export const recordStatusSchema = z.enum(RECORD_STATUS_VALUES);
