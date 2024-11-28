import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadVdUpdated } from '../entities/payload-vd-updated.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogVdUpdatedDto extends OmitType(CreateDeviceLogDto, [
  'type',
  'payload',
] as const) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdUpdated;
}
