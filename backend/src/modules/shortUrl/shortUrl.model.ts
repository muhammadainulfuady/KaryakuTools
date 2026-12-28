import mongoose from 'mongoose';

export interface ShortUrlDocument {
  code: string;
  normalizedCode: string;
  originalUrl: string;
  isCustomAlias: boolean;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const shortUrlSchema = new mongoose.Schema<ShortUrlDocument>(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 64,
    },
    normalizedCode: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 64,
    },
    originalUrl: {
      type: String,
      required: true,
      maxlength: 2048,
    },
    isCustomAlias: {
      type: Boolean,
      required: true,
      default: false,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'short_urls',
    timestamps: true,
    versionKey: false,
  },
);

shortUrlSchema.index(
  { normalizedCode: 1 },
  { unique: true, name: 'uniq_normalized_code' },
);
shortUrlSchema.index({ createdAt: -1 }, { name: 'idx_created_at' });
shortUrlSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { expiresAt: { $type: 'date' } },
    name: 'ttl_expires_at',
  },
);

export const ShortUrlModel =
  (mongoose.models.ShortUrl as mongoose.Model<ShortUrlDocument> | undefined) ??
  mongoose.model<ShortUrlDocument>('ShortUrl', shortUrlSchema);
