import mongoose from "mongoose";
import { env } from "../config/env";

let isConnected = false;

export async function connectDB(): Promise<typeof mongoose> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  await mongoose.connect(env.mongodbUri, {
    maxPoolSize: 10,
  });
  isConnected = true;
  return mongoose;
}
