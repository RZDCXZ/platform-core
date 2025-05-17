import Redis from "ioredis";

import { settings } from "@/config";

let redis: Redis;

declare const globalThis: {
  redis: Redis;
} & typeof global;

export function getRedisClient() {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里可能是 undefind
  if (!redis) {
    if (process.env.NODE_ENV === "production") {
      redis = new Redis(settings.redis.host);
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里可能是 undefind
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
