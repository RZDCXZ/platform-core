import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsString,
  Matches,
  IsOptional,
  IsNumber,
} from "class-validator";

/**
 * 时间范围
 */
@Schema({ _id: false })
export class DateTimeRangeDoc {
  /**
   * 开始时间，格式 "HH:mm"
   */
  @IsNotEmpty()
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: '开始时间格式为 "HH:mm"，例如 "09:30" 或 "23:45"',
  })
  @Prop()
  @ApiProperty({
    type: String,
    description: '开始时间，格式 "HH:mm"',
    example: "09:30",
    pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
    required: true,
  })
  start!: string;

  /**
   * 结束时间，格式 "HH:mm"，可以小于开始时间以支持跨天区间
   */
  @IsNotEmpty()
  @IsString()
  @Matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: '结束时间格式为 "HH:mm"，例如 "09:30" 或 "23:45"',
  })
  @Prop()
  @ApiProperty({
    type: String,
    description: '结束时间，格式 "HH:mm"，可以小于开始时间以支持跨天区间',
    example: "23:45",
    pattern: "^([01]?[0-9]|2[0-3]):[0-5][0-9]$",
    required: true,
  })
  end!: string;

  /**
   * 开始时间对应的分钟数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "开始时间对应的分钟数",
    example: 570, // 09:30 = 9*60 + 30 = 570
    required: false,
  })
  startMinutes?: number;

  /**
   * 结束时间对应的分钟数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "结束时间对应的分钟数",
    example: 1425, // 23:45 = 23*60 + 45 = 1425
    required: false,
  })
  endMinutes?: number;
}

export const DateTimeRangeSchema =
  SchemaFactory.createForClass(DateTimeRangeDoc);

export class DateTimeRange extends DateTimeRangeDoc {}
