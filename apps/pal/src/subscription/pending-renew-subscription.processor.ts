import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { PlanChannel } from 'src/plan';

import { Subscription } from './entities/subscription.entity';
import { SubscriptionService } from './subscription.service';

@Processor('pending-renew-subscription-actions')
export class PendingRenewSubscriptionProcessor {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Process('renew-subscription-action')
  async createRenewSubscriptionAction(job: Job) {
    const subscription: Subscription = job.data;

    const { channel } = subscription;

    // dgc
    if (channel === PlanChannel.DEVICE_GIFT_CARD) {
      await this.subscriptionService.renewDgcSubscription(subscription);
    }
  }
}
