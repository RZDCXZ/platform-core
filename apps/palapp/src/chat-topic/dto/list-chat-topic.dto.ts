import { ApiProperty, IntersectionType, OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalAppChatTopicDoc } from '../entities/chat-topic.entity';

const sortParams = getSortParams(PalAppChatTopicDoc);

export class PalAppListChatTopicQuery extends IntersectionType(
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 副标题 模糊查询
   */
  @IsOptional()
  @IsString()
  subtitle_like?: string;

  /**
   * 聊天主题简介 模糊查询
   */
  @IsOptional()
  @IsString()
  description_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
