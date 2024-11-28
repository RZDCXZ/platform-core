import { PartialType } from '@nestjs/swagger';

import { CreateDeviceGenRecordDto } from './create-device-gen-record.dto';

export class UpdateDeviceGenRecordDto extends PartialType(
  CreateDeviceGenRecordDto,
) {}
