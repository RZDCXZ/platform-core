import { OmitType } from '@nestjs/swagger';

import { DeviceMfrDoc } from '../entities/device-mfr.entity';

export class CreateDeviceMfrDto extends OmitType(DeviceMfrDoc, ['mfrNo']) {}
