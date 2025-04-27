import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadAiotOutputMessage } from "../entities/payload-aiot-output-message.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

export class CreateDeviceLogAiotOutputMessageDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadAiotOutputMessage;
}
