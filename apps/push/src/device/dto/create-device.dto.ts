import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

import { DeviceDoc } from "../entities/device.entity";

export class CreateDeviceDto extends OmitType(DeviceDoc, [
  "project",
  "provider",
  "lastActiveTime",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目Key
   */
  @IsNotEmpty()
  @IsString()
  projectKey!: string;

  /**
   * 服务商key
   */
  @IsNotEmpty()
  @IsString()
  providerKey!: string;
}
