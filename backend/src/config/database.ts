
import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(
  uri: string = env.MONGODB_URI
): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    if (env.NODE_ENV !== 'test') {
      console.info(
        `[DB] Connected to MongoDB (${mongoose.connection.name})`
      );
    }
  });

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.NODE_ENV !== 'test') {
      console.warn('[DB] MongoDB disconnected');
    }
  });

  try {
    return await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
    });
  } catch (err) {
    console.error('[DB] Full MongoDB connection error:', err);

    if (err instanceof Error) {
      console.error('[DB] Error name:', err.name);
      console.error('[DB] Error message:', err.message);

      if (err.cause) {
        console.error('[DB] Error cause:', err.cause);
      }
    }

    throw new Error(
      'Failed to connect to MongoDB. Check the detailed logs above.'
    );
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
