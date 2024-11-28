import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadAiotInputMessage } from '../entities/payload-aiot-input-message.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogAiotInputMessageDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadAiotInputMessage;
}
