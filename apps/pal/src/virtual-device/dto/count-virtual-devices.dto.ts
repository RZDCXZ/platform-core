import { OmitType } from '@nestjs/swagger';

import { ListVirtualDeviceQuery } from './list-virtual-device.dto';

export class CountVirtualDevicesDto extends OmitType(ListVirtualDeviceQuery, [
  '_sort',
  '_limit',
  '_offset',
] as const) {}
