import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

import { PlanChannel, PlanPeriod, PlanType } from "./enums";
import {
  PlanChannelItem,
  PlanChannelItemSchema,
} from "./plan-channel-item.entity";

@Schema()
export class PlanBaseDoc {
  /**
   * 套餐名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "套餐名",
    required: true,
  })
  name!: string;

  /**
   * 支付渠道列表
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
    isArray: true,
    description: "支付渠道列表",
    required: true,
  })
  @Prop()
  channels!: string[];

  /**
   * 支付渠道配置
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => PlanChannelItem)
  @ApiProperty({
    type: [PlanChannelItem],
    description: "支付渠道配置",
    required: true,
  })
  @Prop({ type: [PlanChannelItemSchema] })
  channelItems!: PlanChannelItem[];

  /**
   * 套餐属性
   */
  @IsNotEmpty()
  @IsEnum(PlanType)
  @ApiProperty({
    enum: PlanType,
    enumName: "PlanType",
    description: "套餐属性",
    required: true,
  })
  @Prop()
  type!: PlanType;

  /**
   * 时长
   */
  @IsNotEmpty()
  @IsEnum(PlanPeriod)
  @ApiProperty({
    enum: PlanPeriod,
    enumName: "PlanPeriod",
    description: "时长",
    required: true,
  })
  @Prop()
  period!: PlanPeriod;

  /**
   * 原价
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "原价",
    required: false,
  })
  originalPrice?: string;

  /**
   * 优惠价
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "优惠价",
    required: true,
  })
  discountPrice!: string;

  /**
   * 首购优惠价
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "首购优惠价",
    required: false,
  })
  firsttimePrice?: string;

  /**
   * 启用首购优惠
   */
  @IsOptional()
  @IsBoolean()
  @Prop({ default: false })
  @ApiProperty({
    type: Boolean,
    description: "启用首购优惠",
    required: false,
  })
  enableFirsttimePrice?: boolean;
}
