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

import { AccessControlModule, PalAccessControlGuard } from "./access-control";
import { AccessPolicyModule } from "./access-policy";
import { AchievementModule } from "./achievement";
import { AchievementProgressModule } from "./achievement-progress/achievement-progress.module";
import { AchievementTypeModule } from "./achievement-type";
import { AiotClientModule } from "./aiot-client";
import { AlbumModule } from "./album";
import { AudioTrackModule } from "./audio-track";
import { AuthModule } from "./auth";
import { AuthClientModule } from "./auth-client";
import { CampaignModule } from "./campaign";
import { CharacterModule } from "./character/character.module";
import { ChatTopicModule } from "./chat-topic";
import { HistoricalComplianceModule } from "./compliance";
import { settings } from "./config";
import { ConversationModule } from "./conversation";
import { DataAggModule } from "./data-agg";
import { DataAggregationModule } from "./data-aggregation";
import { DeviceAuthModule } from "./device-auth/device-auth.module";
import { DeviceGiftCardModule } from "./device-gift-card";
import { DeviceLogModule } from "./device-log";
import { DgcGenRecordModule } from "./dgc-gen-record";
import { DiscountOrderTicketModule } from "./discount-order-ticket";
import { FeedbackModule } from "./feedback";
import { FigurineModule } from "./figurine";
import { FigurineCardModule } from "./figurine-card";
import { FigurineCardGenRecordModule } from "./figurine-card-gen-record";
import { FirmwareModule } from "./firmware";
import { GearCheckInRecordModule } from "./gear-check-in-record/gear-check-in-record.module";
import { GeneralCampaignModule } from "./general-campaign";
import { GicGenRecordModule } from "./gic-gen-record";
import { GiftCardModule } from "./gift-card";
import { HelloController } from "./hello.controller";
import { InboxMessageModule } from "./inbox-message";
import { InvitationModule } from "./invitation";
import { LabelModule } from "./label/label.module";
import { MembershipModule } from "./membership";
import { MongoIndexModule } from "./mongo-index";
import { MqttModule } from "./mqtt";
import { OrderModule } from "./order";
import { PaymentModule } from "./payment";
import { PlanModule } from "./plan";
import { PlaylistModule } from "./playlist";
import { PodModule } from "./pod/pod.module";
import { PodMemberModule } from "./pod-member";
import { PodcastModule } from "./podcast";
import { PresetPromptModule } from "./preset-prompt/preset-prompt.module";
import { PublishMessageModule } from "./publish-message";
import { RedisModule } from "./redis";
import { RedisLruModule } from "./redis-lru";
import { ReportModule } from "./report";
import { SeriesModule } from "./series";
import { SubscriptionModule } from "./subscription";
import { TagModule } from "./tag/tag.module";
import { TriggerModule } from "./trigger/trigger.module";
import { TtsModelModule } from "./tts-model";
import { TunedLLMModule } from "./tuned-llm";
import { UploaderModule } from "./uploader";
import { UserModule } from "./user/user.module";
import { UserCheckInRecordModule } from "./user-check-in-record/user-check-in-record.module";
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
      // Store-specific configuration:
      options: {
        hosts: [settings.memcached.url],
      },
    }),
    MqttModule,
    AccessControlModule,
    AchievementTypeModule,
    AchievementModule,
    AchievementProgressModule,
    AudioTrackModule,
    AuthModule,
    AuthClientModule,
    AiotClientModule,
    CharacterModule,
    PresetPromptModule,
    ConversationModule,
    DeviceAuthModule,
    DeviceLogModule,
    EventEmitterModule.forRoot(),
    InboxMessageModule,
    MembershipModule,
    OrderModule,
    PaymentModule,
    PlanModule,
    PublishMessageModule,
    RedisModule,
    ReportModule,
    SubscriptionModule,
    ScheduleModule.forRoot(),
    TagModule,
    TagModule,
    TtsModelModule,
    TunedLLMModule,
    UploaderModule,
    UserModule,
    VirtualDeviceModule,
    VoiceModule,
    PodcastModule,
    DiscountOrderTicketModule,
    InvitationModule,
    FeedbackModule,
    CampaignModule,
    DeviceGiftCardModule,
    DgcGenRecordModule,
    DataAggregationModule,
    DataAggModule,
    MongoIndexModule,
    AccessPolicyModule,
    TriggerModule,
    RedisLruModule,
    UserCheckInRecordModule,
    GearCheckInRecordModule,
    ChatTopicModule,
    FigurineModule,
    FigurineCardModule,
    FigurineCardGenRecordModule,
    UserFigurineTokenModule,
    PodModule,
    PodMemberModule,
    LabelModule,
    HistoricalComplianceModule,
    AlbumModule,
    PlaylistModule,
    GeneralCampaignModule,
    GiftCardModule,
    GicGenRecordModule,
    FirmwareModule,
    SeriesModule,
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
        new PalAccessControlGuard(reflector, accessControlService),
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
