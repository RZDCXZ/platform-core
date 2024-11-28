import { PartialType } from '@nestjs/swagger';

import { CreatePalDeviceDto } from './create-device.dto';

export class UpdatePalDeviceDto extends PartialType(CreatePalDeviceDto) {}
