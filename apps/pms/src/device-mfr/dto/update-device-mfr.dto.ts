import { PartialType } from '@nestjs/swagger';

import { CreateDeviceMfrDto } from './create-device-mfr.dto';

export class UpdateDeviceMfrDto extends PartialType(CreateDeviceMfrDto) {}
