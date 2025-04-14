import { PartialType } from '@nestjs/swagger';

import { CreateDeliveryRecordDto } from './create-delivery-record.dto';

export class UpdateDeliveryRecordDto extends PartialType(
  CreateDeliveryRecordDto,
) {}
