import {
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export class DeviceLogPayloadAiotOutputCommand {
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
   * 回复某条输入的消息的ID。
   */
  @IsOptional()
  @IsUUID()
  responseToMessageId?: string;

  /**
   * agent版本
   */
  @IsNotEmpty()
  @IsString()
  agentVersion: string;
}
