import { IsNotEmpty, IsString } from "class-validator";

export class BindDeviceDto {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsString()
  vid: string;
  /**
   * 用户 token
   */
  @IsNotEmpty()
  @IsString()
  uat: string;
}
