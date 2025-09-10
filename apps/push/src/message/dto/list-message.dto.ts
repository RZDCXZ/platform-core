import {
  ApiProperty,
  ApiPropertyOptional,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";
import { Expose, Transform, Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  ChannelType,
  MessageDoc,
  MessageStatus,
} from "../entities/message.entity";

const sortParams = getSortParams(MessageDoc);

export class ListMessageDto extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 项目ID
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project?: string;
  /**
   * 排序
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
  /**
   * 消息标题
   */
  @IsOptional()
  @IsString()
  title?: string;

  /**
   * 消息标题（模糊查询）
   */
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: "消息标题，支持模糊查询" })
  title_like?: string;
  /**
   * 标签
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  tags?: string[];
  /**
   * 渠道类型
   */
  @IsOptional()
  @IsArray()
  @IsEnum(ChannelType, { each: true })
  @ApiPropertyOptional({
    description:
      "渠道类型筛选，支持多个值。格式: channelTypes[]=EMAIL&channelTypes[]=SMS 或 channelTypes=EMAIL",
    enum: ChannelType,
    isArray: true,
    example: ["EMAIL", "SMS"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  channelTypes?: ChannelType[];

  /**
   * 消息状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(MessageStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "消息状态筛选，支持多个值。格式: messageStatus[]=DRAFT&messageStatus[]=PENDING 或 messageStatus=DRAFT",
    enum: MessageStatus,
    isArray: true,
    example: ["DRAFT", "PENDING"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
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
