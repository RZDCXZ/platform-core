import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsBooleanString, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { UpdateProjectDto } from './update-project.dto';

const sortParams = getSortParams({});

export class ListProjectQuery extends IntersectionType(
  PickType(UpdateProjectDto, ['projectKey', 'description', 'icon', 'status']),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 项目名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'name_like'?: string;

  /**
   * 是否包含已删除的项目
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}
