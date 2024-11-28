import { PickType } from '@nestjs/swagger';

import { DeviceDoc } from '../entities/device.entity';

export class UpdateStatusDto extends PickType(DeviceDoc, [
  'status',
  'statUpdDesc',
] as const) {}
