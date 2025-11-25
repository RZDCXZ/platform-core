import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { AccessPolicy } from "src/access-policy/entities/access-policy.entity";
import { AchievementProgress } from "src/achievement-progress/entities/achievement-progress.entity";
import { Campaign } from "src/campaign/entities/campaign.entity";
import { settings } from "src/config";
import { HourlyAggregation } from "src/data-agg/entities/hourly-aggregation.entity";
import { HourlyCharAgg } from "src/data-aggregation/entities/hourly-character-aggregate.entity";
import { DeviceGiftCard } from "src/device-gift-card/entities/device-gift-card.entity";
import { DeviceLogBackup } from "src/device-log/entities/device-log-backup.entity";
import { DeviceLog } from "src/device-log/entities/device-log.entity";
import { FigurineCard } from "src/figurine-card/entities/figurine-card.entity";
import { GearCheckInRecord } from "src/gear-check-in-record/entities/gear-check-in-record.entity";
import { Label } from "src/label/entities/label.entity";
import { Membership } from "src/membership/entities/membership.entity";
import { Order } from "src/order/entities/order.entity";
import { Payment } from "src/payment/entities/payment.entity";
import { Playlist } from "src/playlist/entities/playlist.entity";
import { Pod } from "src/pod/entities/pod.entity";
import { Report } from "src/report/entities/report.entity";
import { Subscription } from "src/subscription/entities/subscription.entity";
import { Tag } from "src/tag/entities/tag.entity";
import { Trigger } from "src/trigger/entities/trigger.entity";
import { TunedLLM } from "src/tuned-llm/entities/tuned-llm.entity";
import { UserCheckInRecord } from "src/user-check-in-record/entities/user-check-in-record.entity";
import { VirtualDevice } from "src/virtual-device/entities/virtual-device.entity";

/**
 * PAL 应用索引同步服务
 * 继承 BaseIndexSyncService，在应用启动时自动同步索引到 MongoDB
 */
@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(VirtualDevice.name)
    private virtualDeviceModel: Model<VirtualDevice>,
    @InjectModel(Membership.name) private membershipModel: Model<Membership>,
    @InjectModel(Order.name) private orderModel: Model<Order>,
    @InjectModel(HourlyAggregation.name)
    private hourlyAggregationModel: Model<HourlyAggregation>,
    @InjectModel(DeviceLog.name) private deviceLogModel: Model<DeviceLog>,
    @InjectModel(AchievementProgress.name)
    private achievementProgressModel: Model<AchievementProgress>,
    @InjectModel(Report.name) private reportModel: Model<Report>,
    @InjectModel(UserCheckInRecord.name)
    private userCheckInRecordModel: Model<UserCheckInRecord>,
    @InjectModel(GearCheckInRecord.name)
    private gearCheckInRecordModel: Model<GearCheckInRecord>,
    @InjectModel(AccessPolicy.name)
    private accessPolicyModel: Model<AccessPolicy>,
    @InjectModel(Playlist.name) private playlistModel: Model<Playlist>,
    @InjectModel(DeviceLogBackup.name)
    private deviceLogBackupModel: Model<DeviceLogBackup>,
    @InjectModel(HourlyCharAgg.name)
    private hourlyCharAggModel: Model<HourlyCharAgg>,
    @InjectModel(DeviceGiftCard.name)
    private deviceGiftCardModel: Model<DeviceGiftCard>,
    @InjectModel(Campaign.name)
    private campaignModel: Model<Campaign>,
    @InjectModel(Trigger.name)
    private triggerModel: Model<Trigger>,
    @InjectModel(Tag.name)
    private tagModel: Model<Tag>,
    @InjectModel(Label.name)
    private labelModel: Model<Label>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<Subscription>,
    @InjectModel(Pod.name)
    private podModel: Model<Pod>,
    @InjectModel(Payment.name)
    private paymentModel: Model<Payment>,
    @InjectModel(FigurineCard.name)
    private figurineCardModel: Model<FigurineCard>,
    @InjectModel(TunedLLM.name)
    private tunedLLMModel: Model<TunedLLM>,
  ) {
    super();
  }

  /**
   * 返回需要同步的 Model 列表
   */
  protected getModels(): Model<any>[] {
    return [
      this.virtualDeviceModel,
      this.membershipModel,
      this.orderModel,
      this.achievementProgressModel,
      this.reportModel,
      this.playlistModel,
      this.userCheckInRecordModel,
      this.gearCheckInRecordModel,
      this.accessPolicyModel,
      this.deviceLogModel,
      this.deviceLogBackupModel,
      this.hourlyAggregationModel,
      this.hourlyCharAggModel,
      this.deviceGiftCardModel,
      this.campaignModel,
      this.triggerModel,
      this.tagModel,
      this.labelModel,
      this.subscriptionModel,
      this.podModel,
      this.paymentModel,
      this.figurineCardModel,
      this.tunedLLMModel,
    ];
  }

  /**
   * 配置选项
   */
  protected getOptions(): IndexSyncOptions {
    return {
      enabled: settings.mongo.indexSync.enabled,
      failOnError:
        settings.mongo.indexSync.failOnError ??
        process.env.NODE_ENV !== "production",
    };
  }
}
