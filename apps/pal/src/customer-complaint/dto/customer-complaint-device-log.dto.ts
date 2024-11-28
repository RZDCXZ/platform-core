import { PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';

import { QueryDto } from 'src/common';
import { DeviceLog } from 'src/device-log';

export class ListCustomerComplaintDeviceLog extends PickType(DeviceLog, [
  'id',
  'type',
  'createAt',
] as const) {}

export class ListCustomerComplaintDeviceLogQuery extends QueryDto {
  /**
   * 发生时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 发生时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;
}
