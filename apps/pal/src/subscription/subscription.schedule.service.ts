import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import dayjs from '@repo/ts-utils/dayjs';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { PlanChannel } from 'src/plan';

import {
  Subscription,
  SubscriptionDocument,
  SubscriptionStatus,
} from './entities/subscription.entity';
import { SubscriptionService } from './subscription.service';

@Injectable()
export class SubscriptionScheduleService {
  constructor(
    @InjectModel(Subscription.name)
    private readonly subscriptionModel: Model<SubscriptionDocument>,
    private readonly subscriptionService: SubscriptionService,
  ) {}
  async renewSubscription() {
    const { filter } = buildMongooseQuery({
      nextRenewAt_lt: dayjs().toDate(),
      status: [SubscriptionStatus.VALID, SubscriptionStatus.CREATED],
    });
    const subscriptions = await this.subscriptionModel.find(filter);
    for (const subscription of subscriptions) {
      const { channel } = subscription;

      // dgc
      if (channel === PlanChannel.DEVICE_GIFT_CARD) {
        await this.subscriptionService.renewDgcSubscription(subscription);
      }
    }
  }
}
