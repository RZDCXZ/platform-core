import { PickType } from '@nestjs/swagger';

import { DeviceDoc } from '../entities/device.entity';

export class UpdateActivationStatusDto extends PickType(DeviceDoc, [
  'activateAt',
  'activateIp',
] as const) {}
