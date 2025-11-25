import fs from "fs";

import { BullModule } from "@nestjs/bull";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { Inject, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule } from "@nestjs/mongoose/dist/mongoose.module";
import { ScheduleModule } from "@nestjs/schedule";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { RouteLoggerMiddleware } from "@repo/shared-module/common/route-logger.middleware";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";

import { AccessControlModule, PushAccessControlGuard } from "./access-control";
import { AuthModule } from "./auth";
import { settings } from "./config";
import { DeliveryRecordModule } from "./delivery-record/delivery-record.module";
import { LoadDeviceMiddleware } from "./device/device-load.middleware";
import { DeviceModule } from "./device/device.module";
import { HelloController } from "./hello.controller";
import { LoadMessageMiddleware } from "./message/message-load.middleware";
import { MessageModule } from "./message/message.module";
import { MongoIndexModule } from "./mongo-index";
import { LoadProjectMiddleware } from "./project/project-load.middleware";
import { ProjectModule } from "./project/project.module";
import { LoadProviderMiddleware } from "./provider/provider-load.middleware";
import { ProviderModule } from "./provider/provider.module";
import { LoadRecipientMiddleware } from "./recipient/recipient-load.middleware";
import { RecipientModule } from "./recipient/recipient.module";
import { LoadSMSSignatureMiddleware } from "./sms-signature/sms-signature-load.middleware";
import { SMSSignatureModule } from "./sms-signature/sms-signature.module";
import { LoadSMSTemplateMiddleware } from "./sms-template/sms-template-load.middleware";
import { SMSTemplateModule } from "./sms-template/sms-template.module";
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
    ScheduleModule.forRoot(),
    ProjectModule,
    SMSTemplateModule,
    SMSSignatureModule,
    ProviderModule,
    RecipientModule,
    MessageModule,
    DeliveryRecordModule,
    DeviceModule,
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
        new PushAccessControlGuard(reflector, accessControlService),
      inject: [Reflector, AccessControlService],
    },
  ],
})
export class AppModule implements NestModule {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: any) {}

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RouteLoggerMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadProjectMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadProviderMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadMessageMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadRecipientMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadSMSSignatureMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadSMSTemplateMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(LoadDeviceMiddleware).exclude("/hello").forRoutes("*");
  }

  async onModuleDestroy() {
    this.cacheManager.store.getClient((_, { client }) => {
      client.disconnect();
    });
  }
}
