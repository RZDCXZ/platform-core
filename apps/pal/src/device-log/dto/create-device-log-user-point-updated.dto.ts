import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadUserPointUpdated } from '../entities/payload-user-point-updated.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogUserPointUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadUserPointUpdated;
}
