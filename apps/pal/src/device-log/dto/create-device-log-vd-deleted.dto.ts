import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "./create-device-log.dto";
import { DeviceLogPayloadVdDeleted } from "../entities/payload-vd-deleted.entity";

export class CreateDeviceLogVdDeletedDto extends OmitType(CreateDeviceLogDto, [
  "type",
  "payload",
] as const) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdDeleted;
}
