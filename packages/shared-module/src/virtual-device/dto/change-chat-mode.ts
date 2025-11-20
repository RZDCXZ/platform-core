import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

export enum VirtualDeviceChatMode {
  CHAT_TOPIC = "CHAT_TOPIC",
  POD = "POD",
  PODCAST = "PODCAST",
  ALBUM = "ALBUM",
}
export class ChangeVirtualDeviceChatModeDto {
  @IsNotEmpty()
  @IsEnum(VirtualDeviceChatMode)
  @ApiProperty({
    enum: VirtualDeviceChatMode,
    enumName: "VirtualDeviceChatMode",
    description: "虚拟设备聊天模式",
    required: true,
  })
  chatMode!: VirtualDeviceChatMode;

  @IsOptional()
  @ApiProperty({
    description: "对应的聊天模式资源 ID",
    required: false,
  })
  @IsMongoId()
  id!: string;
}
