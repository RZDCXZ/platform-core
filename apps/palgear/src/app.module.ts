import fs from "fs";

import { BullModule } from "@nestjs/bull";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { Inject, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule } from "@nestjs/mongoose/dist/mongoose.module";
import { ScheduleModule } from "@nestjs/schedule";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { RouteLoggerMiddleware } from "@repo/shared-module/common/route-logger.middleware";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";

import {
  AccessControlModule,
  PalGearAccessControlGuard,
} from "./access-control";
import { AiotClientModule } from "./aiot-client";
import { AuthModule } from "./auth";
import { AuthClientModule } from "./auth-client/auth-client.module";
import { ChatModeModule } from "./chat-mode";
import { settings } from "./config";
import { DeviceAuthModule } from "./device-auth";
import { FirmwareModule } from "./firmware";
import { GeoipModule } from "./geoip";
import { HelloController } from "./hello.controller";
import { PalClientModule } from "./pal-client";
import { PointsModule } from "./points";
import { RedisModule } from "./redis";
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
    JwtModule.register({
      global: true,
      privateKey: fs.readFileSync("ssl/private.key", "utf-8"),
      // 这里和其他服务不太一样 因为有在请求体中验证token的需求 所以这里加上了publicKey 不加的话JwtService.verify是无法工作的
      publicKey: fs.readFileSync("ssl/public.key", "utf-8"),
      signOptions: {
        allowInsecureKeySizes: true,
        algorithm: "RS256",
        expiresIn: "60d",
      },
    }),
    AuthModule,
    AuthClientModule,
    AiotClientModule,
    PalClientModule,
    DeviceAuthModule,
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    RedisModule,
    AccessControlModule,
    GeoipModule,
    ChatModeModule,
    PointsModule,
    FirmwareModule,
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
        new PalGearAccessControlGuard(reflector, accessControlService),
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
