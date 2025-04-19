import { OmitType } from "@nestjs/swagger";

import { DeliveryRecordDoc } from "../entities/delivery-record.entity";

export class CreateDeliveryRecordDto extends OmitType(DeliveryRecordDoc, [
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {}
