import fs from 'fs';

import { BullModule } from '@nestjs/bull';
import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import { Inject, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose/dist/mongoose.module';
import { ScheduleModule } from '@nestjs/schedule';
import { AccessControlService } from '@repo/shared-module/access-control/access-control.service';
import memcachedStore from 'cache-manager-memcached-store';
import MemCache from 'memcache-pp';

import { AccessControlModule, PmsAccessControlGuard } from './access-control';
import { AssetModule } from './asset';
import { AuthModule, JwtAuthGuard } from './auth';
import { AuthClientModule } from './auth-client';
// eslint-disable-next-line import/order
import { RouteLoggerMiddleware } from './common/route-logger.middleware';
import { settings } from './config';
import { CounterModule } from './counter';
import { DataAggregationModule } from './data-aggregation/data-aggregation.module';
import { DeviceGenRecordModule } from './device-gen-record/device-gen-record.module';
import { DeviceMfrModule } from './device-mfr/device-mfr.module';
import { DeviceSellerModule } from './device-seller/device-seller.module';
import { DeviceSeriesModule } from './device-series/device-series.module';
import { DeviceModule } from './device/device.module'; // eslint-disable-line

import { HelloController } from './hello.controller';
import { LabelModule } from './label';
import { LeadsModule } from './leads';
import { MarkdownContentModule } from './markdown-content';
import { MaterialModule } from './material/material.module';
import { PortalClientModule } from './portal-client';
import { ProductModule } from './product/product.module';
import { RedisModule } from './redis';
import { ResellerModule } from './reseller';
import { StockTxnModule } from './stock-txn';
import { WebsiteContentModule } from './website-content';
import { WorkModule } from './work';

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
      privateKey: fs.readFileSync('ssl/private.key', 'utf-8'),
      signOptions: {
        allowInsecureKeySizes: true,
        algorithm: 'RS256',
        expiresIn: '60d',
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
    ProductModule,
    RedisModule,
    ResellerModule,
    StockTxnModule,
    ScheduleModule.forRoot(),
    WebsiteContentModule,
    WorkModule,
    LeadsModule,
    MarkdownContentModule,
    LabelModule,
    AssetModule,
    DataAggregationModule,
    PortalClientModule,
  ],
  controllers: [HelloController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useFactory: (reflector, accessControlService) => {
        return new PmsAccessControlGuard(reflector, accessControlService);
      },
      inject: [Reflector, AccessControlService],
    },
  ],
})
export class AppModule implements NestModule {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: any) {}

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RouteLoggerMiddleware).exclude('/hello').forRoutes('*');
  }

  async onModuleDestroy() {
    this.cacheManager.store.getClient((_, { client }) => {
      client.disconnect();
    });
  }
}
