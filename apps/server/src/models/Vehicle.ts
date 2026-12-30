import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { PROVENANCE_LEVELS, RECORD_STATUS_VALUES } from '@top-ev/shared';

const VariantSchema = new Schema(
  {
    name: { type: String, required: true },
    battery: { type: String, required: true },
    range: { type: String, required: true },
    price: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const SpecItemSchema = new Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ColorSchema = new Schema(
  {
    name: { type: String, required: true },
    hex: { type: String },
    tone: { type: String },
  },
  { _id: false }
);

const GallerySchema = new Schema(
  {
    src: { type: String, required: true },
    alt: { type: String, required: true },
  },
  { _id: false }
);

const DetailChapterSchema = new Schema(
  {
    id: { type: String, required: true },
    part: { type: String, required: true },
    caption: { type: String, required: true },
    cameraTarget: { type: [Number], validate: (v: number[]) => !v || v.length === 3 },
    cameraPosition: { type: [Number], validate: (v: number[]) => !v || v.length === 3 },
    provenance: {
      type: String,
      enum: PROVENANCE_LEVELS,
      default: 'legacy-verified',
    },
  },
  { _id: false }
);

const VehicleSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    legacyId: { type: String, required: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
    brandSlug: { type: String, required: true, index: true },
    brandName: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    aliases: { type: [String], default: [] },
    bodyStyle: { type: String, required: true },
    rangeKm: { type: Number, min: 1, default: null },
    powerKw: { type: Number, min: 1, default: null },
    batteryKwh: { type: Number, min: 1, default: null },
    acceleration0100: { type: Number, min: 0.5, default: null },
    topSpeedKph: { type: Number, min: 1, default: null },
    display: {
      rarity: { type: String, default: null },
      mileageExample: { type: String, default: null },
      priceExample: { type: String, default: null },
      heroCaption: { type: String, default: null },
      isIllustrative: { type: Boolean, default: false },
    },
    legacyDetails: {
      startingPrice: { type: String, default: null },
      priceBand: { type: String, default: null },
      batterySummary: { type: String, default: null },
      batteryGroup: { type: String, default: null },
      rangeSummary: { type: String, default: null },
      image: { type: String, required: true },
      imageAlt: { type: String, required: true },
      note: { type: String, default: null },
      variants: { type: [VariantSchema], default: [] },
      specs: { type: [SpecItemSchema], default: [] },
      colors: { type: [ColorSchema], default: [] },
      gallery: { type: [GallerySchema], default: [] },
    },
    detailChapters: { type: [DetailChapterSchema], default: [] },
    modelAssetId: { type: Schema.Types.ObjectId, ref: 'ModelAsset' },
    verifiedFromLegacy: { type: Boolean, required: true, default: true },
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

export type VehicleDocument = InferSchemaType<typeof VehicleSchema>;

export const VehicleModel =
  mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema);
