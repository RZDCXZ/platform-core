import { PlanType } from '@haivivi/pal-sdk-ts-fetch';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export const PlanTypeEnum: { [K in PlanType]: K } = {
  ONE_TIME: 'ONE_TIME',
  SUBSCRIPTION: 'SUBSCRIPTION',
};

export class WorkPalPayment {
  /**
   * 套餐类型
   */
  @IsNotEmpty()
  @IsEnum(PlanTypeEnum)
  @ApiProperty({ enum: PlanTypeEnum, enumName: 'PlanType' })
  planType: PlanType;

  /**
   * 套餐名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  planName: string;

  /**
   * 创建时间
   */
  @IsOptional()
  @IsDate()
  @ApiProperty({ required: false })
  createAt?: Date;

  /**
   * 更新后会员日期
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  expireAtAfterPurchase?: string;
}
