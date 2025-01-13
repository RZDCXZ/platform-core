import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

import { ListDeviceLogQuery } from './list-device-log.dto';

export enum Sort {
  CREATE_AT_DESC = '-createAt',
  CREATE_AT_ASC = 'createAt',
}

export class ListDeviceLogByTimelineQuery extends OmitType(ListDeviceLogQuery, [
  '_sort',
  '_offset',
  'source',
  'userIds',
  'characterIds',
] as const) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsEnum(Sort)
  @ApiProperty({ enum: Sort, enumName: 'Sort' })
  '_sort'?: Sort;
}
