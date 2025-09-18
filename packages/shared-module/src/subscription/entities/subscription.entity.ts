import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export enum SubscriptionStatus {
  /**
   * 已创建
   */
  CREATED = "CREATED",
  /**
   * 有效
   */
  VALID = "VALID",
  /**
   * 已取消
   */
  CANCELLED = "CANCELLED",
}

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

@Schema()
export class SubscriptionBaseDoc {
  /**
   * 用户id
   */
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户id",
    required: true,
  })
  uid!: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户 scope",
    required: false,
  })
  userScope?: string;

  /**
   * 下次续订时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "下次续订时间",
    required: false,
  })
  nextRenewAt?: Date;

  /**
   * 续订次数
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "续订次数",
    required: false,
  })
  renewCount?: number;

  /**
   * 最大续订次数
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "最大续订次数",
    required: false,
  })
  maximumRenewCount?: number;

  /**
   * 累计支付金额
   */
  @IsOptional()
  @IsString()
  @Prop({ default: "0" })
  @ApiProperty({
    type: String,
    description: "累计支付金额",
    required: false,
  })
  paidTotal?: string;

  /**
   * 续订状态
   */
  @IsNotEmpty()
  @IsEnum(SubscriptionStatus)
  @ApiProperty({
    enum: SubscriptionStatus,
    enumName: "SubscriptionStatus",
    description: "续订状态",
    required: true,
  })
  @Prop({ default: SubscriptionStatus.CREATED })
  status!: SubscriptionStatus;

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
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "描述",
    required: false,
  })
  description?: string;

  /**
   * externalId 唯一
   */
  @IsOptional()
  @IsString()
  @Prop({
    unique: true,
    sparse: true,
  })
  @ApiProperty({
    type: String,
    description: "externalId 唯一",
    required: false,
  })
  externalId?: string;
}
