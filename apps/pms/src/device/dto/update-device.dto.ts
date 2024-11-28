import { OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { CreateDeviceDto } from './create-device.dto';

export class UpdateDeviceDto extends PartialType(
  OmitType(CreateDeviceDto, ['seriesId']),
) {
  /**
   * 用户 Id
   */
  @IsOptional()
  @IsString()
  uid?: string;
}
