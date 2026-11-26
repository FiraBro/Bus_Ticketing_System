import Redis from "ioredis";
import { env } from "./env.js";

let redisClient = null;
let isRedisAvailable = false;

try {
  redisClient = env.REDIS_URL
    ? new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, enableOfflineQueue: false })
    : new Redis({
        host: env.REDIS_HOST,
        port: env.REDIS_PORT,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: () => null, // don't loop endlessly if redis is down
      });

  redisClient.on("connect", () => {
    isRedisAvailable = true;
    console.log("✅ Redis connected for distributed seat locks");
  });

  redisClient.on("error", (err) => {
    isRedisAvailable = false;
    // Keep it informative but non-fatal since we support DB fallback as explicitly required by spec
    // "Redis (or DB fallback) for seat locks"
  });
} catch (err) {
  isRedisAvailable = false;
}

export const redis = redisClient;
export const getIsRedisAvailable = () => isRedisAvailable;
