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
import { LoggerModule } from "@repo/shared-module/logger/logger.module";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";

import {
  AccessControlModule,
  PortalAccessControlGuard,
} from "./access-control";
import { AuthModule } from "./auth";
import { AuthClientModule } from "./auth-client";
import { settings } from "./config";
import { DigitalContentDraftModule } from "./digital-content-draft";
import { ERPSyncRecordModule } from "./erp-sync-record";
import { HelloController } from "./hello.controller";
import { LicenseImportRecordModule } from "./license-import-record";
import { MongoIndexModule } from "./mongo-index";
import { PartnerModule } from "./partner";
import { PortalSettingsModule } from "./portal-settings";
import { ResourceModule } from "./resource";
import { ResourceLabelModule } from "./resource-label";
import { ResourcePolicyModule } from "./resource-policy";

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
      signOptions: {
        allowInsecureKeySizes: true,
        algorithm: "RS256",
        expiresIn: "60d",
      },
    }),
    AccessControlModule,
    AuthClientModule,
    AuthModule,
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    PortalSettingsModule,
    PartnerModule,
    ResourceLabelModule,
    ResourceModule,
    ResourcePolicyModule,
    ERPSyncRecordModule,
    DigitalContentDraftModule,
    LicenseImportRecordModule,
    MongoIndexModule,
    LoggerModule.forRoot({ config: settings.log.level }),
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
        new PortalAccessControlGuard(reflector, accessControlService),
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
