import Redis from 'ioredis';
import { logger } from '../logging/logger';

export let redis: Redis | null = null;

export async function connectRedis() {
  const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
  redis = new Redis(url);
  redis.on('connect', () => logger.info({ url }, 'Redis 已连接'));
  redis.on('error', (err) => logger.error({ err }, 'Redis 错误'));
}
