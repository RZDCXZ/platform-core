import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateDeliveryRecordDto } from "./create-delivery-record.dto";
import { DeliveryRecordDoc } from "../entities/delivery-record.entity";

export class UpdateDeliveryRecordDto extends IntersectionType(
  PartialType(CreateDeliveryRecordDto),
  PickType(DeliveryRecordDoc, ["updateBy"]),
) {}
