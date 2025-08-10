import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateVirtualDeviceDto } from "./create-virtual-device.dto";
import { VirtualDevice } from "../entities/virtual-device.entity";

export class UpdateVirtualDeviceDto extends IntersectionType(
  PartialType(
    PickType(CreateVirtualDeviceDto, [
      "characterId",
      "child",
      "avatar",
      "gender",
      "name",
      "presetPromptIds",
      "prompt",
      "story",
      "voiceId",
      "chatSettings",
      "privacySettings",
    ] as const),
  ),
  PartialType(PickType(VirtualDevice, ["chatTopicId", "podId", "podcastId"] as const)),
) {}
