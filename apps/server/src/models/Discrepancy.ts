import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const DiscrepancySchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    brandSlug: { type: String, required: true, index: true },
    vehicleSlug: { type: String },
    severity: {
      type: String,
      enum: ['info', 'warning', 'audit-flagged'],
      required: true,
    },
    summary: { type: String, required: true },
    resolution: { type: String, required: true },
  },
  { timestamps: true }
);

export type DiscrepancyDocument = InferSchemaType<typeof DiscrepancySchema>;

export const DiscrepancyModel =
  mongoose.models.Discrepancy || mongoose.model('Discrepancy', DiscrepancySchema);
