import { z } from 'zod';
import {
  provenanceSchema,
  recordStatusSchema,
  slugSchema,
  vec3TupleSchema,
} from './common.js';

export const vehicleVariantSchema = z.object({
  name: z.string().min(1),
  battery: z.string().min(1),
  range: z.string().min(1),
  price: z.string().min(1),
  notes: z.string().optional().default(''),
});

export const vehicleSpecItemSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
});

export const vehicleColorSchema = z.object({
  name: z.string().min(1),
  hex: z.string().optional(),
  tone: z.string().optional(),
});

export const vehicleGalleryItemSchema = z.object({
  src: z.string().min(1),
  alt: z.string().min(1),
});

export const detailChapterSchema = z.object({
  id: z.string().min(1),
  part: z.string().min(1),
  caption: z.string().min(1),
  cameraTarget: vec3TupleSchema.optional(),
  cameraPosition: vec3TupleSchema.optional(),
  provenance: provenanceSchema.default('legacy-verified'),
});

export const vehicleDisplaySchema = z.object({
  rarity: z.string().nullable().default(null),
  mileageExample: z.string().nullable().default(null),
  priceExample: z.string().nullable().default(null),
  heroCaption: z.string().nullable().default(null),
  isIllustrative: z.boolean().default(false),
});

export const vehicleLegacyDetailsSchema = z.object({
  startingPrice: z.string().nullable().default(null),
  priceBand: z.string().nullable().default(null),
  batterySummary: z.string().nullable().default(null),
  batteryGroup: z.string().nullable().default(null),
  rangeSummary: z.string().nullable().default(null),
  image: z.string().min(1),
  imageAlt: z.string().min(1),
  note: z.string().nullable().default(null),
  variants: z.array(vehicleVariantSchema).default([]),
  specs: z.array(vehicleSpecItemSchema).default([]),
  colors: z.array(vehicleColorSchema).default([]),
  gallery: z.array(vehicleGalleryItemSchema).default([]),
});

export const vehicleSchema = z.object({
  slug: slugSchema,
  legacyId: z.string().min(1),
  brandSlug: slugSchema,
  brandName: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()).default([]),
  bodyStyle: z.string().min(1),
  rangeKm: z.number().positive().nullable().default(null),
  powerKw: z.number().positive().nullable().default(null),
  batteryKwh: z.number().positive().nullable().default(null),
  acceleration0100: z.number().positive().nullable().default(null),
  topSpeedKph: z.number().positive().nullable().default(null),
  display: vehicleDisplaySchema,
  legacyDetails: vehicleLegacyDetailsSchema,
  detailChapters: z.array(detailChapterSchema).default([]),
  modelAssetSlug: slugSchema.optional(),
  verifiedFromLegacy: z.boolean().default(true),
  provenance: provenanceSchema.default('legacy-verified'),
  status: recordStatusSchema.default('verified'),
  verificationNotes: z.array(z.string()).default([]),
});

export type VehicleDTO = z.infer<typeof vehicleSchema>;
export type DetailChapterDTO = z.infer<typeof detailChapterSchema>;
export type VehicleVariantDTO = z.infer<typeof vehicleVariantSchema>;
export type VehicleSpecItemDTO = z.infer<typeof vehicleSpecItemSchema>;
