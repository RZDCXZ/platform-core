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

import { PlanChannel } from "../../plan/entities/enums";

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
   * externalId
   */
  @IsOptional()
  @IsString()
  @Prop({
    unique: true,
    sparse: true,
  })
  @ApiProperty({
    type: String,
    description: "externalId",
    required: false,
  })
  externalId?: string;
}
