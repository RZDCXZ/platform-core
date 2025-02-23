import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalDeviceDoc } from '../entities/device.entity';

import { UpdatePalDeviceDto } from './update-device.dto';

const sortParams = getSortParams(PalDeviceDoc);
export class ListPalDeviceQuery extends IntersectionType(
  PickType(UpdatePalDeviceDto, [
    'name',
    'sn',
    'sku',
    'mfrId',
    'seriesId',
    'sellerId',
    'genRecordId',
    'status',
  ] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 设备 eid
   */
  @IsOptional()
  @IsString({ each: true })
  eid?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 激活城市
   */
  @IsOptional()
  @IsString()
  activeCity?: string;

  /**
   * 激活时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activeAt_gte?: Date;

  /**
   * 激活时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activeAt_gt?: Date;

  /**
   * 激活时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activeAt_lt?: Date;

  /**
   * 激活时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activeAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
