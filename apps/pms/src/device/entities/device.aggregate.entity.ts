import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export enum DeviceGroupField {
  /**
   * 用户 id
   */
  uid = 'uid',
}

export class DeviceAggregateResult {
  /**
   * 所属用户
   */
  @IsOptional()
  @IsString()
  uid?: string;

  /**
   * 统计数量
   */
  @IsNotEmpty()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  count: number;
}
