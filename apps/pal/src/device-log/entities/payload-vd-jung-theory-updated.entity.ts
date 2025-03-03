import { IsMongoId, IsNotEmpty, IsObject } from 'class-validator';

import { JungTheoryDoc } from 'src/virtual-device';

export class DeviceLogPayloadVdJungTheoryUpdated {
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
  jungTheoryScore: JungTheoryDoc;
}
