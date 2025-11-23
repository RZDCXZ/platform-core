import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { VirtualDeviceDoc } from "src/virtual-device/entities/virtual-device.entity";

export class CreateVirtualDeviceDto extends OmitType(VirtualDeviceDoc, [
  "presetPrompts",
  "bindAt",
  "familyMembers",
  "gearId",
  "deviceSn",
  "lastUsedAt",
  "chatMilliSec",
  "chatCount",
  "userScope",
  "miTheory",
  "jungTheory",
  "chatTopicId",
  "unbindAt",
  "digitalId",
  "podId",
  "podcastId",
  "playlistId",
  "playbackSettings",
] as const) {
  /**
   * 预设提示词 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  presetPromptIds?: string[];
}
