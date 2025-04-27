import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

export class DeviceLogPayloadVdBindingChanged {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 绑定改变前的 gear ID
   */
  @IsOptional()
  @IsMongoId()
  prevGearId?: string;

  /**
   * 绑定改变后的 gear ID
   */
  @IsOptional()
  @IsMongoId()
  afterGearId?: string;
}
