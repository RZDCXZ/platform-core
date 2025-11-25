import fs from "fs";

import { BullModule } from "@nestjs/bull";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { Inject, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { JwtModule } from "@nestjs/jwt";
import { MongooseModule } from "@nestjs/mongoose/dist/mongoose.module";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { RouteLoggerMiddleware } from "@repo/shared-module/common/route-logger.middleware";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";

import { AccessControlModule, AuthAccessControlGuard } from "./access-control";
import { AuthModule } from "./auth";
import { BaseDataModule } from "./base-data";
import { CaptchaModule } from "./captcha";
import { FieldNullMiddleware } from "./common/field-null.middleware";
import { settings } from "./config";
import { EmailModule } from "./email";
import { HelloController } from "./hello.controller";
import { InitModule } from "./init";
import { MeModule } from "./me";
import { MongoIndexModule } from "./mongo-index";
import { NamespaceModule } from "./namespace";
import { PushClientModule } from "./push-client";
import { RedisModule } from "./redis";
import { SessionModule } from "./session";
import { SmsModule } from "./sms";
import { UserModule } from "./user";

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
    EventEmitterModule.forRoot(),
    EmailModule,
    SmsModule,
    RedisModule,
    CaptchaModule,
    SessionModule,
    NamespaceModule,
    BaseDataModule,
    UserModule,
    InitModule,
    MeModule,
    PushClientModule,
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
        new AuthAccessControlGuard(reflector, accessControlService),
      inject: [Reflector, AccessControlService],
    },
  ],
})
export class AppModule implements NestModule {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: any) {}

  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RouteLoggerMiddleware).exclude("/hello").forRoutes("*");
    consumer.apply(FieldNullMiddleware).forRoutes("*");
  }

  async onModuleDestroy() {
    this.cacheManager.store.getClient((_, { client }) => {
      client.disconnect();
    });
  }
}
