import { IsEnum, IsOptional } from 'class-validator';

import { DeviceGroupField } from '../entities/device.aggregate.entity';

export class AggregateDeviceDto {
  /**
   * The group by clause
   */
  @IsOptional()
  @IsEnum(DeviceGroupField, { each: true })
  group?: DeviceGroupField[];
}
