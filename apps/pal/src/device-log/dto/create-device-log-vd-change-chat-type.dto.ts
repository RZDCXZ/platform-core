import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "./create-device-log.dto";
import { DeviceLogPayloadVdChangedChatType } from "../entities/payload-vd-change-chat-type.entity";

export class CreateDeviceLogVdChangedChatTypeDto extends OmitType(
  CreateDeviceLogDto,
  [
    "type",
    "payload",
  ] as const
) {
  /**
   * 日志详情
   */
  @IsNotEmpty()
  payload: DeviceLogPayloadVdChangedChatType;
}
