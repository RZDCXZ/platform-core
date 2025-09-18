import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { ContentDoc } from "./content.entity";
import { DailyDurationDoc } from "./daily-duration.entity";
import { EmotionStatDoc } from "./emotion-stat.entity";
import { ReportStatus } from "./enums";
import { HighlightWordDoc } from "./highlight-word.entity";

@Schema()
export class ReportBaseDoc {
  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "标题",
    required: true,
  })
  title!: string;

  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "副标题",
    required: true,
  })
  subtitle!: string;

  /**
   * 开始时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "开始时间",
    required: false,
  })
  startAt?: Date;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "结束时间",
    required: false,
  })
  endAt?: Date;

  /**
   * 所属用户
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "所属用户",
    required: false,
  })
  uid?: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户 scope",
    required: false,
  })
  userScope?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ReportStatus)
  @ApiProperty({
    enum: ReportStatus,
    enumName: "ReportStatus",
    description: "状态",
    required: false,
  })
  @Prop({ default: ReportStatus.CREATED })
  status?: ReportStatus;

  /**
   * 内容总结
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [ContentDoc],
    default: [],
  })
  @ApiProperty({
    type: [ContentDoc],
    description: "内容总结",
    required: false,
  })
  summary?: ContentDoc[];

  /**
   * 每日对话时长
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [DailyDurationDoc],
    default: [],
  })
  @ApiProperty({
    type: [DailyDurationDoc],
    description: "每日对话时长",
    required: false,
  })
  dailyDuration?: DailyDurationDoc[];

  /**
   * 对话时长同上周的环比数值, 百分制
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "对话时长同上周的环比数值, 百分制",
    required: false,
  })
  weekOnWeekPercent?: number;

  /**
   * 情绪统计
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [EmotionStatDoc],
    default: [],
  })
  @ApiProperty({
    type: [EmotionStatDoc],
    description: "情绪统计",
    required: false,
  })
  emotionStat?: EmotionStatDoc[];

  /**
   * highlight word 词表
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [HighlightWordDoc],
    default: [],
  })
  @ApiProperty({
    type: [HighlightWordDoc],
    description: "highlight word 词表",
    required: false,
  })
  highlightWord?: HighlightWordDoc[];

  /**
   * 词汇总数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "词汇总数",
    required: false,
  })
  wordsCount?: number;

  /**
   * 聊天时长(分钟)
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "聊天时长(分钟)",
    required: false,
  })
  chatMinutes?: number;
}
