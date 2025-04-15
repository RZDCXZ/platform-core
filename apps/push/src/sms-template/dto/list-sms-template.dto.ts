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

import { UpdateSMSTemplateDto } from './update-sms-template.dto';

const sortParams = getSortParams({});

export class ListSMSTemplateQuery extends IntersectionType(
  PickType(UpdateSMSTemplateDto, [
    'description',
    'projectId',
    'providerId',
    'providerTemplateId',
  ]),
  OmitType(QueryDto, ['_sort']),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 模板名称 模糊查询
   */
  @IsOptional()
  @IsString()
  'name_like'?: string;

  /**
   * 是否包含已删除的模板
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的模板
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  '_sort'?: (typeof sortParams)[number];
}
