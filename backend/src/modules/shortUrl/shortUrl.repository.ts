import { ShortUrlModel } from './shortUrl.model.js';

export interface ShortUrlRecord {
  code: string;
  normalizedCode: string;
  originalUrl: string;
  isCustomAlias: boolean;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt: Date;
}

export interface CreateShortUrlInput {
  code: string;
  normalizedCode: string;
  originalUrl: string;
  isCustomAlias: boolean;
  expiresAt?: Date | null;
}

export interface RedirectTarget {
  originalUrl: string;
  isActive: boolean;
  expiresAt: Date | null;
}

export interface IShortUrlRepository {
  create(input: CreateShortUrlInput): Promise<ShortUrlRecord>;
  existsByNormalizedCode(normalizedCode: string): Promise<boolean>;
  findRedirectTarget(normalizedCode: string): Promise<RedirectTarget | null>;
}

export function isDuplicateKeyError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const maybeMongoError = error as { code?: unknown };
  return maybeMongoError.code === 11000;
}

export class MongoShortUrlRepository implements IShortUrlRepository {
  async create(input: CreateShortUrlInput): Promise<ShortUrlRecord> {
    const doc = await ShortUrlModel.create({
      code: input.code,
      normalizedCode: input.normalizedCode,
      originalUrl: input.originalUrl,
      isCustomAlias: input.isCustomAlias,
      isActive: true,
      expiresAt: input.expiresAt ?? null,
    });

    return {
      code: doc.code,
      normalizedCode: doc.normalizedCode,
      originalUrl: doc.originalUrl,
      isCustomAlias: doc.isCustomAlias,
      isActive: doc.isActive,
      expiresAt: doc.expiresAt,
      createdAt: doc.createdAt,
    };
  }

  async existsByNormalizedCode(normalizedCode: string): Promise<boolean> {
    const existing = await ShortUrlModel.exists({ normalizedCode });
    return existing !== null;
  }

  async findRedirectTarget(normalizedCode: string): Promise<RedirectTarget | null> {
    const doc = await ShortUrlModel.findOne(
      { normalizedCode },
      { _id: 0, originalUrl: 1, isActive: 1, expiresAt: 1 },
    ).lean();

    if (!doc) {
      return null;
    }

    return {
      originalUrl: doc.originalUrl,
      isActive: doc.isActive,
      expiresAt: doc.expiresAt ?? null,
    };
  }
}
