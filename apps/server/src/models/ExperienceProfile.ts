import mongoose, { Schema, type InferSchemaType } from 'mongoose';
import { PROVENANCE_LEVELS, RECORD_STATUS_VALUES } from '@top-ev/shared';

const CameraKeyframeSchema = new Schema(
  {
    id: { type: String, required: true },
    progress: { type: Number, required: true, min: 0, max: 1 },
    position: {
      type: [Number],
      required: true,
      validate: (v: number[]) => Array.isArray(v) && v.length === 3,
    },
    target: {
      type: [Number],
      required: true,
      validate: (v: number[]) => Array.isArray(v) && v.length === 3,
    },
    fov: { type: Number, min: 15, max: 90 },
  },
  { _id: false }
);

const ExperienceProfileSchema = new Schema(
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
    gearSlot: {
      type: Number,
      enum: [1, 2, 3, 4, 5, 6],
    },
    transitionColor: {
      type: String,
      required: true,
      match: /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
    },
    cameraKeyframes: { type: [CameraKeyframeSchema], default: [] },
    showroomPosition: {
      type: [Number],
      validate: (v: number[]) => !v || v.length === 0 || v.length === 3,
    },
    featured: { type: Boolean, required: true, default: false },
    provenance: {
      type: String,
      enum: PROVENANCE_LEVELS,
      required: true,
      default: 'illustrative',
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

export type ExperienceProfileDocument = InferSchemaType<typeof ExperienceProfileSchema>;

export const ExperienceProfileModel =
  mongoose.models.ExperienceProfile ||
  mongoose.model('ExperienceProfile', ExperienceProfileSchema);
