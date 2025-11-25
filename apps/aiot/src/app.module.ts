import { BullModule } from "@nestjs/bull";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { Inject, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { MongooseModule } from "@nestjs/mongoose/dist/mongoose.module";
import { ScheduleModule } from "@nestjs/schedule";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { RouteLoggerMiddleware } from "@repo/shared-module/common/route-logger.middleware";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";

import { AccessControlModule } from "src/access-control";
import { AiotAccessControlGuard } from "src/access-control/access-control.guard";
import { AgentModule } from "src/agent";
import { AuthModule } from "src/auth";
import { AuthClientModule } from "src/auth-client";
import { settings } from "src/config";
import { CounterModule } from "src/counter";
import { GearModule } from "src/gear";
import { HelloController } from "src/hello.controller";
import { MongoIndexModule } from "src/mongo-index";
import { ProjectModule } from "src/project";
import { RedisModule } from "src/redis";

@Module({
  imports: [
    MongooseModule.forRoot(settings.mongo.url),
    BullModule.forRoot({
      redis: settings.redis,
    }),
    CacheModule.register({
      isGlobal: true,
      store: memcachedStore,
      driver: MemCache,
      // Store-specific configuration:
      options: {
        hosts: [settings.memcached.url],
      },
    }),
    AccessControlModule,
    AuthModule,
    EventEmitterModule.forRoot(),
    RedisModule,
    ScheduleModule.forRoot(),
    AuthClientModule,
    AgentModule,
    GearModule,
    ProjectModule,
    CounterModule,
    MongoIndexModule,
  ],
  controllers: [HelloController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useFactory: (reflector, accessControlService) =>
        new AiotAccessControlGuard(reflector, accessControlService),
      inject: [Reflector, AccessControlService],
    },
  ],
})
export class AppModule implements NestModule {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: any) {}

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RouteLoggerMiddleware).exclude("/hello").forRoutes("*");
  }

  async onModuleDestroy() {
    this.cacheManager.store.getClient((_, { client }) => {
      client.disconnect();
    });
  }
}
