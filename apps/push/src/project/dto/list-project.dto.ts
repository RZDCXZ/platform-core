import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsBooleanString, IsEnum, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { ProjectStatus } from '../entities/project.entity';

import { UpdateProjectDto } from './update-project.dto';

const sortParams = getSortParams({});

export class ListProjectQuery extends IntersectionType(
  PickType(UpdateProjectDto, ['projectKey', 'partner', 'description', 'icon']),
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

  /**
   * 是否只包含已删除的项目
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

  /**
   * 项目状态
   */
  @IsOptional()
  @IsEnum(ProjectStatus, { each: true })
  @ApiProperty({
    enum: ProjectStatus,
    enumName: 'ProjectStatus',
    isArray: true,
  })
  status?: ProjectStatus[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}
