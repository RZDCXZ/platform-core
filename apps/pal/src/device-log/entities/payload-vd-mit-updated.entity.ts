import { IsMongoId, IsNotEmpty, IsObject } from "class-validator";

import { MITheoryDoc } from "src/virtual-device";

export class DeviceLogPayloadVdMitUpdated {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 多元智能理论数值
   */
  @IsNotEmpty()
  @IsObject()
  mitScore: MITheoryDoc;
}
