import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { PROVENANCE_LEVELS, RECORD_STATUS_VALUES } from '@top-ev/shared';

const ModelAssetSchema = new Schema(
  {
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleSlug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    source: {
      type: String,
      enum: ['user', 'sketchfab', 'procedural-fallback', 'other'],
      required: true,
    },
    sourcePage: { type: String },
    creator: { type: String, required: true, trim: true },
    license: { type: String, required: true, trim: true },
    attributionText: { type: String, required: true, trim: true },
    downloadableVerifiedAt: { type: String },
    localGlb: { type: String },
    optimizedGlb: { type: String },
    textureFormat: { type: String },
    redistributionAllowed: { type: Boolean, required: true, default: false },
    provenance: {
      type: String,
      enum: PROVENANCE_LEVELS,
      required: true,
      default: 'externally-verified',
    },
    status: {
      type: String,
      enum: RECORD_STATUS_VALUES,
      required: true,
      default: 'verified',
    },
  },
  { timestamps: true }
);

export type ModelAssetDocument = InferSchemaType<typeof ModelAssetSchema>;

export const ModelAssetModel =
  mongoose.models.ModelAsset || mongoose.model('ModelAsset', ModelAssetSchema);
