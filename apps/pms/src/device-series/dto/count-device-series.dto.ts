import { OmitType } from '@nestjs/swagger';

import { ListDeviceSeriesQuery } from './list-device-series.dto';

export class CountVirtualDevicesDto extends OmitType(ListDeviceSeriesQuery, [
  '_sort',
  '_limit',
  '_offset',
] as const) {}
