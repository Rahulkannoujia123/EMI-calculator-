import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  mongoServer?: MongoMemoryServer | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: GlobalMongoose | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, mongoServer: null };
}

export async function connectToDatabase() {
  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached!.promise = (async () => {
      let uri = process.env.MONGODB_URI;

      if (!uri || uri.includes('127.0.0.1:27017')) {
        // Automatically start embedded MongoDB in-memory server if local default URI is provided
        try {
          if (!cached!.mongoServer) {
            cached!.mongoServer = await MongoMemoryServer.create();
          }
          uri = cached!.mongoServer.getUri();
        } catch (err) {
          console.warn('Could not spin up MongoMemoryServer, attempting uri:', uri);
        }
      }

      return mongoose.connect(uri!, opts);
    })();
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}
