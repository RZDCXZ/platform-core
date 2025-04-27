import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadVdBindingChanged } from "../entities/payload-vd-binding-changed.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

export class CreateDeviceLogVdBindingChangedDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdBindingChanged;
}
