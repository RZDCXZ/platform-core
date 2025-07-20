import Redis from "ioredis";

import { settings } from "@/config";

let redis: Redis;

declare const globalThis: {
  redis: Redis;
} & typeof global;

export function getRedisClient() {

  if (!redis) {
    if (process.env.NODE_ENV === "production") {
      redis = new Redis(settings.redis.host);
    } else {

      if (!globalThis.redis) {
        globalThis.redis = new Redis(settings.redis.host);
      }
      redis = globalThis.redis;
    }
  }
  return redis;
}

export function deleteAllRedisData() {
  const redisClient = getRedisClient();
  return redisClient.flushall();
}
