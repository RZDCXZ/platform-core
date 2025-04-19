import { Inject, Module } from "@nestjs/common";
import { createClient, RedisClientType } from "redis";

import { settings } from "src/config";

const { host } = settings.redisLru;

@Module({
  providers: [
    {
      provide: "REDIS_LRU_CLIENT",
      useFactory: async () => {
        const client = createClient({
          url: `redis://${host}`,
        });
        await client.connect();
        return client;
      },
    },
  ],
  exports: ["REDIS_LRU_CLIENT"],
})
export class RedisLruModule {
  constructor(
    @Inject("REDIS_LRU_CLIENT") private readonly redis: RedisClientType,
  ) {}

  async onModuleDestroy() {
    if (this.redis && this.redis.isOpen) {
      await this.redis.disconnect();
    }
  }
}
