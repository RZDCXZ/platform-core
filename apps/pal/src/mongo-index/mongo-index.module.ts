import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  AccessPolicy,
  AccessPolicySchema,
} from "src/access-policy/entities/access-policy.entity";
import {
  AchievementProgress,
  AchievementProgressSchema,
} from "src/achievement-progress/entities/achievement-progress.entity";
import {
  Campaign,
  CampaignSchema,
} from "src/campaign/entities/campaign.entity";
import {
  HourlyAggregation,
  HourlyAggregationSchema,
} from "src/data-agg/entities/hourly-aggregation.entity";
import {
  HourlyCharAgg,
  HourlyCharAggSchema,
} from "src/data-aggregation/entities/hourly-character-aggregate.entity";
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
} from "src/device-gift-card/entities/device-gift-card.entity";
import {
  DeviceLogBackup,
  DeviceLogBackupSchema,
} from "src/device-log/entities/device-log-backup.entity";
import {
  DeviceLog,
  DeviceLogSchema,
} from "src/device-log/entities/device-log.entity";
import {
  FigurineCard,
  FigurineCardSchema,
} from "src/figurine-card/entities/figurine-card.entity";
import {
  GearCheckInRecord,
  GearCheckInRecordSchema,
} from "src/gear-check-in-record/entities/gear-check-in-record.entity";
import {
  Label,
  LabelSchema,
} from "src/label/entities/label.entity";
import {
  Membership,
  MembershipSchema,
} from "src/membership/entities/membership.entity";
import { Order, OrderSchema } from "src/order/entities/order.entity";
import {
  Payment,
  PaymentSchema,
} from "src/payment/entities/payment.entity";
import {
  Playlist,
  PlaylistSchema,
} from "src/playlist/entities/playlist.entity";
import {
  Pod,
  PodSchema,
} from "src/pod/entities/pod.entity";
import {
  Report,
  ReportSchema,
} from "src/report/entities/report.entity";
import {
  Subscription,
  SubscriptionSchema,
} from "src/subscription/entities/subscription.entity";
import {
  Tag,
  TagSchema,
} from "src/tag/entities/tag.entity";
import {
  Trigger,
  TriggerSchema,
} from "src/trigger/entities/trigger.entity";
import {
  TunedLLM,
  TunedLLMSchema,
} from "src/tuned-llm/entities/tuned-llm.entity";
import {
  UserCheckInRecord,
  UserCheckInRecordSchema,
} from "src/user-check-in-record/entities/user-check-in-record.entity";
import {
  VirtualDevice,
  VirtualDeviceSchema,
} from "src/virtual-device/entities/virtual-device.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VirtualDevice.name, schema: VirtualDeviceSchema },
      { name: Membership.name, schema: MembershipSchema },
      { name: Order.name, schema: OrderSchema },
      { name: HourlyAggregation.name, schema: HourlyAggregationSchema },
      { name: DeviceLog.name, schema: DeviceLogSchema },
      { name: DeviceLogBackup.name, schema: DeviceLogBackupSchema },
      { name: AchievementProgress.name, schema: AchievementProgressSchema },
      { name: Report.name, schema: ReportSchema },
      { name: UserCheckInRecord.name, schema: UserCheckInRecordSchema },
      { name: GearCheckInRecord.name, schema: GearCheckInRecordSchema },
      { name: AccessPolicy.name, schema: AccessPolicySchema },
      { name: Playlist.name, schema: PlaylistSchema },
      { name: HourlyCharAgg.name, schema: HourlyCharAggSchema },
      { name: DeviceGiftCard.name, schema: DeviceGiftCardSchema },
      { name: Campaign.name, schema: CampaignSchema },
      { name: Trigger.name, schema: TriggerSchema },
      { name: Tag.name, schema: TagSchema },
      { name: Label.name, schema: LabelSchema },
      { name: Subscription.name, schema: SubscriptionSchema },
      { name: Pod.name, schema: PodSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: FigurineCard.name, schema: FigurineCardSchema },
      { name: TunedLLM.name, schema: TunedLLMSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}
