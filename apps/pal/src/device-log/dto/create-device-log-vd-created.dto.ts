import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadVdCreated } from "../entities/payload-vd-created.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

export class CreateDeviceLogVdCreatedDto extends OmitType(CreateDeviceLogDto, [
  "type",
  "payload",
] as const) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdCreated;
}
