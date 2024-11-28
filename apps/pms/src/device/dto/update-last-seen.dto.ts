import { PickType } from '@nestjs/swagger';

import { DeviceDoc } from '../entities/device.entity';

export class UpdateLastSeenDto extends PickType(DeviceDoc, [
  'lastSeenAt',
  'lastSeenIp',
] as const) {}
