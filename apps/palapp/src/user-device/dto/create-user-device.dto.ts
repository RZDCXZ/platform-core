import { OmitType } from "@nestjs/swagger";

import { PalAppUserDeviceDoc } from "../entities/user-device.entity";

export class PalAppCreateUserDeviceDto extends OmitType(PalAppUserDeviceDoc, [
  "lastActiveTime",
  "projectKey",
  "providerKey",
] as const) {}
