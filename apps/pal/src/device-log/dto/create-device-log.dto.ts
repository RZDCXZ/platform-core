import { OmitType } from "@nestjs/swagger";

import { DeviceLogDoc } from "../entities/device-log.entity";

export class CreateDeviceLogDto extends OmitType(DeviceLogDoc, [
  "moderation",
  "userScope",
]) {}
