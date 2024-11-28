import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { DeviceGenRecordDoc } from '../entities/device-gen-record.entity';

import { UpdateDeviceGenRecordDto } from './update-device-gen-record.dto';

const sortParams = getSortParams(DeviceGenRecordDoc);
export class ListDeviceGenRecordQuery extends IntersectionType(
  PickType(UpdateDeviceGenRecordDto, [
    'sku',
    'mfrId',
    'seriesId',
    'sellerId',
    'guaranteeDays',
  ] as const),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
