import { Redis } from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

let redis: Redis;

export function connectRedis(): Redis {
  if (redis) return redis;

  try {
    redis = new Redis(REDIS_URL, {
      maxRetriesPerRequest: null, // Required by BullMQ
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    });

    redis.on('connect', () => {
      console.log('Redis successfully connected to server');
    });

    redis.on('error', (err) => {
      console.error(`Redis client error: ${err}`);
    });

    return redis;
  } catch (error) {
    console.error('Failed to initialize Redis connection:', error);
    process.exit(1);
  }
}

export { redis };
