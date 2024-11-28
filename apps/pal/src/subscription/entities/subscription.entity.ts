import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Document } from 'mongoose';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';
import { Plan, PlanChannel, PlanSchema } from 'src/plan';

dayjs.extend(isSameOrAfter);

export enum SubscriptionStatus {
  /**
   * 已创建
   */
  CREATED = 'CREATED',
  /**
   * 有效
   */
  VALID = 'VALID',
  /**
   * 已取消
   */
  CANCELLED = 'CANCELLED',
}

@Schema()
export class SubscriptionDoc {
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
   * 下次续订时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  nextRenewAt?: Date;

  /**
   * 续订次数
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  renewCount?: number;

  /**
   * 最大续订次数
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  maximumRenewCount?: number;

  /**
   * 累计支付金额
   */
  @IsOptional()
  @IsString()
  @Prop({ default: '0' })
  paidTotal?: string;

  /**
   * 续订状态
   */
  @IsNotEmpty()
  @IsEnum(SubscriptionStatus)
  @ApiProperty({ enum: SubscriptionStatus, enumName: 'SubscriptionStatus' })
  @Prop({ default: SubscriptionStatus.CREATED })
  status: SubscriptionStatus;

  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({ enum: PlanChannel, enumName: 'PlanChannel' })
  @Prop()
  channel: PlanChannel;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * externalId 唯一
   */
  @IsOptional()
  @IsString()
  @Prop({ unique: true, sparse: true })
  externalId?: string;
}

export const SubscriptionSchema = helper(
  SchemaFactory.createForClass(SubscriptionDoc),
);
export class Subscription extends IntersectionType(
  SubscriptionDoc,
  MongoEntity,
) {}
export type SubscriptionDocument = Subscription & Document;
