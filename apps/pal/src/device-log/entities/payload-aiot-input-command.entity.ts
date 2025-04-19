import { IsMongoId, IsNotEmpty, IsString } from "class-validator";

export class DeviceLogPayloadAiotInputCommand {
  /**
   * 设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  gearId: string;

  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  /**
   * 指令文本
   */
  @IsNotEmpty()
  @IsString()
  text: string;

  /**
   * 设备版本
   */
  @IsNotEmpty()
  @IsString()
  deviceVersion: string;

  /**
   * agent版本
   */
  @IsNotEmpty()
  @IsString()
  agentVersion: string;
}
