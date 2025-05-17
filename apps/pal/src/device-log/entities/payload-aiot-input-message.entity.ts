import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";

export enum AiotMessageEmotion {
  /**
   * 快乐或满足
   */
  HAPPY = "HAPPY",
  /**
   * 悲伤或失落
   */
  SAD = "SAD",
  /**
   * 愤怒或不满
   */
  ANGRY = "ANGRY",
  /**
   * 害怕或担忧
   */
  FEARFUL = "FEARFUL",
  /**
   * 惊讶或不可思议
   */
  SURPRISED = "SURPRISED",
  /**
   * 厌恶或反感
   */
  DISGUSTED = "DISGUSTED",
  /**
   * 没有特别情绪，或者情绪不明显
   */
  NEUTRAL = "NEUTRAL",
  /**
   * 困惑或不确定
   */
  CONFUSED = "CONFUSED",
  /**
   * 兴奋或热情
   */
  EXCITED = "EXCITED",
  /**
   * 感激或感谢
   */
  GRATEFUL = "GRATEFUL",
  /**
   * 希望或期待
   */
  HOPEFUL = "HOPEFUL",
  /**
   * 爱慕或喜爱
   */
  LOVE = "LOVE",
}

export class DeviceLogPayloadAiotInputMessage {
  /**
   * 消息 ID
   */
  @IsNotEmpty()
  @IsUUID()
  messageId: string;

  /**
   * 消息文本
   */
  @IsNotEmpty()
  @IsString()
  text: string;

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
   * 聊天时长
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  durationMilliSec?: number;
}
