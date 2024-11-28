import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadVdAchievementUpdated } from '../entities/payload-vd-achievement-updated.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogVdAchievementUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdAchievementUpdated;
}
