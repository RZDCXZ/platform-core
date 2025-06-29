import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "./create-device-log.dto";
import { DeviceLogPayloadUftChaned } from "../entities/payload-uft-chaned.entity";

export class CreateDeviceLogUftChanedDto extends OmitType(CreateDeviceLogDto, [
  "payload",
  "type",
] as const) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadUftChaned;
}
