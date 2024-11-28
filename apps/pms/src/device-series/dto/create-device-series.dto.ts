import { OmitType } from '@nestjs/swagger';

import { DeviceSeriesDoc } from '../entities/device-series.entity';

export class CreateDeviceSeriesDto extends OmitType(DeviceSeriesDoc, [
  'seriesNo',
]) {}
