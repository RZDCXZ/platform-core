import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { DeviceDoc } from "../entities/device.entity";

export class CreateDeviceDto extends OmitType(DeviceDoc, [
  "mfr",
  "seller",
  "series",
  "stockState",
  "activateAt",
  "activateIp",
  "activateCity",
  "lastSeenAt",
  "lastSeenIp",
  "status",
  "statUpdDesc",
  "statusUpdateAt",
  "destroyAt",
  "abnormalStates",
  "salesOrderNo",
  "imei",
]) {
  @IsOptional()
  @IsMongoId()
  seriesId?: string;

  @IsOptional()
  @IsMongoId()
  sellerId?: string;

  @IsOptional()
  @IsMongoId()
  mfrId?: string;
}
