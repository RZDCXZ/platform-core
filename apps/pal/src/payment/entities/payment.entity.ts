import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Order } from "src/order";
import { PlanChannel } from "src/plan";
import { Subscription } from "src/subscription";

@Schema()
export class PaymentDoc {
  /**
   * 用户id
   */
  @IsOptional()
  @IsString()
  @Prop()
  uid: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 订阅
   */
  @IsOptional()
  @IsMongoId()
  // FIXME: 这里用 Subscription.name test 时会报错，是forwardRef 导致的,暂时用字符串这种方式解决了
  @Prop({
    type: String,
    ref: "Subscription",
    autopopulate: true,
  })
  subscription?: Subscription;

  /**
   * 订单
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Order.name,
    autopopulate: true,
  })
  order?: Order;

  /**
   * 套餐ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  planId: string;

  /**
   * 支付额外信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;

  /**
   * 订单创建时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  orderCreateAt?: Date;

  /**
   * 订阅创建时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  subscriptionCreateAt?: Date;

  /**
   * 交易流水号
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  txn: string;

  /**
   * 订单外部ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  externalId: string;

  /**
   * 购买时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  purchaseAt: Date;

  /**
   * 购买金额
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  amount: string;

  /**
   * 支付渠道
   */
  @IsOptional()
  @IsEnum(PlanChannel)
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
  })
  @Prop()
  channel?: PlanChannel;

  /**
   * 取得回执时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  receiptAt?: Date;
}

export const PaymentSchema = helper(SchemaFactory.createForClass(PaymentDoc));
export class Payment extends IntersectionType(PaymentDoc, MongoEntity) {}
export type PaymentDocument = Payment & Document;

// auto populate
PaymentSchema.plugin(autopopulate);
