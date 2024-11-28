import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadVdMitUpdated } from '../entities/payload-vd-mit-updated.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogVdMitUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdMitUpdated;
}
