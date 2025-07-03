import { IntersectionType, PickType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsObject } from "class-validator";

import { VirtualDevice, VirtualDeviceDoc } from "src/virtual-device";
import { CreateVirtualDeviceDto } from "src/virtual-device/dto/create-virtual-device.dto";
import { UpdateVirtualDeviceDto } from "src/virtual-device/dto/update-virtual-device.dto";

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

export class DeviceLogPayloadVdUpdated {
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
  updateReq: UpdateVirtualDeviceDto;

  /**
   * 更新后的快照
   */
  @IsNotEmpty()
  @IsObject()
  virtualDevice: DeviceLogPayloadVdThinSnapshot;

  /**
   * 更新前的快照
   */
  @IsNotEmpty()
  @IsObject()
  beforeUpdatedVirtualDevice: VirtualDevice;
}
