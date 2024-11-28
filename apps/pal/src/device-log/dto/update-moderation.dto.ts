import { PickType } from '@nestjs/swagger';

import { DeviceLogDoc } from '../entities/device-log.entity';

export class UpdateModerationDto extends PickType(DeviceLogDoc, [
  'moderation',
]) {}
