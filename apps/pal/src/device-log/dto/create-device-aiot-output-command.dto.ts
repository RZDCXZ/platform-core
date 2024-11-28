import { OmitType } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

import { DeviceLogPayloadAiotOutputCommand } from '../entities/payload-aiot-output-command.entity';

import { CreateDeviceLogDto } from './create-device-log.dto';

export class CreateDeviceLogAiotOutputCommandDto extends OmitType(
  CreateDeviceLogDto,
  ['type', 'payload'] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadAiotOutputCommand;
}
