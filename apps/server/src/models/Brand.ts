import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { PROVENANCE_LEVELS, RECORD_STATUS_VALUES } from '@top-ev/shared';

const QuickFactSchema = new Schema(
  {
    value: { type: String, required: true },
    count: { type: Number },
    suffix: { type: String },
    label: { type: String, required: true },
  },
  { _id: false }
);

const BrandSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    brandKey: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    evBrand: { type: String, required: true, trim: true },
    tagline: { type: String },
    shortDescription: { type: String },
    logo: { type: String },
    officialUrl: { type: String },
    evUrl: { type: String },
    heroImage: { type: String },
    heroCaption: { type: String },
    checkedDate: { type: String },
    quickFacts: { type: [QuickFactSchema], default: [] },
    theme: {
      primary: {
        type: String,
        required: true,
        match: /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
      },
      accent: {
        type: String,
        required: true,
        match: /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
      },
    },
    disclaimer: { type: String },
    legacyRoutes: {
      brandPage: { type: String },
      evPage: { type: String },
    },
    sourceFile: { type: String },
    modelCount: { type: Number, required: true, min: 0, default: 0 },
    provenance: {
      type: String,
      enum: PROVENANCE_LEVELS,
      required: true,
      default: 'legacy-verified',
    },
    status: {
      type: String,
      enum: RECORD_STATUS_VALUES,
      required: true,
      default: 'verified',
    },
    verificationNotes: { type: [String], default: [] },
  },
  { timestamps: true }
);

export type BrandDocument = InferSchemaType<typeof BrandSchema>;

export const BrandModel =
  mongoose.models.Brand || mongoose.model('Brand', BrandSchema);
