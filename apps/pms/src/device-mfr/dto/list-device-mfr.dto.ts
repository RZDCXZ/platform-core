import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsMongoId, IsNumber, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { DeviceMfrDoc } from '../entities/device-mfr.entity';

import { UpdateDeviceMfrDto } from './update-device-mfr.dto';

const sortParams = getSortParams(DeviceMfrDoc);
export class ListDeviceMfrQuery extends IntersectionType(
  PickType(UpdateDeviceMfrDto, ['mfrName'] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 生产商名称 模糊查询
   */
  @IsOptional()
  @IsString()
  mfrName_like?: string;

  /**
   * 生产商编号
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  mfrNo?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
