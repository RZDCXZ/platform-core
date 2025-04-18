import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { MessageDoc, MessageStatus } from '../entities/message.entity';

import { UpdateMessageDto } from './update-message.dto';

const sortParams = getSortParams(MessageDoc);

export class ListMessageQuery extends IntersectionType(
  PickType(UpdateMessageDto, ['projectId', 'tags']),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'title_like'?: string;

  /**
   * 消息状态
   */
  @IsOptional()
  @IsEnum(MessageStatus, { each: true })
  @ApiProperty({
    enum: MessageStatus,
    enumName: 'MessageStatus',
    isArray: true,
  })
  status?: MessageStatus[];

  /**
   * 计划发送时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'scheduledAt_gt'?: Date;

  /**
   * 计划发送时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'scheduledAt_gte'?: Date;

  /**
   * 计划发送时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'scheduledAt_lt'?: Date;

  /**
   * 计划发送时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'scheduledAt_lte'?: Date;

  /**
   * 消息过期时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'expiresAt_gt'?: Date;

  /**
   * 消息过期时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'expiresAt_gte'?: Date;

  /**
   * 消息过期时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'expiresAt_lt'?: Date;

  /**
   * 消息过期时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  'expiresAt_lte'?: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}
