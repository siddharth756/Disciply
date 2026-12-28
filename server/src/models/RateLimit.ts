import mongoose, { Schema, type HydratedDocument } from 'mongoose';

export interface IRateLimit {
  key: string;
  count: number;
  expiresAt: Date;
}

export type RateLimitDocument = HydratedDocument<IRateLimit>;

const rateLimitSchema = new Schema<IRateLimit>({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    required: true,
    default: 0,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
});

rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel = mongoose.model<IRateLimit>('RateLimit', rateLimitSchema);
