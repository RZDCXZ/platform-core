import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadVdEpithetUpdated } from "../entities/payload-vd-epithet-updated.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

export class CreateDeviceLogVdEpithetUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdEpithetUpdated;
}
