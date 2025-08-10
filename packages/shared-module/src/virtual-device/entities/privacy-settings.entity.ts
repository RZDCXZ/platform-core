import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional } from "class-validator";

/**
 * 隐私设置
 */
@Schema({ _id: false })
export class PrivacySettingsDoc {
  /**
   * 不生产周报
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "不生产周报",
    required: false,
  })
  notGenerateWeeklyReport?: boolean;

  /**
   * 不长期保存聊天记录
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "不长期保存聊天记录",
    required: false,
  })
  notLongTermSaveChatHistory?: boolean;

  /**
   * 不生成称号
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "不生成称号",
    required: false,
  })
  notGenerateEpithet?: boolean;

  /**
   * 不计算评分
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "不计算评分",
    required: false,
  })
  notCalculateScores?: boolean;
}
