import mongoose from 'mongoose';
import { config } from './config';

let connection: Promise<typeof mongoose> | null = null;

/** Reuses one connection, so serverless functions don't open a new one per request. */
export const connectDb = () => {
  connection ??= mongoose
    .connect(config.mongoUri(), { serverSelectionTimeoutMS: 8000 })
    .catch((err) => {
      connection = null;
      throw err;
    });
  return connection;
};
