import { OmitType } from "@nestjs/swagger";

import { DeviceDoc } from "../entities/device.entity";

export class CreateDeviceDto extends OmitType(DeviceDoc, [
  "lastActiveTime",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {}
