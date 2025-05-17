import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

import { VirtualDevice } from "src/virtual-device";
import { CreateVirtualDeviceDto } from "src/virtual-device/dto/create-virtual-device.dto";

import { AiotMessageEmotion } from "./payload-aiot-input-message.entity";

export class DeviceLogPayloadVdSnapshot extends IntersectionType(
  OmitType(VirtualDevice, ["presetPrompts"] as const),
  PickType(CreateVirtualDeviceDto, ["presetPromptIds"] as const),
) {}

export class DeviceLogPayloadAiotOutputMessage {
  /**
   * 消息 ID
   */
  @IsNotEmpty()
  @IsUUID()
  messageId: string;

  /**
   * 消息文本
   */
  @IsOptional()
  @IsString()
  text?: string;

  /**
   * 音频URL
   */
  @IsOptional()
  @IsString()
  audioUrl?: string;

  /**
   * 情绪
   */
  @IsNotEmpty()
  @IsEnum(AiotMessageEmotion)
  @ApiProperty({
    enum: AiotMessageEmotion,
    enumName: "AiotMessageEmotion",
  })
  emotion: AiotMessageEmotion;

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
   * 虚拟设备快照
   */
  @IsNotEmpty()
  @IsObject()
  virtualDeviceSnapshot: DeviceLogPayloadVdSnapshot;

  /**
   * 聊天时长
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  durationMilliSec?: number;
}
