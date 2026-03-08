import Redis from "ioredis";
import { env } from "./env.js";

let redisClient = null;

export function getRedisClient() {
  if (!env.redisUrl) return null;
  if (redisClient) return redisClient;

  redisClient = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 1,
    lazyConnect: true
  });

  redisClient.on("error", () => {
    // optional caching: do not crash API if Redis is unavailable
  });

  return redisClient;
}
