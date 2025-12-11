import { PartialType, PickType } from "@nestjs/swagger";

import { PalAppCreateVirtualDeviceDto } from "./create-virtual-device.dto";

export class PalAppUpdateVirtualDeviceDto extends PartialType(
  PickType(PalAppCreateVirtualDeviceDto, [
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
    "chatTopicId",
    "playbackSettings",
  ] as const),
) {}
