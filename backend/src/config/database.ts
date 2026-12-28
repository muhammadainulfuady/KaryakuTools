import mongoose from 'mongoose';
import type { DatabaseHealthState } from '../modules/health/health.service.js';

export interface ConnectDatabaseOptions {
  autoIndex?: boolean;
}

export async function connectDatabase(
  uri: string,
  options: ConnectDatabaseOptions = {},
): Promise<void> {
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    autoIndex: options.autoIndex ?? false,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 20000,
  });

  console.log('[karyakutools-api] MongoDB connected');
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[karyakutools-api] MongoDB disconnected');
  }
}

export function getDatabaseStatus(): DatabaseHealthState {
  // Mongoose readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
