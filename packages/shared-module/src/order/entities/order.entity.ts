import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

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

/**
 * 套餐支付渠道
 */
export enum PlanChannel {
  /**
   * App Store
   */
  APP_STORE = "APP_STORE",
  /**
   * 微信
   */
  WECHAT = "WECHAT",
  /**
   * 支付宝
   */
  ALIPAY = "ALIPAY",
  /**
   * 测试渠道
   */
  TEST = "TEST",
  /**
   * 赠送
   */
  DISCOUNT_ORDER_TICKET = "DISCOUNT_ORDER_TICKET",

  /**
   * 设备礼品卡促销
   */
  DEVICE_GIFT_CARD = "DEVICE_GIFT_CARD",

  /**
   * 设备首次绑定
   */
  DEVICE_FIRST_BIND = "DEVICE_FIRST_BIND",
}

export class OrderBaseDoc {
  /**
 * 用户 scope
 */
  @ApiProperty({
    type: String,
    description: "用户 scope",
    required: false,
  })
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
 * 支付渠道
 */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
    description: "支付渠道",
    required: true,
  })
  @Prop()
  channel!: PlanChannel;

  /**
 * 订单状态
 */
  @IsNotEmpty()
  @IsEnum(OrderStatus)
  @ApiProperty({
    enum: OrderStatus,
    enumName: "OrderStatus",
    description: "订单状态",
    required: true,
  })
  @Prop({ default: OrderStatus.CREATED })
  status!: OrderStatus;

  /**
 * 支付时间
 */
  @ApiProperty({
    type: Date,
    description: "支付时间",
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  purchaseAt?: Date;

  /**
 * 外部订单编号
 */
  @ApiProperty({
    type: String,
    description: "外部订单编号",
    required: false,
  })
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
  @ApiProperty({
    type: String,
    description: "描述",
    required: false,
  })
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 套餐ID
   */
  @ApiProperty({
    type: String,
    description: "套餐ID",
    required: true,
  })
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  planId!: string;
}
