import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadVdDeleted } from "../entities/payload-vd-deleted.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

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
