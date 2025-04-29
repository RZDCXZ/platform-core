import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DeviceDoc } from "../entities/device.entity";

export class CreateDeviceDto extends OmitType(DeviceDoc, [
  "project",
  "lastActiveTime",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;
}
