import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PlanModule } from 'src/plan';
import { UserModule } from 'src/user';

import {
  Subscription,
  SubscriptionSchema,
} from './entities/subscription.entity';
import { PendingRenewSubscriptionProcessor } from './pending-renew-subscription.processor';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Subscription.name, schema: SubscriptionSchema },
    ]),
    BullModule.registerQueue({
      name: 'pending-renew-subscription-actions',
    }),
    PlanModule,
    UserModule,
  ],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, PendingRenewSubscriptionProcessor],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
