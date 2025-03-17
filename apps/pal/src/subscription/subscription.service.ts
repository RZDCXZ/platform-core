import { InjectQueue } from '@nestjs/bull';
import { Injectable, NotImplementedException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';
import dayjs from '@repo/ts-utils/dayjs';
import { Queue } from 'bull';
import { Model } from 'mongoose';

import { SubscriptionCreatedRenewedEvent } from 'src/events';
import { SUBSCRIPTION_CREATED_RENEWED } from 'src/events/constants';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { PlanChannel, PlanService } from 'src/plan';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { ListSubscriptionQuery } from './dto/list-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import {
  Subscription,
  SubscriptionDocument,
  SubscriptionStatus,
} from './entities/subscription.entity';

const changeListDto = (dto: ListSubscriptionQuery) => {
  const { planId, ...rest } = dto;
  return {
    ...rest,
    ...(planId && { 'plan._id': planId }),
  };
};
@Injectable()
export class SubscriptionService {
  constructor(
    @InjectModel(Subscription.name)
    private readonly subscriptionModel: Model<SubscriptionDocument>,
    private readonly planService: PlanService,
    @InjectQueue('pending-renew-subscription-actions')
    private readonly pendingRenewSubscriptionQueue: Queue,
    private readonly events: EventEmitter2,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateSubscriptionDto, gtmLabels?: string[]) {
    const { planId, ...rest } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(rest.uid);
    } catch (error) {
      console.error(
        'Error retrieving user scope during subscription creation:',
        error,
      );
    }
    const createdSubscription = new this.subscriptionModel({
      ...rest,
      plan: await this.planService.get(planId),
      userScope: user?.scope,
    });

    switch (createdSubscription.channel) {
      case PlanChannel.TEST:
      case PlanChannel.DEVICE_FIRST_BIND:
      case PlanChannel.DEVICE_GIFT_CARD:
        // 这些渠道的订单，不需要创建外部支付订单（如微信订单）因此直接设置为有效状态
        createdSubscription.status = SubscriptionStatus.VALID;
        break;
      default:
        throw new NotImplementedException(
          `Unimplemented channel: ${createdSubscription.channel}`,
        );
    }
    const subscription = await createdSubscription.save();
    this.events.emit(
      SUBSCRIPTION_CREATED_RENEWED,
      new SubscriptionCreatedRenewedEvent(subscription, gtmLabels),
    );
    return subscription;
  }

  count(query: ListSubscriptionQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeListDto(query));
    return this.subscriptionModel.countDocuments(filter).exec();
  }

  list(query: ListSubscriptionQuery): Promise<SubscriptionDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeListDto(query));
    return this.subscriptionModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<SubscriptionDocument> {
    return this.subscriptionModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateSubscriptionDto,
  ): Promise<SubscriptionDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto['userScope'] = user.scope;
      }
    } catch (error) {
      console.error(
        'Error retrieving user scope during subscription update:',
        error,
      );
    }
    const { planId, ...rest } = updateDto;
    return this.subscriptionModel
      .findByIdAndUpdate(
        id,
        {
          ...rest,
          ...(planId && { plan: await this.planService.get(planId) }),
        },
        { new: true },
      )
      .exec();
  }

  async compareRenewCountStatusAndUpdate(
    id: string,
    renewCount: number,
    status: SubscriptionStatus,
    updateDto: UpdateSubscriptionDto,
  ): Promise<SubscriptionDocument> {
    const { planId, ...rest } = updateDto;
    try {
      if (rest.uid) {
        const user = await this.userService.get(rest.uid);
        rest['userScope'] = user.scope;
      }
    } catch (error) {
      console.error(
        'Error retrieving user scope during subscription update:',
        error,
      );
    }
    return this.subscriptionModel.findByIdAndUpdate(
      { _id: id, renewCount, status },
      {
        ...rest,
        ...(planId && { plan: await this.planService.get(planId) }),
      },
      {
        new: true,
      },
    );
  }

  delete(id: string) {
    return this.subscriptionModel.findByIdAndDelete(id).exec();
  }

  // 定时任务，在 bin/cron-hourly.js 中调用
  async pullPendingRenewSubscriptions() {
    const { filter } = buildMongooseQuery({
      nextRenewAt_lt: dayjs().toDate(),
      status: [SubscriptionStatus.VALID, SubscriptionStatus.CREATED],
    });

    const subscriptions = await this.subscriptionModel.find(filter);

    for (const subscription of subscriptions) {
      await this.pendingRenewSubscriptionQueue.add(
        'renew-subscription-action',
        subscription,
      );
    }
  }

  /**
   * 与pullPendingRenewSubscriptions方法一致，只不过最后直接执行相应方法而不是添加到队列
   */
  async batchRenewSubscription() {
    const { filter } = buildMongooseQuery({
      nextRenewAt_lt: dayjs().toDate(),
      status: [SubscriptionStatus.VALID, SubscriptionStatus.CREATED],
    });
    const subscriptions = await this.subscriptionModel.find(filter);
    for (const subscription of subscriptions) {
      const { channel } = subscription;

      // dgc
      if (channel === PlanChannel.DEVICE_GIFT_CARD) {
        await this.renewDgcSubscription(subscription);
      }
    }
  }

  /**
   * 处理dgc订阅
   */
  async renewDgcSubscription(subscription: Subscription) {
    const { channel } = subscription;

    if (channel !== PlanChannel.DEVICE_GIFT_CARD) {
      console.error(
        `Failed to renew dgc subscription ${subscription.id}: subscription is not dgc`,
      );
      return;
    }

    if (subscription.status === SubscriptionStatus.CANCELLED) {
      console.error(
        `Failed to renew dgc subscription ${subscription.id}: subscription is not valid`,
      );
      return;
    }

    // 发送续订事件
    this.events.emit(
      SUBSCRIPTION_CREATED_RENEWED,
      new SubscriptionCreatedRenewedEvent(subscription),
    );
  }
}
