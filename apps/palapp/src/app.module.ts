import { BullModule } from "@nestjs/bull";
import { CACHE_MANAGER, CacheModule } from "@nestjs/cache-manager";
import { Inject, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { MongooseModule } from "@nestjs/mongoose/dist/mongoose.module";
import { ScheduleModule } from "@nestjs/schedule";
import { seconds, ThrottlerModule } from "@nestjs/throttler";
import { AccessControlService } from "@repo/shared-module/access-control/access-control.service";
import { JwtAuthGuard } from "@repo/shared-module/auth/jwt-auth.guard";
import { RouteLoggerMiddleware } from "@repo/shared-module/common/route-logger.middleware";
import memcachedStore from "cache-manager-memcached-store";
import MemCache from "memcache-pp";
import { ThrottlerStorageRedisService } from "nestjs-throttler-storage-redis";

import { AccessControlModule } from "./access-control";
import { PalappAccessControlGuard } from "./access-control/access-control.guard";
import { AchievementModule } from "./achievement";
import { AchievementTypeModule } from "./achievement-type";
import { AiotClientModule } from "./aiot-client";
import { AlbumModule } from "./album";
import { AuthModule } from "./auth";
import { AuthClientModule } from "./auth-client";
import { CharacterModule } from "./character";
import { ChatTopicModule } from "./chat-topic";
import { FieldNullMiddleware } from "./common/field-null.middleware";
import { settings } from "./config";
import { FeedbackModule } from "./feedback";
import { HelloController } from "./hello.controller";
import { InboxMessageModule } from "./inbox-message";
import { InvitationModule } from "./invitation";
import { PalClientModule } from "./pal-client";
import { PlanModule } from "./plan";
import { PmsClientModule } from "./pms-client";
import { PodModule } from "./pod";
import { PodcastModule } from "./podcast/podcast.module";
import { PresetPromptModule } from "./preset-prompt";
import { PushClientModule } from "./push-client";
import { RedisModule } from "./redis";
import { SettingsModule } from "./settings/settings.module";
import { SubscriptionModule } from "./subscription";
import { UploaderModule } from "./uploader";
import { UserModule } from "./user";
import { UserDeviceModule } from "./user-device";
import { UserFigurineTokenModule } from "./user-figurine-token";
import { VirtualDeviceModule } from "./virtual-device/virtual-device.module";
import { VoiceModule } from "./voice";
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
      max: 100,
      ttl: 5,
      // Store-specific configuration:
      options: {
        hosts: [settings.memcached.url],
      },
    }),
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        throttlers: [
          {
            ttl: seconds(60),
            limit: 10,
          },
        ],
        storage: new ThrottlerStorageRedisService(settings.redis),
      }),
    }),
    AccessControlModule,
    AchievementTypeModule,
    AchievementModule,
    AuthModule,
    CharacterModule,
    SettingsModule,
    PlanModule,
    PresetPromptModule,
    RedisModule,
    SubscriptionModule,
    ScheduleModule.forRoot(),
    VirtualDeviceModule,
    VoiceModule,
    UserModule,
    UserDeviceModule,
    AuthClientModule,
    PalClientModule,
    AiotClientModule,
    PmsClientModule,
    PodModule,
    PushClientModule,
    UploaderModule,
    InvitationModule,
    FeedbackModule,
    ChatTopicModule,
    UserFigurineTokenModule,
    PodcastModule,
    InboxMessageModule,
    AlbumModule,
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
        new PalappAccessControlGuard(reflector, accessControlService),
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
