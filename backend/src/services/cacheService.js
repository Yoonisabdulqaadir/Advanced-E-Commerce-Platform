import { getRedisClient } from "../config/redis.js";

export async function cacheGet(key) {
  const client = getRedisClient();
  if (!client) return null;
  try {
    await client.connect();
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key, value, ttlSeconds = 300) {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.connect();
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // no-op fallback
  }
}
