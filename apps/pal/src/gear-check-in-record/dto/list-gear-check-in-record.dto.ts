import { ApiProperty, IntersectionType, OmitType } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import {
  GearCheckInRecordDoc,
  GearCheckInType,
} from '../entities/gear-check-in-record.entity';

const sortParams = getSortParams(GearCheckInRecordDoc);
export class ListGearCheckInRecordQuery extends IntersectionType(
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 设备ID
   */
  @IsOptional()
  @IsMongoId()
  gearId?: string;

  /**
   * 用户ID
   */
  @IsOptional()
  @IsMongoId()
  userId?: string;

  /**
   * 类型
   */
  @IsOptional()
  @IsEnum(GearCheckInType)
  @ApiProperty({
    enum: GearCheckInType,
    enumName: 'GearCheckInType',
  })
  type?: string;

  /**
   * 虚拟设备ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString({ each: true })
  userScope?: string[];

  /**
   * 打卡时间大于等于
   */
  @IsOptional()
  @IsString()
  checkInAt_gte?: string;

  /**
   * 打卡时间大于
   */
  @IsOptional()
  @IsString()
  checkInAt_gt?: string;

  /**
   * 打卡时间小于
   */
  @IsOptional()
  @IsString()
  checkInAt_lt?: string;

  /**
   * 打卡时间小于等于，左开右闭
   */
  @IsOptional()
  @IsString()
  checkInAt_lte?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
