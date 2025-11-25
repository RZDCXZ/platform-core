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

import { AccessControlModule, PmsAccessControlGuard } from "./access-control";
import { AuthModule } from "./auth";
import { AuthClientModule } from "./auth-client";
import { settings } from "./config";
import { CounterModule } from "./counter";
import { DataAggregationModule } from "./data-aggregation/data-aggregation.module";
import { DeviceModule } from "./device/device.module";
import { DeviceGenRecordModule } from "./device-gen-record/device-gen-record.module";
import { DeviceMfrModule } from "./device-mfr/device-mfr.module";
import { DeviceSellerModule } from "./device-seller/device-seller.module";
import { DeviceSeriesModule } from "./device-series/device-series.module";
import { HelloController } from "./hello.controller";
import { LeadsModule } from "./leads";
import { MarkdownContentModule } from "./markdown-content";
import { MaterialModule } from "./material/material.module";
import { MIITLicenseModule } from "./miit-license";
import { MongoIndexModule } from "./mongo-index";
import { PortalClientModule } from "./portal-client";
import { ProductModule } from "./product/product.module";
import { RedisModule } from "./redis";
import { ResellerModule } from "./reseller";
import { StockTxnModule } from "./stock-txn";
import { SupplierModule } from "./supplier/supplier.module";
import { WebsiteContentModule } from "./website-content";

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
    AuthModule,
    AuthClientModule,
    CounterModule,
    DeviceGenRecordModule,
    DeviceMfrModule,
    DeviceModule,
    DeviceSellerModule,
    DeviceSeriesModule,
    EventEmitterModule.forRoot(),
    MaterialModule,
    MIITLicenseModule,
    ProductModule,
    RedisModule,
    ResellerModule,
    StockTxnModule,
    ScheduleModule.forRoot(),
    WebsiteContentModule,
    LeadsModule,
    MarkdownContentModule,
    DataAggregationModule,
    PortalClientModule,
    SupplierModule,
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
        new PmsAccessControlGuard(reflector, accessControlService),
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
