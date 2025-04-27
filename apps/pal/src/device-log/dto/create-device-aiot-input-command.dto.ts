import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { DeviceLogPayloadAiotInputCommand } from "../entities/payload-aiot-input-command.entity";

import { CreateDeviceLogDto } from "./create-device-log.dto";

export class CreateDeviceLogAiotInputCommandDto extends OmitType(
  CreateDeviceLogDto,
  ["type", "payload"] as const,
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadAiotInputCommand;
}
