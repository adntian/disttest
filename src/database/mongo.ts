import mongoose from 'mongoose';
import { logger } from '../logging/logger';

export async function connectMongo() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/arb_cex';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: process.env.MONGO_DB || 'arb_cex' });
  logger.info({ uri }, 'MongoDB 已连接');
}
