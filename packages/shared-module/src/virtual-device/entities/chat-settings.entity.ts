import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

/**
 * 对话设置
 */
@Schema({ _id: false })
export class ChatSettingsDoc {
  /**
   * ISO639 code
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "回复语言 ISO639 code",
    required: false,
  })
  replyLanguage?: string;

  /**
   * 回复速度系数
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "回复速度系数",
    required: false,
  })
  replySpeedFactor?: number;

  /**
   * 自动搜索网络
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "自动搜索网络",
    required: false,
  })
  automaticSearchInternet?: boolean;

  /**
   * 语音点播音频
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "语音点播音频",
    required: false,
  })
  voicePlayAudio?: boolean;

  /**
   * 语音切换角色
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "语音切换角色",
    required: false,
  })
  voiceSwitchCharacter?: boolean;

  /**
   * 语音点播专辑
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "语音点播专辑",
    required: false,
  })
  voicePlayAlbum?: boolean;

  /**
   * 语音切换聊天主题
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "语音切换聊天主题",
    required: false,
  })
  voiceSwitchChatTopic?: boolean;

  /**
   * 语音控制设备
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "语音控制设备",
    required: false,
  })
  voiceControlDevice?: boolean;

  /**
   * 自动修改回复参数
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "自动修改回复参数",
    required: false,
  })
  autoChangeReplyParams?: boolean;

  /**
   * 自动更新使用者信息
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "自动更新使用者信息",
    required: false,
  })
  autoUpdateSpeakerInfo?: boolean;

  /**
   * 咿呀学语模式
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "咿呀学语模式",
    required: false,
  })
  babblingMode?: boolean;

  /**
   * 是否使用豆包端到端加速部分回复
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "是否使用豆包端到端加速部分回复",
    required: false,
  })
  useDoubaoRealtime?: boolean;

  /**
   * 自定义唤醒词
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "自定义唤醒词",
    required: false,
  })
  customWakeUpWords?: string;

  /**
   * 自定义休眠词
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "自定义休眠词",
    required: false,
  })
  customSleepWords?: string;

  /**
   * 调节摇晃开机灵敏度
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "调节摇晃开机灵敏度",
    required: false,
  })
  shakeSensitivityLevel?: number;
}
