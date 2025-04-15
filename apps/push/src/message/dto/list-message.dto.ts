import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import {
  IsBooleanString,
  IsMongoId,
  IsOptional,
  IsString,
} from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateMessageDto } from './update-message.dto';

const sortParams = getSortParams({});

export class ListMessageQuery extends IntersectionType(
  PickType(UpdateMessageDto, ['projectId', 'type', 'scheduledAt', 'expiresAt']),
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
   * 是否包含已删除的消息
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的消息
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}
