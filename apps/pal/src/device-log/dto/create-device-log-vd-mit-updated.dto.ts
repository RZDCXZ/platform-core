import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "./create-device-log.dto";
import { DeviceLogPayloadVdMitUpdated } from "../entities/payload-vd-mit-updated.entity";

export class CreateDeviceLogVdMitUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdMitUpdated;
}
