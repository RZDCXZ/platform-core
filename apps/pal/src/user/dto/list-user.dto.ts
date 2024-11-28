import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { PalUserDoc } from '../entities/user.entity';

import { UpdatePalUserDto } from './update-user.dto';

const sortParams = getSortParams(PalUserDoc);

export class ListPalUserQuery extends IntersectionType(
  PickType(UpdatePalUserDto, [
    'email',
    'name',
    'phone',
    'registerRegion',
    'roles',
    'dialingPrefix',
  ] as const),

  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 昵称 模糊查询
   */
  @IsOptional()
  @IsString()
  nickname_like?: string;

  /**
   * 所属命名空间 模糊查询
   */
  @IsOptional()
  @IsString()
  ns_start?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
