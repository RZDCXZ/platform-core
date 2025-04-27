import { IsMongoId, IsNotEmpty, IsObject } from "class-validator";

import { DeviceLogPayloadVdThinSnapshot } from "./payload-vd-updated.entity";

export class DeviceLogPayloadVdCreated {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 更新后的快照
   */
  @IsNotEmpty()
  @IsObject()
  virtualDevice: DeviceLogPayloadVdThinSnapshot;
}
