import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

import { GearStateResult } from './gear-state-result.entity';

export class WorkAIotInfo {
  /**
   * 激活时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  activateAt?: string;

  /**
   * 激活IP
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  activateIp?: string;

  /**
   * 最近活跃时间
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  lastSeenAt?: string;

  /**
   * 最近活跃IP
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  lastSeenIp?: string;

  /**
   * gear 的实时状态
   */
  @IsOptional()
  @ApiProperty()
  @Type(() => GearStateResult)
  state: GearStateResult;
}
