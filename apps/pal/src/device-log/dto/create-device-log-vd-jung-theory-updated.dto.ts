import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "./create-device-log.dto";
import { DeviceLogPayloadVdJungTheoryUpdated } from "../entities/payload-vd-jung-theory-updated.entity";

export class CreateDeviceLogVdJungTheoryUpdatedDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdJungTheoryUpdated;
}
