import { IsMongoId, IsNotEmpty, IsObject } from "class-validator";

import { EpithetDoc } from "src/virtual-device";

export class DeviceLogPayloadVdEpithetUpdated {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 称号
   */
  @IsNotEmpty()
  @IsObject()
  epithet: EpithetDoc;
}
