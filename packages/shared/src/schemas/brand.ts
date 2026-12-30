import { z } from 'zod';
import {
  hexColorSchema,
  provenanceSchema,
  recordStatusSchema,
  slugSchema,
} from './common.js';

export const quickFactSchema = z.object({
  value: z.string().min(1),
  count: z.number().optional(),
  suffix: z.string().optional(),
  label: z.string().min(1),
});

export const brandThemeSchema = z.object({
  primary: hexColorSchema,
  accent: hexColorSchema,
});

export const brandSchema = z.object({
  slug: slugSchema,
  brandKey: z.string().min(1),
  name: z.string().min(1),
  evBrand: z.string().min(1),
  tagline: z.string().min(1).optional(),
  shortDescription: z.string().min(1).optional(),
  logo: z.string().optional(),
  officialUrl: z.string().url().optional(),
  evUrl: z.string().url().optional(),
  heroImage: z.string().optional(),
  heroCaption: z.string().optional(),
  checkedDate: z.string().optional(),
  quickFacts: z.array(quickFactSchema).default([]),
  theme: brandThemeSchema,
  disclaimer: z.string().optional(),
  legacyRoutes: z
    .object({
      brandPage: z.string().min(1),
      evPage: z.string().min(1),
    })
    .optional(),
  sourceFile: z.string().optional(),
  modelCount: z.number().int().nonnegative().default(0),
  provenance: provenanceSchema.default('legacy-verified'),
  status: recordStatusSchema.default('verified'),
  verificationNotes: z.array(z.string()).default([]),
});

export type BrandDTO = z.infer<typeof brandSchema>;
export type QuickFactDTO = z.infer<typeof quickFactSchema>;
export type BrandThemeDTO = z.infer<typeof brandThemeSchema>;
