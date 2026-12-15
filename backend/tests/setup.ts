import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/database';

let mongoServer: MongoMemoryServer | null = null;

export async function setupTestDatabase() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_vitest_suite_123456';

  const uri = process.env.TEST_MONGODB_URI;
  if (uri) {
    await connectDatabase(uri);
    return;
  }

  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
}

export async function clearTestDatabase() {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
}

export async function teardownTestDatabase() {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}
