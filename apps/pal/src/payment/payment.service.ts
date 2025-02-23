import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { InjectModel } from '@nestjs/mongoose';
import dayjs from '@repo/ts-utils/dayjs';
import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';

import {
  MembershipRenewedEvent,
  OrderCreatedEvent,
  SubscriptionCreatedRenewedEvent,
} from 'src/events';
import {
  MEMBERSHIP_RENEWED,
  ORDER_CREATED,
  SUBSCRIPTION_CREATED_RENEWED,
} from 'src/events/constants';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { OrderService } from 'src/order';
import { SubscriptionService } from 'src/subscription';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreatePaymentDto } from './dto/create-payment.dto';
import { ListPaymentQuery } from './dto/list-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { Payment, PaymentDocument } from './entities/payment.entity';

const changeDto = (
  dto: CreatePaymentDto | UpdatePaymentDto | ListPaymentQuery,
) => {
  const { subscriptionId, orderId, ...rest } = dto;
  return {
    ...rest,
    ...(subscriptionId && { subscription: subscriptionId }),
    ...(orderId && { order: orderId }),
  };
};

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment.name)
    private readonly paymentModel: Model<PaymentDocument>,
    private readonly orderService: OrderService,
    private readonly subscriptionService: SubscriptionService,
    private readonly events: EventEmitter2,
    private readonly userService: UserService,
  ) {}

  async create(
    createDto: CreatePaymentDto,
    gtmLabels?: string[],
  ): Promise<PaymentDocument> {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        'Error retrieving user scope during payment creation:',
        error,
      );
    }
    let createdPayment;
    const { orderId, subscriptionId } = createDto;
    if (orderId) {
      const order = await this.orderService.get(orderId);
      createdPayment = new this.paymentModel({
        ...changeDto(createDto),
        orderCreateAt: order.createAt,
        planId: order.plan.id,
        userScope: user?.scope,
      });
    } else if (subscriptionId) {
      const subscription = await this.subscriptionService.get(subscriptionId);
      createdPayment = new this.paymentModel({
        ...changeDto(createDto),
        subscriptionCreateAt: subscription.createAt,
        planId: subscription.plan.id,
        userScope: user?.scope,
      });
    }

    await createdPayment.save();

    // 发送续订事件
    this.events.emit(
      MEMBERSHIP_RENEWED,
      new MembershipRenewedEvent(createdPayment, gtmLabels),
    );

    return createdPayment;
  }

  count(query: ListPaymentQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.paymentModel.countDocuments(filter).exec();
  }

  list(query: ListPaymentQuery): Promise<PaymentDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.paymentModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PaymentDocument> {
    return this.paymentModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdatePaymentDto,
  ): Promise<PaymentDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto['userScope'] = user.scope;
      }
    } catch (error) {
      console.error(
        'Error retrieving user scope during payment update:',
        error,
      );
    }
    return this.paymentModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.paymentModel.findByIdAndDelete(id).exec();
  }

  /**
   * 处理新建order
   * @param payload
   */
  @OnEvent(ORDER_CREATED)
  async createWithOrder(payload: OrderCreatedEvent) {
    const { order, gtmLabels } = payload;

    const { uid, id, plan, channel } = order;
    const createdPayment = await this.paymentModel
      .findOne({ externalId: id })
      .exec();
    if (createdPayment) {
      this.events.emit(
        MEMBERSHIP_RENEWED,
        new MembershipRenewedEvent(createdPayment, gtmLabels),
      );
      return;
    }
    await this.create(
      {
        uid,
        orderId: id,
        txn: new ObjectId().toString(),
        externalId: id,
        purchaseAt: new Date(),
        amount: plan.discountPrice,
        channel,
      },
      gtmLabels,
    );
  }

  /**
   * 处理新建/续费 subscription
   */
  @OnEvent(SUBSCRIPTION_CREATED_RENEWED)
  async createWithSubscription(payload: SubscriptionCreatedRenewedEvent) {
    const { subscription, gtmLabels } = payload;

    const { plan, uid, id, renewCount, createAt, channel } = subscription;

    const externalId = `${id}/${renewCount + 1}`;
    const createdPayment = await this.paymentModel
      .findOne({ externalId })
      .exec();
    if (createdPayment) {
      this.events.emit(
        MEMBERSHIP_RENEWED,
        new MembershipRenewedEvent(createdPayment, gtmLabels),
      );
      return;
    }

    await this.create(
      {
        subscriptionId: id,
        uid,
        externalId,
        txn: new ObjectId().toString(),
        subscriptionCreateAt: dayjs(createAt).toDate(),
        purchaseAt: new Date(),
        channel,
        amount: plan.discountPrice,
      },
      gtmLabels,
    );
  }
}
