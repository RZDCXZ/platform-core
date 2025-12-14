import { Injectable, NotImplementedException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { ObjectId } from "mongodb";
import { Model } from "mongoose";

import { EXTERNAL_TEST } from "src/config/constants";
import { OrderCreatedEvent } from "src/events";
import { ORDER_CREATED } from "src/events/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { PlanChannel, PlanService } from "src/plan";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { CreateOrderDto } from "./dto/create-order.dto";
import { ListOrderQuery } from "./dto/list-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { Order, OrderDocument, OrderStatus } from "./entities/order.entity";

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private readonly OrderModel: Model<OrderDocument>,
    private readonly planService: PlanService,
    private readonly events: EventEmitter2,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateOrderDto, gtmLabels?: string[]) {
    const { planId, channel, uid } = createDto;
    let user: PalUser;
    try {
      user = await this.userService.get(uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during order creation:",
        error,
      );
    }
    const createdOrder = new this.OrderModel({
      ...createDto,
      plan: await this.planService.get(planId),
      userScope: user?.scope,
    });
    switch (channel) {
      case PlanChannel.TEST:
        const objectId = new ObjectId();
        createdOrder.externalId = `${EXTERNAL_TEST}/${objectId.toString()}`;
      case PlanChannel.DISCOUNT_ORDER_TICKET:
      case PlanChannel.DEVICE_FIRST_BIND:
      case PlanChannel.DEVICE_GIFT_CARD:
      case PlanChannel.GIFT_CARD:
        // 这些渠道的订单，不需要创建外部支付订单（如微信订单）因此直接设置为未支付状态
        createdOrder.status = OrderStatus.UNPAID;
        break;
      default:
        throw new NotImplementedException(`Unimplemented channel: ${channel}`);
    }
    const order = await createdOrder.save();

    this.events.emit(ORDER_CREATED, new OrderCreatedEvent(order, gtmLabels));
    return order;
  }

  count(query: ListOrderQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.OrderModel.countDocuments(filter).exec();
  }

  list(query: ListOrderQuery): Promise<OrderDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.OrderModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<OrderDocument> {
    return this.OrderModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateOrderDto): Promise<OrderDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto["userScope"] = user.scope;
      }
    } catch (error) {
      console.error("Error retrieving user scope during order update:", error);
    }
    const { planId, ...rest } = updateDto;
    return this.OrderModel.findByIdAndUpdate(
      id,
      {
        ...rest,
        ...(planId && { plan: await this.planService.get(planId) }),
      },
      { new: true },
    ).exec();
  }

  async compareStatusAndUpdate(
    id: string,
    status: OrderStatus,
    updateDto: UpdateOrderDto,
  ): Promise<OrderDocument> {
    try {
      if (updateDto.uid) {
        const user = await this.userService.get(updateDto.uid);
        updateDto["userScope"] = user.scope;
      }
    } catch (error) {
      console.error("Error retrieving user scope during order update:", error);
    }
    return this.OrderModel.findOneAndUpdate(
      {
        _id: id,
        status,
      },
      updateDto,
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string) {
    return this.OrderModel.findByIdAndDelete(id).exec();
  }
}
