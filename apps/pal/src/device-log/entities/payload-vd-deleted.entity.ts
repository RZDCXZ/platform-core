import { IsMongoId, IsNotEmpty } from 'class-validator';

export class DeviceLogPayloadVdDeleted {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;
}
