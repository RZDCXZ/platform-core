import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { PalAppVirtualDeviceDoc } from "src/virtual-device/entities/virtual-device.entity";

export class PalAppCreateVirtualDeviceDto extends OmitType(
  PalAppVirtualDeviceDoc,
  [
    "presetPrompts",
    "uid",
    "bindAt",
    "familyMembers",
    "lastUsedAt",
    "miTheory",
    "jungTheory",
    "epithet",
    "digitalId",
    "podId",
    "podcastId",
    "firstBindAt",
    "unbindAt",
    "gearId",
    "deviceSn",
    "chatMilliSec",
    "chatCount",
    "permissions",
  ] as const,
) {
  /**
   * 预设提示词 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  presetPromptIds?: string[];
}
