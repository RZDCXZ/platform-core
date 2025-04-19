import { PickType } from "@nestjs/swagger";

import { GearCheckInRecordDoc } from "../entities/gear-check-in-record.entity";

export class CreateGearCheckInRecordDto extends PickType(GearCheckInRecordDoc, [
  "gearId",
  "type",
  "checkInAt",
  "userAgent",
  "checkInIp",
] as const) {}
