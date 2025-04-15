import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { DeliveryRecordDoc } from '../entities/delivery-record.entity';

import { CreateDeliveryRecordDto } from './create-delivery-record.dto';

export class UpdateDeliveryRecordDto extends IntersectionType(
  PartialType(CreateDeliveryRecordDto),
  PickType(DeliveryRecordDoc, ['updateBy']),
) {}
