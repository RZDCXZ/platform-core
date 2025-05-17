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

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Plan, PlanChannel, PlanSchema } from "src/plan";

/**
 * 订单状态
 */
export enum OrderStatus {
  /**
   * 已创建
   */
  CREATED = "CREATED",
  /**
   * 未支付
   */
  UNPAID = "UNPAID",
  /**
   * 已支付
   */
  COMPLETED = "COMPLETED",
  /**
   * 已取消
   */
  CANCELLED = "CANCELLED",
}

@Schema()
export class OrderDoc {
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
   * 套餐
   */
  @IsNotEmpty()
  @Prop({ type: PlanSchema })
  plan: Plan;

  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
  })
  @Prop()
  channel: PlanChannel;

  /**
   * 订单状态
   */
  @IsNotEmpty()
  @IsEnum(OrderStatus)
  @ApiProperty({
    enum: OrderStatus,
    enumName: "OrderStatus",
  })
  @Prop({ default: OrderStatus.CREATED })
  status: OrderStatus;

  /**
   * 支付时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  purchaseAt?: Date;

  /**
   * 外部订单编号
   */
  @IsOptional()
  @IsString()
  @Prop({
    unique: true,
    sparse: true,
  })
  externalId?: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 套餐ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  planId: string;
}

export const OrderSchema = helper(SchemaFactory.createForClass(OrderDoc));
export class Order extends IntersectionType(OrderDoc, MongoEntity) {}
export type OrderDocument = Order & Document;
