import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type, Expose, Transform } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { ChannelType, MessageStatus } from "../entities/message.entity";

// 数组转换器：过滤空值，支持单值转数组
const ToFilteredArray = () =>
  Transform(({ value }) => {
    if (!value) return undefined;
    const arr = Array.isArray(value) ? value : [value];
    return arr.filter((v) => v !== "" && v !== null && v !== undefined);
  });

export class ListMessageDto {
  /**
   * 项目ID
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "project" })
  @ApiPropertyOptional({
    description: "项目ID",
    name: "project",
  })
  projectId?: string;

  /**
   * 消息标题
   */
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "消息标题" })
  title?: string;

  /**
   * 标签
   */
  @IsOptional()
  @ToFilteredArray()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({
    description:
      "标签筛选，支持多个值。格式: tags[]=测试&tags[]=邮件 或 tags=测试",
    type: [String],
    example: ["测试", "邮件"],
  })
  tags?: string[];

  /**
   * 渠道类型
   */
  @IsOptional()
  @ToFilteredArray()
  @IsArray()
  @IsEnum(ChannelType, { each: true })
  @ApiPropertyOptional({
    description:
      "渠道类型筛选，支持多个值。格式: channelTypes[]=EMAIL&channelTypes[]=SMS 或 channelTypes=EMAIL",
    enum: ChannelType,
    isArray: true,
    example: ["EMAIL", "SMS"],
  })
  channelTypes?: ChannelType[];

  /**
   * 消息状态
   */
  @IsOptional()
  @ToFilteredArray()
  @IsArray()
  @IsEnum(MessageStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "消息状态筛选，支持多个值。格式: messageStatus[]=DRAFT&messageStatus[]=PENDING 或 messageStatus=DRAFT",
    enum: MessageStatus,
    isArray: true,
    example: ["DRAFT", "PENDING"],
  })
  messageStatus?: MessageStatus[];

  /**
   * 过期时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "过期时间大于" })
  expiresAt_gt?: Date;

  /**
   * 过期时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "过期时间大于等于" })
  expiresAt_gte?: Date;

  /**
   * 过期时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "过期时间小于" })
  expiresAt_lt?: Date;

  /**
   * 过期时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "过期时间小于等于" })
  expiresAt_lte?: Date;

  /**
   * 计划发送时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "计划发送时间大于" })
  scheduledAt_gt?: Date;

  /**
   * 计划发送时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "计划发送时间大于等于" })
  scheduledAt_gte?: Date;

  /**
   * 计划发送时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "计划发送时间小于" })
  scheduledAt_lt?: Date;

  /**
   * 计划发送时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiPropertyOptional({ description: "计划发送时间小于等于" })
  scheduledAt_lte?: Date;
}
