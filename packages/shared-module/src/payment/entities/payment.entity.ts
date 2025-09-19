import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { PlanChannel } from "../../plan/entities/enums";

@Schema()
export class PaymentBaseDoc {
  /**
   * 用户id
   */
  @IsNotEmpty()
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
   * 套餐ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "套餐ID",
    required: true,
  })
  planId!: string;

  /**
   * 支付额外信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "支付额外信息",
    required: false,
  })
  data?: string;

  /**
   * 订单创建时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "订单创建时间",
    required: false,
  })
  orderCreateAt?: Date;

  /**
   * 订阅创建时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "订阅创建时间",
    required: false,
  })
  subscriptionCreateAt?: Date;

  /**
   * 交易流水号
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  @ApiProperty({
    type: String,
    description: "交易流水号",
    required: true,
  })
  txn!: string;

  /**
   * 订单外部ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  @ApiProperty({
    type: String,
    description: "订单外部ID",
    required: true,
  })
  externalId!: string;

  /**
   * 购买时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "购买时间",
    required: true,
  })
  purchaseAt!: Date;

  /**
   * 购买金额
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "购买金额",
    required: true,
  })
  amount!: string;

  /**
   * 支付渠道
   */
  @IsOptional()
  @IsEnum(PlanChannel)
  @Prop()
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
    description: "支付渠道",
    required: false,
  })
  channel?: PlanChannel;

  /**
   * 取得回执时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "取得回执时间",
    required: false,
  })
  receiptAt?: Date;
}
