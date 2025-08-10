import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DeviceGenRecordDoc } from "../entities/device-gen-record.entity";

export class CreateDeviceGenRecordDto extends OmitType(DeviceGenRecordDoc, [
  "genAt",
  "status",
  "series",
  "mfr",
  "seller",
]) {
  @IsNotEmpty()
  @IsMongoId()
  seriesId: string;

  @IsNotEmpty()
  @IsMongoId()
  sellerId: string;

  @IsNotEmpty()
  @IsMongoId()
  mfrId: string;
}
