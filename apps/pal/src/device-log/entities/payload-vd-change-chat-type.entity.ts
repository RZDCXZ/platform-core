import { IntersectionType, PickType } from "@nestjs/swagger";
import { ChangeVirtualDeviceChatTypeDto } from "@repo/shared-module/virtual-device/dto/change-chat-type";
import { IsMongoId, IsNotEmpty, IsObject } from "class-validator";

import { VirtualDeviceDoc } from "src/virtual-device";
import { CreateVirtualDeviceDto } from "src/virtual-device/dto/create-virtual-device.dto";

export class DeviceLogPayloadVdThinSnapshot extends IntersectionType(
  PickType(VirtualDeviceDoc, [
    "characterId",
    "child",
    "avatar",
    "gender",
    "name",
    "prompt",
    "story",
    "voiceId",
  ] as const),
  PickType(CreateVirtualDeviceDto, ["presetPromptIds"] as const),
) {}

export class DeviceLogPayloadVdChangedChatType {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 更新的内容
   */
  @IsNotEmpty()
  @IsObject()
  changeChatTypeReq: ChangeVirtualDeviceChatTypeDto;
}
