import { PlanType, PlanTypeType } from '@haivivi/pal-sdk-ts';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class WorkPalPayment {
  /**
   * 套餐类型
   */
  @IsNotEmpty()
  @IsEnum(PlanType)
  @ApiProperty({ enum: PlanType, enumName: 'PlanType' })
  planType: PlanTypeType;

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
  @IsString()
  @ApiProperty({ required: false })
  createAt?: string;

  /**
   * 更新后会员日期
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  expireAtAfterPurchase?: string;
}
