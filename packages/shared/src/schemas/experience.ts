import { z } from 'zod';
import {
  hexColorSchema,
  provenanceSchema,
  recordStatusSchema,
  slugSchema,
  vec3TupleSchema,
} from './common.js';

export const modelAssetSchema = z.object({
  vehicleSlug: slugSchema,
  source: z.enum(['user', 'sketchfab', 'procedural-fallback', 'other']),
  sourcePage: z.string().url().optional(),
  creator: z.string().min(1),
  license: z.string().min(1),
  attributionText: z.string().min(1),
  downloadableVerifiedAt: z.string().optional(),
  localGlb: z.string().min(1).optional(),
  optimizedGlb: z.string().min(1).optional(),
  textureFormat: z.string().optional(),
  redistributionAllowed: z.boolean().default(false),
  provenance: provenanceSchema.default('externally-verified'),
  status: recordStatusSchema.default('verified'),
});

export const gearSlotSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

export const cameraKeyframeSchema = z.object({
  id: z.string().min(1),
  progress: z.number().min(0).max(1),
  position: vec3TupleSchema,
  target: vec3TupleSchema,
  fov: z.number().min(15).max(90).optional(),
});

export const experienceProfileSchema = z.object({
  vehicleSlug: slugSchema,
  gearSlot: gearSlotSchema.optional(),
  transitionColor: hexColorSchema,
  cameraKeyframes: z.array(cameraKeyframeSchema).default([]),
  showroomPosition: vec3TupleSchema.optional(),
  featured: z.boolean().default(false),
  provenance: provenanceSchema.default('illustrative'),
  status: recordStatusSchema.default('verified'),
});

export const discrepancyNoteSchema = z.object({
  id: z.string().min(1),
  brandSlug: slugSchema,
  vehicleSlug: slugSchema.optional(),
  severity: z.enum(['info', 'warning', 'audit-flagged']),
  summary: z.string().min(1),
  resolution: z.string().min(1),
});

export const vehicleListQuerySchema = z.object({
  brand: slugSchema.optional(),
  featured: z.enum(['true', 'false']).optional(),
  search: z.string().trim().max(80).optional(),
});

export type ModelAssetDTO = z.infer<typeof modelAssetSchema>;
export type ExperienceProfileDTO = z.infer<typeof experienceProfileSchema>;
export type GearSlot = z.infer<typeof gearSlotSchema>;
export type CameraKeyframeDTO = z.infer<typeof cameraKeyframeSchema>;
export type DiscrepancyNoteDTO = z.infer<typeof discrepancyNoteSchema>;
export type VehicleListQuery = z.infer<typeof vehicleListQuerySchema>;
