import {
  Plan,
  PlanChannel,
  PlanChannelType,
  PlanPeriod,
  PlanPeriodType,
  PlanType,
  PlanTypeType,
} from '@haivivi/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';

export class PalAppPlanChannelItem {
  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({ enum: PlanChannel, enumName: 'PlanChannel' })
  channel: PlanChannelType;

  /**
   * 应用信息
   */
  @IsOptional()
  @IsString()
  config: string;
}

export class PalAppPlanDoc {
  /**
   * 套餐名
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 支付渠道列表
   */
  @IsNotEmpty()
  @IsString({ each: true })
  @ApiProperty({ enum: PlanChannel, enumName: 'PlanChannel', isArray: true })
  channels: PlanChannelType[];

  /**
   * 支付渠道配置
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => PalAppPlanChannelItem)
  channelItems: PalAppPlanChannelItem[];

  /**
   * 套餐属性
   */
  @IsNotEmpty()
  @IsEnum(PlanType)
  @ApiProperty({ enum: PlanType, enumName: 'PlanType' })
  type: PlanTypeType;

  /**
   * 时长
   */
  @IsNotEmpty()
  @IsEnum(PlanPeriod)
  @ApiProperty({ enum: PlanPeriod, enumName: 'PlanPeriod' })
  period: PlanPeriodType;

  /**
   * 原价
   */
  @IsOptional()
  @IsString()
  originalPrice?: string;

  /**
   * 优惠价
   */
  @IsNotEmpty()
  @IsString()
  discountPrice: string;

  /**
   * 首购优惠价
   */
  @IsOptional()
  @IsString()
  firsttimePrice?: string;

  /**
   * 启用首购优惠
   */
  @IsOptional()
  @IsBoolean()
  enableFirsttimePrice?: boolean;
}

export class PalAppPlan extends IntersectionType(PalAppPlanDoc, MongoEntity) {
  static transToInstance(plan: Plan) {
    const palappPlan = new PalAppPlan();
    if (!plan) return null;
    palappPlan.channelItems = plan.channelItems;
    palappPlan.channels = plan.channels;
    palappPlan.createAt = iosStringToDate(plan.createAt);
    palappPlan.createBy = plan.createBy;
    palappPlan.discountPrice = plan.discountPrice;
    palappPlan.enableFirsttimePrice = plan.enableFirsttimePrice;
    palappPlan.firsttimePrice = plan.firsttimePrice;
    palappPlan.id = plan.id;
    palappPlan.name = plan.name;
    palappPlan.originalPrice = plan.originalPrice;
    palappPlan.period = plan.period;
    palappPlan.type = plan.type;
    palappPlan.updateAt = iosStringToDate(plan.updateAt);
    palappPlan.updateBy = plan.updateBy;
    return removeUndefinedProperties(palappPlan);
  }
}
