import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadVdInvitation } from '../entities/payload-vd-invitation.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogVdUInvitationDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdInvitation;
}
